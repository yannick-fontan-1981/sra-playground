import { SiteCuts } from './articulation.ts';
import { type Walk, ordered, type World } from './world.ts';
import type { State } from '../push-step.ts';
import { match, relaxedDistances } from './distances.ts';
import { stepsFrom } from './rooms.ts';
import { Extractions } from './extraction.ts';
import { canonicalKey } from './run.ts';
import { compare, LexQueue } from './ordering.ts';
import type { Resolved } from './options.ts';
import { fromExtractions, type Extraction } from './placement.ts';
import { budget, type Planning } from './plan-basic.ts';

export type Priority = [number, number, number, number];
export type Proposal = Extraction & { key: Priority };
export interface Layout extends State {
  id: number;
  free: number[];
  key: Priority;
  past: Priority;
  weight: number;
  preferred: number;
  next: number;
  parent?: Layout;
  via?: Proposal;
  choices: Proposal[];
  buffer?: Int32Array | Uint32Array;
}
/** Scores and endpoints account for most of a wide planning frontier.
 * Store an ordered list once, materializing only the active proposal.
 * For small worlds, the three sites, the region count and the removal
 * bit occupy a single word. The second word holds distance and occupancy.
 * The remaining count follows from the parent and the removal bit. */
const words = 6;
function fits(m: Proposal, count: number) {
  return (
    (m.from | m.to | m.player) >>> 8 === 0 &&
    m.key[0] === count - Number(m.remove) &&
    m.key[1] <= 127 &&
    m.key[3] <= 0
  );
}
export function compactOffers(n: Layout) {
  if (n.choices.length < 3) return;
  if (n.choices.every((m) => fits(m, n.boxes.length))) {
    const data = (n.buffer = new Uint32Array(n.choices.length * 2));
    let i = 0;
    for (const m of n.choices) {
      data[i++] = m.from | (m.to << 8) | (m.player << 16) | (m.key[1] << 24) | (Number(m.remove) << 31);
      data[i++] = -m.key[3] | (m.key[2] << 24);
    }
    n.choices = [];
    return;
  }
  // Large or sparse graphs retain the full signed identifiers.
  const data = (n.buffer = new Int32Array(n.choices.length * words));
  let j = 0;
  for (const m of n.choices) {
    data[j++] = m.from;
    data[j++] = m.to;
    data[j++] = m.player;
    data[j++] = m.key[0];
    data[j++] = (m.key[1] << 9) | (m.key[2] << 1) | Number(m.remove);
    data[j++] = m.key[3];
  }
  n.choices = [];
}
export function countOffers(n: Layout) {
  return n.buffer ? n.buffer.length / (n.buffer instanceof Uint32Array ? 2 : words) : n.choices.length;
}
export function offerAt(n: Layout, index: number): Proposal | undefined {
  const a = n.buffer;
  if (!a) return n.choices[index];
  if (a instanceof Uint32Array) {
    const i = 2 * index;
    if (i < 0 || i >= a.length) return;
    const pos = a[i]!,
      scores = a[i + 1]!,
      removed = pos >>> 31;
    return {
      from: pos & 255,
      to: (pos >>> 8) & 255,
      player: (pos >>> 16) & 255,
      remove: !!removed,
      key: [n.boxes.length - removed, (pos >>> 24) & 127, scores >>> 24, -(scores & 0xffffff)],
    };
  }
  const j = index * words;
  if (j < 0 || j >= a.length) return;
  const info = a[j + 4]!;
  return {
    from: a[j]!,
    to: a[j + 1]!,
    player: a[j + 2]!,
    remove: !!(info & 1),
    key: [a[j + 3]!, info >>> 9, (info >>> 1) & 255, a[j + 5]!],
  };
}
function offerBytes(n: Layout) {
  return n.buffer ? 112 + n.buffer.byteLength : n.choices.length * 188;
}
export const layoutKey = (n: State, free: readonly number[]) =>
  canonicalKey(ordered(n.boxes), n.player) + '/' + free.join(',');
export interface BaseOptions extends Planning {
  planLog?: import('./plan-log.ts').PlanLog;
  onLayout?: (n: Layout) => void;
  maxBytes?: number;
  beam?: number;
  matching?: boolean;
  baseDistance?: boolean;
  ignoreGoals?: boolean;
  goalOrder?: boolean;
  onChoice?: (n: Layout, c: Proposal) => void;
}
/** A single maximum matching answers all leave-one-out queries. The
 * displaced row must reach the newly freed slot by an alternating path. */
