import type { World, Shift } from './world.ts';
import { Records } from './records.ts';
import { Routes, type RouteEnd } from './routes.ts';
import { canonicalKey } from './run.ts';
import type { State } from '../push-step.ts';

const costField = 0,
  toField = 1,
  depthField = 2;
export class RouteStore extends Records {
  readonly w: World;
  readonly routes: Routes;
  private readonly playback: Routes;
  readonly reverse: boolean;
  readonly dist: Int32Array;
  constructor(w: World, dist: Int32Array, reverse: boolean, extra = 0) {
    super(w, (p) => dist[p]! >= 0, true, extra + 3);
    this.w = w;
    this.routes = new Routes(w);
    this.playback = new Routes(w);
    this.dist = dist;
    this.reverse = reverse;
  }
  override get bytes() {
    return super.bytes + this.routes.bytes + this.playback.bytes;
  }
  cost(id: number) {
    return this.get(id, costField);
  }
  depth(id: number) {
    return this.get(id, depthField);
  }
  key(id: number) {
    const { boxes, player } = this.state(id);
    return canonicalKey(boxes, player);
  }
  addRoot(state: State) {
    const old = this.find(state.boxes, state.player);
    return old >= 0 ? old : this.append(-1, state.player);
  }
  /** For backward searches the saved move describes the LAST pull.
   * The actual forward pushes are recovered only for a witness. */
  store(parent: number, boxes: number[], r: RouteEnd, relax = true) {
    const old = this.find(boxes, r.anchor);
    const cost = this.cost(parent) + r.via.length;
    const action = { from: r.from, dir: r.dir };
    if (old >= 0) {
      if (relax && cost < this.cost(old)) {
        this.relink(old, parent, action);
        this.set(old, toField, r.to);
        this.set(old, costField, cost);
      }
      return -1;
    }
    const id = this.append(parent, r.anchor, action);
    this.set(id, costField, cost);
    this.set(id, toField, r.to);
    this.set(id, depthField, this.depth(parent) + 1);
    return id;
  }
  segment(id: number) {
    const { from, dir } = this.action(id),
      to = this.get(id, toField);
    const state = this.state(this.parent(id));
    for (const r of this.playback.enumerate(state, from, this.reverse, this.dist)) {
      if (r.dir === dir && r.to === to && this.player(id) === r.anchor) return r.via;
    }
    throw Error('Unreachable saved transfer');
  }
  transfers(id: number) {
    const parts: Shift[][] = [];
    for (let n = id; this.parent(n) >= 0; n = this.parent(n)) {
      if (parts.length >= this.count) throw Error('Cycle in transfer tree');
      parts.push(this.segment(n));
    }
    if (!this.reverse) parts.reverse();
    return parts.flat();
  }
}
