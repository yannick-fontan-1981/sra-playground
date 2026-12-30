import { fragments, nearby, passages, passageEdits, type Passages } from './room-fragments.ts';
import { SiteCuts } from './articulation.ts';
import type { Rooms } from './rooms.ts';

type Row = Uint32Array;
const mark = (bits: Row, id: number) => {
  const i = id >>> 5;
  bits[i] = bits[i]! | (1 << id);
};
const has = (bits: Row, id: number) => !!(bits[id >>> 5]! & (1 << id));
function each(word: number, offset: number, visit: (k: number) => void) {
  for (; word; word &= word - 1) visit(offset + 31 - Math.clz32(word & -word));
}

/** Slot statistics persist across parents, but no board-dependent row
 * can escape the expansion that produced it. */
export class RoomUse {
  readonly built: Uint32Array;
  readonly hit: Uint32Array;
  readonly skipped: Uint32Array;
  constructor(n: number) {
    this.built = new Uint32Array(n);
    this.hit = new Uint32Array(n);
    this.skipped = new Uint32Array(n);
  }
  worthwhile(i: number) {
    if (this.built[i]! >= 8 && this.hit[i]! < 2 * this.built[i]!) {
      this.skipped[i] = this.skipped[i]! + 1;
      if (this.skipped[i]! % 32 !== 0) return false;
    }
    this.built[i] = this.built[i]! + 1;
    return true;
  }
}

/** For repeated relocations within one room, open the source once.
 * Removing a non-cut vertex can only delete its own contacts. A split
 * falls back to recomputing that one room with the destination closed. */
function openedRoom(layout: Rooms, room: number, free: Uint8Array, links: Passages, words: number) {
  const { w, adjacent, labels } = layout;
  const skip = new Uint8Array(w.size),
    blocked = free.slice();
  for (const p of w.cells) {
    if (labels[p]! < 0) skip[p] = 1;
    else if (labels[p] !== room) blocked[p] = 1;
  }
  const cuts = new SiteCuts(w, false);
  cuts.measure(blocked, skip);
  const parts = fragments(layout, room, free, links);
  const misses = new Map<number, number>();
  const sites = new Map<number, { size: number; counts: Map<number, number>; ports: Set<number> }>();
  for (const { cells, touch } of parts) {
    const counts = new Map<number, number>();
    for (const p of cells) {
      const ports = new Set<number>();
      nearby(layout, links, p, ports);
      for (const x of ports) counts.set(x, 1 + (counts.get(x) ?? 0));
      sites.set(p, { size: cells.length, counts, ports });
    }
    for (const x of adjacent[room]!) if (!touch.has(x)) misses.set(x, 1 + (misses.get(x) ?? 0));
  }
  return (to: number) => {
    const here = sites.get(to);
    if (!here || cuts.regions[to]! > cuts.components) return;
    const row = new Uint32Array(words);
    for (const x of adjacent[room]!) {
      const times = here.counts.get(x) ?? 0;
      const lostElsewhere = (misses.get(x) ?? 0) > Number(times === 0);
      if (sites.size === 1 || lostElsewhere || (here.size > 1 && times <= Number(here.ports.has(x))))
        mark(row, x);
    }
    return row;
  };
}

/** Directed losses are kept in rows of 32-bit words. A pair counts once
 * even if either side, or both sides, lose their last connection. */
export function roomPairs(layout: Rooms, occupied: Uint8Array, use: RoomUse) {
  const { groups, adjacent, labels } = layout,
    n = groups.length,
    words = Math.ceil(n / 32);
  const parentLinks = passages(layout, occupied),
    edit = passageEdits(layout, parentLinks);
  function evaluate(x: number, mask: Uint8Array, links: Passages) {
    const row = new Uint32Array(words);
    if (!adjacent[x]!.size) return row;
    const pieces = fragments(layout, x, mask, links);
    for (const y of adjacent[x]!)
      if (!pieces.length || pieces.some((part) => !part.touch.has(y))) mark(row, y);
    return row;
  }
  const rows = groups.map((_, x) => evaluate(x, occupied, parentLinks));
  let parent = 0;
  for (const [x, row] of rows.entries())
    for (let i = 0; i < words; i++)
      each(row[i]!, i * 32, (y) => {
        if (y > x || !has(rows[y]!, x)) parent++;
      });
  const changes = new Map<number, Row>(),
    cache = new Map<number, Row>();
  function count() {
    let total = parent;
    for (const [x, row] of changes) {
      const old = rows[x]!;
      for (let i = 0; i < words; i++)
        each(old[i]! ^ row[i]!, i * 32, (y) => {
          const before = rows[y]!,
            after = changes.get(y) ?? before;
          if (y < x && has(before, x) !== has(after, x)) return;
          total += Number(has(row, y) || has(after, x)) - Number(has(old, y) || has(before, x));
        });
    }
    return total;
  }
  let previous = -1,
    repeated = false;
  let fast: ReturnType<typeof openedRoom> | undefined;
  let anchor = -1,
    alternate: Passages | undefined;
  function child(mask: Uint8Array, from: number, to: number) {
    if (from === to) return parent;
    const a = labels[from]!,
      b = labels[to]!;
    if (previous !== from) {
      previous = from;
      repeated = false;
      fast = undefined;
    }
    changes.clear();
    if (a >= 0 && a === b) {
      if (!adjacent[a]!.size) return parent;
      if (repeated && !fast && use.worthwhile(a)) {
        const free = mask.slice();
        free[to] = 0;
        fast = openedRoom(layout, a, free, parentLinks, words);
      }
      repeated = true;
      const row = fast?.(to);
      if (row) use.hit[a] = use.hit[a]! + 1;
      changes.set(a, row ?? evaluate(a, mask, parentLinks));
      return count();
    }
    // The value of a room row depends only on its own cells and
    // adjacent passages. A one-site edit can be shared by siblings.
    const update = (room: number, site: number, links: Passages) => {
      const k = site * n + room;
      let row = site < 0 ? undefined : cache.get(k);
      if (!row) {
        row = evaluate(room, mask, links);
        if (site >= 0 && cache.size < 512) cache.set(k, row);
      }
      changes.set(room, row);
    };
    if (a < 0 || b < 0) {
      const affected = new Set<number>();
      if (a < 0) nearby(layout, parentLinks, from, affected);
      if (b < 0) for (const q of parentLinks[to] ?? []) affected.add(labels[q]!);
      // Opening and closing two different passages is a joint edit.
      const site = a < 0 && b < 0 ? -1 : a < 0 ? from : to;
      if (affected.size) {
        if (site < 0 || anchor !== site || !alternate) {
          alternate = edit(mask, from, to);
          anchor = site;
        }
        for (const room of affected) update(room, room === a || room === b ? -1 : site, alternate);
      }
    }
    if (a >= 0 && !changes.has(a)) update(a, from, parentLinks);
    if (b >= 0 && !changes.has(b)) update(b, to, parentLinks);
    return count();
  }
  return { parent, child };
}
