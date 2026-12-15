import { timedOperation } from './observed-timing.ts';
import { reconsiderCadence, type CadenceUse } from './inner-voice-cadence.ts';
import {jointArrival,alignGroup,type Group} from './inner-voice-joint-arrival.ts';
import {routeChange,routeSteps,arrangePassages,checkPassage,type PassageSeries,type PassageRole} from './arrival-passage.ts';
import {explainPassages,observedPassage} from './choice-arrival-passage.ts';
import {phasePlan} from './decision-phases.ts';
import {simultaneous} from './inner-voice-windows.ts';
import {renderSentence} from './reasoning-english.ts';
import type {Coherence} from './coherence-library.ts';
import { sharedArrivalStepChoice, type TimingProof } from './choice-shared-arrival-step.ts';
import { configuredCrosses, configuredRoute, configuredScene, type ConfiguredScene } from '../logos-engine/v6-configured-arrivals.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { choosePreparedConfiguration, preparedConfigurationFacts, preparedConfigurationModule } from './prepared-configuration-card.ts';
import { sicNeedId } from './need-identity.ts';
import { measureArrivalTiming, planTimedArrival, timedNetwork, type ArrivalComparisons, type ArrivalTiming, type GateEffects, type TimedNetwork } from './shared-arrival-timing.ts';
import { observeReceiverApproach } from './shared-receiver-evidence.ts';

export const sharedArrivalId = 'sic_shared_arrival';
export const verifySharedArrivalId = 'sic_verify_shared_arrival_configuration';
export const sharedArrivalStrategies = {
  observe_launch: 'Observe how the pieces travel after launch',
  test_route_edit: 'Test a route edit that could bring arrival times together',
  test_projected_arrivals: 'Test whether the edited routes synchronize arrivals',
  launch_after_route_edit: 'Test the edited route with equal projected lengths',
} as const;

type Point = [number, number];
type Arrival = { interval: number; visited: string[] };
type Transfer = { grid: ConfiguredScene['grid']; delays: ArrivalTiming['delays']; evidence: string[] };
type State = { epoch: number; launched: boolean; arrivals: Arrival[]; launchRef: string | null;
  edited: Point | null; editRef: string | null; replayed: boolean; timing?: ArrivalTiming; transfer?: Transfer;
  launchScene?: Pick<TimingProof, 'start' | 'receiver'>; previous?: TimingProof['previous'];
  gateEffects?: GateEffects; rejected?: string[];closure?:NonNullable<ReturnType<typeof routeChange>>['change'];
  passageRole?:PassageRole;verified?:{before:string;after:string} };
type Strategy = keyof typeof sharedArrivalStrategies;
type Proposal = NativeProposal & { strategy: Strategy; grid: ConfiguredScene['grid']; actors: ConfiguredScene['actors']; receiver: Point;
  edit: Point | null; needId: string; timed: boolean; grouped?: true; expectedGates?: Point[]; passages?:PassageSeries };
