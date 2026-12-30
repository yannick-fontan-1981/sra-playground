import type { World } from './world.ts';
import { Sides, relaxedDistances } from './distances.ts';
import type { EventOrder } from './placement.ts';

/** A site gets a penalty once its item cannot serve any remaining
 * demand without first undoing the current permanent prefix. */
export class EventZones {
  readonly w: World;
  readonly order: EventOrder;
  readonly rows: Uint8Array[] = [];
  private readonly distances = new Map<number, Int32Array>();
  constructor(w: World, order: EventOrder, tail: boolean) {
    this.w = w;
    this.order = order;
    const { entries, parks } = order;
    if (entries.length < 2) return;
    const sources = (fixed: number[], targets: number[]) => {
      const blocked = w.mask(fixed),
        sides = new Sides(w, fixed);
      const found = new Uint8Array(w.size);
      for (const p of new Set(targets)) {
        if (blocked[p]) continue;
        found[p] = 1;
        for (const state of sides.routes(p, undefined, true)) found[state.site] = 1;
      }
      return found;
    };
    const possible = sources([], w.goals);
    let last = 0;
    let previous = new Uint8Array(w.size);
    const fixed: number[] = [];
    for (let i = 0; i < entries.length - 1; i++) {
      const e = entries[i]!;
      if (e.until < 0) fixed.push(e.to);
      const remaining = entries.slice(i + 1).map((x) => x.to);
      for (const [p, end] of parks) if (end < 0 || i < end) remaining.push(p);
      const available = sources(fixed, remaining);
      const row = Uint8Array.from(possible, (v, p) => (v && !available[p] ? 1 : 0));
      for (const p of fixed) row[p] = 0;
      if (row.some((v, p) => v !== previous[p])) {
        for (let k = last; k <= i; k++) this.rows[k] = row;
        last = i;
        previous = row;
      } else if (tail) this.rows[i] = row;
    }
  }
  count(boxes: number[], index: number) {
    const row = this.rows[index];
    return row ? boxes.reduce((sum, p) => sum + row[p]!, 0) : 0;
  }
  distance(index: number) {
    if (index >= this.order.entries.length - 1) return;
    let d = this.distances.get(index);
    if (!d) {
      const row = this.rows[index];
      const fixed = this.w.mask(
        this.order.entries
          .slice(0, index + 1)
          .filter((e) => e.until < 0)
          .map((e) => e.to),
      );
      const seeds = this.w.cells.filter((p) => row?.[p]);
      d = relaxedDistances(this.w, seeds, false, fixed);
      this.distances.set(index, d);
    }
    return d;
  }
  next(occ: Uint8Array) {
    const { entries, initial } = this.order;
    for (let i = 0; i < initial; i++) {
      const e = entries[i]!;
      if (e.until === -1 && !occ[e.to]) return -1;
    }
    let end = entries.length;
    for (let i = end - 1; i >= initial; i--) {
      const { to, until } = entries[i]!;
      if (!occ[to] && (until < 0 || until >= end)) end = i;
    }
    return entries[end]?.to ?? -1;
  }
}
