import type { World, Shift } from './world.ts';
import type { State } from '../push-step.ts';
import { validated, type Route } from './run.ts';

type Pair = { lo: number; hi: number };
export interface Query extends Pair {
  ticket: number;
  reverse: boolean;
}
export type Answer = { ticket: number; reverse: boolean; actions?: Shift[] };
interface Owner {
  path?: (id: number) => Shift[];
}
interface Ref extends Pair {
  id: number;
  owner: Owner;
  via?: Shift[];
}
const keyOf = (lo: number, hi: number) => lo + (hi & 0x1fffff) * 4294967296;

/** The two words are only a filter. A collision can cost a lookup or an
 * eviction but never certifies a bridge or rules out a position. */
export class SiteCodes {
  readonly a: Uint32Array;
  readonly b: Uint32Array;
  constructor(w: World) {
    const count = w.size;
    this.a = new Uint32Array(2 * count);
    this.b = new Uint32Array(2 * count);
    const mask = (1n << 64n) - 1n;
    let x = 0x9e3779b97f4a7c15n;
    const next = () => {
      x = (x + 0x9e3779b97f4a7c15n) & mask;
      let z = x;
      z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & mask;
      z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & mask;
      return z ^ (z >> 31n);
    };
    const indexed = w.labels.every((p) => p >= 0 && p < 1048576);
    const sites = indexed ? new Map(w.labels.map((p, i) => [p, i])) : undefined;
    const end = sites ? w.labels.reduce((a, b) => Math.max(a, b + 1), 0) : count;
    for (let p = 0; p < end; p++) {
      const cell = sites ? sites.get(p) : p;
      for (let k = 0; k < 2; k++) {
        const v = next();
        if (cell !== undefined) {
          this.a[2 * cell + k] = Number(v & 0xffffffffn);
          this.b[2 * cell + k] = Number(v >> 32n);
        }
      }
    }
  }
  at(boxes: readonly number[], player: number, from = -1, to = -1) {
    let lo = this.a[2 * player + 1]!,
      hi = this.b[2 * player + 1]!;
    for (let i = 0; i < boxes.length; i++) {
      const p = 2 * (i === from ? to : boxes[i]!);
      lo ^= this.a[p]!;
      hi ^= this.b[p]!;
    }
    return { lo: (lo | 1) >>> 0, hi: hi >>> 0 };
  }
}

/** Parent references stay inside the isolate. Send compact indices at
 * checkpoints, reconstruct only the few paths requested by a peer. */
export class Journal {
  readonly w: World;
  readonly codes: SiteCodes;
  readonly limit: number;
  private readonly refs = [new Map<number, Ref>(), new Map<number, Ref>()] as const;
  private readonly added: number[] = [];
  private readonly retired: Owner[] = [];
  private readonly prefix: Shift[];
  constructor(w: World, bytes: number, prefix: Shift[] = []) {
    this.w = w;
    this.limit = Math.min(262144, Math.max(16, Math.floor(bytes / 512)));
    this.codes = new SiteCodes(w);
    this.prefix = prefix;
  }
  get bytes() {
    return (this.refs[0].size + this.refs[1].size) * 256 + this.added.length * 8 + this.w.size * 16;
  }
  open(w: World, reverse: boolean, path: (id: number) => Shift[]) {
    if (w !== this.w) return;
    const side = reverse ? 1 : 0;
    const owner: Owner = { path };
    const book = this.refs[side];
    return {
      record: (id: number, s: State, via?: Shift[], index = -1, to = -1, anchor = s.player) => {
        const { lo, hi } = this.codes.at(s.boxes, anchor, index, to);
        const key = keyOf(lo, hi),
          old = book.get(key);
        if (old && old.hi === hi && old.owner.path) {
          if (!via && old.via) book.set(key, { lo, hi, id, owner });
          return;
        }
        if (book.size >= this.limit) book.delete(book.keys().next().value!);
        book.set(key, { lo, hi, id, owner, via });
        this.added.push(side, lo, hi);
      },
      close: () => {
        this.retired.push(owner);
        if (this.retired.length > 4) this.retired.shift()!.path = undefined;
      },
    };
  }
  flush() {
    if (!this.added.length) return;
    const output = Uint32Array.from(this.added);
    this.added.length = 0;
    return output;
  }
  answer(queries: Query[]) {
    const list: Answer[] = [];
    for (const { ticket, reverse, lo, hi } of queries.slice(0, 64)) {
      const ref = this.refs[reverse ? 1 : 0].get(keyOf(lo, hi));
      const found: Answer = { ticket, reverse };
      if (ref && ref.hi === hi && ref.owner.path) {
        const path = ref.owner.path(ref.id);
        const via = ref.via ?? [];
        found.actions = reverse ? via.concat(path) : this.prefix.concat(path, via);
      }
      list.push(found);
    }
    return list;
  }
  release() {
    for (const owner of this.retired) owner.path = undefined;
    this.retired.length = 0;
  }
}

