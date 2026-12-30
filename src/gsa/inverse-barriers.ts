import type { State } from './push-step.ts';
import type { PushSpace } from './push-portfolio.ts';

// Remove loads that could ever be pulled if the operator could change
// sides freely. None of those left can be the first one to move.
export function inverseBarriers(b: PushSpace, origins: readonly number[], live: ReadonlySet<number>) {
  const { floor, directions } = b;
  const targets = new Set(origins);
  return {
    frozen(s: State) {
      const fixed = new Set(s.boxes);
      const free = (p: number) => floor.has(p) && !fixed.has(p);
      let before;
      do {
        before = fixed.size;
        for (const p of fixed)
          if (directions.some((d) => live.has(p + d) && free(p + d) && free(p + 2 * d))) fixed.delete(p);
      } while (fixed.size < before);
      for (const p of fixed) if (!targets.has(p)) return true;
      return false;
    },
    // To put a load back on an empty origin by pulling, the operator
    // must first stand there. To move a misplaced load for the first
    // time, one of its neighboring stances must become reachable.
    obligations(s: State, area: ReadonlyMap<number, number>, fence: ReadonlySet<number>) {
      const missing = origins.find((p) => !s.boxes.includes(p) && !area.has(p));
      if (missing !== undefined) return new Set([missing]);
      const outside = s.boxes.find((p) => !targets.has(p) && !fence.has(p));
      if (outside !== undefined)
        return new Set(directions.map((d) => outside + d).filter((p) => floor.has(p)));
    },
  };
}
