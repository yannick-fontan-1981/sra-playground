import type { State } from '../push-step.ts';
import type { Shift, World } from './world.ts';

const pageSize = 2048;
const mix = (x: number, v: number) => Math.imul(x ^ v, 16777619);
/** Fixed width, append-only predecessor store. Transpositions compare all
 * occupied sites and the operator region, also after rehashing. Paths are
 * not owned by the open queues and so survive reprioritisation. */
export class Records {
  private readonly pages: Uint32Array[] = [];
  private readonly width: number;
  private readonly sites: number[];
  private readonly index: Int32Array;
  private readonly data: Uint32Array;
  private readonly packed: boolean;
  private readonly degree: number;
  private readonly payload: number;
  private ids = new Uint32Array(4096);
  private codes = new Int32Array(4096);
  private indexed = 0;
  private code = 0;
  private slot = -1;
  count = 0;
  constructor(w: World, allowed: (p: number) => boolean, compact = true, payload = 2) {
    this.sites = w.cells.filter(allowed);
    this.index = new Int32Array(w.size).fill(-1);
    this.sites.forEach((p, i) => (this.index[p] = i));
    const words = Math.ceil(this.sites.length / 32);
    this.packed = compact && words <= w.goals.length;
    this.data = new Uint32Array(this.packed ? words : w.goals.length);
    this.width = 3 + payload + this.data.length;
    this.payload = payload;
    this.degree = w.degree;
  }
  get bytes() {
    return (
      this.width * pageSize * this.pages.length * 4 +
      this.ids.byteLength +
      this.codes.byteLength +
      this.index.byteLength
    );
  }
  get recordBytes() {
    return this.width * 4 + 16;
  }
  private page(id: number) {
    return this.pages[Math.floor(id / pageSize)]!;
  }
  private pos(id: number) {
    return (id % pageSize) * this.width;
  }
  get(id: number, field: number) {
    return this.page(id)[this.pos(id) + 3 + field]!;
  }
  set(id: number, field: number, value: number) {
    this.page(id)[this.pos(id) + 3 + field] = value;
  }
  player(id: number) {
    return this.page(id)[this.pos(id)]!;
  }
  /** The caller has already established a lower path cost or guarded
   * against cycles. Updating a predecessor leaves the key immutable. */
  relink(id: number, parent: number, action: Shift) {
    const p = this.page(id),
      at = this.pos(id);
    p[at + 1] = parent + 1;
    p[at + 2] = action.from * this.degree + action.dir;
  }
  parent(id: number) {
    return this.page(id)[this.pos(id) + 1]! - 1;
  }
  action(id: number): Shift {
    const move = this.page(id)[this.pos(id) + 2]!;
    return { from: Math.floor(move / this.degree), dir: move % this.degree };
  }
  path(id: number, reverse: boolean) {
    const a: Shift[] = [];
    for (let p = id; this.parent(p) >= 0; p = this.parent(p)) a.push(this.action(p));
    return reverse ? a : a.reverse();
  }
  state(id: number): State {
    const page = this.page(id),
      pos = this.pos(id),
      boxes: number[] = [];
    const start = pos + 3 + this.payload;
    for (let i = 0; i < this.data.length; i++) {
      let word = page[start + i]!;
      if (this.packed) {
        while (word) {
          boxes.push(this.sites[i * 32 + 31 - Math.clz32(word & -word)]!);
          word &= word - 1;
        }
      } else boxes.push(word);
    }
    return { player: page[pos]!, boxes };
  }
  private grow() {
    const ids = this.ids,
      codes = this.codes;
    this.ids = new Uint32Array(ids.length * 2);
    this.codes = new Int32Array(this.ids.length);
    const mask = this.ids.length - 1;
    for (let i = 0; i < ids.length; i++)
      if (ids[i]) {
        let j = codes[i]! & mask;
        while (this.ids[j]) j = (j + 1) & mask;
        this.ids[j] = ids[i]!;
        this.codes[j] = codes[i]!;
      }
  }
  /** Prepare one lookup. A miss can be committed without encoding twice.
   * The boxes must be sorted. */
  find(boxes: readonly number[], player: number) {
    if (this.indexed * 10 >= this.ids.length * 7) this.grow();
    const data = this.data;
    if (this.packed) {
      data.fill(0);
      for (const b of boxes) {
        const i = this.index[b]!;
        if (i < 0) throw RangeError('Unexpected site in transposition store');
        data[i >>> 5] = data[i >>> 5]! | (1 << (i & 31));
      }
    } else data.set(boxes);
    let h = mix(-2128831035, player);
    for (let i = 0; i < data.length; i++) h = mix(h, data[i]!);
    h ^= h >>> 16;
    const mask = this.ids.length - 1;
    outer: for (let i = h & mask; ; i = (i + 1) & mask) {
      const id = this.ids[i]! - 1;
      if (id < 0) {
        this.code = h;
        this.slot = i;
        return -1;
      }
      if (this.codes[i] !== h || this.player(id) !== player) continue;
      const page = this.page(id),
        start = this.pos(id) + 3 + this.payload;
      for (let j = 0; j < data.length; j++) if (page[start + j] !== data[j]) continue outer;
      this.slot = -1;
      return id;
    }
  }
  append(parent: number, player: number, action?: Shift, indexed = true) {
    const id = this.count++;
    const offset = this.pos(id);
    if (!offset) this.pages.push(new Uint32Array(pageSize * this.width));
    const page = this.page(id);
    page[offset] = player;
    page[offset + 1] = parent + 1;
    if (action) page[offset + 2] = action.from * this.degree + action.dir;
    if (indexed) {
      if (this.slot < 0) throw Error('Record insertion without a miss');
      page.set(this.data, offset + 3 + this.payload);
      this.codes[this.slot] = this.code;
      this.ids[this.slot] = id + 1;
      this.indexed++;
      this.slot = -1;
    }
    return id;
  }
}
