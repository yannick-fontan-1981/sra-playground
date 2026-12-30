import { compare, randomSequence } from './ordering.ts';
import type { Resolved } from './options.ts';

export type Score = {
  oop: number;
  packed: number;
  conn: number;
  room: number;
  hot: number;
  mobility: number;
};
export const zero = (): Score => ({ oop: 0, packed: 0, conn: 0, room: 0, hot: 0, mobility: 0 });
export const progress = (s: Score) => [-s.packed, s.conn, s.room, s.oop];
export const priority = (s: Score, fest = false) =>
  fest ? [...progress(s), s.hot, -s.mobility] : [s.oop, -s.packed, s.conn, s.room, s.hot, -s.mobility];
export function bounded(s: Score, cfg: Resolved): Score {
  return {
    oop: s.oop & 65535,
    packed: s.packed & 65535,
    conn: s.conn & 65535,
    room: s.room >>> 0,
    hot: cfg['saturate-scores'] ? Math.min(s.hot, 65535) : s.hot & 65535,
    mobility: s.mobility >>> 0,
  };
}

/** SplitMix finalizer for the optional seeded tie order. Splitting into
 * two unsigned words keeps all 64 bits in lexicographic comparisons. */
export function seededRank(seed: number | bigint, id: number) {
  if (!seed) return [];
  const u = (x: bigint) => BigInt.asUintN(64, x);
  let n = u(BigInt(id) + BigInt(seed) * 0x9e3779b97f4a7c15n);
  n = u((n ^ (n >> 30n)) * 0xbf58476d1ce4e5b9n);
  n = u((n ^ (n >> 27n)) * 0x94d049bb133111ebn);
  n ^= n >> 31n;
  return [Number(n >> 32n), Number(n & 0xffffffffn)];
}

export interface History {
  rank: number[];
  cell: number[];
}
export interface Queued {
  id: number;
  version: number;
  weight: number;
  cell: number;
  dead: boolean;
}
export type Ticket = { id: number; version: number; move: number; rank: number[] };

/** The type sampler removes an arbitrary array position. Maintaining heap
 * order on either side of that deletion also makes seeded runs reproducible. */
export class RandomHeap<T> {
  readonly data: T[] = [];
  private readonly less: (a: T, b: T) => boolean;
  constructor(less: (a: T, b: T) => boolean) {
    this.less = less;
  }
  private up(i: number) {
    const a = this.data,
      x = a[i]!;
    while (i) {
      const p = (i - 1) >> 1;
      if (!this.less(x, a[p]!)) break;
      a[i] = a[p]!;
      i = p;
    }
    a[i] = x;
  }
  push(x: T) {
    this.data.push(x);
    this.up(this.data.length - 1);
  }
  pop(index = 0) {
    const a = this.data,
      result = a[index]!,
      last = a.pop()!;
    if (index < a.length) {
      let i = index;
      while (2 * i + 1 < a.length) {
        let j = 2 * i + 1;
        if (j + 1 < a.length && this.less(a[j + 1]!, a[j]!)) j++;
        if (!this.less(a[j]!, last)) break;
        a[i] = a[j]!;
        i = j;
      }
      a[i] = last;
      if (i === index) this.up(i);
    }
    return result;
  }
}

/** A cell is shared by states with equivalent progress. A ticket names
 * one operation, and becomes stale when the route to its owner changes. */
export class Frontier {
  readonly cells: RandomHeap<Ticket>[] = [];
  private readonly ids = new Map<string, number>();
  private readonly cfg: Resolved;
  private draw = randomSequence();
  private cursor = 0;
  private last = -1;
  private round = 0;
  private turn = 0;
  lastTurn: 'T' | 'R' | 'B' = 'R';
  count = 0;
  bestCell?: number[];
  private rank?: number[];
  constructor(cfg: Resolved, seed?: bigint) {
    this.cfg = cfg;
    if (seed !== undefined) this.draw = randomSequence(seed);
  }
  project(history: History, pull = false) {
    const name = history.cell.join('/');
    const known = this.ids.get(name);
    if (known !== undefined) return known;
    const id = this.cells.length;
    // History may include extra decision criteria within a projected cell.
    // The recorder compares the four projected features only.
    const c = history.cell;
    const cell = c.length === 4 ? c : pull ? [c[0]!, 0, c[1]!, 0] : [c[1]!, c[0]!, 0, 0];
    const rank = this.cfg['fx-festorder']
      ? [-cell[1]!, cell[2]!, cell[3]!, cell[0]!]
      : [cell[0]!, -cell[1]!, cell[2]!, cell[3]!];
    if (!this.rank || compare(rank, this.rank) < 0) {
      this.bestCell = cell;
      this.rank = rank;
    }
    this.ids.set(name, id);
    this.cells.push(new RandomHeap((a, b) => compare(a.rank, b.rank) < 0));
    if (this.cfg['fess-jump']) this.cursor = id;
    return id;
  }
  push(node: Queued, move: number, extra: number, score: Score) {
    if (node.dead) return;
    const { id, version } = node;
    const salt = seededRank(this.cfg.seed, id);
    const rank = [
      node.weight + extra,
      ...priority(bounded(score, this.cfg), this.cfg['fx-festorder']),
      ...(salt.length ? salt : [id]),
      move,
    ];
    this.cells[node.cell]!.push({ id, move, version, rank });
    this.count++;
  }
  retry() {
    this.turn--;
    if (this.last >= 0) this.cursor = this.last;
  }
  select(best: number, typesEvery: number, accept: (e: Ticket, cell: number) => boolean) {
    this.turn++;
    this.last = -1;
    const n = this.cells.length;
    if (typesEvery > 0 && this.turn % typesEvery === 1 && n) {
      for (let i = 0; i < 8; i++) {
        const c = this.draw(n),
          q = this.cells[c]!;
        if (!q.data.length) continue;
        const e = q.pop(this.draw(q.data.length));
        this.count--;
        if (accept(e, c)) {
          this.lastTurn = 'T';
          return e;
        }
      }
    }
    const drain = (c: number) => {
      const q = this.cells[c]!;
      while (q.data.length) {
        const e = q.pop();
        this.count--;
        if (accept(e, c)) return e;
      }
    };
    if (this.cfg['fess-best'] && this.turn % 2 === 0 && best >= 0 && best < n) {
      const e = drain(best);
      if (e) {
        this.lastTurn = 'B';
        return e;
      }
    }
    for (this.round = 0; this.round < n; this.round++) {
      const c = this.cursor;
      this.cursor = (c + 1) % this.cells.length;
      const e = drain(c);
      if (e) {
        this.last = c;
        this.lastTurn = 'R';
        return e;
      }
    }
  }
}

export class Groups {
  private roots: number[] = [];
  private sizes: number[] = [];
  readonly exits = new Set<string>();
  add(id: number) {
    this.roots[id] = id;
    this.sizes[id] = 1;
  }
  root(id: number) {
    let a = id;
    while (a !== this.roots[a]) a = this.roots[a]!;
    while (id !== a) {
      const next = this.roots[id]!;
      this.roots[id] = a;
      id = next;
    }
    return a;
  }
  size(id: number) {
    return this.sizes[this.root(id)]!;
  }
  join(x: number, y: number) {
    let a = this.root(x),
      b = this.root(y);
    if (a === b || this.sizes[a]! + this.sizes[b]! > 32) return;
    if (this.sizes[a]! < this.sizes[b]!) [a, b] = [b, a];
    this.roots[b] = a;
    this.sizes[a] = this.sizes[a]! + this.sizes[b]!;
  }
}
