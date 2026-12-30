import { Walk, type World } from './world.ts';
import { Sides, relaxedDistances, exactDistances } from './distances.ts';

export function stepsFrom(w: World, seeds: readonly number[], obstacles?: Uint8Array) {
  const d = new Int32Array(w.size).fill(-1);
  const q = seeds.slice();
  for (const p of seeds) d[p] = 0;
  for (const p of q)
    for (let j = 0; j < w.degree; j++) {
      const x = w.next(p, j);
      if (x >= 0 && !obstacles?.[x] && d[x]! < 0) {
        q.push(x);
        d[x] = d[p]! + 1;
      }
    }
  return d;
}

/** Rooms are connected patches of adjacent four-cycles. A site shared
 * by two rooms remains a transition cell. On a graph lacking patches
 * all connectivity is accounted for by raw operator components. */
export class Rooms {
  readonly w: World;
  readonly labels: Int32Array;
  readonly groups: number[][] = [];
  readonly adjacent: Set<number>[] = [];
  private readonly distances = new Map<number, Int32Array>();
  constructor(w: World) {
    this.w = w;
    this.labels = new Int32Array(w.size).fill(-1);
    const axes = w.opposite.map((_, d) => d).filter((d) => d > w.opposite[d]!);
    for (const a of axes)
      for (const b of axes)
        if (a < b) {
          const corners = new Map<number, number[]>();
          for (const p of w.cells) {
            const x = w.next(p, a),
              y = w.next(p, b),
              z = w.next(x, b);
            if (z < 0 || z !== w.next(y, a) || new Set([p, x, y, z]).size !== 4) continue;
            corners.set(p, [p, x, y, z]);
          }
          const seen = new Set<number>();
          for (const root of corners.keys()) {
            if (seen.has(root)) continue;
            const squares = [root];
            seen.add(root);
            for (const p of squares)
              for (const q of [w.next(p, a), w.next(p, b), w.back(p, a), w.back(p, b)]) {
                if (corners.has(q) && !seen.has(q)) {
                  seen.add(q);
                  squares.push(q);
                }
              }
            if (squares.length < 2) continue;
            const id = this.groups.length;
            this.groups.push([]);
            for (const p of squares)
              for (const q of corners.get(p)!) {
                if (this.labels[q] === -1) this.labels[q] = id;
                else if (this.labels[q] !== id) this.labels[q] = -2;
              }
          }
        }
    for (const p of w.cells) if (this.labels[p]! >= 0) this.groups[this.labels[p]!]!.push(p);
    const empty = new Uint8Array(w.size);
    for (const [i, cells] of this.groups.entries()) {
      this.adjacent.push(
        cells.length ? this.touches(i, cells[0]!, empty, false, new Uint8Array(w.size)) : new Set<number>(),
      );
    }
  }
  distance(a: number, b: number) {
    let row = this.distances.get(a);
    if (!row) {
      if (this.distances.size * this.w.size > 2097152) this.distances.clear();
      this.distances.set(a, (row = stepsFrom(this.w, [a])));
    }
    return row[b]!;
  }
  private touches(id: number, root: number, occ: Uint8Array, includeOccupied: boolean, seen: Uint8Array) {
    const q = [root],
      touch = new Set<number>();
    seen[root] = 1;
    for (const p of q)
      for (let d = 0; d < this.w.degree; d++) {
        const x = this.w.next(p, d);
        if (x < 0 || seen[x] || (!includeOccupied && occ[x])) continue;
        const room = this.labels[x]!;
        if (room >= 0 && room !== id) touch.add(room);
        else if (!occ[x]) {
          seen[x] = 1;
          q.push(x);
        }
      }
    return touch;
  }
  score(occ: Uint8Array, festival = false, includeOccupied = true) {
    const n = this.groups.length;
    if (n < 2) return 0;
    const lost = new Set<number>();
    let count = 0;
    for (const [i, group] of this.groups.entries()) {
      const seen = new Uint8Array(this.w.size),
        edges = this.adjacent[i]!;
      const audit = (touched: Set<number>) => {
        for (const j of edges)
          if (!touched.has(j)) {
            if (festival) lost.add(Math.min(i, j) * n + Math.max(i, j));
            else count++;
          }
      };
      let covered = false;
      for (const p of group) {
        if (occ[p] || seen[p]) continue;
        covered = true;
        audit(this.touches(i, p, occ, festival && includeOccupied, seen));
      }
      if (!covered) audit(new Set());
    }
    return festival ? lost.size : count;
  }
  target(goal: number) {
    const w = this.w;
    const blocked = w.goals.filter((g) => g !== goal),
      sides = new Sides(w, blocked);
    const inside = new Uint8Array(w.size);
    inside[goal] = 1;
    for (const x of sides.routes(goal, undefined, true)) inside[x.site] = 1;
    return inside;
  }
  basin(limit = Infinity) {
    if (!this.groups.length) return;
    let best: { goal: number; sink: number; inside: Uint8Array } | undefined;
    let most = -1,
      biggest = -1;
    const w = this.w;
    for (const g of w.goals) {
      if (performance.now() > limit) break;
      const inside = this.target(g);
      const count = w.start.boxes.filter((x) => inside[x]).length;
      let n = 0,
        room = -1;
      for (const [r, cells] of this.groups.entries()) {
        const size = cells.reduce((k, x) => k + inside[x]!, 0);
        if (size > n) {
          room = r;
          n = size;
        }
      }
      if (room >= 0 && (count > most || (count === most && n > biggest))) {
        most = count;
        biggest = n;
        best = { goal: g, sink: room, inside };
      }
    }
    if (best) {
      const { inside } = best;
      return {
        ...best,
        distance: stepsFrom(
          w,
          w.cells.filter((x) => inside[x]),
        ),
      };
    }
  }
}

