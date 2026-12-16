import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { MotionStudy } from './motion-study.ts';
import {
  findRelayPlan,
  relayAxes,
  type RelayModel,
  type RelayState,
  type RelayStep,
} from './observed-relay-plan.ts';
import { pressureRequirements, agreedOpen } from './pressure-hypotheses.ts';
import { routeCost } from './motion-passage.ts';
import { advanceBelief } from './algebra/hidden-states.ts';
import type { PressureGroup } from './pressure-hypotheses.ts';

// Reconstruct hidden contact requirements from public receipts only.
// Equal openings can have different causes. A carrier that must leave
// a site creates a different outstanding obligation in each world.
export function contactWorlds(group: PressureGroup, scope: string) {
  const models = group.live;
  if (!models.length || models.some((r) => r.inverse || r.count !== r.sites.length)) return;
  const subject = 'pressure/' + group.sites.join('/');
  const worlds = models.map((rule) => ({
    id: rule.id,
    state: { required: rule.sites, unattended: rule.sites },
  }));
  let belief = { scope, source: scope + '/unobserved', subject, worlds };
  for (const sample of group.samples) {
    const result = advanceBelief(
      belief,
      {
        scope,
        subject,
        source: belief.source,
        after: sample.ref,
        input: 'occupancy',
        value: sample.gate === 'unresolved' ? null : sample.gate,
      },
      ({ required }) => {
        const open = required.every((n) => sample.active.includes(n));
        const unattended = required.filter(
          (n) => !sample.active.includes(n) || sample.occupants?.[n] !== 'weight',
        );
        return { state: { required, unattended }, projection: open ? 'open' : 'closed' };
      },
    );
    if (!result || result.review.outside || result.review.unknown.length) return;
    belief = result.belief;
  }
  return belief;
}

// Relax occupancy for ranking only. A push requires both a landing and
// a stance behind its source. The actual relay simulator checks every move.
function distances(floor: Set<number>, target: number, push = false) {
  const field = new Map([[target, 0]]);
  for (const [n, k] of field)
    for (const d of relayAxes) {
      if (floor.has(n - d) && (!push || floor.has(n - 2 * d)) && !field.has(n - d)) field.set(n - d, k + 1);
    }
  return field;
}
function delivery(floor: Set<number>, target: number, actor: number, held: number[], footing: boolean) {
  const pushes = distances(floor, target, true),
    stances = new Map<number, Map<number, number>>();
  const accept = (p: RelayState) => (footing ? p.supports : p.loads).includes(target);
  function rank(p: RelayState) {
    if (accept(p)) return 0;
    let best = 500;
    for (const n of p.loads) {
      const cost = pushes.get(n);
      if (cost === undefined || held.includes(n)) continue;
      for (const d of relayAxes) {
        if (pushes.get(n + d) !== cost - 1 || !floor.has(n - d)) continue;
        if (!stances.has(n - d)) stances.set(n - d, distances(floor, n - d));
        const approach = stances.get(n - d)!.get(p.actors[actor]!) ?? 50;
        best = Math.min(best, cost * 12 + approach * 3);
      }
    }
    return best;
  }
  return { accept, rank };
}

export function sameLayers(a: RelayState, b: RelayState) {
  return (
    a.actors.join() === b.actors.join() &&
    a.loads.join() === b.loads.join() &&
    a.supports.join() === b.supports.join() &&
    a.reflectors.join() === b.reflectors.join()
  );
}

// Preserve every surviving conjunction. A mobile actor holding a necessary
// site must be relieved before it can participate in the destination goal.
export async function sharedCrossing(
  m: MotionStudy,
  model: RelayModel,
  remaining: number,
  execution?: NativeExecution,
) {
  const { state, active } = m.position;
  const group = m.gates?.[0]?.group;
  const actor = model.capacity.findIndex((n) => n > 0);
  if (
    m.gates?.length !== 1 ||
    model.gates.length !== 1 ||
    !group?.open ||
    group.live.length < 2 ||
    group.live.some((r) => r.inverse || r.count !== r.sites.length) ||
    !agreedOpen(group, state) ||
    !m.water.length ||
    actor < 0 ||
    !model.goals.length ||
    model.goals.length !== state.actors.length ||
    !m.candidates.every((r, i) => r.length === 1 && m.proofs[i]?.length) ||
    !m.controls.every((c) => m.verified.includes(c.action))
  )
    return;
  const req = pressureRequirements(group);
  if (!req?.mandatory.some((n) => state.actors.includes(n))) return;
  const belief = contactWorlds(group, m.initial);
  if (!belief || belief.worlds.length !== group.live.length) return;
  const required = [...new Set(belief.worlds.flatMap((w) => w.state.required))];
  const held = required.filter((n) => state.loads.includes(n));
  const tasks = [...new Set(belief.worlds.flatMap((w) => w.state.unattended))].filter(
    (n) => !held.includes(n),
  );
  if (required.some((n) => !held.includes(n) && !tasks.includes(n))) return;
  if (!tasks.every((n) => state.actors.includes(n)) || group.sites.some((n) => model.goals.includes(n)))
    return;
  // A cut in the optimistic graph is a candidate subgoal. Exchange and
  // reflection can bypass a cut, so only commit after a complete simulation.
  const domain = new Set([...model.floor, ...model.water]);
  const origin = state.actors[actor]!;
  const connected = distances(domain, origin);
  if (!model.goals.every((n) => connected.has(n))) return;
  const gaps = m.water.filter((n) => {
    if (state.supports.includes(n)) return false;
    const rest = new Set(domain);
    rest.delete(n);
    const reachable = distances(rest, origin);
    return model.goals.every((g) => !reachable.has(g));
  });
  if (
    !gaps.length ||
    gaps.length + required.length > state.loads.length ||
    tasks.length + gaps.length > remaining
  )
    return;
  tasks.push(...gaps);
  const route: RelayStep[] = [];
  let start = state,
    current = active;
  const search = {
    singleStep: true,
    yieldControl: execution?.yieldControl ?? (async () => {}),
    signal: execution?.signal,
  };
  while (tasks.length) {
    const floor = new Set([...model.floor, ...start.supports]);
    const options = tasks.map((t) => ({ t, objective: delivery(floor, t, actor, held, model.water.has(t)) }));
    options.sort((a, b) => a.objective.rank(start) - b.objective.rank(start));
    const { t, objective } = options[0]!;
    const path = await findRelayPlan({ ...model, activeActor: current, heldLoadControls: held }, start, {
      ...search,
      objective,
      maxNodes: 20000,
    });
    if (!path?.length) return;
    route.push(...path);
    if (routeCost(route, active) >= remaining) return;
    start = path.at(-1)!.after;
    current = path.at(-1)!.actor;
    tasks.splice(tasks.indexOf(t), 1);
    if (!model.water.has(t)) held.push(t);
  }
  const finish = await findRelayPlan({ ...model, activeActor: current, heldLoadControls: held }, start, {
    ...search,
    maxNodes: 62000,
  });
  if (!finish?.length) return;
  route.push(...finish);
  if (
    routeCost(route, active) > remaining ||
    route.some((s) => !agreedOpen(group, s.after) || s.before.reflectors.join() !== s.after.reflectors.join())
  )
    return;
  return route;
}
