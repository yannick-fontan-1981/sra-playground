import type { PushSpace } from './push-portfolio.ts';
import type { State } from './push-step.ts';
import { sideTable } from './transport-zones.ts';

// Test the counterfactual "these occupied slots will never move". Failed
// matching proves a displacement obligation, not failure of the puzzle.
export function displacement(b: PushSpace, targets: number[]) {
  const cache = new Map<string, ReturnType<typeof sideTable>>();
  function required(s: State, pins: number[]) {
    const key = pins.join(',');
    if (!cache.has(key)) {
      if (cache.size >= 64) return false;
      const free = (p: number) => !pins.includes(p);
      cache.set(key, sideTable({ ...b, floor: new Set([...b.floor].filter(free)) }, targets.filter(free)));
    }
    return (
      cache.get(key)?.possible({ player: s.player, boxes: s.boxes.filter((p) => !pins.includes(p)) }) ===
      false
    );
  }
  return (s: State) => {
    const parked = targets.filter((p) => s.boxes.includes(p));
    if (!parked.length || parked.length === targets.length) return 0;
    const forced = parked.filter((p) => required(s, [p])).length;
    return forced || Number(parked.length > 1 && required(s, parked));
  };
}

// Maximal straight runs in which a load can neither turn nor be bypassed.
export function passages(b: PushSpace, targets: number[]) {
  const { floor, directions } = b;
  const runs: { cells: number[]; capacity: number }[] = [];
  const awkward = new Set<number>();
  for (const d of directions) {
    if (d <= 0) continue;
    const narrow = (p: number) =>
      floor.has(p) &&
      floor.has(p + d) &&
      floor.has(p - d) &&
      directions.every((e) => e === d || e === -d || !floor.has(p + e));
    for (const first of floor) {
      if (!narrow(first) || narrow(first - d)) continue;
      const cells: number[] = [];
      for (let p = first; narrow(p); p += d) cells.push(p);
      if (cells.length < 2) continue;
      const capacity = cells.filter((p) => targets.includes(p)).length;
      runs.push({ cells, capacity });
      for (const p of cells.slice(capacity ? 0 : 1)) awkward.add(p);
    }
  }
  function blocked(s: State) {
    for (const { cells, capacity } of runs) {
      const loads = cells.filter((p) => s.boxes.includes(p));
      if (loads.length < 2 || loads.length <= capacity) continue;
      // No first outward push is possible unless the operator is
      // between the outermost loads. An outside detour cannot help.
      const i = cells.indexOf(s.player);
      if (i < cells.indexOf(loads[0]!) || i > cells.indexOf(loads.at(-1)!)) return true;
    }
    return false;
  }
  // An inconvenient parking spot is only a scheduling penalty. Never
  // turn the heuristic into a deadlock verdict or a reset request.
  function inefficient(s: State, p: number, reverse: boolean, area: ReadonlyMap<number, number>) {
    if (targets.includes(p)) return false;
    if (awkward.has(p)) return true;
    for (const d of directions)
      for (const e of directions) {
        if (d === e || d === -e) continue;
        if (reverse) {
          if (
            floor.has(p + d) &&
            !s.boxes.includes(p + d) &&
            !floor.has(p + 2 * d) &&
            !floor.has(p - d) &&
            !floor.has(p + d + e) &&
            !floor.has(p - d + e)
          )
            return true;
        } else if (!floor.has(p - d + e) && !floor.has(p - d - e) && floor.has(p - e)) {
          if (!floor.has(p + e) && (!area.has(p - e) || area.has(p + d))) return true;
          if (s.boxes.includes(p + e) && !area.has(p - e)) return true;
        }
      }
    return false;
  }
  return { blocked, inefficient };
}
