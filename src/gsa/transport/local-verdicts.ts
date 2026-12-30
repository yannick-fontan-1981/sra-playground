import type { World } from './world.ts';
import { randomSequence } from './ordering.ts';

export type ZoneResult = 'open' | 'blocked' | 'unknown';
export interface CacheRow {
  name: string;
  verdict: ZoneResult;
  visits: number;
}

/** Direct-mapped cache. The slot decides eviction only. Reuse requires an
 * exact key and the same immutable world and distance convention. */
export class LocalVerdicts {
  readonly w: World;
  readonly entries = new Map<number, CacheRow>();
  private forbidden?: Uint8Array;
  accepts(dist: Int32Array) {
    if (dist.length !== this.w.size) return false;
    if (!this.forbidden) this.forbidden = Uint8Array.from(dist, (d) => Number(d < 0));
    return dist.every((d, p) => d < 0 === !!this.forbidden![p]);
  }
  readonly slot: (sites: number[], anchor: number, blocked: number[]) => number;
  constructor(w: World) {
    this.w = w;
    const stride = w.stride ?? 0,
      height = w.problem.height ?? 0,
      padded = stride * height;
    const grid =
      height > 0 &&
      Number.isSafeInteger(padded) &&
      padded <= 1 << 20 &&
      w.labels.every((p) => p >= 0 && p < padded);
    const count = grid ? padded : w.size;
    const label = (p: number) => (grid ? w.labels[p]! : p);
    const random = randomSequence();
    const codes = Uint32Array.from({ length: 2 * count }, () => random(1 << 20));
    this.slot = (sites, anchor, blocked) => {
      let index = Math.imul(label(anchor), 0x6659fd93) + sites.length;
      for (const p of sites) index ^= codes[label(p)]!;
      for (const p of blocked) index ^= codes[count + label(p)]!;
      return (index >>> 2) & 262143;
    };
  }
  get bytes() {
    return this.entries.size * 216;
  }
}