/** An obstruction is a hotspot if some other item loses access to a
 * destination. Build one relation per blocker, optionally preserving the
 * operator's side, and update a neighbour using only the changed row/column. */
export class Hotspots {
  private readonly w: World;
  private readonly pull: boolean;
  private readonly exact: boolean;
  private readonly skipGoals: boolean;
  private readonly base: Int32Array[];
  private readonly rows = new Map<number, Uint8Array>();
  constructor(w: World, pull: boolean, aware = false, goalFree = false, base?: Int32Array[]) {
    this.w = w;
    this.pull = pull;
    this.exact = aware;
    this.skipGoals = goalFree || aware;
    const sides = aware ? new Sides(w) : undefined;
    this.base =
      base ??
      w.goals.map((g) =>
        aware ? exactDistances(w, [g], !pull, undefined, sides) : relaxedDistances(w, [g], !pull),
      );
  }
  row(p: number) {
    const old = this.rows.get(p);
    if (old) return old;
    const w = this.w,
      out = new Uint8Array(w.size);
    if (!this.skipGoals || !w.goal[p]) {
      const block = w.mask([p]),
        sides = this.exact ? new Sides(w, [p]) : undefined;
      for (const [j, g] of w.goals.entries()) {
        const base = this.base[j]!;
        const d =
          g === p
            ? undefined
            : sides
              ? exactDistances(w, [g], !this.pull, undefined, sides)
              : relaxedDistances(w, [g], !this.pull, block);
        for (const x of w.cells)
          if (x !== p && (!this.skipGoals || !w.goal[x]) && base[x]! >= 0 && (!d || d[x]! < 0)) out[x] = 1;
      }
    }
    this.rows.set(p, out);
    return out;
  }
  counts(boxes: number[]) {
    return boxes.map((b) => {
      const row = this.row(b);
      return boxes.reduce((n, p) => n + row[p]!, 0);
    });
  }
  after(boxes: number[], counts: number[], i: number, t: number) {
    let count = 0,
      own = 0;
    const row = this.row(t),
      from = boxes[i]!;
    for (const [j, x] of boxes.entries())
      if (i !== j) {
        const other = this.row(x);
        if (counts[j]! - other[from]! + other[t]! > 0) count++;
        own += row[x]!;
      }
    return count + Number(own > 0);
  }
}

export function regions(w: World, occ: Uint8Array, ignore?: Uint8Array) {
  const seen = occ.slice(),
    walk = new Walk(w);
  let n = 0;
  for (const p of w.cells)
    if (!seen[p]) {
      walk.visit(p, seen);
      let relevant = false;
      for (let i = 0; i < walk.count; i++) {
        const site = walk.queue[i]!;
        seen[site] = 1;
        if (!ignore?.[site]) relevant = true;
      }
      if (relevant) n++;
    }
  return n;
}
