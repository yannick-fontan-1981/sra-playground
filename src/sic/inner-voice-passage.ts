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
  const costs = new Map(goals.map((g) => [g, 0])),
    queue = [...goals],
    axes = [-64, 64, -1, 1];
  for (let i = 0; i < queue.length; i++) {
    const at = queue[i]!;
    for (const d of axes) {
      const cell = at + d;
      if (!floor.has(cell) && !water.has(cell)) continue;
      const cost = costs.get(at)! + Number(water.has(cell));
      if (cost >= (costs.get(cell) ?? Infinity)) continue;
      costs.set(cell, cost);
      queue.push(cell);
    }
  }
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
