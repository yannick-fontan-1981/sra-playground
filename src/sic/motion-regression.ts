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
import { uniqueConnector } from './motion-subjects.ts';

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
  if (!axis || !model.capacity[actor] || (before.subjects?.length && !model.trialSubjectMotion)) return;
  let count = 0,
    peer = false;
  for (
    let n = before.actors[actor]! + axis;
    before.actors.includes(n) || before.loads.includes(n) || before.reflectors.includes(n);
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

// If reaching the goals first requires a support from a distant component,
// solve for access to that component before trying to place the support.
// Geometry identifies a candidate only. Each abstract step must admit a
// continuous physical realization, including the interventions en route.
export async function regressRelay(
  m: MotionStudy, model: RelayModel, remaining: number, execution?: NativeExecution,
): Promise<RegressedPath | undefined> {
  const {state,active}=m.position;
  if (!model.trigger || !state.reflectors.length || !state.loads.length || !model.goals.length ||
    state.actors.length!==model.goals.length || !m.candidates.every((cs,i)=>cs.length===1&&m.proofs[i]?.length) ||
    !m.controls.every(c=>m.verified.includes(c.action))) return;
  const reachable = new Set([...model.floor,...state.supports]);
  const destination=component(reachable,model.goals[0]!, -1);
  if(!model.goals.every(n=>destination.has(n))||state.actors.some(n=>destination.has(n)))return;
  for(const origin of state.loads){
    const bank=component(reachable,origin,-1);
    if(state.actors.some(n=>bank.has(n))||destination.has(origin))continue;
    const gap=uniqueConnector(reachable, model.water, origin, model.goals,state.reflectors);
    if(gap===undefined)continue;
    const access=(p:RelayState)=>p.actors.every(n=>bank.has(n));
    const bridge=(p:RelayState)=>p.supports.includes(gap);
    const finish=(p:RelayState)=>model.goals.every(n=>p.actors.includes(n));
    const chain=backwardPlan([],['destinations'],[
      {id:'transfer',needs:[],adds:['bank']},
      {id:'bridge',needs:['bank'],adds:['support']},
      {id:'finish',needs:['support'],adds:['destinations']},
    ],32);
    if(chain?.status!=='plan')return;
    const rank=(p:RelayState)=>{
      if(bridge(p))return 0;
      const cargo=p.loads.filter(n=>bank.has(n));
      return Math.min(...cargo.map(n=>7*distance(n,gap)+p.actors.reduce((cost,a,i)=>
        cost+distance(a,n)*(model.capacity[i]?0.25:1),0)),1e4);
    };
    const route:RelayStep[]=[];
    let pose=state, current=active;
    for(const {operator} of chain.chain){
      if(execution?.signal?.aborted)return;
      const objective=operator.id==='transfer'?{accept:access,rank:()=>0}
        :operator.id==='bridge'?{accept:bridge,rank}:undefined;
      const path=await findRelayPlan({...model,activeActor:current},pose,{
        maxNodes:12000,singleStep:true,objective,signal:execution?.signal,
        yieldControl:execution?.yieldControl??(async()=>{}),
      });
      if(!path?.length)break;
      route.push(...path);
      if(routeCost(route,active)>remaining)break;
      pose=path.at(-1)!.after;
      current=path.at(-1)!.actor;
    }
    if(finish(pose)&&routeCost(route,active)<=remaining && route.some(s=>s.projected.length))
      return {route,chain:chain.chain.map(t=>t.operator.id)};
  }
}

// Invert equal-span projection from an isolated destination component.
// A geometrically possible launch still needs a complete forward witness.
export async function regressProjection(
  m: MotionStudy,
  model: RelayModel,
  remaining: number,
  execution?: NativeExecution,
) {
  const { state, active } = m.position,
    gate = m.gates?.[0],
    arms = m.arms[0];
  if (
    !gate ||
    m.gates?.length !== 1 ||
    gate.group ||
    gate.inverse ||
    !arms ||
    arms.length !== 2 ||
    arms.some((d) => !relayAxes.includes(d)) ||
    Math.abs(arms[0]!) === Math.abs(arms[1]!) ||
    state.reflectors.length !== 1 ||
    !state.supports.length ||
    !state.loads.length ||
    !model.goals.length ||
    model.goals.length !== state.actors.length ||
    !model.trigger ||
    !m.candidates.every((cs, i) => cs.length === 1 && m.proofs[i]?.length) ||
    !m.controls.every((c) => m.verified.includes(c.action))
  )
    return;
  const target = component(model.floor, model.goals[0]!, gate.cell);
  const near = component(model.floor, state.actors[0]!, gate.cell);
  if (
    !model.goals.every((n) => target.has(n)) ||
    !state.actors.every((n) => near.has(n)) ||
    !near.has(gate.control) ||
    !near.has(state.reflectors[0]!) ||
    target.has(gate.control)
  )
    return;
  const launches = new Map<number, Set<number>>();
  const ray = (n: number) => model.floor.has(n) || model.water.has(n);
  for (const goal of target)
    for (const axis of arms) {
      const other = arms.find((d) => d !== axis);
      if (!other) continue;
      for (let pivot = goal - axis; ray(pivot); pivot -= axis) {
        if (!near.has(pivot) || pivot === gate.control) continue;
        const span = (goal - pivot) / axis,
          origin = pivot + other * span;
        if (!model.floor.has(origin) || target.has(origin) || near.has(origin)) continue;
        let clear = true;
        for (let j = 1; j < span; j++) if (!ray(pivot + j * other)) clear = false;
        if (!clear) continue;
        if (!launches.has(pivot)) launches.set(pivot, new Set());
        launches.get(pivot)!.add(origin);
      }
    }
  if (!launches.size) return;
  const { control, cell } = gate;
  const aligned = (p: RelayState) => launches.has(p.reflectors[0]!) && p.loads.includes(control);
  const banks = new Map(
    [...launches].map(([pivot, origins]) => [
      pivot,
      new Set([...origins].flatMap((n) => [...component(model.floor, n, cell)])),
    ]),
  );
  const across = (p: RelayState) => aligned(p) && p.actors.every((n) => banks.get(p.reflectors[0]!)!.has(n));
  const solved = (p: RelayState) => model.goals.every((n) => p.actors.includes(n));
  const solution = backwardPlan(
    aligned(state) ? ['aligned', 'held'] : [],
    ['destinations'],
    [
      { id: 'align', needs: [], adds: ['aligned', 'held'] },
      { id: 'cross', needs: ['held', 'aligned'], adds: ['access'] },
      { id: 'project', needs: ['access', 'aligned'], adds: ['destinations'] },
    ],
    32,
  );
  if (solution?.status !== 'plan') return;
  const route: RelayStep[] = [];
  let pose = state,
    current = active;
  const actorsCost = (p: RelayState, cost: (n: number) => number) =>
    p.actors.reduce((s, n) => s + cost(n), 0);
  for (const {
    operator: { id },
  } of solution.chain) {
    const pivot = pose.reflectors[0]!,
      bank = banks.get(pivot),
      origins = launches.get(pivot);
    const objective =
      id === 'align'
        ? {
            accept: aligned,
            rank: (p: RelayState) =>
              Math.min(...[...launches.keys()].map((n) => distance(n, p.reflectors[0]!))) * 10 +
              Math.min(20, ...p.loads.map((n) => distance(n, control))) * 6 +
              Math.min(...p.actors.map((n) => distance(n, p.reflectors[0]!))),
          }
        : id === 'cross'
          ? {
              accept: across,
              rank: (p: RelayState) =>
                actorsCost(p, (n) =>
                  bank?.has(n)
                    ? 0
                    : near.has(n)
                      ? 30 + distance(n, cell)
                      : Math.min(...p.supports.map((c) => distance(n, c))) + 3,
                ),
            }
          : {
              accept: solved,
              rank: (p: RelayState) =>
                actorsCost(p, (n) =>
                  target.has(n)
                    ? Math.min(...model.goals.map((t) => distance(n, t)))
                    : 20 + Math.min(...[...origins!].map((t) => distance(n, t))),
                ),
            };
    const trial = {
      ...model,
      activeActor: current,
      allowIntermediatePeerPush: true,
      requireExposedProjection: true,
      capacity: model.capacity.map((cap) =>
        cap ? pose.actors.length + pose.loads.length + pose.reflectors.length : cap,
      ),
      ...(id === 'align' ? {} : { heldLoadControls: [control] }),
    };
    const path = await findRelayPlan(trial, pose, {
      objective,
      singleStep: true,
      maxNodes: 12000,
      signal: execution?.signal,
      yieldControl: execution?.yieldControl ?? (async () => {}),
    });
    if (!path?.length || execution?.signal?.aborted) return;
    route.push(...path);
    if (routeCost(route, active) > remaining) return;
    pose = path.at(-1)!.after;
    current = path.at(-1)!.actor;
  }
  if (solved(pose)) return { route, chain: solution.chain.map((step) => step.operator.id) };
}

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