const empty = (epoch = 0): State => ({ epoch, launched: false, arrivals: [], launchRef: null, edited: null, editRef: null, replayed: false });
const order: readonly Point[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const key = (p: NativePoint) => p.join(',');
const distance = (a: NativePoint, b: NativePoint) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const neighborhood = ([x, y]: NativePoint): NativeBox => [x - 1, y - 1, x + 1, y + 1];
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const equal=(values:readonly number[])=>values.length>1&&simultaneous(values).status==='ready';
const position = ([x, y]: NativePoint) => `board position (${x}, ${y})`;
const routeLengths = (scene: ConfiguredScene, without?: Point) => {
  const nodes = new Set(scene.base);
  if (without) nodes.delete(key(without));
  return scene.actors.map(([, x, y]) => (configuredRoute(nodes, [x, y], scene.target, order, scene.grid[0])?.length ?? 0) - 1);
};

type ArrivalAlternative = { id: string; applicability: 'applicable'; result: 'lower_priority' | 'no_plan' | 'skipped'; reason: string };
const alternative = (id: string, result: ArrivalAlternative['result'], reason: string): ArrivalAlternative =>
  ({ id, applicability: 'applicable', result, reason });
const clickAt = (point: Point) => `Click ${position(point)}`;
const launchNow = 'Space · Launch with the current routes';

function compareMarkedRoutes(scene: ConfiguredScene, local: State, edit: Point | null, lengths: number[]) {
  const alternatives = scene.candidates.flatMap(point => {
    if (edit && key(point) === key(edit)) return [];
    if (!scene.base.has(key(point))) return [alternative(clickAt(point), 'no_plan', 'This marked cell is already outside the usable route.')];
    if (!local.launched) return [alternative(clickAt(point), 'skipped', 'Measure the first arrival times before testing a route edit.')];
    if (equal(lengths)) return [alternative(clickAt(point), 'lower_priority', 'Both projected routes already have the same length. This edit would change the setup before testing it.')];
    if (!local.arrivals.some(arrival => arrival.visited.includes(key(point))))
      return [alternative(clickAt(point), 'skipped', 'The earlier animation does not establish that either piece crossed this mark.')];
    const sizes = routeLengths(scene, point);
    return [alternative(clickAt(point), 'no_plan', sizes.some(length => length < 0)
      ? 'Removing this cell would leave a piece without a visible route to the receiver.'
      : `Removing this cell gives routes of ${sizes.join(' and ')} steps. Their lengths still differ.`)];
  });
  if (edit) alternatives.unshift(alternative(launchNow, 'lower_priority',
    `The previous launch showed different approach times. With the current routes of ${lengths.join(' and ')} steps, launching again leaves that difference unexplained.`));
  return alternatives;
}

function compareTimedRoutes(network: TimedNetwork, local: State, edit: Point | null,
  plan: ReturnType<typeof planTimedArrival>, comparisons: ArrivalComparisons | undefined) {
  const total = local.timing?.orders.length ?? 0;
  const summarize = (candidate: NonNullable<ArrivalComparisons['current']>) => {
    const edits = `${candidate.edits} control ${candidate.edits === 1 ? 'change' : 'changes'}`;
    const example = candidate.matchingOrders === 0 && candidate.example.every(tick => tick !== null)
      ? ` For example, one compatible route order gives arrival steps ${candidate.example.join(', ')}.` : '';
    return `${candidate.matchingOrders} of ${total} compatible route orders predict a shared arrival after ${edits}.${example}`;
  };
  const alternatives = network.gates.flatMap(({ point }) => {
    const id = key(point);
    if (edit && key(edit) === id) return [];
    if (!comparisons || !plan) return [alternative(clickAt(point), 'skipped', 'Launch first to measure travel and pauses before changing this gate.')];
    if (local.rejected?.includes(id)) return [alternative(clickAt(point), 'no_plan', 'An earlier test of this control left the visible gates unchanged.')];
    if (edit && plan.edits[0]?.toggles.some(other => key(other) === id) && !comparisons.eligible.has(id))
      return [alternative(clickAt(point), 'skipped', 'The selected click already projects a change here through the same marked gate group.')];
    const projected = comparisons.byFirstEdit.get(id);
    if (projected) {
      const comparison = projected.matchingOrders === plan.matchingOrders && projected.edits > plan.edits.length
        ? ' This gives the same timing support with more control changes.'
        : projected.matchingOrders ? ' This is the best configuration evaluated starting with this gate.' : '';
      return [alternative(clickAt(point), projected.matchingOrders ? 'lower_priority' : 'no_plan', summarize(projected) + comparison)];
    }
    if (!edit && plan.matchingOrders === total)
      return [alternative(clickAt(point), 'lower_priority', 'Every compatible route order already predicts a shared arrival. This gate would add a setup command.')];
    return [alternative(clickAt(point), 'skipped', 'The bounded search recorded no timing result for a plan starting with this gate.')];
  });
  if (edit && comparisons?.current) {
    alternatives.unshift(alternative(launchNow, comparisons.current.matchingOrders ? 'lower_priority' : 'no_plan', summarize(comparisons.current)));
  }
  return alternatives;
}

function witnessedRouteEdit(first: NativeRows, second: NativeRows, frames: readonly NativeRows[], edits: Point[]) {
  if (!edits.length) return undefined;
  const focus = edits.map(point => ({ label: `Changed control at ${position(point)}`, box: neighborhood(point) }));
  const bounds = encloseReturnRegions(focus[0]!.box, focus.slice(1).map(mark => mark.box));
  const samePatch = (frame: NativeRows, [l, t, r, b]: NativeBox) => {
    for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) if (frame[y]?.[x] !== second[y]?.[x]) return false;
    return true;
  };
  if (focus.every(({ box }) => samePatch(first, box))) return undefined;
  const animation = observedCompletionFrame(frames, bounds, frame => focus.every(({ box }) => samePatch(frame, box)));
  return animation ? { ...animation, comparison: 'tracked_sites' as const, focus } : undefined;
}

