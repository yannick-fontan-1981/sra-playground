import { expectationFor } from './expected-coherences.ts';
import type { RelayMotion, RelayState, RelayStep } from './observed-relay-plan.ts';

// Attach each measurement to the command in observation order. The order
// of the command table is unrelated to the order in which it was learned.
export type MeasuredDirection = { action: string; axis: number; evidence: string };
export function measuredDirections(
  source: string,
  available: readonly string[],
  controls: readonly RelayMotion[],
  verified: readonly string[],
  proofs: readonly string[],
  prior: readonly MeasuredDirection[] = [],
) {
  if (
    !source ||
    verified.length !== proofs.length ||
    !verified.length ||
    new Set(proofs).size !== proofs.length
  )
    return;
  const directions: MeasuredDirection[] = [];
  for (const [i, action] of verified.entries()) {
    const evidence = proofs[i]!,
      entries = controls.filter((c) => c.action === action);
    if (!evidence || entries.length !== 1 || !available.includes(action)) return;
    const axis = entries[0]!.axis;
    if (
      ![1, -1, 64, -64].includes(axis) ||
      directions.some((d) => d.action === action || d.axis === axis) ||
      prior.some((d) => (d.action === action) !== (d.axis === axis)) ||
      !expectationFor(
        'C24',
        source,
        ['origine', 'direction/' + action, evidence],
        ['utilisation', action, 'direction/' + action],
      )
    )
      return;
    directions.push({ action, axis, evidence });
  }
  return directions;
}

const axes = [-64, 64, -1, 1];
// Minimum number of missing floor cells on a walk. Purchased supports
// belong to floor even when their original substrate is still in water.
export function missingFloorCosts(
  floor: ReadonlySet<number>,
  water: ReadonlySet<number>,
  roots: readonly number[],
) {
  const costs = new Map(roots.map((g) => [g, 0])),
    queue = [...roots];
  for (let i = 0; i < queue.length; i++) {
    const at = queue[i]!;
    for (const d of axes) {
      const cell = at + d;
      if (
        (Math.abs(d) === 1 && Math.floor(at / 64) !== Math.floor(cell / 64)) ||
        (!floor.has(cell) && !water.has(cell))
      )
        continue;
      const cost = costs.get(at)! + Number(!floor.has(cell));
      if (cost >= (costs.get(cell) ?? Infinity)) continue;
      costs.set(cell, cost);
      queue.push(cell);
    }
  }
  return costs;
}

// In any tree connecting three terminals, the three paths meet at one
// junction. Count its price only once. This is exact for the relaxed walk,
// a lower bound for delivery with obstacles and orientation constraints.
export function missingFloorForPair(
  floor: ReadonlySet<number>,
  water: ReadonlySet<number>,
  origin: number,
  goals: readonly number[],
) {
  if (goals.length !== 2 || ![origin, ...goals].every((t) => floor.has(t))) return Infinity;
  const [a, b, c] = [origin, ...goals].map((t) => missingFloorCosts(floor, water, [t]));
  let best = Infinity;
  for (const [p, d] of a!)
    best = Math.min(best, d + (b!.get(p) ?? Infinity) + (c!.get(p) ?? Infinity) - 2 * Number(!floor.has(p)));
  return best;
}

// A dry component is a milestone only when reaching it reduces the minimum
// number of unsupported cells between each carrier and a destination.
// A new floating support can move again, so keep the original banks fixed.
export function nearerBank(
  floor: ReadonlySet<number>,
  water: ReadonlySet<number>,
  goals: number[],
  actors: number[],
) {
  if (!water.size || !goals.length || !actors.length) return;
  const costs = missingFloorCosts(floor, water, goals);
  const depth = costs.get(actors[0]!);
  if (!depth || actors.some((a) => costs.get(a) !== depth)) return;
  const shore = new Set([...floor].filter((n) => (costs.get(n) ?? Infinity) < depth));
  const landings = [...shore].filter((n) => axes.some((d) => water.has(n + d) && costs.get(n + d) === depth));
  if (!landings.length) return;
  const gap = (a: number, b: number) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));
  return {
    depth,
    landings,
    accept: (s: RelayState) => s.actors.every((a) => shore.has(a)),
    rank: (s: RelayState) =>
      s.actors.reduce((sum, a) => sum + (shore.has(a) ? 0 : Math.min(...landings.map((n) => gap(a, n)))), 0) *
        3 -
      (s.supports.length ? 7 : 0),
  };
}

export function explainHandover(source: string, sites: number[], step: RelayStep) {
  const changes = [];
  for (const site of sites) {
    const actor = step.before.actors.indexOf(site);
    if (actor < 0 || !step.after.loads.includes(site)) continue;
    const from = step.after.actors[actor]!;
    if (
      !step.before.loads.includes(from) ||
      !expectationFor(
        'C19',
        source,
        ['contact', String(site)],
        ['occupe', 'actor/' + actor, String(site)],
        ['compatible', 'load/' + from, String(site)],
      )
    )
      return;
    changes.push({ actor, site, from });
  }
  return changes;
}

// The projected exchange has two endpoints. Neither the disappearance of
// the actor nor the arrival of a load alone establishes a handover.
export function handoverObserved(changes: NonNullable<ReturnType<typeof explainHandover>>, pose: RelayState) {
  return changes.every(
    ({ actor, site, from }) =>
      pose.actors[actor] === from && pose.loads.includes(site) && !pose.loads.includes(from),
  );
}
