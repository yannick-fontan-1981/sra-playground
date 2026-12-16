import { minimumAssignment } from '../minimum-assignment.ts';
import {
  relaySingleSteps,
  type RelayModel,
  type RelayState,
  type RelayStep,
} from '../observed-relay-plan.ts';
import { motionOutcome, motionVariant, type MotionModel } from '../visible-motion-experiments.ts';

type Option = { steps: RelayStep[]; roles: MotionModel[] };
type Path = {
  state: RelayState;
  active: number;
  steps: RelayStep[];
  cost: number;
  risk: number;
  remaining: number;
  roles: MotionModel[][];
  rank: number;
};

// Compare whole public poses. Two routes to the same destination can leave
// very different access for the other actors. A role is fixed within a path.
export function goalContinuation(
  base: RelayModel,
  initial: RelayState,
  active: number,
  roles: MotionModel[][],
  budget: number,
  maxExpanded = 90000,
) {
  const goals = new Set(base.goals);
  const missing = (s: RelayState) => goals.size - s.actors.filter((a) => goals.has(a)).length;
  const distances = base.goals.map((goal) => {
    const field = new Map([[goal, 0]]);
    for (const [p, cost] of field)
      for (const d of [1, -1, 64, -64]) {
        const n = p + d;
        if (base.floor.has(n) && !field.has(n)) field.set(n, cost + 1);
      }
    return field;
  });
  const models = roles.map(
    (possible, i) =>
      new Map(
        possible.map((role) => [
          role,
          motionVariant(
            { ...base, controls: base.controls.map((c, j) => (j === i ? c : [])) },
            roles.map(() => role),
          ),
        ]),
      ),
  );
  let expanded = 0;
  function options(p: Path, actor: number) {
    const variants = new Map<string, Option>();
    for (const role of p.roles[actor]!) {
      const model = models[actor]!.get(role)!;
      const queue: { state: RelayState; steps: RelayStep[] }[] = [{ state: p.state, steps: [] }];
      const seen = new Set([motionOutcome(p.state, actor)]);
      const reached = new Set<number>();
      for (let i = 0; i < queue.length && i < 700 && expanded < maxExpanded; i++) {
        const { state, steps } = queue[i]!;
        if (p.cost + steps.length + Number(p.active !== actor) >= budget) break;
        expanded++;
        for (const step of relaySingleSteps(model, state)) {
          const after = step.after,
            key = motionOutcome(after, actor);
          if (seen.has(key)) continue;
          seen.add(key);
          const route = [...steps, step];
          const target = after.actors[actor]!;
          if (missing(after) < p.remaining) {
            if (reached.has(target)) continue;
            reached.add(target);
            const signature = route.map((s) => s.action + '@' + motionOutcome(s.after, actor)).join('/');
            const same = variants.get(signature);
            if (same) same.roles.push(role);
            else variants.set(signature, { steps: route, roles: [role] });
          } else queue.push({ state: after, steps: route });
        }
        if (reached.size === p.remaining) break;
      }
    }
    return variants.values();
  }
  const root: Path = {
    state: initial,
    active,
    steps: [],
    cost: 0,
    risk: 0,
    roles,
    remaining: missing(initial),
    rank: 0,
  };
  let frontier = [root],
    best: Path | undefined;
  // Each milestone increases simultaneous coverage. Distance estimates
  // unfinished assignments only and cannot certify reachability.
  while (frontier.length && expanded < maxExpanded) {
    const next = new Map<string, Path>();
    for (const p of frontier) {
      for (const actor of p.state.actors.keys()) {
        if (goals.has(p.state.actors[actor]!)) continue;
        for (const opt of options(p, actor)) {
          const state = opt.steps.at(-1)!.after;
          const cost = p.cost + opt.steps.length + Number(actor !== p.active);
          // Charge one command-equivalent per halving of supporting models.
          // This ranks hypotheses without recording a prediction as a fact.
          const risk = p.risk + Math.log2(p.roles[actor]!.length / opt.roles.length);
          const left = missing(state);
          const estimate = left ? minimumAssignment(state.actors, distances, base.floor.size + 1) : 0;
          const rank = cost + risk + estimate;
          const path: Path = {
            state,
            steps: [...p.steps, ...opt.steps],
            active: actor,
            cost,
            risk,
            remaining: left,
            roles: p.roles.map((rs, i) => (i === actor ? opt.roles : rs)),
            rank,
          };
          if (!best || left < best.remaining || (left === best.remaining && rank < best.rank)) best = path;
          if (!left) continue;
          const key = motionOutcome(state, actor) + '/' + JSON.stringify(path.roles);
          if ((next.get(key)?.rank ?? Infinity) > rank) next.set(key, path);
        }
      }
    }
    if (best?.remaining === 0) break;
    frontier = [...next.values()].sort((a, b) => a.remaining - b.remaining || a.rank - b.rank).slice(0, 8);
  }
  return best && { steps: best.steps, remaining: best.remaining, cost: best.cost, risk: best.risk, expanded };
}
