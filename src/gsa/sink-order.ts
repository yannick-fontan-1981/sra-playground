import { minimumAssignment } from '../sic/minimum-assignment.ts';
import type { PushSpace } from './push-portfolio.ts';

// Plan a packing order by evacuating goals to single-use origins. The planner
// may remove a load on arrival. Therefore its events only guide ordering;
// only the concrete transition graph can return a playable route.
export function sinkOrder(
  space: PushSpace,
  targets: number[],
  sources: number[],
  maps: readonly ReadonlyMap<number, number>[],
  budget = 512,
) {
  const { floor, directions } = space;
  const path: number[] = [],
    seen = new Set<string>();
  let longest: number[] = [],
    work = 0;
  function visit(rest: number[], bases: number[]): boolean {
    if (rest.length > 64 || work++ >= budget) return false;
    if (path.length > longest.length) longest = path.slice();
    if (!rest.length) return true;
    const key = rest.join(',') + '/' + bases.join(',');
    if (seen.has(key)) return false;
    seen.add(key);
    const offers: { target: number; base: number; score: number }[] = [];
    for (const target of rest) {
      const obstacles = new Set(rest.filter((q) => q !== target));
      const open = (p: number) => floor.has(p) && !obstacles.has(p);
      const pulls = new Map([[target, 0]]);
      for (const [p, d] of pulls)
        for (const axis of directions) {
          if (!pulls.has(p + axis) && open(p + axis) && open(p + 2 * axis)) pulls.set(p + axis, d + 1);
        }
      for (const base of bases) {
        const distance = pulls.get(base);
        if (distance === undefined) continue;
        const separation = directions.filter((d) => !open(base + d)).length;
        offers.push({ target, base, score: distance + separation });
      }
    }
    offers.sort((a, b) => b.score - a.score);
    for (const { base, target } of offers) {
      if (work >= budget) break;
      const other = rest.filter((x) => x !== target),
        available = bases.filter((x) => x !== base);
      const remaining = other.map((x) => maps[targets.indexOf(x)]!);
      if (!Number.isFinite(minimumAssignment(available, remaining))) continue;
      path.push(target);
      if (visit(other, available)) return true;
      path.pop();
    }
    return false;
  }
  visit(targets, sources);
  return targets.filter((x) => !longest.includes(x)).concat(longest.reverse());
}