function observeApproaches(proposal: Proposal, frames: readonly NativeRows[],
  samples: { ink: number; frameIndex: number; point: Point }[]): Arrival[] {
  const [pitch, left, top] = proposal.grid;
  const poses = frames.map(configuredCrosses);
  return proposal.actors.flatMap(([color, x, y]) => {
    const visited = new Set<string>();
    let current: Point = [x, y], lastIndex = 0;
    for (const [index, components] of poses.entries()) {
      const matches = components.filter(([value, ax, ay]) => value === color && ax % pitch === left && ay % pitch === top);
      if (matches.length !== 1) continue;
      const [, ax, ay] = matches[0]!, next: Point = [ax, ay];
      if (distance(current, next) !== pitch) continue;
      visited.add(key(next));
      current = next;
      lastIndex = index;
      if (distance(current, proposal.receiver) <= pitch) break;
    }
    if (visited.size < 2 || distance(current, proposal.receiver) > pitch) return [];
    samples.push({ ink: color, frameIndex: lastIndex, point: current });
    return [{ interval: lastIndex, visited: [...visited] }];
  });
}

function observedGateEdit(proposal: Proposal, first: NativeRows, second: NativeRows): Point[] | null {
  const before = configuredScene(first, proposal.grid), after = configuredScene(second, proposal.grid);
  const control = proposal.edit;
  if (!before || !after || !control || key(before.target) !== key(after.target)
    || JSON.stringify(before.actors) !== JSON.stringify(after.actors)) return null;
  const former = timedNetwork(before), current = timedNetwork(after);
  if (!former || !current || former.gates.length !== current.gates.length || current.pads.size !== former.pads.size
    || [...former.pads].some(([cell, mark]) => current.pads.get(cell) !== mark)
    || current.clocks.size !== former.clocks.size || [...former.clocks].some(([cell, clock]) => current.clocks.get(cell)?.mark !== clock.mark)
    || !former.gates.some(gate => key(gate.point) === key(control))) return null;
  const next = new Map(current.gates.map(gate => [key(gate.point), gate]));
  const changed: Point[] = [];
  for (const gate of former.gates) {
    const observed = next.get(key(gate.point));
    if (!observed || gate.mark !== observed.mark) return null;
    if (gate.open !== observed.open) changed.push(gate.point);
  }
  const edited = new Set(changed.map(key));
  if ([...former.nodes].some(node => !current.nodes.has(node) && !edited.has(node))
    || [...current.nodes].some(node => !former.nodes.has(node) && !edited.has(node))) return null;
  return changed;
}

function confirmedGateEdit(proposal: Proposal, changed: Point[] | null): boolean {
  const expected = proposal.expectedGates ?? (proposal.edit ? [proposal.edit] : []);
  return !!changed?.length && changed.length === expected.length
    && expected.every(point => changed.some(other => key(other) === key(point)));
}

function describeLaunch(proposal: Proposal, observed: readonly Arrival[]) {
  if (observed.length < proposal.actors.length) return `The animation let SIC track ${observed.length} of ${proposal.actors.length} pieces into the receiver’s approach. The remaining arrival times are hidden.`;
  const frames = observed.map(({ interval }) => interval + 1);
  if (equal(frames)) return `All ${frames.length} pieces reached the receiver or its neighboring cells in frame ${frames[0]}.`;
  return `The pieces reached the receiver’s approach in different animation frames (${frames.join(', ')}).`;
}

// A recurrence belongs to a moving role in the launch, not to the ink.
// Keep the start vectors in receiver coordinates. A route edit may change
// intermediate cells, but cannot silently replace or duplicate a role.
type Starts = Pick<TimingProof, 'start' | 'receiver'>;
function launchRoles({ start, receiver }: Starts) {
  const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
  if (!start.length || new Set(start.map(([ink]) => ink)).size !== start.length) return;
  const offsets = start.map(([ink, x, y]) => [ink, x - receiver[0], y - receiver[1]] as const);
  if (offsets.some(([, x, y]) => !Number.isSafeInteger(x) || !Number.isSafeInteger(y) || (!x && !y))) return;
  const unit = offsets.reduce((d, [, x, y]) => gcd(d, gcd(Math.abs(x), Math.abs(y))), 0);
  const roles = offsets.map(([ink, x, y]) => ({ ink, role: JSON.stringify([x / unit, y / unit]) }));
  const shape = roles.map(({ role }) => role).sort();
  if (new Set(shape).size === shape.length) return { roles, scope: JSON.stringify(shape) };
}

