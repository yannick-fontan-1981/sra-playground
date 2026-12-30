import { RowReach } from './row-reach.ts';
import { Walk, type World, type Shift } from './world.ts';
import type { State } from '../push-step.ts';

export type RouteEnd = {
  from: number;
  to: number;
  dir: number;
  anchor: number;
  player: number;
  side: number;
  via: Shift[];
};

/** Enumerate all distinct (item site, operator side) endpoints in
 * shortest-transfer order. An out-and-back can change the operator side.
 * The yielded walk and occupancy are valid until the iterator advances.
 */
export class Routes {
  private readonly w: World;
  private readonly previous: Int32Array;
  private readonly posted: Uint8Array;
  private readonly queue: Int32Array;
  private readonly walk: Walk | RowReach;
  constructor(w: World, packed = true) {
    this.w = w;
    this.walk = (packed ? RowReach.create(w) : undefined) ?? new Walk(w);
    this.previous = new Int32Array(w.size * w.degree);
    this.queue = new Int32Array(this.previous.length);
    this.posted = new Uint8Array(this.previous.length);
  }
  get bytes() {
    return (
      this.previous.byteLength +
      this.queue.byteLength +
      this.posted.byteLength +
      (this.walk instanceof RowReach ? this.walk.bytes : this.w.size * 16)
    );
  }
  *enumerate(
    state: State,
    from: number,
    inverse: boolean,
    dist: Int32Array,
    area = this.w.walk(state),
    fixed = this.w.mask(state.boxes),
  ) {
    const { previous, posted, queue, walk, w } = this;
    let count = 0;
    for (let d = 0; d < w.degree; d++) {
      const stance = inverse ? w.next(from, d) : w.back(from, d);
      if (!area.has(stance)) continue;
      const target = w.next(from, d);
      if (target < 0 || fixed[target] || dist[target]! < 0) continue;
      if (inverse) {
        const after = w.next(stance, d);
        if (after < 0 || (after !== from && fixed[after])) continue;
      }
      queue[count++] = from * w.degree + d;
    }
    if (!count) return;
    const occ = fixed.slice();
    occ[from] = 0;
    previous.fill(-2);
    posted.fill(0);
    for (let i = 0; i < count; i++) previous[queue[i]!] = -1;
    if (walk instanceof RowReach) walk.prepare(occ);
    for (let head = 0; head < count; head++) {
      const k = queue[head]!,
        site = Math.floor(k / w.degree),
        dir = k % w.degree;
      const to = w.next(site, dir);
      if (to < 0 || occ[to] || dist[to]! < 0 || posted[to * w.degree + dir]) continue;
      const player = inverse ? w.next(to, dir) : site;
      if (player < 0 || occ[player]) continue;
      occ[to] = 1;
      const anchor =
        walk instanceof RowReach ? walk.visit(player, to).anchor : walk.visit(player, occ).anchor;
      let side = -1;
      for (let d = 0; d < w.degree; d++) {
        if (side < 0 && walk.has(w.back(to, d))) side = d;
        if (walk.has(inverse ? w.next(to, d) : w.back(to, d))) {
          const idx = to * w.degree + d;
          posted[idx] = 1;
          if (previous[idx] === -2) {
            previous[idx] = k;
            queue[count++] = idx;
          }
        }
      }
      const via: Shift[] = [];
      for (let j = k; j >= 0; j = previous[j]!) {
        const from = Math.floor(j / w.degree),
          d = j % w.degree;
        via.push(inverse ? { from: w.next(from, d), dir: w.opposite[d]! } : { from, dir: d });
      }
      if (!inverse) via.reverse();
      yield { from, to, dir, anchor, side, player, via, walk, occ };
      occ[to] = 0;
    }
  }
}

export function replaced(boxes: readonly number[], i: number, target: number) {
  const next = boxes.slice();
  let j = i;
  while (j > 0 && next[j - 1]! > target) {
    next[j] = next[j - 1]!;
    j--;
  }
  while (j + 1 < next.length && next[j + 1]! < target) {
    next[j] = next[j + 1]!;
    j++;
  }
  next[j] = target;
  return next;
}
