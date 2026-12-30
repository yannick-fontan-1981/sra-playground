import { Walk, World } from './world.ts';
import { Sides } from './distances.ts';

/** Geometry is optional. The neighbourhood on a general graph is measured
 * in hops. Square and diagonal rules need a checked rectangular embedding. */
export class Geometry {
  readonly w: World;
  readonly axes: number[];
  readonly ring: number[][];
  readonly near: number[][];
  readonly ids: Map<number, number>;
  readonly squares: number[][][];
  constructor(w: World) {
    this.w = w;
    this.axes = w.opposite
      .map((_, i) => i)
      .filter((i) => i < w.opposite[i]!)
      .reverse();
    this.ids = new Map(w.cells.map((p) => [w.labels[p]!, p]));
    this.ring = Array.from({ length: w.size }, (_, i) => this.neighbours(i, 1));
    this.near = Array.from({ length: w.size }, (_, i) => this.neighbours(i, 2));
    this.squares = Array.from({ length: w.size }, (_, p) => {
      if (!w.stride || !w.live[p]) return [];
      const base = w.labels[p]!;
      return [1, -1].flatMap((x) =>
        [w.stride!, -w.stride!].map((y) => [p, ...[x, y, x + y].map((d) => this.at(base + d))]),
      );
    });
  }
  at(label: number) {
    return this.ids.get(label) ?? -1;
  }
  neighbours(p: number, n: number) {
    const w = this.w,
      sites: number[] = [];
    if (!w.live[p]) return sites;
    if (w.stride) {
      const c = w.labels[p]!;
      for (let dy = -n; dy <= n; dy++)
        for (let dx = -n; dx <= n; dx++) {
          if (!dx && !dy) continue;
          const q = this.at(c + dy * w.stride + dx);
          if (q >= 0) sites.push(q);
        }
    } else {
      const seen = new Set([p]);
      let fringe = [p];
      for (let step = 0; step < n; step++) {
        const next: number[] = [];
        for (const x of fringe)
          for (let d = 0; d < w.degree; d++) {
            const y = w.next(x, d);
            if (y >= 0 && !seen.has(y)) {
              seen.add(y);
              next.push(y);
              sites.push(y);
            }
          }
        fringe = next;
      }
    }
    return sites;
  }
  block(occ: Uint8Array, t: number) {
    for (const group of this.squares[t]!) {
      if (group.every((x) => x < 0 || occ[x]) && group.some((x) => x >= 0 && !this.w.goal[x])) return true;
    }
    return false;
  }
  /** A diagonal of inaccessible holes. For each potential first transfer,
   * test only the interval that remains enclosed on the opposite side. */
  diagonal(occ: Uint8Array, t: number, player: number) {
    const w = this.w,
      width = w.stride;
    if (!width) return false;
    const box = (c: number) => !!occ[this.at(c)];
    const bad = (c: number) => box(c) && !w.goal[this.at(c)];
    const blocked = (c: number) => this.at(c) < 0 || box(c);
    const inner = (c: number) =>
      this.at(c) !== player &&
      !blocked(c) &&
      blocked(c - 1) &&
      blocked(c + 1) &&
      blocked(c - width) &&
      blocked(c + width);
    const tried = new Set<number>();
    for (const p of this.ring[t]!) {
      const x = w.labels[p]!;
      if (!inner(x)) continue;
      for (const side of [-1, 1]) {
        const d = width + side;
        let start = x;
        while (inner(start - d)) start -= d;
        const key = 2 * start + Number(side === 1);
        if (tried.has(key)) continue;
        tried.add(key);
        const holes: number[] = [];
        for (let c = start; holes.length <= 24 && inner(c); c += d) holes.push(c);
        if (holes.length > 24) continue;
        const n = holes.length,
          end = holes[n - 1]!;
        const capA = this.at(start - width) >= 0 || this.at(start - side) >= 0;
        const capB = this.at(end + width) >= 0 || this.at(end + side) >= 0;
        if ((capA && !blocked(start - d)) || (capB && !blocked(end + d))) continue;
        const wrong = holes.map((c) => !w.goal[this.at(c)]);
        const pair = holes.concat(end + d).map((c) => [c - width, c - side]);
        const active = pair.map((a) => a.some(box)),
          off = pair.map((a) => a.some(bad));
        const dead = Array.from({ length: n }, () => new Uint8Array(n));
        for (let span = 0; span < n; span++)
          for (let left = 0; left + span < n; left++) {
            const right = left + span;
            const a = left > 0 ? wrong[left - 1] : capA && bad(start - d);
            const b = right + 1 < n ? wrong[right + 1] : capB && bad(end + d);
            if (!a && !b && !off.slice(left, right + 2).some(Boolean)) continue;
            let canOpen = false;
            for (let i = left; i <= right && !canOpen; i++) {
              if (active[i + 1] && !(i === left ? a || off[left] || wrong[left] : dead[left]![i - 1]))
                canOpen = true;
              if (active[i] && !(i === right ? b || off[right + 1] || wrong[right] : dead[i + 1]![right]))
                canOpen = true;
            }
            dead[left]![right] = Number(!canOpen);
          }
        if (dead[0]![n - 1]) return true;
      }
    }
    return false;
  }
}

