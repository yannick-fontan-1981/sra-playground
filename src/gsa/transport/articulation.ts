import { RowReach, type Region } from './row-reach.ts';
import type { World } from './world.ts';
import { regions } from './rooms.ts';

/** Low links identify each subtree disconnected by removal of one site.
 * The root is the smallest site of its connected component. A separated
 * subtree has its own smallest site. In planning mode we record that
 * anchor at every incident port, including non-tree edges, so all the
 * operator sides can be queried without repeating a flood per move. */
export class SiteCuts {
  private readonly w: World;
  private readonly discovery: Int32Array;
  private readonly low: Int32Array;
  private readonly relevant: Int32Array;
  private readonly cut: Int32Array;
  private readonly parent: Int32Array;
  private readonly cursor: Int32Array;
  private readonly order: Int32Array;
  readonly regions: Int32Array;
  readonly anchors: Int32Array;
  readonly sides: Int32Array;
  components = 0;
  constructor(w: World, planning = true) {
    this.w = w;
    this.discovery = new Int32Array(w.size);
    this.low = new Int32Array(w.size);
    this.relevant = new Int32Array(w.size);
    this.cut = new Int32Array(w.size);
    this.parent = new Int32Array(w.size);
    this.cursor = new Int32Array(w.size);
    this.order = new Int32Array(w.size);
    this.regions = new Int32Array(w.size);
    this.anchors = new Int32Array(planning ? w.size : 0);
    this.sides = new Int32Array(planning ? w.ports.length : 0);
  }
  get bytes() {
    return (8 * this.w.size + this.anchors.length + this.sides.length) * 4;
  }
  measure(blocked: Uint8Array, ignore?: Uint8Array) {
    const { w, discovery, low, relevant, cut, regions, parent, cursor, order, anchors, sides } = this;
    const { degree, ports } = w;
    discovery.fill(0);
    cursor.fill(0);
    cut.fill(0);
    regions.fill(0);
    sides.fill(-1);
    anchors.fill(-1);
    let serial = 0,
      base = 0,
      length = 0;
    function enter(p: number, previous: number) {
      parent[p] = previous;
      order[length++] = p;
      discovery[p] = low[p] = ++serial;
      relevant[p] = ignore?.[p] ? 0 : 1;
      if (sides.length) anchors[p] = p;
    }
    for (const root of w.cells) {
      if (blocked[root] || discovery[root]) continue;
      length = 0;
      enter(root, -1);
      let p = root;
      while (p >= 0) {
        const d = cursor[p]!;
        if (d < degree) {
          cursor[p] = d + 1;
          const k = p * degree + d,
            q = ports[k]!;
          if (q < 0 || blocked[q]) continue;
          if (sides.length && sides[k] === -1) sides[k] = root;
          if (q === parent[p]) continue;
          if (discovery[q]) low[p] = Math.min(low[p]!, discovery[q]!);
          else {
            enter(q, p);
            p = q;
          }
        } else {
          const up = parent[p]!;
          // Traversal of p is finished. Reuse its port cursor for the
          // inclusive end of its DFS interval.
          cursor[p] = serial;
          if (up >= 0) {
            relevant[up] = relevant[up]! + relevant[p]!;
            low[up] = Math.min(low[up]!, low[p]!);
            if (sides.length) anchors[up] = Math.min(anchors[up]!, anchors[p]!);
            if (low[p]! >= discovery[up]!) {
              if (relevant[p]) {
                cut[up] = cut[up]! + relevant[p]!;
                regions[up] = regions[up]! + 1;
              }
              // At this point the DFS interval of p ends at serial.
              if (sides.length) {
                for (let i = 0; i < degree; i++) {
                  const k = up * degree + i,
                    q = ports[k]!;
                  if (q >= 0 && discovery[q]! >= discovery[p]!) sides[k] = anchors[p]!;
                }
              }
            }
          }
          p = up;
        }
      }
      const total = relevant[root]!,
        before = Number(total > 0);
      base += before;
      for (let i = 0; i < length; i++) {
        const v = order[i]!;
        const rest = total - cut[v]! - Number(!ignore?.[v]);
        regions[v] = regions[v]! + Number(rest > 0) - before;
        if (sides.length) anchors[v] = root;
      }
    }
    this.components = base;
    for (const p of w.cells) regions[p] = regions[p]! + base;
    return regions;
  }
  /** Which part of the component still contains the operator after the
   * indicated site is occupied? 0 is the side of the DFS root. Each
   * separated subtree is named by its first port. */
  side(site: number, operator: number) {
    const { w, anchors, discovery, parent, low, cursor } = this;
    if (
      operator < 0 ||
      site < 0 ||
      site === operator ||
      !anchors.length ||
      !discovery[site] ||
      !discovery[operator] ||
      anchors[site] !== anchors[operator]
    )
      return -1;
    const start = discovery[site]!,
      at = discovery[operator]!;
    if (at <= start || at > cursor[site]!) return 0;
    for (let d = 0; d < w.degree; d++) {
      const child = w.next(site, d);
      if (
        child < 0 ||
        !discovery[child] ||
        parent[child] !== site ||
        at < discovery[child]! ||
        at > cursor[child]!
      )
        continue;
      return low[child]! < start ? 0 : d + 1;
    }
    return 0;
  }
}

/** Components consisting entirely of ignored sites do not count. */
export function deletionCounts(w: World, blocked: Uint8Array, ignore?: Uint8Array) {
  return new SiteCuts(w, false).measure(blocked, ignore);
}

/** Pay the low-link setup cost only when a second endpoint survives pruning. */
export function branchRegions(w: World, ignore?: Uint8Array) {
  let last = -1,
    counts: Int32Array | undefined;
  return (occ: Uint8Array, from: number, to: number, walk?: Region) => {
    if (from !== last) {
      last = from;
      counts = undefined;
      return !ignore && walk instanceof RowReach ? walk.regions() : regions(w, occ, ignore);
    }
    if (!counts) {
      const free = occ.slice();
      free[to] = 0;
      counts = deletionCounts(w, free, ignore);
    }
    return counts[to]!;
  };
}
