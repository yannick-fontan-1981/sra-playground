import { Queue } from '../portfolio.ts';

/** Compare tuples without combining large features into a floating point scalar. */
export function compare(a: readonly number[], b: readonly number[]) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) return a[i]! < b[i]! ? -1 : 1;
  }
  return a.length - b.length;
}

export class LexQueue<T> {
  private serial = 0;
  private data = new Queue<{ value: T; score: readonly number[]; serial: number }>(
    (a, b) => compare(a.score, b.score) || a.serial - b.serial,
  );
  size = 0;
  push(value: T, score: readonly number[]) {
    this.data.push({ value, score, serial: this.serial++ }, score[0] ?? 0);
    this.size++;
  }
  popEntry() {
    const x = this.data.pop();
    if (x) this.size--;
    return x;
  }
  pop() {
    return this.popEntry()?.value;
  }
}

/** A deterministic 64-bit stream. BigInt operations are limited to random choices. */
export function randomSequence(seed = 0x9e3779b97f4a7c15n) {
  let state = BigInt.asUintN(64, seed);
  return (bound: number) => {
    if (bound <= 0 || !Number.isSafeInteger(bound)) throw RangeError('Invalid random bound');
    state = BigInt.asUintN(64, state ^ (state << 13n));
    state ^= state >> 7n;
    state = BigInt.asUintN(64, state ^ (state << 17n));
    return Number(state % BigInt(bound));
  };
}

/** Uniform choice of a nonempty type, followed by uniform choice inside it. */
export class TypeSample<T> {
  private readonly draw: ReturnType<typeof randomSequence>;
  private readonly byName = new Map<string, T[]>();
  private readonly live: Array<{ name: string; items: T[] }> = [];
  size = 0;
  constructor(seed?: bigint) {
    this.draw = randomSequence(seed);
  }
  add(name: string, value: T) {
    let items = this.byName.get(name);
    if (!items) {
      items = [];
      this.live.push({ name, items });
      this.byName.set(name, items);
    }
    items.push(value);
    this.size++;
  }
  pop() {
    if (!this.live.length) return;
    const i = this.draw(this.live.length),
      { name, items } = this.live[i]!,
      j = this.draw(items.length);
    const value = items[j]!;
    const tail = items.pop()!;
    if (j < items.length) items[j] = tail;
    if (!items.length) {
      this.byName.delete(name);
      const last = this.live.pop()!;
      if (i < this.live.length) this.live[i] = last;
    }
    this.size--;
    return value;
  }
}

// A FIFO at each rank avoids a heap entry for every node on a plateau.
export class Buckets<T> {
  private queues = new Map<number, { values: T[]; head: number }>();
  private levels = new Queue<number>();
  private active?: number;
  size = 0;
  push(rank: number, value: T) {
    let b = this.queues.get(rank);
    if (!b) {
      b = { values: [], head: 0 };
      this.queues.set(rank, b);
      if (this.active === undefined || rank < this.active) {
        if (this.active !== undefined) this.levels.push(this.active, this.active);
        this.active = rank;
      } else this.levels.push(rank, rank);
    }
    this.size++;
    b.values.push(value);
  }
  pop() {
    const rank = this.active;
    if (rank === undefined) return;
    const b = this.queues.get(rank)!;
    const value = b.values[b.head++]!;
    this.size--;
    if (b.head === b.values.length) {
      this.queues.delete(rank);
      this.active = this.levels.pop();
    } else if (b.head >= 4096 && b.head * 2 >= b.values.length) {
      b.values = b.values.slice(b.head);
      b.head = 0;
    }
    return value;
  }
}
