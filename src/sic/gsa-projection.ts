import { contributions, jointObjective } from './algebra/causal-contribution.ts';
import {
  relaySingleSteps,
  relayTransitionKey,
  type RelayModel,
  type RelayState,
  type RelayStep,
} from './observed-relay-plan.ts';
import { routeCost } from './motion-passage.ts';

// Relative to one learned model and a frozen suffix. A blocked suffix stops
// at its last executable state. This is not an assertion about hidden physics.
export function projectionProgress(
  source: string,
  model: RelayModel,
  route: RelayStep[],
  active: number,
  remaining: number,
) {
  const objective = jointObjective(source, model.goals.map(String));
  const pivot = route.findIndex((t) => t.projected.length > 0);
  const cost = routeCost(route, active);
  if (
    !objective ||
    model.orderedGoals ||
    model.cargoGoal ||
    pivot < 0 ||
    route.length > 256 ||
    !Number.isInteger(remaining) ||
    remaining < 1
  )
    return;
  const first = route[0]!,
    initial = first.before;
  const prefix = routeCost(route.slice(0, pivot + 1), active);
  const read = (s: RelayState, cost: number) => ({
    source,
    cost,
    values: Object.fromEntries(model.goals.map((g) => [String(g), s.actors.includes(g)])),
  });
  const applied = read(route.at(-1)!.after, cost);
  if (!Object.values(applied.values).every(Boolean)) return;
  // Revalidate the prefix/suffix against the model, including each actor switch.
  const same = (s: RelayState, t: RelayState) =>
    relayTransitionKey(s, 0, '') === relayTransitionKey(t, 0, '');
  function replay(omit: number) {
    let state = initial;
    const steps: RelayStep[] = [];
    for (const [i, t] of route.entries()) {
      if (i === omit) continue;
      const matches = relaySingleSteps(model, state).filter(
        (x) => x.actor === t.actor && x.action === t.action,
      );
      if (matches.length > 1) return;
      const move = matches[0];
      if (!move) return omit < 0 ? undefined : { stopped: i, outcome: read(state, routeCost(steps, active)) };
      if (
        omit < 0 &&
        (!same(t.before, state) || !same(t.after, move.after) || move.projected.join() !== t.projected.join())
      )
        return;
      steps.push(move);
      state = move.after;
    }
    return { stopped: null, outcome: read(state, routeCost(steps, active)) };
  }
  if (!replay(-1)) return;
  const indices = [...new Set([0, pivot])];
  const omit = indices.map(replay);
  if (omit.some((x) => !x)) return;
  const scores = contributions(
    objective,
    read(initial, 0),
    indices.map((i, k) => ({ input: String(i), applied, withheld: omit[k]!.outcome })),
    cost,
  );
  if (!scores) return;
  const trials = scores.map((x, k) => ({
    step: indices[k]!,
    score: x.score,
    gain: x.gained?.length ?? 0,
    stopped: omit[k]!.stopped,
  }));
  // When the complete witness exceeds the cap, the shorter experiment
  // (reach and test the projected transfer) must itself fit. Never grant
  // execution credit to the projected suffix.
  const useful = prefix <= remaining && trials.every((x) => x.score !== null && x.score > 0 && x.gain > 0);
  return {
    source,
    action: first.actor === active ? first.action : 'ACTION6',
    goals: model.goals.length,
    prefix,
    cost,
    remaining,
    trials,
    useful,
  };
}
export type ProjectionReview = NonNullable<ReturnType<typeof projectionProgress>>;
