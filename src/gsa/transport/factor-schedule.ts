import type { State } from '../push-step.ts';
import type { Checkpoint } from '../search-coordinator.ts';
import { relaxedDistances } from './distances.ts';
import type { End, Run } from './run.ts';
import { ordered, Walk, type Shift, type World } from './world.ts';

export interface Component {
  cells: number[];
  boxes: number[];
  goals: number[];
  key: string;
  free: boolean;
}

export function component(cells: number[], boxes: number[], goals: number[], limit: number): Component {
  const k = boxes.length;
  let ways = 1;
  for (let i = 1; i <= k && ways <= limit; i++) ways = (ways * (cells.length - i + 1)) / i;
  return { cells, boxes, goals, key: boxes.join(','), free: ways <= limit };
}

/** Connected components of the undirected relaxation of feasible cargo motion.
 * Operators can walk across these boundaries, which is why scheduling is necessary. */
export function boxComponents(w: World, limit = 300) {
  const dist = relaxedDistances(w, w.goals, true);
  const root = Int32Array.from(dist, (_, p) => p);
  function find(x: number) {
    while (root[x] !== x) {
      root[x] = root[root[x]!]!;
      x = root[x]!;
    }
    return x;
  }
  for (const p of w.cells) {
    if (dist[p]! < 0) continue;
    for (let d = 0; d < w.degree; d++) {
      const q = w.next(p, d);
      if (q >= 0 && dist[q]! >= 0 && w.back(p, d) >= 0) root[find(q)] = find(p);
    }
  }
  const sets = new Map<number, number[]>(),
    start = w.mask(w.start.boxes);
  for (const p of w.cells)
    if (dist[p]! >= 0) {
      const r = find(p);
      if (!sets.has(r)) sets.set(r, []);
      sets.get(r)!.push(p);
    }
  const active: Component[] = [],
    trivial: Component[] = [];
  for (const cells of sets.values()) {
    const group = component(
      cells,
      cells.filter((p) => start[p]),
      cells.filter((p) => w.goal[p]),
      limit,
    );
    if (group.boxes.length) (group.key === group.goals.join(',') ? trivial : active).push(group);
  }
  return { active, trivial };
}

export interface Script {
  moves: Shift[];
  positions: number[][];
}
export function script(w: World, boxes: number[], moves: Shift[]): Script {
  const positions = [ordered(boxes)];
  for (const { from, dir } of moves) {
    const next = positions.at(-1)!.slice(),
      i = next.indexOf(from),
      target = w.next(from, dir);
    if (i < 0 || target < 0 || next.includes(target)) throw Error('Invalid projected transfer');
    next[i] = target;
    positions.push(ordered(next));
  }
  return { moves, positions };
}

export function groupDone(g: Component, occupied: Uint8Array) {
  return g.goals.every((p) => occupied[p]);
}
export function curBoxes(g: Component, occupied: Uint8Array) {
  return g.cells.filter((p) => occupied[p]);
}
function preferences(fixed: number[]) {
  const result: number[][] = [];
  if (fixed.length > 4) return fixed.map((_, i) => fixed.slice(i).concat(fixed.slice(0, i)));
  function permute(i: number) {
    if (i === fixed.length) result.push(fixed.slice());
    for (let j = i; j < fixed.length; j++) {
      const a = fixed[i]!,
        b = fixed[j]!;
      fixed[i] = b;
      fixed[j] = a;
      permute(i + 1);
      fixed[i] = a;
      fixed[j] = b;
    }
  }
  permute(0);
  return result;
}
interface Slot {
  group: Component;
  plan?: Script;
  sites: Set<number>;
  rank: number;
}
interface Node {
  player: number;
  prev?: Node;
  step?: Shift;
  last: number;
  // A fixed script needs only one integer. Free components retain sorted positions.
  values: (number | number[])[];
}
interface Candidate {
  slot: number;
  step: Shift;
  priority: number;
}
interface Path {
  complete: boolean;
  moves: Shift[];
  end: Node;
  stop?: End;
}