/** Single-item reachability includes the operator's side of a cut vertex.
 * The bits retain individual target identities for downstream Hall checks. */
export function sideAccess(w: World, goals: readonly number[] = w.goals, reverse = true, player?: number) {
  const sides = new Sides(w);
  const targets = new Map<number, number[]>();
  for (const [j, g] of goals.entries()) {
    for (const x of sides.routes(g, player, reverse)) {
      const key = x.site * w.size + x.anchor;
      let list = targets.get(key);
      if (!list) targets.set(key, (list = []));
      list.push(j);
    }
  }
  const empty: number[] = [];
  const choices = (p: number, at: number) => targets.get(p * w.size + sides.get(p)[at]!) ?? empty;
  // A side test only asks if the row is empty. A bulk traversal can
  // answer that for every operator position in the same component.
  // Limit the additional index to 128 KiB, keeping sparse models lazy.
  const emptySides = w.size <= 1024 ? new Array<Uint32Array | undefined>(w.size) : undefined;
  function dead(p: number, at: number) {
    if (!emptySides || at < 0 || at >= w.size) return !choices(p, at).length;
    let row = emptySides[p];
    if (!row) {
      const parts = sides.get(p);
      row = new Uint32Array(Math.ceil(w.size / 32));
      for (let i = 0; i < w.size; i++) {
        const anchor = parts[i]!;
        if (anchor < 0 || !targets.has(p * w.size + anchor)) row[i >>> 5] = row[i >>> 5]! | (1 << i);
      }
      emptySides[p] = row;
    }
    return !!(row[at >>> 5]! & (1 << at));
  }
  return { choices, dead };
}

export class Locks {
  readonly g: Geometry;
  readonly w: World;
  readonly dist: Int32Array;
  private stack: Uint8Array;
  private bad = false;
  private readonly zones = new Map<string, number[][]>();
  private readonly roots: number[];
  readonly memo: boolean;
  constructor(g: Geometry, dist: Int32Array, memo = true) {
    this.g = g;
    this.w = g.w;
    this.dist = dist;
    this.stack = new Uint8Array(this.w.size);
    this.memo = memo;
    this.roots = this.w.regions(this.w.goals);
  }
  /** Both ends of every axis are needed to initiate a transfer. An item
   * already on this recursion path cannot be the first to break a cycle. */
  frozen(occ: Uint8Array, p: number, walls?: Uint8Array): boolean {
    const w = this.w;
    this.stack[p] = 1;
    for (const d of this.g.axes) {
      // Visit the negative end (up or left in the grid embedding) first.
      // Short-circuiting picks which support contributes an off-target witness.
      const a = w.next(p, d),
        b = w.back(p, d);
      if (
        a < 0 ||
        b < 0 ||
        walls?.[a] ||
        walls?.[b] ||
        this.stack[a] ||
        this.stack[b] ||
        (this.dist[a]! < 0 && this.dist[b]! < 0)
      )
        continue;
      if ((occ[a] && this.frozen(occ, a, walls)) || (occ[b] && this.frozen(occ, b, walls))) continue;
      this.stack[p] = 0;
      return false;
    }
    this.stack[p] = 0;
    if (!w.goal[p]) this.bad = true;
    return true;
  }
  dead(occ: Uint8Array, p: number, walls?: Uint8Array) {
    this.bad = false;
    return this.frozen(occ, p, walls) && this.bad;
  }
  /** Lift a target load as soon as there is a free pull in the operator
   * component. The least fixed point is independent of removal order. */
  survivors(fixed: number[]) {
    const w = this.w,
      key = fixed.join(',');
    const old = this.zones.get(key);
    if (old) return old;
    if (fixed.length === w.goals.length) return [];
    const work = w.goals.filter((x) => !fixed.includes(x));
    const sets: number[][] = [];
    const flood = new Walk(w);
    for (const root of this.roots) {
      const used = w.goal.slice();
      let changed = true;
      while (changed) {
        changed = false;
        flood.visit(root, used);
        for (const b of work)
          if (used[b]) {
            for (let d = 0; d < w.degree; d++) {
              const p = w.next(b, d),
                q = w.next(p, d);
              if (q < 0 || !flood.has(p) || (q !== b && used[q])) continue;
              used[b] = 0;
              changed = true;
              break;
            }
          }
      }
      const remaining = work.filter((p) => used[p]);
      sets.push(remaining);
      if (!remaining.length) break;
    }
    if (this.memo) {
      if (this.zones.size >= 8192) this.zones.clear();
      this.zones.set(key, sets);
    }
    return sets;
  }
  area(occ: Uint8Array, p: number) {
    if (!this.w.goal[p] || !this.frozen(occ, p)) return false;
    const fixed = this.w.goals.filter((x) => occ[x] && this.frozen(occ, x));
    const must = this.survivors(fixed);
    return must.length > 0 && !must.some((s) => s.every((x) => occ[x]));
  }
}