/** Four slots per bucket, with bounded growth and deterministic replacement. */
export class PerimeterIndex {
  private cells: Uint32Array;
  private size: number;
  private readonly max: number;
  adds = 0;
  constructor(bytes: number) {
    // Two signature words plus one owner index, in each direction.
    this.max = 2 ** Math.min(26, Math.max(4, Math.floor(Math.log2(bytes / 12))));
    this.size = Math.min(65536, this.max);
    this.cells = new Uint32Array(this.size * 3);
  }
  get bytes() {
    return this.cells.byteLength;
  }
  private find(lo: number, hi: number) {
    const base = 3 * (lo & (this.size - 1) & ~3);
    for (let i = base; i < base + 12; i += 3) {
      const x = this.cells[i]!;
      if (!x || (x === lo && this.cells[i + 1] === hi)) return i;
    }
    return base + 3 * (hi >>> 30);
  }
  private put(lo: number, hi: number, who: number) {
    const i = this.find(lo, hi);
    this.cells[i] = lo;
    this.cells[i + 1] = hi;
    this.cells[i + 2] = who;
  }
  add(lo: number, hi: number, who: number) {
    this.put(lo, hi, who);
    if (++this.adds > this.size / 2 && this.size < this.max) {
      const prev = this.cells;
      this.size = Math.min(this.size * 8, this.max);
      this.cells = new Uint32Array(3 * this.size);
      for (let i = 0; i < prev.length; i += 3) if (prev[i]) this.put(prev[i]!, prev[i + 1]!, prev[i + 2]!);
    }
  }
  owner(lo: number, hi: number) {
    const i = this.find(lo, hi);
    return this.cells[i] === lo && this.cells[i + 1] === hi ? this.cells[i + 2] : undefined;
  }
}
type Attempt = { owners: [number, number]; pieces: [Shift[]?, Shift[]?] };
interface Box {
  requests: Query[];
  attempts: number;
}
export class Meetings {
  readonly w: World;
  private readonly pending = new Map<number, Attempt>();
  private readonly mail = new Map<number, Box>();
  private readonly sides: [PerimeterIndex, PerimeterIndex];
  private next = 0;
  private readonly stats = { posted: 0, confirmed: 0, rejected: 0, dropped: 0, expired: 0 };
  constructor(w: World, bytes: number) {
    this.w = w;
    this.sides = [new PerimeterIndex(bytes / 32), new PerimeterIndex(bytes / 32)];
  }
  get bytes() {
    return this.sides[0].bytes + this.sides[1].bytes;
  }
  enter(id: number) {
    this.mail.set(id, { requests: [], attempts: 0 });
  }
  leave(id: number) {
    this.mail.delete(id);
    for (const [n, a] of this.pending)
      if (a.owners.some((owner, i) => owner === id && !a.pieces[i])) {
        this.pending.delete(n);
        this.stats.expired++;
      }
  }
  publish(who: number, batch: Uint32Array) {
    const here = this.mail.get(who);
    if (!here) return;
    for (let i = 0; i + 2 < batch.length; i += 3) {
      const at = batch[i]!,
        lo = batch[i + 1]!,
        hi = batch[i + 2]!;
      if (!(lo & 1) || at > 1) continue;
      this.sides[at]!.add(lo, hi, who);
      if (here.attempts >= 2000) continue;
      const peer = this.sides[1 - at]!.owner(lo, hi);
      if (peer === undefined || peer === who) continue;
      const there = this.mail.get(peer);
      if (!there) continue;
      if (there.requests.length >= 64 || here.requests.length >= 64) {
        this.stats.dropped++;
        continue;
      }
      const ticket = ++this.next;
      this.pending.set(ticket, { owners: at ? [peer, who] : [who, peer], pieces: [] });
      here.requests.push({ ticket, lo, hi, reverse: !!at });
      there.requests.push({ ticket, lo, hi, reverse: !at });
      here.attempts++;
      this.stats.posted++;
    }
  }
  waiting(id: number) {
    return (this.mail.get(id)?.requests.length ?? 0) > 0;
  }
  take(id: number) {
    return (
      this.mail
        .get(id)
        ?.requests.splice(0)
        .filter((q) => this.pending.has(q.ticket)) ?? []
    );
  }
  accept(who: number, replies: Answer[]): Route | undefined {
    let success: Route | undefined;
    for (const { ticket, reverse, actions } of replies.slice(0, 64)) {
      const match = this.pending.get(ticket);
      if (!match || match.owners[reverse ? 1 : 0] !== who) continue;
      if (!actions) {
        this.stats.expired++;
        this.pending.delete(ticket);
        continue;
      }
      match.pieces[reverse ? 1 : 0] = actions;
      const [a, b] = match.pieces;
      if (!a || !b) continue;
      this.pending.delete(ticket);
      const route = validated(this.w, a.concat(b));
      if (!route) this.stats.rejected++;
      else {
        this.stats.confirmed++;
        success ??= route;
      }
    }
    return success;
  }
  report() {
    return {
      ...this.stats,
      bytes: this.bytes,
      front: this.sides[0].adds,
      back: this.sides[1].adds,
      pending: this.pending.size,
    };
  }
}
