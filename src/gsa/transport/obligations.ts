import { Walk, type World } from './world.ts';
import type { Plan, Phase } from './placement.ts';
import { Extractions } from './extraction.ts';
import type { Analysis } from './features.ts';

type Operation = {
  to: number;
  prev: number;
  next: number;
  requires: number[];
  consumers: number[];
  read: number[];
};
function footprint(w: World, search: Extractions, parent: Phase, child: Phase) {
  const move = child.transfer;
  if (!move) return;
  const fixed = w.mask(parent.required),
    walk = new Walk(w);
  const { from, to, remove } = move;
  const touch = new Set([from]);
  let at = parent.player,
    item = from;
  function visit(dest: number) {
    walk.visit(at, fixed);
    search.visits += walk.count;
    if (!walk.has(dest)) return false;
    touch.add(at);
    for (const step of walk.path(dest)) {
      at = w.next(at, step - 1);
      touch.add(at);
    }
    return true;
  }
  const area = walk.visit(at, fixed);
  search.visits += area.count;
  if (!area.count) return;
  let steps: number[] | undefined;
  if (from === to) {
    if (remove) fixed[from] = 0;
    const after = new Walk(w).visit(at, fixed);
    search.visits += after.count;
    if (after.anchor === child.player) steps = [];
    fixed[from] = 1;
  }
  if (!steps) {
    const state = { boxes: parent.required, player: at };
    for (const x of search.moves(state, from, area, fixed)) {
      if (search.visits >= 8000000) return;
      if (x.to !== to) continue;
      if (remove) {
        // Count the operator region after extraction as well as the
        // region before it. The compiler's budget is measured in site visits.
        fixed[from] = 0;
        search.visits += new Walk(w).visit(x.side, fixed).count;
        fixed[from] = 1;
        if (x.without !== child.player) search.visits += x.walk.count;
      }
      if ((remove ? x.without : x.player) !== child.player) continue;
      steps = search.path(x.last);
      break;
    }
  }
  if (!steps) return;
  for (const d of steps) {
    const next = w.next(item, d);
    if (!visit(next)) return;
    at = w.next(next, d);
    fixed[item] = 0;
    fixed[next] = 1;
    touch.add(at);
    item = next;
  }
  if (remove) fixed[item] = 0;
  if (visit(child.player)) return [...touch];
}

/** Read-before-write and availability dependencies apply equally to any
 * domain whose operator and movable resources share a graph. */
export class Rules {
  readonly events: Operation[];
  readonly edges: number;
  readonly size: number;
  readonly visits: number;
  private constructor(events: Operation[], size: number, visits: number) {
    this.events = events;
    this.size = size;
    this.visits = visits;
    this.edges = events.reduce((n, e) => n + e.requires.length, 0);
  }
  static compile(plan: Plan, stop?: () => boolean) {
    const { w, phases } = plan;
    if (phases.length < 2 || !plan.expanded || phases[0]!.required.length + phases.length > 513) return;
    const search = new Extractions(w);
    const owner = new Map<number, number>(),
      cleared = new Map<number, number>(),
      readers = new Map<number, number[]>();
    let reads = 0;
    const operations: Operation[] = phases[0]!.required.map((to, i) => {
      owner.set(to, i);
      return { to, prev: -1, next: -1, requires: [], consumers: [], read: [to] };
    });
    for (let k = 0; k < phases.length - 1; k++) {
      if (stop?.()) return;
      const child = phases[k]!,
        m = child.transfer;
      if (!m) return;
      const read = footprint(w, search, phases[k + 1]!, child);
      plan.compileVisits = Math.min(8000000, search.visits);
      if (!read || (reads += read.length) > 1000000 || search.visits >= 8000000) return;
      const source = m.remove ? -1 : m.to,
        to = m.from;
      const id = operations.length,
        prev = owner.get(source) ?? -1;
      if ((source >= 0 && prev < 0) || (source !== to && owner.has(to))) return;
      const parents = new Set(readers.get(to));
      if (prev >= 0) parents.add(prev);
      for (const p of read) {
        if (p === source) continue;
        if (cleared.has(p)) parents.add(cleared.get(p)!);
        if (p !== to) {
          const group = readers.get(p) ?? [];
          group.push(id);
          readers.set(p, group);
        }
      }
      if (prev >= 0) {
        operations[prev]!.next = id;
        owner.delete(source);
        cleared.set(source, id);
        readers.delete(source);
      }
      owner.set(to, id);
      readers.delete(to);
      for (const dep of parents) operations[dep]!.consumers.push(id);
      operations.push({ to, prev, next: -1, read, requires: [...parents], consumers: [] });
    }
    return new Rules(operations, w.size, search.visits);
  }
  infer(occ: Uint8Array) {
    const credit = new Uint8Array(this.events.length).fill(1),
      queue: number[] = [];
    function missed(k: number) {
      if (credit[k]) {
        credit[k] = 0;
        queue.push(k);
      }
    }
    this.events.forEach(({ to, next }, i) => {
      if (next < 0 && !occ[to]) missed(i);
    });
    for (const i of queue) {
      const { consumers, prev } = this.events[i]!;
      for (const j of consumers) missed(j);
      if (prev >= 0 && !occ[this.events[prev]!.to]) missed(prev);
    }
    const live = new Uint8Array(this.size);
    this.events.forEach(({ next, to }, i) => {
      if (credit[i] && occ[to] && (next < 0 || !credit[next])) live[to] = 1;
    });
    return { credit, live, total: credit.length - queue.length };
  }
  advise(occ: Uint8Array, a: Analysis) {
    const { credit } = this.infer(occ),
      ready = new Set<number>(),
      use = new Int32Array(this.size);
    for (const [i, e] of this.events.entries()) {
      if (credit[i] || e.requires.some((p) => !credit[p])) continue;
      ready.add(e.to);
      for (const p of e.read) if (p !== this.events[e.prev]?.to) use[p] = use[p]! + 1;
    }
    a.prepare = (choose) => {
      let best = 0;
      for (const m of a.moves) {
        if (ready.has(m.to)) {
          best = Infinity;
          break;
        }
        best = Math.max(best, use[m.from]! - use[m.to]!);
      }
      if (!best) return;
      a.moves.forEach((m, i) => {
        if (best === Infinity ? ready.has(m.to) : use[m.from]! - use[m.to]! === best) choose(i);
      });
      return best !== Infinity;
    };
  }
}
