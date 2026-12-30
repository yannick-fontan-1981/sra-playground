import type { World } from './world.ts';
import { regions } from './rooms.ts';

/** Count the relevant connected components after deletion of each free
 * vertex. Low links identify subtrees cut off from the DFS parent. A piece
 * containing only ignored sites does not count as a new region. */
export function deletionCounts(w: World, blocked: Uint8Array, ignore?: Uint8Array) {
  const discovery = new Int32Array(w.size),
    low = new Int32Array(w.size);
  const relevant = new Int32Array(w.size),
    cut = new Int32Array(w.size);
  const result = new Int32Array(w.size),
    parent = new Int32Array(w.size).fill(-1);
  const cursor = new Int32Array(w.size);
  let serial = 0,
    base = 0;
  const order: number[] = [];
  function enter(p: number) {
    order.push(p);
    discovery[p] = low[p] = ++serial;
    relevant[p] = ignore?.[p] ? 0 : 1;
  }
  for (const root of w.cells) {
    if (blocked[root] || discovery[root]) continue;
    order.length = 0;
    enter(root);
    let p = root;
    while (p >= 0) {
      const d = cursor[p]!;
      if (d < w.degree) {
        cursor[p] = d + 1;
        const q = w.next(p, d);
        if (q < 0 || blocked[q] || q === parent[p]) continue;
        if (discovery[q]) low[p] = Math.min(low[p]!, discovery[q]!);
        else {
          parent[q] = p;
          enter(q);
          p = q;
        }
      } else {
        const up = parent[p]!;
        if (up >= 0) {
          relevant[up] = relevant[up]! + relevant[p]!;
          low[up] = Math.min(low[up]!, low[p]!);
          if (low[p]! >= discovery[up]! && relevant[p]) {
            cut[up] = cut[up]! + relevant[p]!;
            result[up] = result[up]! + 1;
          }
        }
        p = up;
      }
    }
    const total = relevant[root]!,
      before = Number(total > 0);
    base += before;
    for (const v of order) {
      const rest = total - cut[v]! - Number(!ignore?.[v]);
      result[v] = result[v]! + Number(rest > 0) - before;
    }
  }
  for (const p of w.cells) result[p] = result[p]! + base;
  return result;
}

/** Pay the low-link setup cost only when a second endpoint survives pruning. */
export function branchRegions(w: World, ignore?: Uint8Array) {
  let last = -1,
    counts: Int32Array | undefined;
  return (occ: Uint8Array, from: number, to: number) => {
    if (from !== last) {
      last = from;
      counts = undefined;
      return regions(w, occ, ignore);
    }
    if (!counts) {
      const free = occ.slice();
      free[to] = 0;
      counts = deletionCounts(w, free, ignore);
    }
    return counts[to]!;
  };
}
