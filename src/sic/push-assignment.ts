import { minimumAssignment } from './minimum-assignment.ts';
import { relayAxes as axes, type RelayState } from './observed-relay-plan.ts';

// Optimistic reverse distances. A push needs an origin AND a stance.
// Moving loads and other actors may still obstruct the forward path.
export function pushDistances(floor: ReadonlySet<number>, target: number) {
  const distances = new Map([[target, 0]]);
  for (const [cell, n] of distances)
    for (const axis of axes) {
      const from = cell - axis;
      if (floor.has(from) && floor.has(from - axis) && !distances.has(from)) distances.set(from, n + 1);
    }
  return distances;
}

// Amortise the assignment over all actor poses for the same mobile pieces.
// Only applicable when distinct loads must stay on distinct sites.
export function pushAssignment(targets: readonly ReadonlyMap<number, number>[]) {
  const estimates = new Map<string, number>();
  const estimate = (state: RelayState) => {
    const signature = state.loads.join(',');
    const previous = estimates.get(signature);
    if (previous !== undefined) return previous;
    const cost = minimumAssignment(state.loads, targets);
    estimates.set(signature, cost);
    return cost;
  };
  return {
    lowerBound: estimate,
    rank: (state: RelayState) => estimate(state) * 10,
    admit: (state: RelayState) => Number.isFinite(estimate(state)),
  };
}
