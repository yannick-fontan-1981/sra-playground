import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import { backwardPlan, type Operator } from './algebra/regression.ts';
import type { MotionStudy } from './motion-study.ts';
import { agreedOpen, pressureRequirements, weighted } from './pressure-hypotheses.ts';
import { routeCost } from './motion-passage.ts';
import {
  findRelayPlan,
  relayAxes,
  relaySingleSteps,
  type RelayModel,
  type RelayState,
  type RelayStep,
} from './observed-relay-plan.ts';
import { sameLayers } from './motion-beliefs.ts';

function component(domain: Set<number>, from: number, omit: number) {
  const region = new Set([from]);
  for (const n of region)
    for (const d of relayAxes) if (n + d !== omit && domain.has(n + d)) region.add(n + d);
  return region;
}
const distance = (a: number, b: number) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));

// An actor that has pushed a load may also transmit the displacement to
// another actor or a longer line. This is a prediction until physically checked.
export function transmission(model: RelayModel, step: RelayStep) {
  const { actor, action, before, after } = step;
  const axis = model.controls[actor]?.find((c) => c.action === action)?.axis;
  if (!axis || !model.capacity[actor] || before.reflectors.length || before.subjects?.length) return;
  let count = 0,
    peer = false;
  for (
    let n = before.actors[actor]! + axis;
    before.actors.includes(n) || before.loads.includes(n);
    n += axis
  ) {
    count++;
    peer ||= before.actors.includes(n);
  }
  if (!count || (!peer && count <= model.capacity[actor]!)) return;
  const local = {
    ...model,
    capacity: model.capacity.map((cap, i) => (i === actor ? count : cap)),
    controls: model.controls.map((cs, i) => (i === actor ? cs.filter((c) => c.action === action) : [])),
    allowIntermediatePeerPush: true,
  };
  const produced = relaySingleSteps(local, before)[0];
  if (!produced || !sameLayers(produced.after, after)) return;
  return { count, peer };
}

export type RegressedPath = { chain: string[]; route: RelayStep[] };

// A bottleneck is a candidate prerequisite, never a proof of impossibility.
// Backward planning names the intermediate achievements. Realize each with
// the regular forward simulator and check that protected facts survive.
export async function regressCrossing(
  m: MotionStudy,
  model: RelayModel,
  remaining: number,
  execution?: NativeExecution,
): Promise<RegressedPath | undefined> {
  const { state, active } = m.position;
  const gate = m.gates?.[0],
    group = gate?.group;
  if (
    !gate ||
    !group ||
    m.gates?.length !== 1 ||
    model.gates.length !== 1 ||
    group.live.length !== 1 ||
    group.live[0]!.inverse ||
    !m.water.length ||
    state.reflectors.length ||
    state.subjects?.length ||
    !model.goals.length ||
    model.goals.length !== state.actors.length ||
    !model.capacity.some(Boolean) ||
    !m.candidates.every((cs, i) => cs.length === 1 && m.proofs[i]?.length) ||
    !m.controls.every((c) => m.verified.includes(c.action))
  )
    return;
  const required = pressureRequirements(group)?.mandatory;
  if (!required?.length || required.some((n) => model.goals.includes(n))) return;
  const domain = new Set([...model.floor, ...model.water]);
  const destination = model.goals[0]!;
  const far = component(domain, destination, gate.cell);
  if (
    !model.goals.every((n) => far.has(n)) ||
    state.actors.some((n) => far.has(n)) ||
    !component(domain, destination, -1).has(gate.cell)
  )
    return;
  const gaps = m.water.filter((n) => far.has(n) && !component(domain, gate.cell, n).has(destination));
  if (!gaps.length) return;
  const held = (p: RelayState) => required.every((n) => p.loads.includes(n)) && agreedOpen(group, p);
  const reached = (p: RelayState) => p.actors.some((a) => far.has(a));
  const bridged = (p: RelayState) => gaps.every((n) => p.supports.includes(n));
  const facts = (p: RelayState) => [
    ...required.filter((n) => p.loads.includes(n)).map((n) => 'hold/' + n),
    ...(reached(p) ? ['access'] : []),
    ...gaps.filter((n) => p.supports.includes(n)).map((n) => 'stand/' + n),
  ];
  const contacts = required.map((n) => 'hold/' + n),
    footing = gaps.map((n) => 'stand/' + n);
  const operators: Operator[] = [
    { id: 'secure', needs: [], adds: contacts },
    { id: 'cross', needs: contacts, adds: ['access'] },
    { id: 'bridge', needs: ['access', ...contacts], adds: footing },
    { id: 'finish', needs: ['access', ...footing, ...contacts], adds: ['destinations'] },
  ];
  const solution = backwardPlan(facts(state), ['destinations'], operators, 64);
  if (solution?.status !== 'plan') return;
  const route: RelayStep[] = [];
  let pose = state,
    current = active;
  const options = {
    maxNodes: 12000,
    singleStep: true,
    signal: execution?.signal,
    yieldControl: execution?.yieldControl ?? (async () => {}),
  };
  const accessRank = (p: RelayState) =>
    required.filter((n) => !weighted(p, n)).length * 12 +
    4 * Math.min(...p.actors.map((a) => Math.min(...model.goals.map((b) => distance(a, b)))));
  for (const { operator, before, after } of solution.chain) {
    if (execution?.signal?.aborted || !before.every((n) => facts(pose).includes(n))) return;
    const id = operator.id;
    const base = {
      ...model,
      activeActor: current,
      ...(id === 'secure' ? {} : { heldLoadControls: required }),
    };
    const objective =
      id === 'secure'
        ? { accept: held, rank: (p: RelayState) => required.filter((n) => !p.loads.includes(n)).length * 10 }
        : id === 'cross'
          ? { accept: reached, rank: accessRank }
          : id === 'bridge'
            ? { accept: bridged, rank: (p: RelayState) => -8 * p.supports.length }
            : undefined;
    const extended = {
      ...base,
      allowIntermediatePeerPush: true,
      capacity: model.capacity.map((n) => (n ? pose.actors.length + pose.loads.length : n)),
    };
    const choice =
      id === 'secure' ? base : id === 'cross' ? { ...base, allowIntermediatePeerPush: true } : extended;
    let path: RelayStep[] | undefined;
    if (id === 'bridge' && choice.capacity[current]) {
      // Keep the same producer when a continuous run suffices.
      const local = { ...choice, controls: choice.controls.map((cs, i) => (i === current ? cs : [])) };
      path = await findRelayPlan(local, pose, { ...options, objective, maxNodes: 1200 });
    }
    path ??= await findRelayPlan(choice, pose, { ...options, objective });
    if (!path?.length) return;
    route.push(...path);
    if (routeCost(route, active) > remaining) return;
    pose = path.at(-1)!.after;
    current = path.at(-1)!.actor;
    const verified = facts(pose);
    if (model.goals.every((n) => pose.actors.includes(n))) verified.push('destinations');
    if (!after.every((n) => verified.includes(n))) return;
  }
  return { route, chain: solution.chain.map((s) => s.operator.id) };
}
