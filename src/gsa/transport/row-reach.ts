import type { World } from './world.ts';

/** Most search operations only need membership and canonical identity.
 * Distances, predecessors and a movement sequence still require a Walk. */
export interface Region {
  readonly anchor: number;
  has(site: number): boolean;
}

function popcount(x: number) {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}
const lowest = (v: number) => 31 - Math.clz32(v & -v);

/** A row can cross any number of 32-bit words. Two guard rows and a guard
 * word prevent a horizontal shift from wrapping onto another row. */
export class RowReach implements Region {
  private readonly w: World;
  private readonly pitch: number;
  private readonly ordered: boolean;
  private readonly word: Int32Array;
  private readonly bit: Int32Array;
  private readonly site: Int32Array;
  private readonly usable: Int32Array;
  private readonly free: Int32Array;
  private readonly reached: Int32Array;
  private readonly other: Int32Array;
  private readonly parent: Int32Array;
  private readonly alive: Int32Array;
  private readonly active: Int32Array;
  private readonly stack: Int32Array;
  private readonly pending: Uint8Array;
  private previous = -1;
  private reference?: Region;
  private bound?: Int32Array;
  anchor = -1;
  static create(w: World) {
    // Very sparse boards are cheaper using adjacency lists.
    if (!w.stride) return;
    let low = Infinity,
      high = -Infinity;
    for (const p of w.cells) {
      low = Math.min(low, w.labels[p]!);
      high = Math.max(high, w.labels[p]!);
    }
    if (high - low > Math.max(4096, 48 * w.size)) return;
    return new RowReach(w);
  }
  constructor(w: World) {
    const stride = w.stride;
    if (!stride) throw RangeError('Row reach needs a checked rectangular embedding');
    this.w = w;
    const y = (p: number) => Math.floor(w.labels[p]! / stride);
    const x = (p: number) => w.labels[p]! - y(p) * stride;
    let x0 = Infinity,
      x1 = -Infinity,
      y0 = Infinity,
      y1 = -Infinity;
    let prev = -Infinity,
      ordered = true;
    for (const p of w.cells) {
      x0 = Math.min(x0, x(p));
      x1 = Math.max(x1, x(p));
      y0 = Math.min(y0, y(p));
      y1 = Math.max(y1, y(p));
      if (w.labels[p]! < prev) ordered = false;
      prev = w.labels[p]!;
    }
    this.ordered = ordered;
    this.pitch = ((x1 - x0) >>> 5) + 3;
    const size = (y1 - y0 + 5) * this.pitch;
    this.word = new Int32Array(w.size).fill(-1);
    this.bit = new Int32Array(w.size);
    this.site = new Int32Array(size * 32);
    this.usable = new Int32Array(size);
    this.free = new Int32Array(size);
    this.reached = new Int32Array(size);
    this.other = new Int32Array(size);
    this.parent = new Int32Array(size);
    this.alive = new Int32Array(size);
    this.pending = new Uint8Array(size);
    this.stack = new Int32Array(size);
    const active: number[] = [];
    for (const p of w.cells) {
      const col = x(p) - x0,
        i = (2 + y(p) - y0) * this.pitch + (col >>> 5) + 1;
      if (!this.usable[i]) active.push(i);
      this.word[p] = i;
      this.bit[p] = 1 << (col & 31);
      this.site[i * 32 + (col & 31)] = p;
      this.usable[i] = this.usable[i]! | this.bit[p]!;
    }
    this.active = Int32Array.from(active.sort((a, b) => a - b));
  }
  get bytes() {
    return (
      this.word.byteLength * 2 +
      this.site.byteLength +
      this.pending.byteLength +
      this.free.byteLength * 7 +
      this.active.byteLength
    );
  }
  get count() {
    let size = 0;
    for (const i of this.active) size += popcount(this.reached[i]!);
    return size;
  }
  /** Inverse search knows the occupied sites, so it need not clear or
   * rebuild a per-vertex mask just to obtain the operator component. */
  normalize(
    player: number,
    boxes: ArrayLike<number>,
    permanent?: readonly number[],
    offset = 0,
    count = boxes.length - offset,
  ) {
    this.free.set(this.usable);
    for (let i = offset; i < offset + count; i++) {
      const p = boxes[i]!;
      this.free[this.word[p]!] = this.free[this.word[p]!]! & ~this.bit[p]!;
    }
    if (permanent)
      for (const p of permanent) this.free[this.word[p]!] = this.free[this.word[p]!]! & ~this.bit[p]!;
    this.previous = -1;
    this.reference = undefined;
    this.bound = undefined;
    return this.visit(player).anchor;
  }
  /** Only one load changes while enumerating all moves of a given item. */
  prepare(occupied: Uint8Array) {
    this.free.set(this.usable);
    for (const p of this.w.cells) {
      if (occupied[p]) this.free[this.word[p]!] = this.free[this.word[p]!]! & ~this.bit[p]!;
    }
    this.previous = -1;
    this.anchor = -1;
    this.reference = undefined;
    this.bound = undefined;
  }
  freeAt(site: number) {
    return !!(this.free[this.word[site]!]! & this.bit[site]!);
  }
  has(site: number) {
    return site >= 0 && this.anchor >= 0 && !!(this.reached[this.word[site]!]! & this.bit[site]!);
  }
  /** Count contacts with the operator component. A load with several
   * exposed sides contributes once per side, including across words. */
  occupiedSides() {
    const { free, reached, usable, active, pitch } = this;
    let count = 0;
    for (let j = 0; j < active.length; j++) {
      const i = active[j]!;
      const loads = usable[i]! & ~free[i]!;
      if (!loads) continue;
      const row = reached[i]!;
      const left = (row << 1) | (reached[i - 1]! >>> 31);
      const right = (row >>> 1) | (reached[i + 1]! << 31);
      count +=
        popcount(loads & left) +
        popcount(loads & right) +
        popcount(loads & reached[i - pitch]!) +
        popcount(loads & reached[i + pitch]!);
    }
    return count;
  }
  /** Propagate only changed words. Horizontal closure is computed before
   * offering new vertical seeds or carrying across a word boundary. */
  private fill(output: Int32Array, root: number, seed: number) {
    const { free, stack, pending, pitch } = this;
    output[root] = output[root]! | seed;
    stack[0] = root;
    let depth = 1,
      minimum = root;
    function add(i: number, incoming: number) {
      const fresh = incoming & free[i]! & ~output[i]!;
      if (!fresh) return;
      output[i] = output[i]! | fresh;
      if (!pending[i]) {
        pending[i] = 1;
        stack[depth++] = i;
      }
    }
    while (depth) {
      const i = stack[--depth]!;
      pending[i] = 0;
      if (i < minimum) minimum = i;
      const open = free[i]!;
      let v = output[i]!;
      for (;;) {
        const more = ((v << 1) | (v >>> 1)) & open & ~v;
        if (!more) break;
        v |= more;
      }
      output[i] = v;
      add(i - pitch, v);
      add(i + pitch, v);
      if (v & 1) add(i - 1, 1 << 31);
      if (v < 0) add(i + 1, 1);
    }
    return minimum;
  }
  visit(player: number, obstacle = -1) {
    const { free, word, bit, reached } = this;
    if (this.previous >= 0) {
      const i = word[this.previous]!;
      free[i] = free[i]! | bit[this.previous]!;
    }
    this.previous = -1;
    if (obstacle >= 0 && free[word[obstacle]!]! & bit[obstacle]!) {
      const i = word[obstacle]!;
      free[i] = free[i]! & ~bit[obstacle]!;
      this.previous = obstacle;
    }
    reached.fill(0);
    this.anchor = -1;
    if (!(free[word[player]!]! & bit[player]!)) return this;
    const first = this.fill(reached, word[player]!, bit[player]!);
    this.anchor = this.site[first * 32 + lowest(reached[first]!)]!;
    // A board may use arbitrary vertex names unrelated to its embedding.
    if (!this.ordered)
      for (const p of this.w.cells) {
        if (this.has(p)) {
          this.anchor = p;
          break;
        }
      }
    return this;
  }
  regions() {
    const { free, reached, other } = this;
    other.set(reached);
    let count = Number(this.anchor >= 0);
    for (const i of this.active) {
      let remaining: number;
      while ((remaining = free[i]! & ~other[i]!)) {
        this.fill(other, i, remaining & -remaining);
        count++;
      }
    }
    return count;
  }
  private align(mask: Int32Array, i: number, d: number, distance = 1) {
    switch (d) {
      case 0:
        return mask[i - distance * this.pitch]!;
      case 1:
        return mask[i + distance * this.pitch]!;
      case 2:
        return (mask[i]! << distance) | (mask[i - 1]! >>> (32 - distance));
      default:
        return (mask[i]! >>> distance) | (mask[i + 1]! << (32 - distance));
    }
  }
  /** Count accessible supports and identify newly feasible transfers. A
   * movable load must have free space at the landing site (or two steps
   * ahead in inverse mode). The moved item is excluded from exploration. */
  access(
    before: Region,
    dist: Int32Array,
    from: number,
    to: number,
    pull: boolean,
    record: boolean,
    unpacked: boolean,
    pinned: boolean,
  ) {
    const { w, parent, alive, free, reached, word, bit } = this;
    if (this.reference !== before || this.bound !== dist) {
      this.reference = before;
      this.bound = dist;
      parent.fill(0);
      alive.fill(0);
      for (const p of w.cells) {
        const i = word[p]!;
        if (before.has(p)) parent[i] = parent[i]! | bit[p]!;
        if (dist[p]! >= 0) alive[i] = alive[i]! | bit[p]!;
      }
    }
    const vacated = record && (pinned || (w.goal[from] && !w.goal[to]));
    const facts: string[] = [];
    let mobility = 0,
      explorer = false;
    for (const i of this.active) {
      const boxes = this.usable[i]! & ~free[i]!;
      if (!boxes) continue;
      const moved = i === word[to] ? bit[to]! : 0;
      for (let d = 0; d < 4; d++) {
        const stance = pull ? d : w.opposite[d]!;
        const accessible = boxes & this.align(reached, i, stance);
        if (!accessible) continue;
        mobility += popcount(accessible);
        if (explorer && !record) continue;
        const fresh = accessible & ~this.align(parent, i, stance);
        if (!fresh && !vacated) continue;
        const legal = accessible & this.align(free, i, d, pull ? 2 : 1) & this.align(alive, i, d);
        let useful = fresh & legal & ~moved;
        if (useful) {
          explorer = true;
          if (record)
            for (; useful; useful &= useful - 1) {
              const k = this.site[i * 32 + lowest(useful)]! * 4 + d;
              facts.push('a' + k, 't' + k + '/' + to);
              if (vacated || unpacked) facts.push('s' + k + '/' + from);
            }
        }
        if (vacated)
          for (let v = legal & (fresh | moved); v; v &= v - 1) {
            facts.push('v' + from + '/' + (this.site[i * 32 + lowest(v)]! * 4 + d));
          }
      }
    }
    if (record && this.anchor >= 0 && !before.has(this.anchor)) facts.push('r' + this.anchor + '/' + to);
    return { mobility, explorer, facts };
  }
}