export function reserve(choices: number[][], count: number) {
  const { slotOf, rowOf, size } = match(choices, count);
  const exact = size === choices.length;
  const possible = new Map<number, Uint8Array>();
  function allowed(row: number, col: number) {
    if (!exact)
      return (
        match(
          choices.filter((_, i) => i !== row).map((a) => a.filter((c) => c !== col)),
          count,
        ).size ===
        choices.length - 1
      );
    if (slotOf[row] === col || rowOf[col] === -1) return true;
    let seen = possible.get(row);
    if (!seen) {
      seen = new Uint8Array(count);
      const q = [slotOf[row]!];
      seen[q[0]!] = 1;
      for (const c of q)
        for (let j = 0; j < choices.length; j++) {
          const linked = slotOf[j]!;
          if (!seen[linked] && choices[j]!.includes(c)) {
            seen[linked] = 1;
            q.push(linked);
          }
        }
      possible.set(row, seen);
    }
    return !!seen[col];
  }
  return { exact, allowed };
}

export class BaseSearch {
  readonly w: World;
  readonly cfg: Resolved;
  readonly t: BaseOptions;
  readonly dist: Int32Array;
  readonly reach: Int32Array[];
  readonly baseAt: Int32Array;
  readonly routes: Extractions;
  readonly visited = new Set<string>();
  readonly stopped: () => boolean;
  readonly queues: LexQueue<Layout>[] = [];
  readonly cell = new Map<string, LexQueue<Layout>>();
  private readonly cuts: SiteCuts;
  readonly four: boolean;
  readonly stats: Record<string, number> = {};
  readonly limit: number;
  readonly beam: number;
  best?: Layout;
  matching: boolean;
  exhausted = false;
  done = false;
  started = false;
  expanded = 0;
  failures = 0;
  iteration = 0;
  rr = 0;
  weighted = false;
  single = true;
  retained = 0;
  private offerStorage = 0;
  constructor(w: World, cfg: Resolved, t: BaseOptions = {}, four = false) {
    this.cuts = new SiteCuts(w);
    this.w = w;
    this.cfg = cfg;
    this.t = t;
    this.four = four;
    this.limit = four && cfg['plan4-exp'] > 0 ? cfg['plan4-exp'] : (t.limit ?? 4096);
    this.beam = t.beam ?? (four ? cfg['plan4-beam'] : cfg['plan3-beam']);
    this.stopped = budget(t);
    this.routes = new Extractions(w);
    this.reach = w.start.boxes.map((b) => relaxedDistances(w, [b], false));
    this.baseAt = new Int32Array(w.size).fill(-1);
    w.start.boxes.forEach((p, i) => {
      this.baseAt[p] = i;
    });
    if (four) {
      this.dist = new Int32Array(w.size);
      for (const g of w.goals) {
        const d = stepsFrom(w, [g]);
        for (const p of w.cells) this.dist[p] = this.dist[p]! + Math.max(0, d[p]!);
      }
    } else if (t.baseDistance) {
      this.dist = Int32Array.from(relaxedDistances(w, w.start.boxes, false), (x) =>
        x < 0 ? 0 : Math.max(1, 255 - x),
      );
    } else this.dist = stepsFrom(w, w.goals);
    this.matching = t.matching !== false;
  }
  count(name: string) {
    this.stats[name] = (this.stats[name] ?? 0) + 1;
  }
  priority(count: number, reg: number, on: number, distance: number): Priority {
    return [
      count,
      Math.min(reg, 1023),
      this.t.ignoreGoals ? 0 : Math.min(on, 255),
      Math.max(-(2 ** 24 - 1), -distance),
    ];
  }
  complete(n: Layout) {
    return (
      !n.boxes.length ||
      (this.four &&
        n.boxes.every((p) => n.free.includes(this.baseAt[p]!)) &&
        this.w.walk(n).has(this.w.start.player))
    );
  }
  protected permitted(n: Layout, _occ: Uint8Array, _area: Walk) {
    return new Set(n.free);
  }
  protected sinkOK(_from: number, _to: number) {
    return true;
  }
  protected reject(_n: Layout, _m: Proposal) {
    return false;
  }
  protected order(n: Layout, remove: Proposal[], park: Proposal[], _area: Walk, _occ: Uint8Array) {
    const list = remove.length ? remove : park;
    list.sort((a, b) => compare(a.key, b.key));
    if (!remove.length && this.beam > 0 && list.length > this.beam) list.length = this.beam;
    n.choices = list;
  }
  protected expand(n: Layout) {
    const { w, cfg, four } = this,
      { boxes, free } = n;
    const mask = w.mask(boxes),
      area = w.walk(n);
    const eligible = this.permitted(n, mask, area);
    const log = four && this.expanded < 40 ? this.t.planLog : undefined;
    const demand = new Int32Array(this.reach.length);
    const choices = boxes.map((b) => free.filter((i) => this.reach[i]![b]! >= 0));
    for (const a of choices) for (const c of a) demand[c] = demand[c]! + 1;
    let check: ReturnType<typeof reserve> | undefined;
    const remove: Proposal[] = [],
      park: Proposal[] = [];
    const on = boxes.filter((p) => w.goal[p]).length,
      distance = boxes.reduce((sum, b) => sum + this.dist[b]!, 0);
    for (const [i, from] of boxes.entries()) {
      if ((i & 7) === 7 && this.stopped()) break;
      const found: number[] = [],
        seen = new Set<number>();
      if (!four && eligible.has(this.baseAt[from]!)) found.push(this.baseAt[from]!);
      // Avoid building an index when the item cannot make a first move.
      if (!found.length) {
        let mobile = false;
        for (let d = 0; d < w.degree; d++) {
          const to = w.next(from, d),
            at = w.next(to, d);
          if (area.has(to) && at >= 0 && (!mask[at] || at === from)) {
            mobile = true;
            break;
          }
        }
        if (!mobile) continue;
      }
      mask[from] = 0;
      this.cuts.measure(mask);
      mask[from] = 1;
      const count = on - w.goal[from]!,
        dist = distance - this.dist[from]!;
      for (const { to, player, regions: reg } of this.routes.placements(from, area.anchor, this.cuts)) {
        const t = this.baseAt[to]!;
        if (t >= 0 && log?.debug) log.visit(n, t, to);
        if (eligible.has(t)) {
          found.push(t);
          if (!four) continue;
        }
        if (!free.some((c) => this.reach[c]![to]! >= 0)) continue;
        if (four && cfg['plan4-nonull'] && from === to && player === n.player) continue;
        const k = to * w.size + player;
        if (seen.has(k)) continue;
        seen.add(k);
        const key = this.priority(boxes.length, reg, count + w.goal[to]!, dist + this.dist[to]!);
        park.push({ from, to, player, key, remove: false });
      }
      if (!found.length) continue;
      if (!four) found.sort((a, b) => demand[a]! - demand[b]! || a - b);
      else if (this.weighted) found.sort((a, b) => a - b);
      for (const [j, base] of found.entries()) {
        if (!four && j >= 64) break;
        const to = w.start.boxes[base]!;
        const separated = this.sinkOK(from, to);
        const ok =
          separated && (!this.matching || (check ??= reserve(choices, this.reach.length)).allowed(i, base));
        if (log && this.expanded < 3)
          log.debug?.(`  cand box ${w.labels[from]} to ${w.labels[to]} sep ${separated} ok ${ok}`);
        if (!separated) {
          this.count('separation');
          continue;
        }
        if (!ok) {
          this.count('match');
          continue;
        }
        const player = this.cuts.anchors[n.player]!;
        const key = this.priority(boxes.length - 1, this.cuts.components, count, dist);
        remove.push({ from, to, player, key, remove: true });
        if (!four || !cfg['plan4-multisink']) break;
      }
    }
    this.order(n, remove, park, area, mask);
    this.retained += n.choices.length;
    if (!this.t.onChoice) compactOffers(n);
    this.offerStorage += offerBytes(n);
    this.expanded++;
    this.enqueue(n);
  }
  protected enqueue(n: Layout) {
    const m = offerAt(n, n.next);
    if (!m) return;
    const key = this.single ? '*' : (this.cfg['plan4-bestpast'] ? n.past : n.key).slice(0, 3).join(',');
    let q = this.cell.get(key);
    if (!q) {
      q = new LexQueue();
      this.queues.push(q);
      this.cell.set(key, q);
      if (this.four && this.cfg['plan4-newcell']) this.rr = this.queues.length - 1;
    }
    const rank = this.weighted ? n.weight + Number(n.next >= n.preferred) : 0;
    q.push(n, [rank, ...m.key]);
  }
  private take() {
    const best = this.best!;
    if (this.iteration++ & 1 && !this.single) {
      const q = this.cell.get(best.key.slice(0, 3).join(','));
      if (q?.size) return q.pop();
    }
    const size = this.queues.length;
    for (let k = 0; k < size; k++) {
      const i = (this.rr + k) % size,
        q = this.queues[i]!;
      if (q.size) {
        this.rr = i + 1;
        return q.pop();
      }
    }
  }
  private insert(
    boxes: number[],
    player: number,
    free: number[],
    key: Priority,
    parent?: Layout,
    via?: Proposal,
    weight = 0,
  ) {
    const identity = layoutKey({ boxes, player }, free);
    const seen = this.visited.has(identity);
    if (this.four && parent && via)
      this.t.planLog?.pick(this, this.best!, parent, via, weight, seen ? -1 : this.visited.size);
    if (seen) return;
    const id = this.visited.size;
    this.visited.add(identity);
    const past = parent && compare(parent.past, key) < 0 ? parent.past : key;
    const n: Layout = {
      id,
      boxes,
      player,
      free,
      key,
      past,
      parent,
      via,
      weight,
      next: 0,
      preferred: 0,
      choices: [],
    };
    this.t.onLayout?.(n);
    if (!this.best || compare(key, this.best.key) < 0) this.best = n;
    if (this.complete(n)) {
      this.best = n;
      this.done = true;
    } else this.expand(n);
    return n;
  }
  start() {
    if (this.started) return;
    this.started = true;
    const { w } = this,
      free = w.start.boxes.map((_, i) => i);
    if (this.matching)
      this.matching = reserve(
        w.goals.map((g) => free.filter((i) => this.reach[i]![g]! >= 0)),
        free.length,
      ).exact;
    const key = this.priority(
      w.goals.length,
      1,
      w.goals.length,
      w.goals.reduce((d, p) => d + this.dist[p]!, 0),
    );
    for (const player of w.regions(w.goals)) {
      this.insert(w.goals, player, free, key);
      if (this.done) break;
    }
    if (!this.best) this.exhausted = true;
  }
  get bytes() {
    return (
      this.cuts.bytes +
      this.offerStorage +
      this.visited.size * (440 + 24 * this.w.goals.length) +
      this.reach.length * this.w.size * 4
    );
  }
  get active() {
    return !this.done && !this.exhausted && this.expanded < this.limit;
  }
  step(count = Infinity) {
    this.start();
    const end = this.expanded + count;
    while (this.active && this.expanded < end && !this.stopped()) {
      if (this.bytes > (this.t.maxBytes ?? Infinity)) {
        this.exhausted = true;
        this.count('memory');
        break;
      }
      const n = this.take();
      if (!n) {
        this.exhausted = true;
        break;
      }
      const weight = this.weighted ? n.weight + Number(n.next >= n.preferred) : 0;
      const m = offerAt(n, n.next++)!;
      this.t.onChoice?.(n, m);
      this.enqueue(n);
      if (n.next >= countOffers(n)) {
        this.retained -= countOffers(n);
        this.offerStorage -= offerBytes(n);
        n.choices = [];
        n.buffer = undefined;
      }
      if (this.reject(n, m)) continue;
      const free = m.remove ? n.free.filter((i) => i !== this.baseAt[m.to]) : n.free;
      const boxes = m.remove
        ? n.boxes.filter((b) => b !== m.from)
        : n.boxes.map((b) => (b === m.from ? m.to : b));
      if (this.insert(boxes, m.player, free, m.key, n, m, weight)) this.failures = 0;
      else {
        this.count('duplicates');
        if (++this.failures >= 10000 && this.four) this.exhausted = true;
      }
    }
    return this;
  }
  plan(best = this.best) {
    if (!best) return;
    const operations: Extraction[] = [];
    let root = best;
    while (root.parent) {
      operations.push(root.via!);
      root = root.parent;
    }
    const out = fromExtractions(this.w, root.player, operations.reverse(), this.expanded, true);
    out.order = out.events(true, this.t.goalOrder ? 2 : 1);
    out.complete = this.complete(best);
    return out;
  }
}
export function v2(w: World, cfg: Resolved, t: BaseOptions = {}) {
  return new BaseSearch(w, cfg, t).step().plan();
}
