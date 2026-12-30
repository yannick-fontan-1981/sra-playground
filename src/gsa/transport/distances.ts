import { Walk, World, type Shift } from './world.ts';
import type { State } from '../push-step.ts';
import { assignmentFamily } from '../assignment-family.ts';

export function relaxedDistances(w: World, seeds: readonly number[], reverse: boolean, blocked?: Uint8Array) {
  const d = new Int32Array(w.size).fill(-1),
    q: number[] = [];
  for (const p of seeds)
    if (!blocked?.[p] && w.live[p] && d[p] === -1) {
      q.push(p);
      d[p] = 0;
    }
  for (const p of q) {
    for (let j = 0; j < w.degree; j++) {
      const t = w.next(p, j),
        stand = reverse ? w.next(t, j) : w.back(p, j);
      if (t < 0 || stand < 0 || blocked?.[t] || blocked?.[stand] || d[t] !== -1) continue;
      d[t] = d[p]! + 1;
      q.push(t);
    }
  }
  return d;
}

/** Components when one additional site is occupied. Shared by every root
 * of a single-item flood. The fixed obstacles belong to this instance.
 */
export class Sides {
  private readonly w: World;
  private readonly fixed: Uint8Array;
  private readonly walk: Walk;
  private readonly limit: number;
  private readonly rows = new Map<number, Int32Array>();
  constructor(w: World, obstacles: readonly number[] = [], bytes = 8 << 20) {
    this.w = w;
    this.fixed = w.mask(obstacles);
    this.walk = new Walk(w);
    this.limit = Math.max(1, Math.floor(bytes / (4 * w.size)));
  }
  get(p: number) {
    const old = this.rows.get(p);
    if (old) return old;
    const labels = new Int32Array(this.w.size).fill(-1);
    const used = this.fixed.slice();
    used[p] = 1;
    for (const seed of this.w.cells)
      if (!used[seed]) {
        this.walk.visit(seed, used);
        for (let i = 0; i < this.walk.count; i++) {
          const x = this.walk.queue[i]!;
          labels[x] = seed;
          used[x] = 1;
        }
      }
    if (this.rows.size >= this.limit) this.rows.delete(this.rows.keys().next().value!);
    this.rows.set(p, labels);
    return labels;
  }
  anchors(p: number) {
    const distinct = new Set(this.get(p));
    distinct.delete(-1);
    return [...distinct];
  }
  /** Keep the operator component between moves, including after turns.
   * reserveSource leaves the original site closed after departure. */
  *routes(
    p: number,
    player: number | undefined,
    reverse: boolean,
    legal?: (x: number) => boolean,
    reserveSource = false,
    prior?: readonly { site: number; anchor: number }[],
  ) {
    const w = this.w;
    type Entry = {
      site: number;
      anchor: number;
      parent?: Entry;
      action?: Shift;
      distance: number;
      player: number;
    };
    const todo: Entry[] = [],
      visited = new Set<number>();
    const add = (x: number, stance: number, via?: Entry, a?: Shift) => {
      const anchor = this.get(x)[stance]!;
      if (anchor < 0) return;
      const key = x * w.size + anchor;
      if (visited.has(key)) return;
      visited.add(key);
      todo.push({
        site: x,
        anchor,
        parent: via,
        action: a,
        distance: via ? via.distance + 1 : 0,
        player: stance,
      });
    };
    if (player === undefined) for (const at of this.anchors(p)) add(p, at);
    else add(p, player);
    // A previously reached side stays reachable when the fixed set
    // shrinks. Callers supplying seeds need membership only.
    if (prior)
      for (const { site, anchor } of prior) if (!this.fixed[site] && !this.fixed[anchor]) add(site, anchor);
    for (const n of todo) {
      yield n;
      const sides = this.get(n.site);
      for (let d = 0; d < w.degree; d++) {
        const x = w.next(n.site, d);
        if (x < 0 || this.fixed[x] || (reserveSource && x === p) || (legal && !legal(x))) continue;
        if (reverse) {
          const stop = w.next(x, d);
          if (stop < 0 || this.fixed[stop] || sides[x] !== n.anchor) continue;
          add(x, stop, n, { from: x, dir: w.opposite[d]! });
        } else if (sides[w.back(n.site, d)] === n.anchor) {
          add(x, n.site, n, { from: n.site, dir: d });
        }
      }
    }
  }
}

type Hop = { parent?: Hop; action?: Shift };
export function movesFor(h: Hop, reverse: boolean) {
  const moves: Shift[] = [];
  for (let n: Hop | undefined = h; n?.action; n = n.parent) moves.push(n.action);
  return reverse ? moves : moves.reverse();
}

export function exactDistances(
  w: World,
  sites: readonly number[],
  reverse: boolean,
  player?: number,
  sides = new Sides(w),
  reachable?: ReadonlySet<number>,
) {
  const dist = new Int32Array(w.size).fill(-1);
  for (const p of sites)
    for (const v of sides.routes(p, player, reverse)) {
      if (reachable && !reachable.has(v.site * w.size + v.anchor)) continue;
      if (dist[v.site] === -1 || v.distance < dist[v.site]!) dist[v.site] = v.distance;
    }
  return dist;
}

