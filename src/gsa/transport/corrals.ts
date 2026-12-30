import type { Region } from './row-reach.ts';
import { Walk, type World } from './world.ts';
import type { Geometry } from './geometry.ts';
import { inward } from './packing.ts';
import type { Resolved } from './options.ts';

export function components(w: World, occ: Uint8Array) {
  const labels = new Int32Array(w.size).fill(-1);
  const areas: number[][] = [],
    borders: number[][] = [];
  const mark = new Int32Array(w.size).fill(-1);
  for (const root of w.cells) {
    if (occ[root] || labels[root] !== -1) continue;
    const id = areas.length,
      area = [root],
      border: number[] = [];
    labels[root] = id;
    for (const p of area)
      for (let d = 0; d < w.degree; d++) {
        const q = w.next(p, d);
        if (q < 0) continue;
        if (occ[q]) {
          if (mark[q] !== id) {
            mark[q] = id;
            border.push(q);
          }
        } else if (labels[q] === -1) {
          labels[q] = id;
          area.push(q);
        }
      }
    areas.push(area);
    borders.push(border);
  }
  return { areas, borders, labels };
}

/** Keep the smallest unresolved component whose first entry has to
 * cross its present barrier, even when all unrelated loads are lifted. */
export function firstBarrier(
  w: World,
  occ: Uint8Array,
  walk: Walk,
  dist: Int32Array,
  parts = components(w, occ),
) {
  const { labels, areas, borders } = parts;
  const test = new Walk(w);
  let best: number[] | undefined;
  for (const [i, zone] of areas.entries()) {
    const border = borders[i]!;
    if (walk.has(zone[0]!) || !border.length || (best && border.length >= best.length)) continue;
    if (!zone.some((p) => w.goal[p]) && border.every((b) => w.goal[b])) continue;
    const barrier = w.mask(border);
    if (test.visit(walk.anchor, barrier).has(zone[0]!)) continue;
    let available = false,
      valid = true;
    outer: for (const b of border)
      for (let d = 0; d < w.degree; d++) {
        const q = w.next(b, d),
          side = w.back(b, d);
        if (q < 0 || barrier[q] || !test.has(side) || dist[q]! < 0) continue;
        if (labels[q] !== i || !walk.has(side) || occ[q]) {
          valid = false;
          break outer;
        }
        available = true;
      }
    if (available && valid) best = border;
  }
  return best;
}

/** Festival-style corral. Grow candidate components through side exits
 * until every legal transfer from the outside must enter the union. */
export function expandedBarrier(
  g: Geometry,
  occ: Uint8Array,
  reach: Walk,
  dist: Int32Array,
  parts = components(g.w, occ),
) {
  const w = g.w,
    { labels, areas } = parts,
    n = areas.length;
  if (n > 250 || n < 2) return;
  const operator = labels[reach.anchor]!;
  const component = (x: number) => (x < 0 ? -1 : labels[x]!);
  const boxes = w.cells.filter((p) => occ[p]);
  const possible = new Set<number>(),
    pairs = new Set<number>();
  for (const b of boxes)
    for (let d = 0; d < w.degree; d++) {
      const a = component(w.next(b, d)),
        z = component(w.back(b, d));
      if (a === operator && z >= 0 && z !== a) possible.add(z);
    }
  const cache = new Map<number, number[]>();
  const border = (i: number) => {
    const row = cache.get(i);
    if (row) return row;
    const found = new Set<number>();
    for (const p of areas[i]!) for (const x of g.ring[p]!) if (occ[x]) found.add(x);
    const list = [...found];
    cache.set(i, list);
    return list;
  };
  function attempt(seed: number[]) {
    const used = new Set(seed);
    const wall = new Set<number>();
    const attach = (i: number) => {
      used.add(i);
      for (const b of border(i)) wall.add(b);
    };
    for (const i of used) attach(i);
    if (!seed.some((i) => areas[i]!.some((p) => w.goal[p])) && ![...wall].some((x) => !w.goal[x])) return;
    const inside = (p: number) => used.has(component(p));
    const free = (p: number) => p >= 0 && !wall.has(p);
    for (;;) {
      let add = -1;
      nextBox: for (const b of boxes) {
        if (!wall.has(b)) continue;
        let touches = false,
          exit = false;
        for (let d = 0; d < w.degree; d++) {
          const y = w.next(b, d);
          if (inside(y)) touches = true;
          else if (free(y)) exit = true;
        }
        if (!touches || !exit) continue;
        for (let d = 0; d < w.degree; d++) {
          const p = w.next(b, d),
            q = w.back(b, d);
          if (!free(p) || !free(q) || inside(p) || dist[q]! < 0) continue;
          const c = component(inside(q) ? p : q);
          if (c >= 0 && c !== operator && !used.has(c)) {
            add = c;
            break nextBox;
          }
        }
      }
      if (add < 0) break;
      attach(add);
    }
    const candidates = new Set<number>();
    for (const b of wall)
      for (let d = 0; d < w.degree; d++) {
        const p = w.next(b, d),
          q = w.back(b, d);
        if (!free(p) || !free(q) || inside(p) || dist[q]! < 0) continue;
        if (!inside(q) || !reach.has(p)) return;
        candidates.add(b);
      }
    if (candidates.size) return [...candidates];
  }
  for (let i = 0; i < n; i++)
    if (possible.has(i)) {
      const result = attempt([i]);
      if (result) return result;
    }
  for (const b of boxes) {
    const sides = new Set<number>();
    for (let d = 0; d < w.degree; d++) {
      const c = component(w.next(b, d));
      if (c >= 0 && c !== operator) sides.add(c);
    }
    for (const x of sides)
      for (const y of sides) if (x < y && (possible.has(x) || possible.has(y))) pairs.add(n * x + y);
  }
  for (const id of [...pairs].sort((x, y) => x - y)) {
    const result = attempt([Math.floor(id / n), id % n]);
    if (result) return result;
  }
}

