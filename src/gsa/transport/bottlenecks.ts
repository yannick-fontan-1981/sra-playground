import type { Geometry } from './geometry.ts';
import type { Region } from './row-reach.ts';

/** A pull needs both forward sites, unlike a push which needs one site
 * on either side. A recursion cutoff cannot certify a freeze. */
export function pullFreeze(
  g: Geometry,
  occ: Uint8Array,
  dist: Int32Array,
  site: number,
  safe = g.w.goal,
  forwardOrder = false,
) {
  const w = g.w;
  const pending = new Uint8Array(w.size),
    mobile = new Uint8Array(w.size);
  let calls = 64;
  function check(p: number): number {
    if (mobile[p] || calls <= 0) return 0;
    calls--;
    pending[p] = 1;
    let result = safe[p] ? 1 : 2;
    for (let i = w.degree - 1; i >= 0; i--) {
      const d = forwardOrder ? w.degree - 1 - i : i;
      const q = w.next(p, d),
        r = w.next(q, d);
      // Opposite ports can connect the same two sites. The operator may
      // arrive at the site that this load vacates in the same transfer.
      if (r < 0 || pending[q] || (r !== p && pending[r]) || dist[q]! < 0) continue;
      const block = (occ[q] ? check(q) : 0) || (r !== p && occ[r] ? check(r) : 0);
      if (!block) {
        mobile[p] = 1;
        result = 0;
        break;
      }
      result = Math.max(result, block);
    }
    pending[p] = 0;
    return result;
  }
  return check(site) === 2;
}

export class Bottlenecks {
  private readonly g: Geometry;
  readonly tunnels: Uint8Array;
  private readonly around: number[][];
  constructor(g: Geometry) {
    this.g = g;
    const w = g.w,
      width = w.stride;
    this.tunnels = new Uint8Array(w.size);
    this.around = [];
    if (!width) return;
    for (const p of w.cells) {
      this.around[p] = [-width, 1 - width, 1, 1 + width, width, width - 1, -1, -1 - width].map((x) =>
        g.at(w.labels[p]! + x),
      );
    }
    for (const [along, across] of [
      [3, 1],
      [1, 3],
    ] as const) {
      const thin = (p: number) => p >= 0 && w.back(p, across) < 0 && w.next(p, across) < 0;
      for (const x of w.cells) {
        if (!thin(x) || thin(w.back(x, along))) continue;
        const cells: number[] = [];
        for (let p = x; thin(p); p = w.next(p, along)) cells.push(p);
        if (cells.length < 2) continue;
        for (const p of cells) this.tunnels[p] = 1;
        if (!cells.some((p) => w.goal[p])) this.tunnels[x] = 0;
      }
    }
  }
  /** Pruning experiments have a separate entry point from proof generation. */
  inefficient(occ: Uint8Array, t: number, player: number) {
    const w = this.g.w;
    if (w.goal[t] || !w.stride) return false;
    for (let d = 0; d < 4; d++) {
      const front = w.next(t, d);
      const side = d < 2 ? 2 : 0;
      if (front < 0 || w.next(front, side) >= 0 || w.back(front, side) >= 0) continue;
      const a = w.next(t, side),
        b = w.back(t, side);
      if (((a < 0 || occ[a]) && player !== b) || ((b < 0 || occ[b]) && player !== a)) return true;
    }
    return false;
  }
  festival(occ: Uint8Array, t: number, reach: Region, target?: Uint8Array) {
    if (this.g.w.goal[t] || target?.[t]) return false;
    if (this.tunnels[t]) return true;
    const ring = this.around[t];
    if (!ring) return false;
    for (let j = 0; j < 8; j += 2) {
      if (ring[(j + 3) & 7]! >= 0 || ring[(j + 5) & 7]! >= 0) continue;
      const a = ring[(j + 2) & 7]!,
        b = ring[(j + 6) & 7]!;
      if (a < 0 && b >= 0 && (!reach.has(b) || reach.has(ring[j]!))) return true;
      if (b < 0 && a >= 0 && (!reach.has(a) || reach.has(ring[j]!))) return true;
      if ((occ[a] && !reach.has(b)) || (occ[b] && !reach.has(a))) return true;
    }
    return false;
  }
  pull(occ: Uint8Array, t: number, from: number) {
    if (this.g.w.goal[t]) return false;
    if (this.tunnels[t]) return true;
    const ring = this.around[t];
    if (!ring) return false;
    for (let j = 0; j < 8; j += 2) {
      const x = ring[j]!;
      if (x < 0 || (occ[x] && x !== from)) continue;
      const w = this.g.w;
      if (this.g.at(2 * w.labels[x]! - w.labels[t]!) >= 0 || ring[(j + 4) & 7]! >= 0) continue;
      if (
        (ring[(j + 1) & 7]! < 0 && ring[(j + 3) & 7]! < 0) ||
        (ring[(j + 5) & 7]! < 0 && ring[(j + 7) & 7]! < 0)
      )
        return true;
    }
    return false;
  }
}
