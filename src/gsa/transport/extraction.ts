import { Walk, type World } from './world.ts';
import type { State } from '../push-step.ts';
import type { SiteCuts } from './articulation.ts';

/** Side-sensitive single-item search. A planner may move an item as far
 * as a departure site, discard it, then choose any newly connected side.
 * Keeping the removal and non-removal anchors separate is essential. */
export class Extractions {
  readonly w: World;
  readonly seen: Int32Array;
  readonly q: Int32Array;
  readonly walk: Walk;
  readonly clear: Walk;
  readonly anchors: Int32Array;
  readonly fixed: Uint8Array;
  visits = 0;
  constructor(w: World) {
    this.w = w;
    this.seen = new Int32Array(w.size * w.degree);
    this.q = new Int32Array(this.seen.length);
    this.walk = new Walk(w);
    this.clear = new Walk(w);
    this.anchors = new Int32Array(w.size);
    this.fixed = new Uint8Array(w.size);
  }
  path(last: number) {
    const directions: number[] = [];
    for (let k = last; k >= 0; k = this.seen[k]!) directions.push(k % this.w.degree);
    return directions.reverse();
  }
  /** The planner needs anchors and region counts but no concrete walk.
   * The cuts are computed with this item lifted and the other ones fixed.
   * Explore the same directed ports in the same order as moves(). */
  *placements(from: number, anchor: number, cuts: SiteCuts) {
    const { w, q, seen } = this;
    const { degree, ports } = w;
    const { sides, regions } = cuts;
    seen.fill(-2);
    let length = 0;
    const add = (site: number, parent: number, player: number) => {
      const start = site * degree;
      for (let k = start; k < start + degree; k++) {
        if (seen[k] === -2 && sides[k] === player) {
          seen[k] = parent;
          q[length++] = k;
        }
      }
    };
    add(from, -1, anchor);
    for (let i = 0; i < length; i++) {
      const k = q[i]!,
        to = ports[k]!;
      const player = sides[to * degree + (k % degree)]!;
      if (player < 0) continue;
      add(to, k, player);
      yield { to, player, regions: regions[to]!, last: k };
    }
  }
  *moves(state: State, from: number, area = this.w.walk(state), blocked = this.w.mask(state.boxes)) {
    const { w, q, seen, walk } = this;
    seen.fill(-2);
    let length = 0;
    const add = (b: number, parent: number, flood: Walk) => {
      for (let d = 0; d < w.degree; d++) {
        const k = b * w.degree + d;
        if (seen[k] === -2 && flood.has(w.next(b, d))) {
          seen[k] = parent;
          q[length++] = k;
        }
      }
    };
    add(from, -1, area);
    const { fixed, clear, anchors } = this;
    fixed.set(blocked);
    fixed[from] = 0;
    anchors.fill(-1);
    for (let i = 0; i < length; i++) {
      const k = q[i]!,
        b = Math.floor(k / w.degree),
        d = k % w.degree;
      const to = w.next(b, d),
        at = w.next(to, d);
      if (at < 0 || fixed[to] || fixed[at]) continue;
      fixed[to] = 1;
      walk.visit(at, fixed);
      this.visits += walk.count;
      add(to, k, walk);
      fixed[to] = 0;
      if (anchors[at] === -1) {
        clear.visit(at, fixed);
        for (let j = 0; j < clear.count; j++) anchors[clear.queue[j]!] = clear.anchor;
      }
      yield { to, player: walk.anchor, without: anchors[at]!, side: at, last: k, walk };
    }
  }
}
