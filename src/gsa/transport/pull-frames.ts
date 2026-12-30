import type { World } from './world.ts';

export const rows = 2048;
const perPage = rows / 32;
function ones(bits: number) {
  bits -= (bits >>> 1) & 0x55555555;
  bits = (bits & 0x33333333) + ((bits >>> 2) & 0x33333333);
  return (((bits + (bits >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

/** Inverse edges are immutable. Store one complete layout every four
 * generations and reconstruct the rest with at most three inverse steps.
 * The rank of a key in its 32-node block selects the packed layout.
 * A macro may cross a block, a page, or a keyframe boundary. */
export class PullFrames {
  private readonly masks: Uint32Array[] = [];
  private readonly bases: Uint32Array[] = [];
  private readonly frames: Uint32Array[] = [];
  private readonly scratch: Uint32Array;
  private readonly moves = new Uint32Array(3);
  private readonly w: World;
  private readonly sites: number[];
  private readonly index: Int32Array;
  private readonly packed: boolean;
  private readonly width: number;
  private readonly records: Uint32Array[];
  count = 0;
  constructor(
    w: World,
    sites: number[],
    index: Int32Array,
    packed: boolean,
    words: number,
    records: Uint32Array[],
    width: number,
  ) {
    this.w = w;
    this.sites = sites;
    this.index = index;
    this.packed = packed;
    this.scratch = new Uint32Array(words);
    this.records = records;
    this.width = width;
  }
  get bytes() {
    return (
      8 * this.masks.length * perPage +
      this.scratch.byteLength * (1 + this.frames.length * rows) +
      this.moves.byteLength
    );
  }
  private head(id: number) {
    return this.records[Math.floor(id / rows)]![(id % rows) * this.width]!;
  }
  private parent(id: number) {
    return this.records[Math.floor(id / rows)]![(id % rows) * this.width + 1]! - 1;
  }
  depth(id: number) {
    return this.head(id) >>> 30;
  }
  player(id: number) {
    return this.head(id) & 65535;
  }
  move(id: number) {
    const k = (this.head(id) >>> 16) & 16383;
    return { from: this.sites[Math.floor(k / this.w.degree)]!, dir: k % this.w.degree };
  }
  /** The stored action is the forward inverse. Undo it on the parent's
   * layout to obtain the child's occupied sites. */
  private pull(k: number) {
    const { scratch, w, sites, index } = this;
    const i = Math.floor(k / w.degree),
      dst = sites[i]!,
      src = w.next(dst, k % w.degree);
    if (this.packed) {
      const j = index[src]!;
      scratch[j >>> 5] = scratch[j >>> 5]! & ~(1 << j);
      scratch[i >>> 5] = scratch[i >>> 5]! | (1 << i);
    } else {
      const j = scratch.indexOf(src);
      if (j < 0) throw Error('Missing parent load');
      scratch[j] = dst;
      scratch.sort();
    }
  }
  read(id: number) {
    let n = 0;
    while (this.depth(id)) {
      this.moves[n++] = (this.head(id) >>> 16) & 16383;
      id = this.parent(id);
    }
    const page = Math.floor(id / rows),
      block = (id % rows) >>> 5;
    const rank = this.bases[page]![block]! + ones(this.masks[page]![block]! & ((1 << (id & 31)) - 1));
    const { scratch } = this;
    const line = this.frames[Math.floor(rank / rows)]!;
    const offset = (rank % rows) * scratch.length;
    for (let j = 0; j < scratch.length; j++) scratch[j] = line[offset + j]!;
    while (n > 0) this.pull(this.moves[--n]!);
    return scratch;
  }
  append(
    id: number,
    parent: number,
    player: number,
    layout: Uint32Array | undefined,
    from?: number,
    dir?: number,
  ) {
    const page = Math.floor(id / rows),
      block = (id % rows) >>> 5;
    if (id % rows === 0) {
      this.masks.push(new Uint32Array(perPage));
      this.bases.push(new Uint32Array(perPage));
    }
    if (!(id & 31)) this.bases[page]![block] = this.count;
    const chain = parent < 0 ? 0 : (this.depth(parent) + 1) & 3;
    const site = from === undefined ? 0 : this.index[from]!;
    if (site < 0 || (parent >= 0 && (from === undefined || dir === undefined)))
      throw Error('Invalid inverse edge');
    const move = site * this.w.degree + (dir ?? 0);
    if (chain === 0) {
      if (!layout) {
        this.read(parent);
        this.pull(move);
        layout = this.scratch;
      }
      const bits = this.masks[page]!;
      bits[block] = bits[block]! | (1 << id);
      if (this.count % rows === 0) this.frames.push(new Uint32Array(rows * layout.length));
      this.frames[Math.floor(this.count / rows)]!.set(layout, (this.count % rows) * layout.length);
      this.count++;
    }
    return (chain << 30) | (move << 16) | player;
  }
}
