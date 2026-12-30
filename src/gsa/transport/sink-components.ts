import type { World } from './world.ts';

/** Strong connectivity of the possible transfers while all other items
 * are stationary. Rank components by the number of available bases they
 * contain. The traversal uses explicit frames even for large graphs. */
export class SinkComponents {
  private readonly w: World;
  private readonly num: Int32Array;
  private readonly low: Int32Array;
  private readonly group: Int32Array;
  private readonly stack: Int32Array;
  private readonly path: Int32Array;
  private readonly port: Int32Array;
  constructor(w: World) {
    this.w = w;
    this.num = new Int32Array(w.size);
    this.low = new Int32Array(w.size);
    this.group = new Int32Array(w.size);
    this.stack = new Int32Array(w.size);
    this.path = new Int32Array(w.size);
    this.port = new Int32Array(w.size);
  }
  largest(sites: number[], occ: Uint8Array) {
    const { w, num, low, group, stack, path, port } = this;
    num.fill(-1);
    let index = 0,
      count = 0,
      depth = 0,
      sp = 0;
    function discover(p: number) {
      num[p] = low[p] = index++;
      group[p] = -1;
      path[depth++] = stack[sp++] = p;
      port[p] = 0;
    }
    for (const seed of sites) {
      if (num[seed] !== -1 || occ[seed]) continue;
      discover(seed);
      while (depth) {
        const p = path[depth - 1]!;
        if (port[p]! < w.degree) {
          const d = port[p]!;
          port[p] = d + 1;
          const y = w.next(p, d),
            x = w.back(p, d);
          if (y < 0 || x < 0 || occ[y] || occ[x]) continue;
          if (num[y] === -1) discover(y);
          else if (group[y] === -1) low[p] = Math.min(num[y]!, low[p]!);
          continue;
        }
        if (low[p] === num[p]) {
          let y: number;
          do {
            y = stack[--sp]!;
            group[y] = count;
          } while (y !== p);
          count++;
        }
        if (--depth) {
          const parent = path[depth - 1]!;
          low[parent] = Math.min(low[parent]!, low[p]!);
        }
      }
    }
    if (!count) return [];
    const sizes = new Int32Array(count);
    let max = 0;
    for (const p of sites)
      if (!occ[p]) {
        const k = group[p]!;
        sizes[k] = sizes[k]! + 1;
        max = Math.max(max, sizes[k]!);
      }
    return sites.filter((p) => !occ[p] && sizes[group[p]!] === max);
  }
}