function checkArrivalCadence(ref: string, local: State, scene: ConfiguredScene) {
  const prior = local.timing?.cadence;
  if (!prior || prior.source !== local.launchRef || !local.launchScene) return;
  const original = launchRoles(local.launchScene);
  const current = launchRoles({ start: scene.actors, receiver: scene.target });
  if (!original || !current) return;
  const observed = original.roles.find(({ ink }) => prior.evidence[0]?.terms[1] === 'at/' + ink);
  const present = observed && current.roles.find(({ role }) => role === observed.role);
  if (!observed || !present) return;
  return reconsiderCadence(ref, prior, {
    unit: 'animation',
    learned: ['at/' + observed.ink, 'advance/' + observed.ink],
    present: ['at/' + present.ink, 'advance/' + present.ink],
    scope: original.scope,
    currentScope: current.scope,
    rebound: true,
  });
}

// Initial launches ask whether the goal even requires a common arrival.
// Bind the coordination claims to decisions that actually require them.
function arrivalOperation(ref:string,actions:NativeCommand[],group:Group,ready:boolean,edit:boolean,
 cadence:ArrivalTiming['cadence'],series?:PassageSeries,use?:CadenceUse){
 const timed=timedOperation(verifySharedArrivalId,ref,actions,cadence,edit,use).phasePlan;
 const origin=timed?.origin??ref;
 const support=[ref,...(timed?.proof??[]),...(series?.refs??[])];
 const steps=actions.map((_,i)=>{
   const preparing=series?!!series.sites[i]:edit;
   const rules:Coherence[]=['C14'];
   if(group.complete&&(ready||series||(!timed&&edit)))rules.push('C07','C23');
   if(timed)rules.push('C12');
   if(series){
     rules.push('C24');
     if(preparing)rules.push('C01','C26');
   }
   const phase=preparing?'preparation' as const:'intervention' as const;
   return {phase,rules,question:JSON.stringify([group.goal,group.count,series?.plan.steps[i]?.times??null,timed?.steps[0]?.question??null])};
 });
 const certificate=phasePlan(verifySharedArrivalId,ref,origin,support,actions,steps);
 return certificate?{phasePlan:certificate}:{};
}

function retainedScene(proposal:Proposal,index:number,rows:NativeRows){
 const series=proposal.passages,scene=series&&configuredScene(rows,proposal.grid);
 if(!series||!scene||!index||!series.verified||index>series.sites.length||
   !same(scene.actors,proposal.actors)||!same(scene.target,proposal.receiver)||
   !same(routeSteps(scene),series.plan.steps[index-1]?.times))return false;
 return series.sites.every((point,i)=>scene.base.has(key(point))===(i<index));
}

function stepView(p:Proposal,index:number):Proposal{
 if(!p.passages||!index)return p;
 const edit=p.passages.sites[index]??null;
 return {...p,edit,strategy:edit?'test_route_edit':'launch_after_route_edit'};
}

