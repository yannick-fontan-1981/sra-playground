import { RowReach } from './row-reach.ts';
import { PackedProbe, RowProbe } from './packed-region.ts';
import type { State } from '../push-step.ts';
import type { ProofTable } from '../deadlock-proofs.ts';
import { Walk, ordered, type World } from './world.ts';
import { canonicalKey } from './run.ts';
import type { Geometry } from './geometry.ts';

export interface Probe {
  dead: boolean;
  cost: number;
  closed?: Set<string>;
}
const unknown = { dead: false, cost: 0 };
/** Remove unrelated items, keep the operator's side, and exhaust the
 * smaller problem. Cutting off at the cap supplies no negative evidence. */
export class Subsets {
  readonly w: World;
  readonly g: Geometry;
  readonly dist: Int32Array;
  readonly proofs?: ProofTable;
  private readonly area: Walk;
  private readonly arena?: PackedProbe | RowProbe;
  private readonly childReach?: RowReach;
  private readonly visit: Walk;
  private readonly used: Uint8Array;
  private readonly cache = new Map<string, number>();
  private readonly pairs = new Map<number, boolean>();
  private readonly cap: number;
  checked = 0;
  pairsTried = 0;
  pairsDead = 0;
  constructor(g: Geometry, dist: Int32Array, proofs?: ProofTable, capacity = 32768) {
    this.g = g;
    this.w = g.w;
    this.dist = dist;
    this.proofs = proofs;
    this.used = new Uint8Array(g.w.size);
    this.area = new Walk(g.w);
    this.visit = new Walk(g.w);
    this.cap = capacity;
    if (g.w.cells.length <= 64) this.arena = new PackedProbe(g.w);
    else {
      this.childReach = RowReach.create(g.w);
      if (this.childReach) this.arena = new RowProbe(g.w, this.childReach);
    }
  }
  get bytes() {
    return this.cache.size * 160 + this.pairs.size * 56 + (this.arena?.bytes ?? this.childReach?.bytes ?? 0);
  }
  search(boxes: readonly number[], player: number, limit = 1000): Probe {
    const w = this.w;
    const done = (s: State) => s.boxes.every((p) => w.goal[p]);
    const start = { boxes: ordered(boxes), player };
    if (!boxes.length || boxes.length > 8 || done(start) || boxes.includes(player)) return unknown;
    const occ = this.used,
      area = this.area,
      walk = this.visit,
      dist = this.dist;
    occ.fill(0);
    for (const p of boxes) occ[p] = 1;
    start.player = area.visit(player, occ).anchor;
    const label = (s: State) => canonicalKey(s.boxes, s.player);
    function* edges(s: State) {
      for (const m of w.steps(s)) {
        if (dist[m.state.boxes[m.index]!]! < 0) continue;
        yield { boxes: ordered(m.state.boxes), player: w.walk(m.state).anchor };
      }
    }
    const rule = 'items/' + boxes.length;
    if (this.proofs?.blocked(rule, start, label, done, edges)) return { dead: true, cost: 0 };
    this.checked++;
    if (
      this.arena &&
      limit <= 1000 &&
      Math.pow(w.cells.length, boxes.length + 1) <= Number.MAX_SAFE_INTEGER
    ) {
      const cost = this.arena.test(start.boxes, start.player, dist, limit);
      if (cost >= 0) return { dead: false, cost };
      const closed = this.proofs && this.arena.proof();
      if (closed) this.proofs!.publish(rule, closed);
      return { dead: true, cost: 0, closed };
    }
    const small = Math.pow(w.size, boxes.length + 1) <= Number.MAX_SAFE_INTEGER;
    const code = (items: number[], at: number) => {
      if (!small) return canonicalKey(items, at);
      for (let j = 0; j < items.length; j++) at = at * w.size + items[j]!;
      return at;
    };
    const seen = new Set([code(start.boxes, start.player)]);
    const todo = [start],
      depths = [0];
    for (let head = 0; head < todo.length; head++) {
      if (seen.size > limit) return unknown;
      const s = todo[head]!,
        items = s.boxes,
        depth = depths[head]! + 1;
      occ.fill(0);
      for (const p of items) occ[p] = 1;
      area.visit(s.player, occ);
      let missing = 0;
      for (const p of items) missing += 1 - w.goal[p]!;
      for (let i = 0; i < items.length; i++) {
        const p = items[i]!;
        if (this.childReach) {
          occ[p] = 0;
          this.childReach.prepare(occ);
          occ[p] = 1;
        }
        for (let d = 0; d < w.degree; d++) {
          const q = w.next(p, d);
          if (q < 0 || occ[q] || dist[q]! < 0 || !area.has(w.back(p, d))) continue;
          if (missing === 1 && !w.goal[p] && w.goal[q]) return { dead: false, cost: depth };
          occ[p] = 0;
          occ[q] = 1;
          const anchor = this.childReach ? this.childReach.visit(p, q).anchor : walk.visit(p, occ).anchor;
          occ[q] = 0;
          occ[p] = 1;
          const after = items.slice();
          let j = i;
          while (j > 0 && after[j - 1]! > q) {
            after[j] = after[j - 1]!;
            j--;
          }
          while (j + 1 < after.length && after[j + 1]! < q) {
            after[j] = after[j + 1]!;
            j++;
          }
          after[j] = q;
          const k = code(after, anchor);
          if (seen.has(k)) continue;
          seen.add(k);
          depths.push(depth);
          todo.push({ boxes: after, player: anchor });
        }
      }
    }
    const closed = todo.length <= 64 && this.proofs ? new Set(todo.map(label)) : undefined;
    if (closed) this.proofs!.publish(rule, closed);
    return { dead: true, cost: 0, closed };
  }
  pair(occ: Uint8Array, p: number, player?: number) {
    if (this.w.goal[p] || this.dist[p]! < 0) return false;
    for (const q of this.g.near[p]!) {
      if (!occ[q] || q === p) continue;
      const a = Math.min(p, q),
        b = Math.max(p, q);
      const key = (a * this.w.size + b) * (this.w.size + 1) + (player === undefined ? this.w.size : player);
      let blocked = this.pairs.get(key);
      if (blocked === undefined) {
        const roots = player === undefined ? this.w.regions([a, b]) : [player];
        blocked =
          (player === undefined ||
            this.area.visit(player, this.w.mask([a, b])).count < this.w.cells.length - 2) &&
          roots.every((root) => this.search([a, b], root, 200).dead);
        if (player === undefined) {
          this.pairsTried++;
          if (blocked) this.pairsDead++;
        }
        if (this.pairs.size >= this.cap) this.pairs.clear();
        this.pairs.set(key, blocked);
      }
      if (blocked) return true;
    }
    return false;
  }
  cluster(occ: Uint8Array, p: number, player: number, inRegion?: (x: number) => boolean) {
    const boxes = [p],
      w = this.w;
    outer: for (const x of boxes)
      for (const y of this.g.ring[x]!) {
        if (occ[y] && !boxes.includes(y)) boxes.push(y);
        if (boxes.length >= 5) break outer;
      }
    if (boxes.length < 3 || boxes.every((x) => w.goal[x])) return 0;
    if (inRegion) {
      let cut = false;
      for (const b of boxes)
        for (let d = 0; d < w.degree; d++) {
          const y = w.next(b, d);
          if (y >= 0 && !occ[y] && !inRegion(y)) cut = true;
        }
      if (!cut) return 0;
    }
    boxes.sort((a, b) => a - b);
    const key = canonicalKey(boxes, player);
    const known = this.cache.get(key);
    if (known !== undefined) return known || this.proofs?.penalty(key) || 0;
    let value = 0;
    if (this.area.visit(player, w.mask(boxes)).count < w.cells.length - boxes.length) {
      const proof = this.search(boxes, player);
      if (proof.dead) value = -1;
      else if (proof.cost > 0) {
        value = Math.max(0, proof.cost - boxes.reduce((n, x) => n + this.dist[x]!, 0));
        if (value > 0) this.proofs?.advise(key, value);
      }
    }
    if (this.cache.size >= this.cap) this.cache.clear();
    this.cache.set(key, value);
    return value;
  }
}
