import type { PushSpace } from './push-portfolio.ts';
import { sideTable } from './transport-zones.ts';

// Ranking only: a player can sometimes move the apparent obstruction.
// A target bit is present if *some* initial side of this load can serve it.
// Later side changes still require a real walk around the load.
export function packingGuidance(b: PushSpace, order: readonly number[], bytes: number) {
  const { floor, directions, goals } = b;
  const size = floor.size;
  if (
    !size ||
    size > 256 ||
    goals.length > 30 ||
    order.length !== goals.length ||
    new Set(order).size !== goals.length ||
    !goals.every((p) => order.includes(p)) ||
    bytes < 128 * size * size + 64 * size * (order.length + 1)
  )
    return;
  function reachable(blocked: ReadonlySet<number>) {
    const available = new Set([...floor].filter((p) => !blocked.has(p)));
    const table = sideTable({ ...b, floor: available }, goals)!;
    const masks = new Map<number, number>();
    for (const p of available) {
      let mask = 0;
      for (const d of directions) mask |= table.options(p, p + d);
      masks.set(p, mask);
    }
    return masks;
  }
  const baseline = reachable(new Set());
  const changed = new Map<number, Set<number>>();
  function row(p: number) {
    const old = changed.get(p);
    if (old) return old;
    const lost = new Set<number>();
    if (!goals.includes(p)) {
      const masks = reachable(new Set([p]));
      for (const [x, before] of baseline)
        if (x !== p && !goals.includes(x) && before & ~(masks.get(x) ?? 0)) lost.add(x);
    }
    changed.set(p, lost);
    return lost;
  }
  // Advance the warning to the last point where a plan's inaccessible
  // region changed. Preserve the raw tail when there is no later change.
  const zones: Set<number>[] = [];
  const parked = new Set<number>();
  let previous = new Set<number>(),
    last = 0;
  for (let i = 0; i < order.length; i++) {
    const masks = i === 0 ? baseline : reachable(parked);
    const lost = new Set([...masks].filter(([p, m]) => !m && baseline.get(p)).map(([p]) => p));
    zones[i] = lost;
    if (previous.size !== lost.size || [...lost].some((p) => !previous.has(p))) {
      for (let j = last; j <= i; j++) zones[j] = lost;
      previous = lost;
      last = i;
    }
    parked.add(order[i]!);
  }
  return {
    misplaced: (boxes: readonly number[], prefix: number) =>
      boxes.filter((p) => zones[prefix]?.has(p)).length,
    hotspots(boxes: readonly number[]) {
      const affected = new Set<number>();
      for (const p of boxes) {
        const remove = row(p);
        for (const q of boxes) if (remove.has(q)) affected.add(q);
      }
      return affected.size;
    },
  };
}