/** A forward search can only visit an item from a side reachable from
 * one of the initial items. With all other items removed, this set is
 * closed under pushes. Intersect the inverse flood before minimizing
 * over sides. A packing planner starting at an arbitrary placement
 * still needs the unrestricted distances. */
export function forwardAssignment(w: World, targets: readonly number[], exact: boolean) {
  if (!exact || !w.start.boxes.length) return assignment(w, targets, true);
  const { boxes, player } = w.start;
  const sides = new Sides(w);
  const reachable = new Set<number>();
  const seeds = boxes.slice(1).map((site) => ({ site, anchor: player }));
  for (const v of sides.routes(boxes[0]!, player, false, undefined, false, seeds))
    reachable.add(v.site * w.size + v.anchor);
  const maps = targets.map((p) => exactDistances(w, [p], true, undefined, sides, reachable));
  return assignmentFromMaps(w, targets, maps);
}

/** Maximum matching, including a Hall witness when matching fails.
 * Column labels are compact indices, not positions. */
export function match(choices: readonly (readonly number[])[], columns: number) {
  const rowOf = new Int32Array(columns).fill(-1),
    slotOf = new Int32Array(choices.length).fill(-1);
  const seen = new Uint32Array(columns);
  let size = 0;
  function assign(i: number, stamp: number): boolean {
    for (const j of choices[i]!) {
      if (seen[j] === stamp) continue;
      seen[j] = stamp;
      const other = rowOf[j]!;
      if (other >= 0 && !assign(other, stamp)) continue;
      rowOf[j] = i;
      slotOf[i] = j;
      return true;
    }
    return false;
  }
  for (let i = 0; i < choices.length; i++) if (assign(i, i + 1)) size++;
  function witness() {
    const rows = new Set<number>(),
      slots = new Set<number>();
    for (let i = 0; i < choices.length; i++) if (slotOf[i] === -1) rows.add(i);
    for (const i of rows)
      for (const j of choices[i]!) {
        slots.add(j);
        if (rowOf[j]! >= 0) rows.add(rowOf[j]!);
      }
    return { rows: [...rows], slots: [...slots] };
  }
  return { size, slotOf, rowOf, witness };
}

export function assignment(
  w: World,
  targets: readonly number[],
  towards: boolean,
  accurate = false,
  stance?: number,
) {
  const sides = accurate ? new Sides(w) : undefined;
  const maps = targets.map((t) =>
    sides ? exactDistances(w, [t], towards, stance, sides) : relaxedDistances(w, [t], towards),
  );
  return assignmentFromMaps(w, targets, maps);
}

function assignmentFromMaps(w: World, targets: readonly number[], maps: Int32Array[]) {
  const choices = Array.from({ length: w.size }, (_, x) =>
    maps.map((_, i) => i).filter((i) => maps[i]![x]! >= 0),
  );
  const nearest = Int32Array.from(choices, (a, x) =>
    a.length ? Math.min(...a.map((j) => maps[j]![x]!)) : -1,
  );
  // Cost searches scan destinations for a fixed site. Transpose on the
  // first matching query only. Each direction owns its own table, so a
  // dive can alternate between two objectives without rebuilding either.
  const width = maps.length;
  let rows: Int32Array | undefined;
  function costs(p: number, j: number) {
    const d = rows![p * width + j]!;
    return d < 0 ? Infinity : d;
  }
  const taken = w.mask(targets);
  function family(boxes: readonly number[]) {
    if (!rows) {
      rows = new Int32Array(w.size * width);
      for (let j = 0; j < width; j++) {
        const column = maps[j]!;
        for (let p = 0; p < w.size; p++) rows[p * width + j] = column[p]!;
      }
    }
    return assignmentFamily(boxes, costs);
  }
  function freeCost(p: number, occ: Uint8Array, missing = 4096) {
    if (taken[p]) return 0;
    let v = Infinity;
    for (const i of choices[p]!) if (!occ[targets[i]!]) v = Math.min(v, maps[i]![p]!);
    return Number.isFinite(v) ? v : missing;
  }
  function feasible(boxes: readonly number[]) {
    return (
      match(
        boxes.map((p) => choices[p]!),
        targets.length,
      ).size === boxes.length
    );
  }
  function inherited(before: number, after: number) {
    const cols = choices[after]!;
    return choices[before]!.every((j) => cols.includes(j));
  }
  return {
    maps,
    choices,
    nearest,
    taken,
    freeCost,
    feasible,
    inherited,
    family,
    get transposeBytes() {
      return rows?.byteLength ?? 0;
    },
  };
}

export function movable(w: World, state: State, inverse: boolean, dist?: Int32Array) {
  return [...w.steps(state, inverse)].filter((e) => !dist || dist[e.state.boxes[e.index]!]! >= 0);
}
