import type { World } from './world.ts';
import { assignment } from './distances.ts';

/** Every member of a restricted source set must finish in that set's
 * reachable union. Counts provide a cheap incremental condition; exact
 * matching is reserved for commitment to a new intermediate target. */
export class SourceCoverage {
  readonly maps: ReturnType<typeof assignment>;
  readonly classes: Uint8Array[] = [];
  readonly demand: number[] = [];
  readonly members: number[][];
  readonly enabled: boolean;
  constructor(w: World) {
    const maps = (this.maps = assignment(w, w.start.boxes, false, true, w.start.player));
    const sets = maps.maps.map((m) => w.cells.filter((c) => m[c]! >= 0));
    const union = w.cells.filter((c) => maps.nearest[c]! >= 0);
    const seen = new Set<string>();
    const ranked = sets.slice().sort((a, b) => a.length - b.length);
    for (const set of ranked) {
      if (set.length === union.length) continue;
      const key = set.join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      const mask = w.mask(set);
      this.classes.push(mask);
      this.demand.push(sets.filter((group) => group.every((c) => mask[c])).length);
      if (this.classes.length === 64) break;
    }
    this.members = Array.from({ length: w.size }, (_, p) =>
      this.classes.flatMap((mask, i) => (mask[p] ? [i] : [])),
    );
    this.enabled = this.counts(w.goals).every((n, i) => n >= this.demand[i]!) && maps.feasible(w.goals);
  }
  counts(boxes: readonly number[]) {
    const available = new Int32Array(this.classes.length);
    for (const b of boxes) for (const i of this.members[b]!) available[i] = available[i]! + 1;
    return available;
  }
  allows(counts: Int32Array, source: number, destination: number) {
    if (this.maps.nearest[destination]! < 0) return false;
    for (const j of this.members[source]!)
      if (!this.classes[j]![destination] && counts[j]! <= this.demand[j]!) return false;
    return true;
  }
}
