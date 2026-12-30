import type { RowReach } from './row-reach.ts';
import type { World } from './world.ts';

/** Dense 2-word flood for small arbitrary graphs. Site ids in the public
 * interface remain unchanged. Ordered bit indices give canonical anchors. */
export class PackedRegion {
  readonly w: World;
  readonly index: Int32Array;
  readonly cells: number[];
  readonly lo: Int32Array;
  readonly hi: Int32Array;
  readonly bitLo: Int32Array;
  readonly bitHi: Int32Array;
  low = 0;
  high = 0;
  constructor(w: World) {
    if (w.cells.length > 64) throw RangeError('Too many sites for a two-word region');
    this.w = w;
    this.index = new Int32Array(w.size).fill(-1);
    this.cells = w.cells;
    this.lo = new Int32Array(64);
    this.hi = new Int32Array(64);
    this.bitLo = new Int32Array(w.size);
    this.bitHi = new Int32Array(w.size);
    w.cells.forEach((p, i) => {
      this.index[p] = i;
      if (i < 32) this.bitLo[p] = 1 << i;
      else this.bitHi[p] = 1 << (i - 32);
    });
    w.cells.forEach((p, i) => {
      let l = 0,
        h = 0;
      for (let d = 0; d < w.degree; d++) {
        const q = w.next(p, d);
        if (q < 0) continue;
        l |= this.bitLo[q]!;
        h |= this.bitHi[q]!;
      }
      this.lo[i] = l;
      this.hi[i] = h;
    });
  }
  get bytes() {
    return 3 * this.index.byteLength + 2 * this.lo.byteLength;
  }
  has(p: number) {
    return !!(this.low & this.bitLo[p]! || this.high & this.bitHi[p]!);
  }
  flood(player: number, blockedLo: number, blockedHi: number) {
    let a = this.bitLo[player]!,
      b = this.bitHi[player]!,
      low = a,
      high = b;
    const lo = this.lo,
      hi = this.hi;
    while (a | b) {
      let i: number;
      if (a) {
        i = 31 - Math.clz32(a & -a);
        a &= a - 1;
      } else {
        i = 63 - Math.clz32(b & -b);
        b &= b - 1;
      }
      const x = lo[i]! & ~(blockedLo | low),
        y = hi[i]! & ~(blockedHi | high);
      low |= x;
      high |= y;
      a |= x;
      b |= y;
    }
    this.low = low;
    this.high = high;
    return this.cells[low ? 31 - Math.clz32(low & -low) : 63 - Math.clz32(high & -high)]!;
  }
}

/** Reusable search arena. An integer code is used only when all ids,
 * including the side, fit exactly in a JavaScript integer. */
class ProbeQueue {
  private readonly index: Int32Array;
  private readonly size: number;
  private readonly table = new Float64Array(4096);
  private readonly stamp = new Uint32Array(4096);
  protected readonly players = new Int32Array(1024);
  protected readonly cells = new Int32Array(8192);
  protected readonly depth = new Uint16Array(1024);
  protected readonly child = new Int32Array(8);
  private epoch = 0;
  protected n = 0;
  protected stored = 0;
  constructor(w: World) {
    this.size = w.cells.length;
    this.index = new Int32Array(w.size).fill(-1);
    w.cells.forEach((p, i) => (this.index[p] = i));
  }
  get bytes() {
    return (
      this.index.byteLength +
      this.table.byteLength +
      this.stamp.byteLength +
      this.players.byteLength +
      this.cells.byteLength +
      this.depth.byteLength +
      this.child.byteLength
    );
  }
  protected remember(player: number, depth: number) {
    const { index, size } = this;
    let code = index[player]!;
    for (let j = 0; j < this.n; j++) code = code * size + index[this.child[j]!]!;
    const low = code | 0,
      high = Math.floor(code / 4294967296);
    let i = Math.imul(low ^ high ^ (low >>> 16), 0x7feb352d) >>> 20;
    while (this.stamp[i] === this.epoch) {
      if (this.table[i] === code) return;
      i = (i + 1) & 4095;
    }
    this.stamp[i] = this.epoch;
    this.table[i] = code;
    const id = this.stored++;
    this.players[id] = player;
    this.depth[id] = depth;
    for (let j = 0; j < this.n; j++) this.cells[id * 8 + j] = this.child[j]!;
  }
  proof() {
    if (this.stored > 64) return;
    const states = new Set<string>();
    for (let i = 0; i < this.stored; i++)
      states.add(this.cells.subarray(i * 8, i * 8 + this.n).join(',') + '/' + this.players[i]!);
    return states;
  }
  protected reset(boxes: number[], anchor: number) {
    this.epoch = (this.epoch + 1) >>> 0;
    if (!this.epoch) {
      this.stamp.fill(0);
      this.epoch = 1;
    }
    this.n = boxes.length;
    this.stored = 0;
    this.child.set(boxes);
    this.remember(anchor, 0);
  }
  protected move(offset: number, i: number, q: number) {
    const { cells, child, n } = this;
    let out = 0,
      inserted = false;
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const b = cells[offset + j]!;
      if (!inserted && q < b) {
        child[out++] = q;
        inserted = true;
      }
      child[out++] = b;
    }
    if (!inserted) child[out] = q;
  }
}