export function selectBarrier(
  g: Geometry,
  occ: Uint8Array,
  reach: Walk,
  dist: Int32Array,
  cfg: Resolved,
  hf: boolean,
  note?: (kind: string) => void,
) {
  if (hf && cfg['hub-nocorral']) return;
  if (hf && cfg['hf-fest-corral']) {
    note?.('corral-fest');
    return expandedBarrier(g, occ, reach, dist);
  }
  if (cfg['corral-frontier']) {
    const barrier = firstBarrier(g.w, occ, reach, dist);
    if (barrier) {
      note?.('corral-frontier');
      return barrier;
    }
  }
  note?.('corral-pi');
  return inward(g.w, occ, reach, (p) => dist[p]! >= 0);
}

/** A saturated bottleneck is irreversible only if there is no route
 * around it. A chain has two ports, which must be opposites throughout. */
export function cutCorridors(w: World) {
  const dir = new Int32Array(w.size).fill(-1);
  for (const p of w.cells) {
    const exits = w.opposite.map((_, d) => d).filter((d) => w.next(p, d) >= 0);
    if (exits.length === 2 && w.opposite[exits[0]!] === exits[1]) dir[p] = exits[1]!;
  }
  const rows = new Map<number, { a: number; b: number; line: number[]; goals: number }>();
  for (const x of w.cells) {
    const d = dir[x]!;
    if (d < 0 || dir[w.back(x, d)] === d) continue;
    const a = w.back(x, d),
      line: number[] = [];
    let b = x;
    while (b >= 0 && dir[b] === d) {
      line.push(b);
      b = w.next(b, d);
    }
    if (a < 0 || b < 0 || new Walk(w).visit(a, w.mask(line)).has(b)) continue;
    const record = { a, b, line, goals: line.filter((p) => w.goal[p]).length };
    for (const p of line) rows.set(p, record);
  }
  function blocked(occ: Uint8Array, t: number, walk: Region) {
    const cut = rows.get(t);
    if (!cut) return false;
    const { a, b, line, goals } = cut;
    const items = line.filter((x) => occ[x]);
    if (items.length >= 2 && items.length > goals) {
      const begin = line.indexOf(items[0]!),
        end = line.indexOf(items.at(-1)!);
      for (let j = begin + 1; j < end; j++) if (walk.has(line[j]!)) return false;
      return true;
    }
    if (items.length === 1 && !goals && walk.has(a) !== walk.has(b)) {
      const i = line.indexOf(items[0]!);
      return !!occ[walk.has(a) ? (line[i + 1] ?? b) : (line[i - 1] ?? a)];
    }
    return false;
  }
  return { rows, blocked };
}
