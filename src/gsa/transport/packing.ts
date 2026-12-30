import { Walk, type Shift, type World } from './world.ts';

/** Peel simultaneously extractable destinations. The deepest tier is
 * filled first. This is a priority, never a reachability test. */
export function tiers(w: World) {
  const rank = new Int32Array(w.size).fill(-1);
  const door = new Uint8Array(w.size);
  for (const p of w.goals)
    for (let d = 0; d < w.degree; d++) {
      const q = w.next(p, d);
      if (q >= 0 && !w.goal[q]) door[q] = 1;
    }
  const present = w.goal.slice();
  function removable(source: number) {
    const seen = new Set([source]);
    for (const p of seen)
      for (let d = 0; d < w.degree; d++) {
        const q = w.next(p, d),
          side = w.next(q, d);
        if (side < 0 || seen.has(q) || present[q] || (present[side] && side !== source)) continue;
        if (!w.goal[q]) return true;
        seen.add(q);
      }
    return false;
  }
  let remaining = w.goals.slice();
  for (let k = 0; remaining.length; k++) {
    const empty = remaining.filter(removable);
    for (const g of empty.length ? empty : remaining) {
      rank[g] = k;
      present[g] = 0;
    }
    remaining = remaining.filter((g) => present[g]);
  }
  function layer(occ: Uint8Array) {
    let deepest = -1;
    for (const p of w.goals) if (!occ[p]) deepest = Math.max(deepest, rank[p]!);
    return deepest;
  }
  function packed(occ: Uint8Array) {
    const target = layer(occ);
    let n = 0;
    for (const p of w.goals) if (occ[p] && rank[p]! >= target) n++;
    return n;
  }
  return { rank, door, layer, packed };
}

/** Breadth-first search in the space of ready-to-use ports. Unlike a
 * site-only flood, turns are allowed only from a reachable stance. */
export function singleRoute(
  w: World,
  occ: Uint8Array,
  reach: Walk,
  from: number,
  live: (p: number) => boolean,
  finish: (p: number) => boolean,
  limit = 500,
) {
  const queue: number[] = [],
    parent = new Int32Array(w.size * w.degree).fill(-2);
  const occupied = occ.slice(),
    walk = new Walk(w);
  const add = (site: number, prev: number, area: Walk) => {
    for (let d = 0; d < w.degree; d++) {
      const k = site * w.degree + d;
      if (parent[k] === -2 && area.has(w.back(site, d))) {
        parent[k] = prev;
        queue.push(k);
      }
    }
  };
  add(from, -1, reach);
  occupied[from] = 0;
  for (let i = 0; i < Math.min(queue.length, limit); i++) {
    const key = queue[i]!,
      p = Math.floor(key / w.degree),
      d = key % w.degree;
    const q = w.next(p, d);
    if (q < 0 || occupied[q] || !live(q)) continue;
    if (finish(q)) {
      const path: Shift[] = [];
      for (let h = key; h >= 0; h = parent[h]!)
        path.push({ from: Math.floor(h / w.degree), dir: h % w.degree });
      return path.reverse();
    }
    occupied[q] = 1;
    walk.visit(p, occupied);
    occupied[q] = 0;
    add(q, key, walk);
  }
}

/** An inaccessible pocket bounded entirely by inward pushes. Every
 * boundary item touching the operator must itself admit such a move. */
export function inward(w: World, occ: Uint8Array, reach: Walk, live: (p: number) => boolean) {
  const seen = new Uint8Array(w.size);
  let best: number[] | undefined;
  let width = Infinity;
  for (const p of w.cells) {
    if (occ[p] || reach.has(p) || seen[p]) continue;
    const pocket = [p],
      border: number[] = [];
    let needed = false;
    seen[p] = 1;
    for (const x of pocket) {
      if (occ[x] !== w.goal[x]) needed = true;
      let touches = false;
      for (let d = 0; d < w.degree; d++) {
        const y = w.next(x, d);
        if (y < 0) continue;
        if (reach.has(y)) {
          touches = true;
          continue;
        }
        if (!seen[y]) {
          seen[y] = 1;
          pocket.push(y);
        }
      }
      if (touches && occ[x]) border.push(x);
    }
    if (!needed || border.length >= width) continue;
    const inwardOnly = border.every((b) => {
      let can = false;
      for (let d = 0; d < w.degree; d++) {
        const q = w.next(b, d);
        if (q < 0 || occ[q] || !live(q) || !reach.has(w.back(b, d))) continue;
        if (reach.has(q)) return false;
        can = true;
      }
      return can;
    });
    if (inwardOnly) {
      width = border.length;
      best = pocket.filter((p) => occ[p]);
    }
  }
  return best;
}