function* weave(
  run: Run,
  slots: Slot[],
  start: Node,
  stationary: Uint8Array,
  cap: number,
  held: number,
): Generator<Checkpoint<Shift>, Path, void> {
  const w = run.w,
    occupied = stationary.slice(),
    reach = new Walk(w),
    next = new Walk(w);
  const stack: Node[] = [start],
    visited = new Set<string>();
  const key = (n: Node) => n.player + '/' + n.values.join('/');
  visited.add(key(start));
  let best = -1,
    tip = start,
    expanded = 0;
  const candidates: Candidate[] = [];
  const cost = 200 + slots.reduce((k, s) => k + (s.plan ? 24 : 64 + s.group.boxes.length * 16), 0);
  function trace(complete: boolean, stop?: End) {
    const moves: Shift[] = [];
    for (let n = tip; n.prev; n = n.prev) moves.push(n.step!);
    run.count('scheduled', expanded);
    return { complete, moves: moves.reverse(), end: tip, stop };
  }
  while (stack.length && expanded < cap) {
    if (!(expanded % 256)) {
      const stop = yield* run.checkpoint(held + visited.size * cost, 1 << 20);
      if (stop) return trace(false, stop);
    }
    const node = stack.pop()!;
    expanded++;
    occupied.set(stationary);
    let score = 0,
      done = true;
    for (const [i, s] of slots.entries()) {
      const v = node.values[i]!;
      if (typeof v === 'number') {
        score += v;
        if (v !== s.plan!.moves.length) done = false;
        for (const p of s.plan!.positions[v]!) occupied[p] = 1;
      } else
        for (const p of v) {
          occupied[p] = 1;
          if (w.goal[p]) score++;
          else done = false;
        }
    }
    if (score > best) {
      tip = node;
      best = score;
    }
    if (done) {
      tip = node;
      return trace(true);
    }
    reach.visit(node.player, occupied);
    candidates.length = 0;
    for (const [i, s] of slots.entries()) {
      const v = node.values[i]!;
      if (typeof v === 'number') {
        const step = s.plan!.moves[v];
        if (step && reach.has(w.back(step.from, step.dir)) && !occupied[w.next(step.from, step.dir)]) {
          candidates.push({
            slot: i,
            step,
            priority: 1 + 0.01 * (slots.length - s.rank) + Number(i === node.last),
          });
        }
      } else if (!v.every((p) => w.goal[p])) {
        for (const from of v)
          for (let dir = 0; dir < w.degree; dir++) {
            const q = w.next(from, dir);
            if (s.sites.has(q) && !occupied[q] && reach.has(w.back(from, dir)))
              candidates.push({ slot: i, step: { from, dir }, priority: w.goal[q] && !w.goal[from] ? 3 : 0 });
          }
      }
    }
    candidates.sort((a, b) => a.priority - b.priority);
    for (const { slot, step } of candidates) {
      const from = step.from,
        q = w.next(from, step.dir),
        values = node.values.slice(),
        v = values[slot]!;
      values[slot] = typeof v === 'number' ? v + 1 : ordered(v.map((p) => (p === from ? q : p)));
      occupied[from] = 0;
      occupied[q] = 1;
      const child: Node = { prev: node, player: next.visit(from, occupied).anchor, values, last: slot, step };
      occupied[from] = 1;
      occupied[q] = 0;
      const k = key(child);
      if (!visited.has(k)) {
        visited.add(k);
        stack.push(child);
      }
    }
  }
  return trace(false);
}

/** Run the best interleaving to a complete solution or a reachable prefix.
 * Consumed script entries must never be reconsidered after a repair. */
export function* schedule(
  run: Run,
  state: State,
  active: Component[],
  trivial: Component[],
  live: Map<string, Script>,
  held = 0,
) {
  const w = run.w,
    occ = w.mask(state.boxes),
    stationary = occ.slice(),
    slots: Slot[] = [],
    fixed: number[] = [];
  const start: Node = { player: w.walk(state).anchor, values: [], last: -1 };
  let needed = false;
  for (const g of [...active.filter((g) => !groupDone(g, occ)), ...trivial.filter((g) => g.free)]) {
    const plan = live.get(g.key);
    if (!plan && !g.free) continue;
    if (plan) fixed.push(slots.length);
    slots.push({ group: g, plan, sites: new Set(g.cells), rank: 0 });
    start.values.push(plan ? 0 : curBoxes(g, occ));
    for (const p of g.cells) stationary[p] = 0;
    if (plan || !groupDone(g, occ)) needed = true;
  }
  if (!needed) return { moves: [] as Shift[], complete: false, stop: undefined };
  const prefs = preferences(
    fixed.sort((i, j) => slots[i]!.plan!.moves.length - slots[j]!.plan!.moves.length),
  );
  let best: Path | undefined;
  for (const pref of prefs) {
    for (const [rank, i] of pref.entries()) slots[i]!.rank = rank;
    const path = yield* weave(
      run,
      slots,
      start,
      stationary,
      Math.max(20000, Math.floor(run.cfg['factor-sched'] / prefs.length)),
      held,
    );
    if (path.stop) return path;
    if (!best || path.complete || path.moves.length > best.moves.length) best = path;
    if (path.complete) break;
  }
  for (const [i, s] of slots.entries()) {
    const j = best!.end.values[i]!;
    if (typeof j !== 'number') continue;
    const { moves, positions } = s.plan!;
    if (j >= moves.length) live.delete(s.group.key);
    else if (j > 0) live.set(s.group.key, { moves: moves.slice(j), positions: positions.slice(j) });
  }
  return best!;
}