export class PackedProbe extends ProbeQueue {
  readonly area: PackedRegion;
  constructor(w: World) {
    super(w);
    this.area = new PackedRegion(w);
  }
  override get bytes() {
    return super.bytes + this.area.bytes;
  }
  // Negative is exhaustive failure, zero is inconclusive. The root has
  // already been normalized and tested for completion.
  test(boxes: number[], anchor: number, dist: Int32Array, cap: number) {
    this.reset(boxes, anchor);
    const { n, area, cells } = this;
    const { w, bitLo, bitHi } = area;
    for (let head = 0; head < this.stored; head++) {
      if (this.stored > cap) return 0;
      const offset = head * 8,
        depth = this.depth[head]! + 1;
      let l = 0,
        h = 0,
        remaining = n;
      for (let j = 0; j < n; j++) {
        const p = cells[offset + j]!;
        l |= bitLo[p]!;
        h |= bitHi[p]!;
        remaining -= w.goal[p]!;
      }
      area.flood(this.players[head]!, l, h);
      const { low, high } = area;
      for (let i = 0; i < n; i++) {
        const p = cells[offset + i]!;
        for (let d = 0; d < w.degree; d++) {
          const q = w.next(p, d);
          if (q < 0 || dist[q]! < 0 || l & bitLo[q]! || h & bitHi[q]!) continue;
          const stance = w.back(p, d);
          if (stance < 0 || !(low & bitLo[stance]! || high & bitHi[stance]!)) continue;
          if (remaining === 1 && !w.goal[p] && w.goal[q]) return depth;
          if (this.stored > cap) continue;
          const player = area.flood(p, l ^ bitLo[p]! ^ bitLo[q]!, h ^ bitHi[p]! ^ bitHi[q]!);
          this.move(offset, i, q);
          this.remember(player, depth);
        }
      }
    }
    return -1;
  }
}

/** Row floods keep the parent supports in a small mask while children
 * normalize their own sides. No state object or string key per edge. */
export class RowProbe extends ProbeQueue {
  private readonly rows: RowReach;
  private readonly w: World;
  private readonly support = new Uint8Array(8);
  constructor(w: World, rows: RowReach) {
    super(w);
    this.rows = rows;
    this.w = w;
  }
  override get bytes() {
    return super.bytes + this.rows.bytes + this.support.byteLength;
  }
  test(boxes: number[], anchor: number, dist: Int32Array, cap: number) {
    this.reset(boxes, anchor);
    const { n, w, rows, support, cells } = this,
      child = this.child.subarray(0, n);
    for (let head = 0; head < this.stored; head++) {
      if (this.stored > cap) return 0;
      const offset = head * 8,
        depth = this.depth[head]! + 1;
      rows.normalize(this.players[head]!, cells, undefined, offset, n);
      let remaining = n;
      for (let i = 0; i < n; i++) {
        const p = cells[offset + i]!;
        remaining -= w.goal[p]!;
        let mask = 0;
        for (let d = 0; d < w.degree; d++) {
          const t = w.next(p, d);
          if (t >= 0 && dist[t]! >= 0 && rows.freeAt(t) && rows.has(w.back(p, d))) mask |= 1 << d;
        }
        support[i] = mask;
      }
      for (let i = 0; i < n; i++) {
        const p = cells[offset + i]!;
        for (let bits = support[i]!; bits; bits &= bits - 1) {
          const q = w.next(p, 31 - Math.clz32(bits & -bits));
          if (remaining === 1 && !w.goal[p] && w.goal[q]) return depth;
          if (this.stored > cap) continue;
          this.move(offset, i, q);
          this.remember(rows.normalize(p, child), depth);
        }
      }
    }
    return -1;
  }
}
