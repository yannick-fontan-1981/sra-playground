import { jointObjective, contributions, prefer, type Outcome } from './algebra/causal-contribution.ts';
import { motionVariant, type MotionModel } from './visible-motion-experiments.ts';
import {
  relaySingleSteps,
  relayTransitionKey,
  type RelayModel,
  type RelayState,
  type RelayStep,
} from './observed-relay-plan.ts';

type Command = Pick<RelayStep, 'actor' | 'action'>;
type Future = { steps: RelayStep[]; outcome: Outcome; blocked: boolean };
const id = (t: Command) => t.actor + '/' + t.action;
const same = (a: RelayState, b: RelayState) => relayTransitionKey(a, 0, '') === relayTransitionKey(b, 0, '');
export type MotionScore = {
  source: string;
  planned: number;
  retained: number;
  removed: number;
  conditionedOn: string[];
  choices: NonNullable<ReturnType<typeof contributions>>;
  selected: string;
};

// Compare an intervention with its omission under the same model and
// the same suffix. No game state is copied, probed or read by this module.
export function motionContribution(
  source: string,
  base: RelayModel,
  start: RelayState,
  active: number,
  roles: MotionModel[][],
  route: RelayStep[],
  budget: number,
) {
  if (
    !route.length ||
    route.length > 64 ||
    !same(route[0]!.before, start) ||
    base.gates.length ||
    base.orderedGoals ||
    base.cargoGoal ||
    base.trialControl !== undefined ||
    base.goals.length < 2 ||
    !base.goals.every((g) => route.at(-1)!.after.actors.includes(g))
  )
    return;
  const criteria = base.goals.map(String);
  const goal = jointObjective(source, criteria);
  if (!goal) return;
  const step = (model: RelayModel, s: RelayState, c: Command) => {
    const controls = model.controls.map((xs, i) =>
      i === c.actor ? xs.filter((x) => x.action === c.action) : [],
    );
    return relaySingleSteps({ ...model, controls }, s).find(
      (t) => t.actor === c.actor && t.action === c.action,
    );
  };
  // World projections sometimes use a non-default hypothesis. Require a
  // single consistent role per actor explaining every step of this route.
  const hypothesis = roles.map((rs, actor) =>
    rs.find((role) => {
      const m = motionVariant(
        base,
        roles.map(() => role),
      );
      return route.every((t) => {
        if (t.actor !== actor) return true;
        const p = step(m, t.before, t);
        return p && same(p.after, t.after);
      });
    }),
  );
  if (hypothesis.includes(undefined)) return;
  const model = motionVariant(base, hypothesis as MotionModel[]);
  const read = (s: RelayState, cost: number): Outcome => ({
    source,
    cost,
    values: Object.fromEntries(base.goals.map((g) => [String(g), s.actors.includes(g)])),
  });
  function simulate(commands: Command[]): Future {
    const steps: RelayStep[] = [];
    let s = start,
      actor = active,
      cost = 0;
    for (const c of commands) {
      const t = step(model, s, c);
      if (!t) return { steps, outcome: read(s, cost), blocked: true };
      cost += 1 + Number(actor !== c.actor);
      actor = c.actor;
      steps.push(t);
      s = t.after;
      if (base.goals.every((g) => s.actors.includes(g))) break;
    }
    return { steps, outcome: read(s, cost), blocked: false };
  }
  const original = simulate(route);
  if (
    original.blocked ||
    original.outcome.cost > budget ||
    original.steps.length !== route.length ||
    original.steps.some((t, i) => !same(t.after, route[i]!.after))
  )
    return;
  const before = read(start, 0);
  const futures = new Map<string, Future>();
  const omitted = simulate(route.slice(1));
  for (const t of relaySingleSteps(model, start)) {
    const future = simulate([t, ...route.slice(1)]);
    if (future.outcome.cost <= budget) futures.set(id(t), future);
  }
  // A redundant sequence can have individually necessary members. Test
  // omission of whole prefixes as well as each alternative first input.
  for (let n = 1; n < route.length; n++) {
    const shortened = n === 1 ? omitted : simulate(route.slice(n));
    if (!shortened.blocked && shortened.outcome.cost < original.outcome.cost)
      futures.set('omit/' + n, shortened);
  }
  const choices = contributions(
    goal,
    before,
    [...futures].map(([input, f]) => ({
      input,
      applied: f.outcome,
      withheld: omitted.outcome,
    })),
    budget,
  );
  const first = id(route[0]!);
  if (!choices) return;
  const best = prefer(
    choices,
    (key) => {
      const f = futures.get(key)!;
      return !f.blocked && criteria.every((c) => f.outcome.values[c]);
    },
    first,
  );
  if (!best) return;
  const chosen = futures.get(best.input)!;
  const score: MotionScore = {
    source,
    planned: original.outcome.cost,
    retained: chosen.outcome.cost,
    removed: best.input.startsWith('omit/') ? Number(best.input.slice(5)) : 0,
    conditionedOn: hypothesis as string[],
    choices,
    selected: best.input,
  };
  return { score, route: chosen.steps };
}