export function createSicVerifySharedArrival(): NativeFamily<Proposal> {
  let state = empty();
  let decide: NativeProgramHandle | undefined;
  return {
    id: verifySharedArrivalId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(choosePreparedConfiguration, {}, await preparedConfigurationModule());
    },
    async propose(observation, rows, inputs, remaining, execution) {
      const local = state.epoch === observation.level_epoch ? state : empty(observation.level_epoch);
      const launch = inputs.find(input => input.action_ref === 'ACTION5');
      if (!launch || remaining < 1 || local.replayed || !observation.available_action_refs.includes('ACTION6')) return null;
      const scene = configuredScene(rows) ?? (local.transfer ? configuredScene(rows, local.transfer.grid) : null);
      if (!scene) return null;
      const timed = timedNetwork(scene);
      if (!timed && (!scene.candidates.length || scene.candidates.length > 8)) return null;
      const lengths = timed ? [] : routeLengths(scene);
      if (lengths.some(length => length < 1)) return null;
      const parts = scene.actors.map(([ink, x, y], i) => {
        const reachable = timed ? (configuredRoute(timed.nodes, [x, y], scene.target, order, scene.grid[0])?.length ?? 0) > 1
          : lengths[i]! > 0;
        return { criterion: 'arrival/' + ink, variable: reachable,
          ...(reachable ? { contributor: 'route/' + key([x, y]) } : {}) };
      });
      const receiver = 'receiver/' + key(scene.target);
      const ref=observation.observation_ref, group=jointArrival(ref,receiver,parts);
      const {joint,scope}=group;
      if(!scope.possible)return null;
      const interrupted = () => !!execution?.signal?.aborted || (execution?.deadlineMs !== undefined
        && (execution.now ?? (() => performance.now()))() >= execution.deadlineMs);
      const passages=!timed && !local.launched && local.passageRole
        ? arrangePassages(scene,group,local.passageRole,local.verified,local.rejected??[],remaining,interrupted):undefined;
      const differentApproaches=local.arrivals.length===scene.actors.length&&
        simultaneous(local.arrivals.map(a=>a.interval)).status==='disjoint';
      const candidates=!timed&&differentApproaches&&!local.edited?scene.candidates.filter(p=>scene.base.has(key(p))&&
          local.arrivals.some(a=>a.visited.includes(key(p)))&&
          simultaneous(routeLengths(scene,p)).status==='ready'):[];
      const correction=candidates.length===1&& !equal(lengths)
        ?alignGroup(group,candidates.map(key),closed=>routeSteps(scene,[],closed),remaining,interrupted):undefined;
      const comparisons: ArrivalComparisons | undefined = timed && local.timing ? { eligible: new Set(), byFirstEdit: new Map() } : undefined;
      const cadenceUse = timed && local.timing ? checkArrivalCadence(ref, local, scene) : undefined;
      const timedPlan = timed && local.timing && cadenceUse
        ? planTimedArrival(scene, timed, local.timing, remaining, local.transfer ? local.gateEffects ?? {} : undefined, local.rejected, interrupted, comparisons) : null;
      const edit = timed ? timedPlan?.edits[0]?.point ?? null
        : passages?.sites[0]??(correction?.steps.length===1?candidates[0]!:null);
      const command: NativeCommand = edit ? { action_ref: 'ACTION6', data: { x: edit[0], y: edit[1] } } : launch;
      const cadence = timedPlan ? local.timing?.cadence : undefined;
      const evidence: [string, ...string[]] = [ref, ...new Set([...(cadence ? [cadence.source] : []), ...(local.launchRef ? [local.launchRef] : []),
        ...(local.editRef ? [local.editRef] : []), ...(local.transfer?.evidence ?? []), ...(passages?.refs??[])].filter(item => item !== ref))];
      const verifyTiming = !!timedPlan && timedPlan.edits.length === 0;
      const coordinated=group.complete;
      const ready = coordinated && !edit && (timed ? verifyTiming && timedPlan.matchingOrders === local.timing?.orders.length
        : !!local.editRef && equal(lengths));
      const phase = ready ? 'launch_after_route_edit' : edit ? 'test_route_edit' : verifyTiming ? 'test_projected_arrivals'
        : !local.launched ? 'observe_launch' : null;
      if (!phase) return null;
      const mode = execution?.reasoningMode ?? (ready ? 'solving' : 'exploration');
      const facts = preparedConfigurationFacts(mode, { readyWithKnownApplication: ready, pendingWithUntestedEdit: !!edit&&!passages?.verified,pendingWithKnownEdit:!!edit&&!!passages?.verified,
        needsApplicationObservation: !local.launched || (verifyTiming && !ready) });
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = ready||passages?.verified ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const label = timed && ready ? 'Launch with coincident projected arrival times' : sharedArrivalStrategies[phase];
      const observations = local.timing?.observed.map(tick => tick ?? 'partly hidden').join(', ');
      const toggles = timedPlan?.edits[0]?.toggles ?? [];
      const clocks = Object.values(local.timing?.clocks ?? {});
      const waits = clocks.length ? 'including measured stops and periodic admission' : 'including measured pauses';
      const condition = timed && timedPlan && local.timing
        ? `Arrival observations: ${observations}. After ${timedPlan.edits.length} control changes, ${timedPlan.matchingOrders} of ${local.timing.orders.length} compatible route orders predict a shared arrival at tick ${timedPlan.ticks.join(' or ')} ${waits}.${toggles.length > 1 ? ' This click may toggle both marked gates.' : ''}`
        : edit ? `Current route lengths are ${lengths.join(' and ')}. Test the marked cell that could make them equal.` : label;
      const objective = 'G_official_completion';
      const goal = { kind: 'test_shared_receiver_arrival', scope: ref.split(':revision:', 1)[0]!, subjects: [key(scene.target)],
        parentObjective: objective, satisfactionContract: 'observe_official_progress_at_shared_receiver' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `shared-arrival:${need.id}`;
      // Until one opening is observed the inverse effect remains a single
      // experiment. Then expose the validated preparation and launch together.
      const actions:NativeCommand[]=passages&&passages.verified?
        [...passages.sites.map(([x,y])=>({action_ref:'ACTION6',data:{x,y}})),launch].slice(0,16):[command];
      if(actions.some(c=>execution?.knownFatalCommand?.(c)!==undefined))return null;
      const passageSteps=passages?await Promise.all(actions.map(async (action,index)=>{
        const point=passages.sites[index];
        const witness=point?await ObservedInputDomain.makeLocusWitness(observation,rows,point,{reason:label,evidence}):undefined;
        const reason=explainPassages(passages,index,scene.actors,scene.target,evidence);
        return {action,expected_after:null,resolutionExplanation:reason,...(witness?{point_binding:witness}:{})};
      })):undefined;
      const binding = !passages&&edit ? await ObservedInputDomain.makeLocusWitness(observation, rows, edit, { reason: label, evidence }) : null;
      const baseline = edit && comparisons?.current && timedPlan
        ? ` With the gates as they are now, ${comparisons.current.matchingOrders} of those orders predict a shared arrival. The search favors more matching orders, then fewer changes.` : '';
      const launchTie = !edit && timedPlan && comparisons && [...comparisons.byFirstEdit.values()].some(candidate =>
        candidate.matchingOrders === timedPlan.matchingOrders);
      const launchReason = launchTie ? ' Other evaluated setups give the same timing support. Launching now avoids changing the gates again.' : '';
      const why = timedPlan && local.timing ? `${timedPlan.matchingOrders} of ${local.timing.orders.length} route orders compatible with the animation predict a shared arrival ${timedPlan.edits.length
        ? `after ${timedPlan.edits.length} control ${timedPlan.edits.length === 1 ? 'change' : 'changes'}`
        : 'with the current controls'}. The projected arrival is at motion step ${timedPlan.ticks.join(' or ')} after launch, ${waits}.${baseline}${launchReason}`
        : edit ? `The pieces approached at different times and the current routes have ${lengths.join(' and ')} steps. Of the marked cells on those approaches, only this one makes both projected lengths equal when removed.`
          : ready ? `The edited routes now have ${lengths[0]} steps each. Launch to see whether equal lengths also produce simultaneous arrivals.`
            : 'The pieces share a receiver. Watch one launch to measure how quickly each piece approaches it before changing the routes.';
      const expected = edit ? timed
        ? `Check that ${toggles.length > 1 ? `the gates at ${toggles.map(position).join(' and ')} switch` : `the gate at ${position(edit)} switches`} while the pieces stay in their starting positions.`
        : `Check that the cell at ${position(edit)} is removed from the route and both projected lengths become ${routeLengths(scene, edit)[0]} steps.`
        : 'Track when each piece reaches the receiver’s approach in the animation and whether the game advances.';
      const proof: TimingProof | undefined = timed && timedPlan && comparisons && local.timing && local.launchScene && !ready
        ? { ...local.launchScene, previous: local.previous, orderCount: local.timing.orders.length,
          gates: timed.gates.map(({ point, open }) => ({ point, open })), plan: timedPlan.edits,
          options: [...comparisons.byFirstEdit].map(([first, p]) => ({ first, matches: p.matchingOrders, edits: p.edits })) }
        : undefined;
      const alternatives = passages?[]:timed ? compareTimedRoutes(timed, local, edit, timedPlan, comparisons) : compareMarkedRoutes(scene, local, edit, lengths);
      return { status: 'proposed', kind: verifySharedArrivalId, actions, joint, strategy: phase, grid: scene.grid, actors: scene.actors,
        receiver: scene.target, edit, needId: need.id, timed: !!timed,
        ...arrivalOperation(ref,actions,group,ready,!!edit,cadence,passages,cadenceUse),
        ...(passages?{passages}:{}),
        ...(local.transfer ? { grouped: true, expectedGates: toggles } : {}),
        steps: passageSteps??[{ action: command, expected_after: null, resolutionExplanation: { why, expected, alternatives,
          choice: sharedArrivalStepChoice({ timed: !!timed, edited: !!edit, ready, lengths, eligibleEdits: candidates.length,
            projectedLength: edit && !timed ? routeLengths(scene, edit)[0] ?? null : null,
            matchingOrders: timedPlan?.matchingOrders ?? null, orders: local.timing?.orders.length ?? null,
            edits: timedPlan?.edits.length ?? (edit ? 1 : 0), baselineMatching: comparisons?.current?.matchingOrders ?? null,
            launchTie: !!launchTie, ticks: timedPlan?.ticks ?? [],
            observed: local.timing?.observed ?? local.arrivals.map(arrival => arrival.interval) }, evidence, {
              actors: scene.actors, receiver: scene.target, edit, launchRef: local.launchRef, editRef: local.editRef,
              delays: Object.values(local.timing?.delays ?? {}), clocks }, proof) },
          ...(binding ? { point_binding: binding } : {}) }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch, revision: observation.revision },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Synchronize arrivals at the common receiver', mode,
          situation: passageSteps?.[0]?.resolutionExplanation.why??condition,
          agenda: [], evidence, triggerCard: decision.receipt.workflow,
          subjects: [...scene.actors.map(([, x, y]) => neighborhood([x, y])), neighborhood(scene.target),
            ...(edit ? [neighborhood(edit)] : []), ...toggles.filter(point => !edit || key(point) !== key(edit)).map(neighborhood),
            ...(timed ? [...timed.clocks.values()].map(clock => neighborhood(clock.point)) : [])] },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${objective}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent: objective }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted=index===0?proposal.binding?.observation_ref===observation.observation_ref:
        proposal.binding?.level_epoch===observation.level_epoch&&Number(proposal.binding.revision)+index===observation.revision&&
        retainedScene(proposal,index,_packet.frame_rows);
      return { admitted, reason: admitted ? 'shared_receiver_scope_bound' : 'shared_receiver_scope_changed' };
    },
    after(offered, _index, before, after, first, second) {
      const proposal=stepView(offered,_index);
      const scored = after.levels_completed > before.levels_completed;
      if(proposal.passages&&proposal.edit && !scored){
         const previous=configuredScene(first,proposal.grid),current=configuredScene(second,proposal.grid);
         const matched=!!previous&&!!current&&before.level_epoch===after.level_epoch&&
           checkPassage(proposal.passages,_index,previous,current,before.observation_ref,after.observation_ref);
         return {matched,seal_prefix:!matched||_index+1===proposal.actions.length,
           reason:matched?'observed_passage_opening':'local_route_edit_contradicted',
           ...(matched?{observed:renderSentence(observedPassage(proposal.edit,routeSteps(current!),proposal.actors))}:{})};
      }
      const scene = proposal.edit && !scored && !proposal.timed ? configuredScene(second, proposal.grid) : null;
      const gates = proposal.edit && !scored && proposal.timed ? observedGateEdit(proposal, first, second) : null;
      const matched = proposal.edit && !scored ? proposal.timed ? confirmedGateEdit(proposal, gates)
        : !!scene && !scene.base.has(key(proposal.edit)) && equal(routeLengths(scene)) : null;
      const observed = gates ? gates.length
        ? `The ${gates.length === 1 ? 'gate' : 'gates'} at ${gates.map(position).join(' and ')} switched while the pieces stayed in place.`
        : 'The visible gates kept their previous states.'
        : scene && matched ? `The edited cell left the route. Both routes now take ${routeLengths(scene)[0]} steps in the model.`
          : proposal.edit && !scored ? 'The return did not establish the predicted route change.' : undefined;
      return { matched, seal_prefix: true, reason: scored ? 'official_boundary' : matched === false ? 'local_route_edit_contradicted'
        : 'observe_route_or_arrival_return', ...(observed ? { observed } : {}),
        ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
    },
    record(before, after, _command, first, second, offered, _index, frames) {
      const proposal=stepView(offered,_index);
      const scored = after.levels_completed > before.levels_completed;
      const samples: { ink: number; frameIndex: number; point: Point }[] = [];
      const arrivals = proposal.edit ? [] : observeApproaches(proposal, frames, samples);
      const completion = scored && !proposal.edit
        ? observeReceiverApproach({ target: proposal.receiver, grid: proposal.grid, actors: proposal.actors }, first, frames, { before, after }) : undefined;
      if(scored&&!proposal.timed&&!proposal.edit){
        const retained=state.passageRole;
        const closure=state.closure;
        const applied=configuredScene(first,proposal.grid);
        const verified=closure&&state.epoch===before.level_epoch&&state.editRef===closure.after&&
          proposal.strategy==='launch_after_route_edit'&&applied&&equal(routeSteps(applied));
        const learned=verified?{...closure!,applied:before.observation_ref,credited:after.observation_ref}:retained;
        state={...empty(after.level_epoch),...(learned?{passageRole:learned}:{})};
        return {events:[],...completion};
      }
      if (scored && proposal.timed && state.timing && state.launchRef) {
        const transfer = { grid: proposal.grid, delays: state.timing.delays, evidence: [state.launchRef, after.observation_ref] };
        state = { ...empty(after.level_epoch), transfer };
        return { events: [], ...completion };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion };
      if (state.epoch !== before.level_epoch) state = empty(before.level_epoch);
      let edits: Point[] = [];
      let length: number | undefined;
      if (proposal.strategy === 'observe_launch' || proposal.strategy === 'test_projected_arrivals') {
        state.launched = true;
        if (proposal.timed) {
          const scene = configuredScene(first, proposal.grid);
          const network = scene && timedNetwork(scene);
          const timing = scene && network && measureArrivalTiming(scene, network, frames, state.transfer?.delays, after.observation_ref);
          if (timing && state.timing) {
            const previous = state.timing;
            const valid = timing.orders.filter(order => previous.orders.some(candidate => String(candidate) === String(order)));
            if (valid.length < previous.orders.length && valid.length > 0) {
              state.timing = { ...timing, orders: valid, delays: { ...previous.delays, ...timing.delays } };
            } else delete state.timing;
          } else if (timing) state.timing = timing;
          else delete state.timing;
          if (state.timing) {
            state.launchScene = { start: proposal.actors, receiver: proposal.receiver };
            delete state.previous;
            state.launchRef = after.observation_ref;
          }
        } else {
          state.arrivals = arrivals;
          if (state.arrivals.length === proposal.actors.length) state.launchRef = after.observation_ref;
        }
      } else if (proposal.edit) {
        if (proposal.timed) {
          const changed = observedGateEdit(proposal, first, second);
          if (changed?.length && (proposal.grouped || confirmedGateEdit(proposal, changed))) {
            edits = changed;
            state.editRef = after.observation_ref;
            const current = configuredScene(second, proposal.grid);
            const gates = current && timedNetwork(current)?.gates;
            if (gates) state.previous = { ref: after.observation_ref, changes: gates
              .filter(g => changed.some(p => key(p) === key(g.point))).map(({ point, open }) => ({ point, open })) };
            if (proposal.grouped) state.gateEffects = { ...state.gateEffects, [key(proposal.edit)]: changed };
          } else if (proposal.grouped && changed?.length === 0) {
            state.rejected = [...(state.rejected ?? []), key(proposal.edit)];
          } else delete state.timing;
        } else {
          state.edited = proposal.edit;
          const scene = configuredScene(second, proposal.grid);
          const prior=configuredScene(first,proposal.grid);
          if(proposal.passages){
            if(scene&&prior&&checkPassage(proposal.passages,_index,prior,scene,before.observation_ref,after.observation_ref)){
              edits=[proposal.edit];state.editRef=after.observation_ref;
              state.verified={before:before.observation_ref,after:after.observation_ref};
            }else{
              state.rejected=[...(state.rejected??[]),key(proposal.edit)];
              delete state.verified;
            }
          }else if (scene && prior && !scene.base.has(key(proposal.edit)) && equal(routeLengths(scene))) {
            edits = [proposal.edit];
            length = routeLengths(scene)[0];
            state.editRef = after.observation_ref;
            const measured=routeChange(prior,scene,proposal.edit,before.observation_ref,after.observation_ref);
            if(measured&&!measured.opening) state.closure=measured.change;
          }
        }
      } else state.replayed = true;
      const comparison = witnessedRouteEdit(first, second, frames, edits);
      const changes = state.previous?.ref === after.observation_ref ? state.previous.changes : undefined;
      const measurement = !proposal.edit && samples.length ? { kind: 'approaches', samples }
        : comparison && proposal.edit && changes?.length && confirmedGateEdit(proposal, edits)
          ? { kind: 'gates', edit: proposal.edit, frameIndex: comparison.frameIndex, changes }
        : comparison && proposal.edit && proposal.passages ? {kind:'passage', edit:proposal.edit,frameIndex:comparison.frameIndex,distances:proposal.passages.plan.steps[_index]!.times}
        : comparison && proposal.edit && length ? { kind: 'routes', edit: proposal.edit, frameIndex: comparison.frameIndex, length }
        : undefined;
      const physical = !scored && measurement ? { resolutionObservation: {
        schema: 'sic.shared-arrival-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
        grid: proposal.grid, actors: proposal.actors, target: proposal.receiver, ...measurement,
      } } : {};
      return { events: [], ...physical, ...(!proposal.edit && !scored ? { reviewEvidence: describeLaunch(proposal, arrivals) } : {}),
        ...(comparison ? { resolutionAnimation: comparison } : {}), ...completion };
    },
    state: () => ({ ...state }),
    restore(value: NativeRecord) { state = structuredClone(value as State); },
  };
}
