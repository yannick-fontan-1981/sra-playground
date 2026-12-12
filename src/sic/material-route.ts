import { connectedMaterialChoice } from './choice-motion-rationales.ts';
import { alternatingDescription, alternatingHistogram, alternatingOverlays, measureAlternatingGraph,
  type AlternatingActor, type AlternatingBox, type AlternatingPosition } from '../logos-engine/v6-alternating-graph-observation.ts';
import { alternatingTopology, instrumentalAlternatingContact, type AlternatingGuard } from '../logos-engine/v6-alternating-graph-questions.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeFamily, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { sicNeedId } from './need-identity.ts';
import { describeAxisTranslation, maximumCommittedActions } from './plan-step.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { movedPatrol, observePatrolGroup, observePatrolReturn, patrolPositionBeforeAdvance, planPatrolGroup, planPatrolStep, recognizesPatrolGroup, visiblePatrols,
  type PatrolGroupMemory, type PatrolGroupStep, type PatrolMemory, type PatrolStep } from './material-route-patrol.ts';
import { observeGuardWatch, planGuardWatch, type GuardWatch, type GuardWatchStep } from './material-route-watch.ts';
import { observeGuardDiversion, planGuardDiversion, type GuardDiversion, type GuardDiversionStep,
  type PursuitProfile } from './material-route-diversion.ts';
import { describeCombinedEncounter, observeCombinedEncounter, planCombinedEncounter, type EncounterMemory, type EncounterStep } from './material-route-encounter.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { firstSceneChange, observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { observeScopedWinningReaction } from './observed-role-completion.ts';

export const materialRouteId = 'sic_material_route';
export const verifyConnectedRouteId = 'sic_verify_connected_route';
export const learnConnectedRouteId = 'sic_learn_connected_route';
export const materialRouteStrategies = {
  probe_grid_direction: 'Test an input from the current grid position',
  follow_observed_grid_edge: 'Return along measured moves to a position with an open question',
  follow_material_connections: 'Follow the connected tiles toward the distinct piece',
  follow_guarded_connections: 'Follow the measured connections outside each guard’s facing direction',
  test_side_contact: 'Test a side approach using the previous removal as evidence',
  measure_patrol_phase: 'Use a safe move to measure when the patrol advances',
  follow_patrol_phase: 'Move along a route that stays clear when the patrol advances',
} as const;

type Move = { input: string; delta: AlternatingPosition };
type Edge = { input: string; from: string; to: string };
type Calibration = { alternating_material_full_step_pitch: number; alternating_material_first_value: number;
  alternating_material_connector_values: number[] };
type Contact = { guard: AlternatingGuard; evidence: string[] };
type Removal = { guard_histogram: number[][]; size: number; evidence: string[] };
type ContactRoute = { guard: AlternatingGuard; prefix: { action_ref: string; to: AlternatingPosition; contact_index: number | null }[] };
type State = { epoch: number; size: number; histogram: number[][]; samples: Move[]; edges: Edge[];
  evidence: string[]; lastMoved: string | null; repeat: string | null; count: number; stopped: boolean;
  calibration?: Calibration; pendingContact?: Contact | null; removals?: Removal[]; guardedTransfer?: boolean;
  patrol?: PatrolMemory; patrolProfile?: number[][]; patrolGroup?: PatrolGroupMemory; guardWatch?: GuardWatch;
  pursuitProfile?: PursuitProfile; diversion?: GuardDiversion; encounter?: EncounterMemory;
  encounterContact?: { at: AlternatingPosition; ref: string } | null;
  completed?: { readonly nextEpoch: number; readonly score: number; readonly evidence: string } };
type Choice = { input: string; to: AlternatingBox | null; ordinary: boolean; floor: number | null;
  guarded?: boolean; contact?: boolean; patrol?: PatrolStep; patrolGroup?: PatrolGroupStep; watch?: GuardWatchStep;
  diversion?: GuardDiversionStep; encounter?: EncounterStep };
type WalkStep = { actor: AlternatingActor; choice: Choice };
type Proposal = NativeProposal & { local: State; choice: Choice; actor: AlternatingActor; needId: string; walk?: WalkStep[] };
const order = ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'];
const same = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right);
const location = (actor: AlternatingActor) => actor.bbox.slice(0, 2).join(',');
const displayBox = ([t, l, b, r]: AlternatingBox): NativeBox => [l, t, r, b];
const tilePosition = ([top, left]: AlternatingBox) => `(${left}, ${top})`;
const patrolPosition = ([top, left]: AlternatingPosition) => `(${left}, ${top})`;
const patrolPositionList = new Intl.ListFormat('en', { type: 'conjunction' });
const moves = (count: number) => `${count} ${count === 1 ? 'move' : 'moves'}`;

function connectedRoutePositions(actor: AlternatingActor, route: readonly string[], controls: Readonly<Record<string, AlternatingPosition>>) {
  let [top, left] = actor.bbox;
  const path: AlternatingPosition[] = [[top, left]];
  for (const input of route) {
    const delta = controls[input];
    if (!delta) return undefined;
    top += delta[0];
    left += delta[1];
    path.push([top, left]);
  }
  return path;
}

function pieceBounds([top, left]: AlternatingPosition, size: number): NativeBox {
  return [left, top, left + size - 1, top + size - 1];
}

function explainConnectedStep({ actor, choice }: WalkStep, label: string, options: {
  shortest?: number; projected?: readonly AlternatingPosition[]; fromFrontier: boolean; repeatsMotion: boolean;
  leavingContact?: AlternatingPosition;
}) {
  if (!choice.to) return {
    why: options.fromFrontier ? 'An earlier observed move leads back to a tile with an untested input.'
      : options.repeatsMotion ? 'This input moved the piece from another tile. Repeating it here tests whether this tile offers the same connection.'
        : 'The effect of this input from the current tile is still open. Try it to find a connection or a blocked direction.',
    expected: 'Compare the piece’s position and watch whether it can leave this tile.',
  };
  const target = tilePosition(choice.to);
  const [top, left] = actor.bbox, [nextTop, nextLeft] = choice.to;
  const displacement = describeAxisTranslation([left, top], [nextLeft, nextTop]);
  if (choice.encounter) {
    const { measuringPatrols, learning, current, expected } = choice.encounter;
    const predicted = expected.patrols.length ? ` The forecast places the patrols at ${patrolPositionList.format(expected.patrols.map(track => patrolPosition(track.position)))}.` : '';
    const pursuit = same(current.pursuer, expected.pursuer) ? 'stays at' : 'moves to';
    const exposed = options.leavingContact ? ` Check what is visible on the previous contact tile at ${patrolPosition(options.leavingContact)}.` : '';
    const check = `Check that the controlled piece reaches ${target}.${predicted} Check whether the pursuer ${pursuit} ${patrolPosition(expected.pursuer)}.${exposed}`;
    if (measuringPatrols) return {
      why: 'This tile is outside the observed positions, facing tiles and adjacent tiles of the guards. From there SIC can check whether the controlled piece arrives before the patrols advance.',
      expected: check,
    };
    if (learning) return {
      why: `Approaching the patrol at ${target} from the side avoids its facing tile. The other patrols and the pursuer are projected clear of that contact. Check whether the contacted patrol remains visible.`,
      expected: check,
    };
    return {
      why: `The route uses ${target} because the tracked patrols and the pursuer are projected clear of that tile when this command runs.`,
      expected: check,
    };
  }
  if (choice.contact || choice.watch?.capture || choice.diversion?.capture || choice.patrolGroup?.capture || choice.patrol?.capture) return {
    why: 'A previous side contact exposed an open tile on departure. This approach tests whether the same effect can clear the next tile.',
    expected: `Check whether the controlled piece enters the tile at ${target}. The next departure can show whether the other piece is still there.`,
  };
  if (choice.watch) {
    const { guard, alternatives, evidence } = choice.watch;
    const current = patrolPosition(guard.position);
    const next = alternatives.filter(at => !same(at, guard.position));
    const options = next.length ? `The guard at ${current} could stay there or move to ${patrolPositionList.format(next.map(patrolPosition))}.`
      : `The guard can occupy ${current} on this turn.`;
    const earlier = evidence.at(-1);
    return { why: `${options} The planned landing at ${target} is clear of those tiles.`,
      expected: `Check the controlled piece at ${target} and locate the guard after this command.`,
      boardFocus: [{ label: 'Planned landing of the controlled piece', box: displayBox(choice.to) },
        { label: 'Current guard position', box: displayBox(guard.bbox) },
        ...next.slice(0, 2).map(at => ({ label: `Possible guard position ${patrolPosition(at)}`, box: pieceBounds(at, actor.size) }))],
      ...(earlier ? { primaryEvidence: earlier } : {}) };
  }
  if (choice.diversion || choice.patrolGroup || choice.patrol) return {
    why: `${label}. The selected tile can be checked against the projected movement of the other pieces.`,
    expected: `Check the controlled piece at ${target} and compare the positions and markings of the other pieces on their turn.`,
  };
  const destination = options.projected?.at(-1), shortest = options.shortest;
  const goal = destination ? `the distinct piece at ${patrolPosition(destination)}` : 'the distinct piece';
  const centers = options.projected?.map(([y, x]) =>
    [x + Math.floor(actor.size / 2), y + Math.floor(actor.size / 2)]);
  return {
    why: shortest === undefined ? `${label}. The next tile fits the observed connections and guard positions.`
      : shortest === 1 ? `This measured step tests arrival at ${goal}.`
        : `The shortest route found among the measured connections reaches ${goal} in ${moves(shortest)}.`,
    expected: `The controlled piece should ${displacement ? `move ${displacement} to` : 'reach'} ${target}${choice.ordinary ? ' while the surrounding tiles stay in place' : ''}.`,
    ...(centers && centers.length > 1 ? { projectedPaths: { destination: goal, paths: [centers] } } : {}),
  };
}

function patrolReview(actor: AlternatingActor, to: AlternatingPosition, after: NativeRows, frames: readonly NativeRows[],
  positions: readonly AlternatingPosition[], observation: string,
  phase?: { beforeFrameIndex: number; positions: readonly AlternatingPosition[] }) {
  const focus = [
    { label: 'Controlled piece before the command', box: displayBox(actor.bbox) },
    { label: 'Controlled piece after the command', box: pieceBounds(to, actor.size) },
    ...positions.map(at => ({ label: `Patrol at ${patrolPosition(at)}`, box: pieceBounds(at, actor.size) })),
    ...(phase && phase.beforeFrameIndex >= 0 ? phase.positions.map(at =>
      ({ label: `Earlier patrol position at ${patrolPosition(at)}`, box: pieceBounds(at, actor.size) })) : []),
  ];
  const animation = observedTrackedRegions(frames, after, focus);
  const moved = phase && !same(phase.positions.map(patrolPosition).sort(), positions.map(patrolPosition).sort());
  const timed = moved && animation && phase.beforeFrameIndex >= 0 && phase.beforeFrameIndex < animation.frameIndex
    ? { ...animation, beforeFrameIndex: phase.beforeFrameIndex } : undefined;
  const timing = timed
    ? ` At that arrival, frame ${timed.beforeFrameIndex + 1} still shows the patrols on their earlier tiles. Frame ${timed.frameIndex + 1} shows their new positions.`
    : phase ? ' The order of the movements within this return remains open.' : '';
  const resolutionAnimation = timed ?? animation;
  return { reviewEvidence: `The controlled piece reached ${patrolPosition(to)}. ${observation}${timing}`,
    ...(resolutionAnimation ? { resolutionAnimation } : {}) };
}

function frontierStep(edges: readonly Edge[], here: string, available: readonly string[]): Edge | null {
  const queue: { position: string; first: Edge | null }[] = [{ position: here, first: null }];
  const visited = new Set([here]);
  for (const { position, first } of queue) {
    const actions = edges.filter(edge => edge.from === position && available.includes(edge.input));
    if (first && available.some(input => !actions.some(edge => edge.input === input))) return first;
    for (const edge of actions) {
      if (visited.has(edge.to)) continue;
      visited.add(edge.to);
      queue.push({ position: edge.to, first: first ?? edge });
    }
  }
  return null;
}

function hasRepeatedTiles(rows: NativeRows, size: number): boolean {
  const groups = new Map<number, number>();
  for (const component of alternatingDescription(rows).components) {
    if (component.touches_frame_boundary || component.bbox.width !== size || component.bbox.height !== size || component.area !== size ** 2) continue;
    groups.set(component.value, (groups.get(component.value) ?? 0) + 1);
  }
  return [...groups.values()].filter(count => count >= 4).length >= 2;
}

function matchOrdinary(first: NativeRows, second: NativeRows, actor: AlternatingActor, to: AlternatingBox, floor: number): boolean {
  if (!same(alternatingHistogram(second, to), actor.histogram)
    || !same(alternatingHistogram(second, actor.bbox), [[floor, actor.size ** 2]])) return false;
  for (let y = 1; y < first.length - 1; y++) for (let x = 1; x < first[y]!.length - 1; x++) {
    if (first[y]![x] === second[y]?.[x]) continue;
    if (![actor.bbox, to].some(([top, left, bottom, right]) => top <= y && y <= bottom && left <= x && x <= right)) return false;
  }
  return true;
}

function observedCalibration(facts: ReturnType<typeof measureAlternatingGraph> | null): Calibration | null {
  if (facts?.unique_alternating_material_graph_description_present !== true) return null;
  const { alternating_material_full_step_pitch, alternating_material_first_value, alternating_material_connector_values } = facts;
  return { alternating_material_full_step_pitch, alternating_material_first_value, alternating_material_connector_values };
}

function removalAtDeparture(local: State, rows: NativeRows, destination: AlternatingBox, ref: string): Removal | null {
  const { pendingContact, calibration, size } = local;
  if (!pendingContact || !calibration || same(pendingContact.guard.bbox, destination)) return null;
  if (!same(alternatingHistogram(rows, pendingContact.guard.bbox), [[calibration.alternating_material_first_value, size ** 2]])) return null;
  return { guard_histogram: pendingContact.guard.histogram, size, evidence: [...pendingContact.evidence, ref] };
}

export function createSicVerifyConnectedRoute(family = verifyConnectedRouteId): NativeFamily<Proposal> {
  let state: State | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (!state?.calibration || !state.removals?.length
        || !state.patrolGroup && !state.guardWatch && !state.patrolProfile && !state.pursuitProfile) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      return proposal?.choice.watch || proposal?.choice.diversion || proposal?.choice.encounter ? proposal : null;
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      const available = order.filter(input => observation.available_action_refs.includes(input));
      if (remaining < 1 || available.length < 3 || !rows.length) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior?.stopped || (prior?.count ?? 0) >= 80) return null;
      const actors = alternatingOverlays(rows);
      const matches = (known: State) => actors.filter(actor => actor.size === known.size && same(actor.histogram, known.histogram));
      const completed = state?.completed;
      const remembered = state && completed?.nextEpoch === observation.level_epoch && completed.score === observation.levels_completed &&
        matches(state).length === 1 ? state : null;
      const known = prior ?? remembered;
      const eligible = known ? matches(known) : actors;
      if (eligible.length !== 1) return null;
      const actor = eligible[0]!;
      if (!known && !hasRepeatedTiles(rows, actor.size)) return null;
      const motion = !known && family === learnConnectedRouteId && execution?.readPriorDirectionalScene?.((previous) => {
        const candidates = alternatingOverlays(previous);
        if (candidates.length !== 1 || !hasRepeatedTiles(previous, actor.size)) return null;
        const candidate = candidates[0]!;
        return candidate.size === actor.size && same(candidate.histogram, actor.histogram) ? candidate : null;
      });
      const learnedDelta: AlternatingPosition = motion
        ? [actor.bbox[0] - motion.scene.bbox[0], actor.bbox[1] - motion.scene.bbox[1]] : [0, 0];
      if (!known && family === learnConnectedRouteId && (!motion || motion.afterRef !== observation.observation_ref
        || !available.includes(motion.command) || !((learnedDelta[0] === 0) !== (learnedDelta[1] === 0)))) return null;
      const learnedPatrol = remembered?.patrolGroup?.histogram ?? (remembered?.patrol?.reversed ? remembered.patrol.histogram : undefined);
      const following = remembered?.guardWatch?.following;
      const learnedPursuit = remembered?.guardWatch && following && following.confirmations >= 2
        ? { body: remembered.guardWatch.body, distance: following.distance,
          evidence: [following.activation, ...remembered.guardWatch.evidence] }
        : remembered?.pursuitProfile;
      const local: State = prior ?? { epoch: observation.level_epoch, size: actor.size, histogram: actor.histogram,
        samples: remembered?.samples ?? (motion ? [{ input: motion.command, delta: learnedDelta }] : []),
        edges: motion ? [{ input: motion.command, from: location(motion.scene), to: location(actor) }] : [],
        evidence: remembered ? [...remembered.evidence, remembered.completed!.evidence] : motion ? [motion.beforeRef, motion.afterRef] : [],
        lastMoved: motion ? motion.command : null, repeat: motion ? motion.command : null, count: 0, stopped: false,
        ...(learnedPatrol ? { patrolProfile: learnedPatrol } : {}),
        ...(learnedPursuit ? { pursuitProfile: learnedPursuit } : {}),
        ...(remembered?.calibration && remembered.removals?.length ? {
          calibration: remembered.calibration, removals: remembered.removals, guardedTransfer: true,
        } : {}) };
      const ref = observation.observation_ref;
      const supported = new Map<string, Map<string, AlternatingPosition>>();
      for (const { input, delta } of local.samples) {
        const values = supported.get(input) ?? new Map();
        values.set(delta.join(','), delta);
        supported.set(input, values);
      }
      const controls = Object.fromEntries([...supported].flatMap(([input, values]) =>
        values.size === 1 ? [[input, [...values.values()][0]!]] : []));
      const here = location(actor);
      const tested = new Set(local.edges.filter(edge => edge.from === here).map(edge => edge.input));
      const probe = [...new Set([local.repeat, ...available])].find(input => input !== null && available.includes(input) && !tested.has(input));
      const frontier = !probe ? frontierStep(local.edges, here, available) : null;
      const graphFacts = Object.keys(controls).length >= 2 ? measureAlternatingGraph(rows, observation, actor, controls, local.evidence, local.lastMoved, true) : null;
      const calibration = observedCalibration(graphFacts) ?? local.calibration;
      const topology = local.guardedTransfer && calibration
        ? alternatingTopology(rows, actor, calibration, local.encounter?.target ?? local.patrolGroup?.target
          ?? local.guardWatch?.target ?? local.diversion?.target) : null;
      const shouldStop = () => !!execution?.signal?.aborted
        || (execution?.now?.() ?? performance.now()) >= (execution?.deadlineMs ?? Infinity);
      const encounter = topology && local.pursuitProfile && !local.guardWatch && !local.diversion
        ? planCombinedEncounter(topology, actor, controls, local.pursuitProfile, local.removals ?? [],
          local.encounter, remaining, shouldStop) : null;
      if (local.encounter && !encounter) return null;
      const multiplePatrols = !encounter && (local.patrolGroup || !!local.patrolProfile && !!topology
        && recognizesPatrolGroup(topology, actor.size, local.patrolProfile, local.removals ?? []));
      const patrolGroup = multiplePatrols && topology && local.patrolProfile
        ? planPatrolGroup(topology, actor, controls, local.patrolProfile, local.patrolGroup, remaining, local.removals) : null;
      if (multiplePatrols && !patrolGroup) return null;
      const watch = !encounter && !multiplePatrols && !local.diversion && topology && local.patrolProfile && local.removals?.length
        ? planGuardWatch(topology, actor, controls, local.removals, remaining, local.guardWatch) : null;
      const diversion = !encounter && !multiplePatrols && !watch && topology && local.pursuitProfile
        ? planGuardDiversion(topology, actor, controls, local.removals ?? [], local.pursuitProfile, remaining, local.diversion) : null;
      if ((local.guardWatch || local.diversion) && !watch && !diversion) return null;
      const conditional = !encounter && !multiplePatrols && !watch && !diversion && topology && calibration && topology.guards.length
        ? instrumentalAlternatingContact(rows, actor, controls, calibration, local.removals ?? [], remaining) as ContactRoute | null : null;
      const patrol = !encounter && !multiplePatrols && !watch && !diversion && topology && (local.patrol || !conditional && topology.guards.length > 1)
        ? planPatrolStep(topology, actor, controls, local.removals ?? [], local.patrol, remaining) : null;
      if (local.patrol && !patrol) return null;
      const step = conditional?.prefix[0];
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence, ...(local.patrol?.evidence ?? []), ...(local.patrolGroup?.evidence ?? []),
        ...(local.guardWatch?.evidence ?? []), ...(diversion?.evidence ?? []),
        ...(encounter ? [...encounter.current.evidence, ...local.pursuitProfile!.evidence] : []),
        ...(topology ? local.removals?.slice(-3).flatMap(item => item.evidence) ?? [] : [])].filter(item => item !== ref))];
      const route = graphFacts?.alternating_material_first_shortest_action_refs as string[] | undefined;
      const input = step?.action_ref ?? route?.[0], delta = input ? controls[input] : null;
      const asBox = (y: number, x: number): AlternatingBox => [y, x, y + actor.size - 1, x + actor.size - 1];
      const to = step ? asBox(...step.to) : delta ? asBox(actor.bbox[0] + delta[0], actor.bbox[1] + delta[1]) : null;
      const floor = topology?.first ?? graphFacts?.alternating_material_first_value ?? null;
      const planned: Choice | null = to && input ? { input, to, floor,
        ordinary: floor !== null && same(alternatingHistogram(rows, to), [[floor, actor.size ** 2]]),
        ...(topology ? { guarded: true, contact: !!step && step.contact_index !== null } : {}) } : null;
      const timed: Choice | null = encounter ? { input: encounter.input, to: asBox(...encounter.to), floor, ordinary: false, guarded: true, encounter }
        : watch ? { input: watch.input, to: asBox(...watch.to), floor, ordinary: false, guarded: true, watch }
        : diversion ? { input: diversion.input, to: asBox(...diversion.to), floor, ordinary: false, guarded: true, diversion }
        : patrolGroup ? { input: patrolGroup.input, to: asBox(...patrolGroup.to), floor,
        ordinary: false, guarded: true, patrolGroup }
        : patrol ? { input: patrol.input, to: asBox(...patrol.to), floor, ordinary: false, guarded: true, patrol } : null;
      const learning = encounter?.learning || patrol?.learning || patrolGroup?.learning;
      const explore: Choice | null = timed && learning ? timed
        : probe && !topology ? { input: probe, to: null, floor: null, ordinary: false } : null;
      const revisit: Choice | null = frontier && !topology ? { input: frontier.input, to: null, floor: null, ordinary: false } : null;
      const mode = execution?.reasoningMode ?? 'exploration';
      const routeOffer = timed ? learning ? null : timed : planned ?? (explore ? null : revisit);
      const facts = { routeSupported: !!routeOffer, eligibleProbe: !!explore, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      if (!decision) return null;
      const strategy = decision.result;
      if (strategy !== 'P07' && strategy !== 'P05') return null;
      const choice = strategy === 'P07' ? routeOffer : explore;
      if (!choice) return null;
      const label = encounter ? encounter.measuringPatrols ? 'Measure the patrols from a tile clear of all known threats'
        : encounter.learning ? 'Test side contact while the other patrols and the pursuer stay clear'
          : 'Use a crossing that stays clear of the patrols, the pursuer and the guards'
        : watch ? watch.capture ? 'Approach the known guard from the side and keep clear of the other guard'
        : 'Follow a route that stays clear of the guard’s possible next positions'
        : diversion ? diversion.awakening ? 'Draw the pursuing piece away from the passage after finding an escape route'
          : diversion.capture ? 'Remove the fixed guard from the side to open the escape route'
          : diversion.trail.length ? 'Follow the route that keeps the pursuing piece behind and opens the passage'
            : 'Prepare the return route before drawing the pursuing piece out of the passage'
        : patrolGroup ? patrolGroup.learning ? 'Measure several moving patrols from a safe tile'
        : patrolGroup.capture ? 'Approach the guard from the side while the moving patrols stay clear'
        : 'Use a crossing that stays open across the patrols’ predicted positions'
        : patrol ? patrol.learning ? materialRouteStrategies.measure_patrol_phase
        : patrol.capture ? materialRouteStrategies.test_side_contact : materialRouteStrategies.follow_patrol_phase
        : strategy === 'P05' ? materialRouteStrategies.probe_grid_direction
        : choice.contact ? materialRouteStrategies.test_side_contact
          : topology?.guards.length ? materialRouteStrategies.follow_guarded_connections
            : planned ? materialRouteStrategies.follow_material_connections : materialRouteStrategies.follow_observed_grid_edge;
      const parent = 'G_official_completion';
      const objective = { kind: 'reach_distinct_piece_through_visible_connections', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['controlled_piece', 'connecting_tiles', 'possible_destination'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_contact_along_observed_connections' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'material-route:' + need.id;
      const prefix: WalkStep[] = [];
      if (choice === planned && choice.ordinary && !choice.guarded && !patrol && floor !== null) {
        let current = actor;
        for (const input of route?.slice(0, Math.min(remaining, maximumCommittedActions, 80 - local.count)) ?? []) {
          const delta = controls[input];
          if (!delta || !available.includes(input)) break;
          const destination = asBox(current.bbox[0] + delta[0], current.bbox[1] + delta[1]);
          if (!same(alternatingHistogram(rows, destination), [[floor, actor.size ** 2]])) break;
          prefix.push({ actor: current, choice: { input, to: destination, floor, ordinary: true } });
          current = { ...current, bbox: destination };
        }
      }
      const walk = prefix.length > 1 ? prefix : undefined;
      const actions = walk?.map(step => ({ action_ref: step.choice.input, data: {} })) ?? [{ action_ref: choice.input, data: {} }];
      const projected = choice === planned && !choice.guarded && route?.length ? connectedRoutePositions(actor, route, controls) : undefined;
      return { status: 'proposed', kind: family, actions, local: calibration ? { ...local, calibration } : local, actor, choice, needId: need.id,
        ...(walk ? { walk } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: actions.map((action, index) => ({ action, expected_after: walk?.[index]?.choice.to
          ?? (choice.ordinary || choice.guarded ? choice.to : null),
          resolutionExplanation: { ...explainConnectedStep(walk?.[index] ?? { actor, choice }, label, {
            shortest: choice === planned && !choice.guarded && route?.length ? route.length - index : undefined,
            projected: projected?.slice(index),
            fromFrontier: choice === revisit,
            repeatsMotion: choice.input === local.repeat && local.evidence.length > 0,
            leavingContact: index === 0 && local.encounterContact?.ref === ref ? local.encounterContact.at : undefined,
          }), choice: connectedMaterialChoice({
            mechanism: !choice.to ? choice === revisit ? 'frontier'
              : choice.input === local.repeat && local.evidence.length > 0 ? 'repeat' : 'probe'
              : encounter ? encounter.measuringPatrols ? 'encounter_measure' : encounter.learning ? 'encounter_contact' : 'encounter_route'
              : choice.contact || watch?.capture || diversion?.capture || patrolGroup?.capture || patrol?.capture ? 'contact'
              : watch ? 'watch' : diversion ? diversion.awakening ? 'diversion_awake' : diversion.trail.length ? 'diversion_follow' : 'diversion_prepare'
              : patrolGroup || patrol ? learning ? 'patrol_measure' : 'patrol_route' : choice.guarded ? 'guarded' : 'route',
            shortest: choice === planned && !choice.guarded && route?.length ? route.length - index : null,
            alternatives: watch?.alternatives.length ?? patrol?.alternatives.length ?? patrolGroup?.next.length ?? 0,
            obstacles: encounter?.current.patrols.length ?? patrolGroup?.positions.length ?? (patrol ? 1 : topology?.guards.length ?? 0),
            clearLanding: !choice.contact, ordinary: choice.ordinary, guardState: encounter ?? watch ?? diversion ?? patrolGroup ?? patrol ?? conditional ?? null,
            ...(encounter ? {} : { command: action.action_ref, routeEnd: projected?.at(-1) }),
            current: walk?.[index]?.actor ?? actor, projected: walk?.[index]?.choice.to ?? choice.to, controls,
            measuredEdges: local.edges, removals: local.removals ?? [] }, evidence) } })),
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Find an accessible route across the connected tiles', situation: label,
          evidence, agenda: [], mode, triggerCard: chooseLanding,
          actor: displayBox(actor.bbox), target: choice.to ? displayBox(choice.to) : null,
          ...(encounter ? { patrols: encounter.current.patrols.map(track => displayBox(asBox(...track.position))),
            patrolForecast: encounter.expected.patrols.map(track => displayBox(asBox(...track.position))),
            pursuer: displayBox(asBox(...encounter.current.pursuer)), pursuerNext: displayBox(asBox(...encounter.expected.pursuer)) } : {}),
          ...(watch ? { patrol: displayBox(watch.guard.bbox),
            patrolForecast: watch.alternatives.map(point => displayBox(asBox(...point))) } : {}),
          ...(watch?.capture ? { guard: displayBox(watch.capture.bbox), front: displayBox(asBox(...watch.capture.front)) } : {}),
          ...(diversion ? { patrol: displayBox(diversion.guard.bbox), patrolNext: displayBox(asBox(...diversion.expected)),
            passage: displayBox(asBox(...diversion.passage)) } : {}),
          ...(diversion?.capture ? { guard: displayBox(diversion.capture.bbox), front: displayBox(asBox(...diversion.capture.front)) } : {}),
          ...(patrol ? { patrol: displayBox(patrol.obstacle.bbox),
            ...(patrol.expected ? { patrolNext: displayBox(asBox(...patrol.expected)) } : {}) } : {}),
          ...(patrolGroup ? { patrols: patrolGroup.positions.map(point => displayBox(asBox(...point))),
            patrolForecast: patrolGroup.expected.map(point => displayBox(asBox(...point))) } : {}),
          ...(patrolGroup?.capture ? { guard: displayBox(patrolGroup.capture.bbox), front: displayBox(asBox(...patrolGroup.capture.front)) } : {}),
          ...(patrol?.capture ? { guard: displayBox(patrol.capture.bbox), front: displayBox(asBox(...patrol.capture.front)) } : {}),
          ...(conditional ? { guard: displayBox(conditional.guard.bbox), front: displayBox(asBox(...conditional.guard.front)) } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const step = proposal.walk?.[index];
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!step?.choice.to && proposal.binding?.level_epoch === observation.level_epoch
          && same(alternatingHistogram(packet.frame_rows, step.actor.bbox), step.actor.histogram)
          && same(alternatingHistogram(packet.frame_rows, step.choice.to), [[step.choice.floor, step.actor.size ** 2]]);
      return { admitted, reason: admitted ? 'current_piece_and_grid_bound' : 'piece_or_grid_context_changed' };
    },
    after(proposal, index, before, after, first, second, frames = []) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const { choice, actor } = proposal.walk?.[index] ?? proposal;
      const { local } = proposal;
      if (choice.encounter) {
        const matched = before.state === after.state && !!observeCombinedEncounter(choice.encounter, actor, second, frames, after.observation_ref);
        return { matched, seal_prefix: true, reason: matched ? 'combined_encounter_forecast_confirmed' : 'combined_encounter_forecast_contradicted' };
      }
      if (choice.watch && choice.floor !== null) {
        const returned = before.state === after.state && observeGuardWatch(choice.watch, actor, first, second, choice.floor, after.observation_ref);
        return { matched: !!returned, seal_prefix: true, reason: returned ? returned.reason : 'watched_guard_transition_contradicted' };
      }
      if (choice.diversion && choice.floor !== null) {
        const matched = before.state === after.state
          && !!observeGuardDiversion(choice.diversion, actor, second, choice.floor, after.observation_ref);
        return { matched, seal_prefix: true, reason: matched ? 'pursuit_diversion_confirmed' : 'pursuit_diversion_contradicted' };
      }
      if (choice.patrolGroup) {
        const matched = before.state === after.state && !!observePatrolGroup(choice.patrolGroup, actor, second, frames, after.observation_ref);
        return { matched, seal_prefix: true, reason: matched ? 'patrol_group_observation_compatible' : 'patrol_group_forecast_contradicted' };
      }
      if (choice.patrol) {
        const matched = before.state === after.state && !!movedPatrol(choice.patrol, actor, second);
        return { matched, seal_prefix: true, reason: matched ? 'patrol_and_player_positions_observed' : 'patrol_transition_contradicted' };
      }
      const matched = (choice.ordinary || choice.guarded) && choice.to && choice.floor !== null
        ? before.state === after.state && matchOrdinary(first, second, actor, choice.to, choice.floor) : null;
      const revealed = matched && choice.guarded && choice.to && removalAtDeparture(local, second, choice.to, after.observation_ref);
      return { matched, seal_prefix: matched !== true || index + 1 === proposal.actions.length, reason: revealed ? 'ordinary_tile_revealed_after_guard_contact'
        : matched && choice.contact ? 'contact_observed_waiting_to_reveal_tile'
          : matched === true ? 'observed_tile_displacement' : 'compare_piece_displacement_and_contact' };
    },
    record(before, after, command, first, second, proposal, index, frames = []) {
      const local = index > 0 ? state ?? proposal.local : proposal.local;
      const { actor, choice } = proposal.walk?.[index] ?? proposal;
      if (after.levels_completed > before.levels_completed) {
        state = { ...local, completed: { nextEpoch: after.level_epoch, score: after.levels_completed, evidence: after.observation_ref } };
        const { to, floor } = choice;
        if (to && floor !== null && (choice.ordinary || choice.guarded)) {
          const bounds = encloseReturnRegions(displayBox(actor.bbox), [displayBox(to)]);
          const completion = observedCompletionFrame(frames, bounds, frame => matchOrdinary(first, frame, actor, to, floor));
          if (completion) return { events: [], reviewEvidence: 'The controlled piece reached the planned tile and vacated its previous tile.',
            resolutionCompletion: completion };
          const previous = first.slice(actor.bbox[0], actor.bbox[2] + 1).map(row => row.slice(actor.bbox[1], actor.bbox[3] + 1));
          const shapeAtDestination = (frame: NativeRows) => previous.every((row, y) => row.every((ink, x) => frame[to[0] + y]?.[to[1] + x] === ink));
          if (!shapeAtDestination(first)) {
            const transition = firstSceneChange(first, frames);
            const oldFrames = transition < 0 ? frames : frames.slice(0, transition);
            const arrival = observedCompletionFrame(oldFrames, bounds, frame => shapeAtDestination(frame)
              && same(alternatingHistogram(frame, actor.bbox), [[floor, actor.size ** 2]]));
            if (arrival) return { events: [], resolutionCompletion: arrival,
              reviewEvidence: 'The full pattern of the controlled piece appeared on the planned tile, and the previous tile showed its floor again.' };
          }
        }
        if (!to) return { events: [] };
        const start = displayBox(actor.bbox), landing = displayBox(to);
        const scope = encloseReturnRegions(start, [landing]);
        const edgeRow = first.length - 1;
        const edge: NativeBox = [0, edgeRow, first[0]!.length - 1, edgeRow];
        const reaction = observeScopedWinningReaction(before, after, first, second, frames, [scope, edge], [start, landing]);
        const edgeAfter = reaction && frames[reaction.resolutionCompletion.frameIndex]?.[edgeRow];
        const edgeChanges = edgeAfter ? first[edgeRow]!.filter((ink, x) => ink !== edgeAfter[x]).length : 0;
        const intended = `The final command aimed for the connected tile at ${tilePosition(to)}.`;
        const edgeDetail = edgeChanges ? ` The bottom edge also changed at ${edgeChanges} ${edgeChanges === 1 ? 'pixel' : 'pixels'}.` : '';
        const uncertainty = 'The landing remains unverified in the return.';
        return { events: [], ...(reaction ? { resolutionCompletion: reaction.resolutionCompletion } : {}),
          reviewEvidence: [intended, reaction ? `The animation shows a change along the approach. ${reaction.detail}${edgeDetail}` : '', uncertainty].filter(Boolean).join(' ') };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      if (choice.encounter) {
        const encounter = observeCombinedEncounter(choice.encounter, actor, second, frames, after.observation_ref);
        const previous = local.encounterContact?.ref === before.observation_ref && same(local.encounterContact.at, choice.encounter.current.at)
          ? { at: local.encounterContact.at, floor: choice.floor } : undefined;
        const encounterContact = encounter && encounter.patrols.length < choice.encounter.current.patrols.length
          ? { at: encounter.at, ref: after.observation_ref } : null;
        state = { ...local, count: local.count + 1, stopped: !encounter, ...(encounter ? { encounter } : {}), encounterContact };
        return { events: [], ...describeCombinedEncounter(choice.encounter, actor, second, frames, encounter, previous) };
      }
      if (choice.watch && choice.floor !== null) {
        const returned = observeGuardWatch(choice.watch, actor, first, second, choice.floor, after.observation_ref);
        state = { ...local, count: local.count + 1, stopped: !returned, ...(returned ? { guardWatch: returned.watch } : {}) };
        if (!returned) return { events: [], reviewEvidence: 'The return left the pieces’ expected positions unresolved. SIC stops to reassess the route.' };
        const { position, reason } = returned, from = choice.watch.guard.position, to = choice.watch.to;
        const guard = reason === 'guard_movement_observed'
          ? `The guard moved from ${patrolPosition(from)} to ${patrolPosition(position)}.`
          : `The guard stayed at ${patrolPosition(position)}.${reason === 'guard_marker_changed_in_place' ? ' Its marker changed.' : ''}`;
        const resolutionAnimation = observedTrackedRegions(frames ?? [], second, [
          { label: 'Starting tile of the controlled piece', box: displayBox(actor.bbox) },
          { label: 'Observed landing of the controlled piece', box: pieceBounds(to, actor.size) },
          { label: reason === 'guard_movement_observed' ? 'Previous guard position' : 'Guard position', box: pieceBounds(from, actor.size) },
          ...(reason === 'guard_movement_observed' ? [{ label: 'Observed guard position', box: pieceBounds(position, actor.size) }] : []),
        ]);
        return { events: [], reviewEvidence: `The controlled piece reached ${patrolPosition(to)}. ${guard}`,
          ...(resolutionAnimation ? { resolutionAnimation } : {}) };
      }
      if (choice.diversion && choice.floor !== null) {
        const diversion = observeGuardDiversion(choice.diversion, actor, second, choice.floor, after.observation_ref);
        state = { ...local, count: local.count + 1, stopped: !diversion, ...(diversion ? { diversion } : {}) };
        return { events: [], ...(diversion && choice.diversion.awakening
          ? { reviewEvidence: 'The pursuing piece changed its marker in place, as observed before. The escape route remains available.' } : {}) };
      }
      if (choice.patrolGroup) {
        const patrolGroup = observePatrolGroup(choice.patrolGroup, actor, second, frames, after.observation_ref);
        state = { ...local, count: local.count + 1, stopped: !patrolGroup,
          ...(patrolGroup ? { patrolGroup, evidence: [...local.evidence.slice(-5), after.observation_ref] } : {}) };
        if (!patrolGroup) return { events: [], reviewEvidence: 'The returned positions did not confirm a compatible patrol formation. SIC stops this route.' };
        const positions = visiblePatrols(second, actor, patrolGroup.histogram);
        const detail = positions.length ? `The visible patrol markers were at ${patrolPositionList.format(positions.map(patrolPosition))}.`
          : 'The settled image did not distinguish any of the patrol markers.';
        const phase = choice.patrolGroup.learning ? {
          beforeFrameIndex: patrolPositionBeforeAdvance(choice.patrolGroup, actor, frames),
          positions: choice.patrolGroup.positions,
        } : undefined;
        return { events: [], ...patrolReview(actor, choice.patrolGroup.to, second, frames, positions, detail, phase) };
      }
      if (choice.patrol) {
        const at = movedPatrol(choice.patrol, actor, second);
        const patrol = at && observePatrolReturn(choice.patrol, actor, at, frames, local.patrol, after.observation_ref);
        state = { ...local, count: local.count + 1, stopped: !patrol,
          ...(patrol ? { patrol, evidence: [...local.evidence.slice(-5), after.observation_ref] } : {}) };
        if (!at || !patrol) return { events: [], reviewEvidence: 'The positions or timing did not confirm the expected patrol movement. SIC stops this route.' };
        const from = choice.patrol.obstacle.position;
        return { events: [], ...patrolReview(actor, choice.patrol.to, second, frames, [at],
          `The patrol moved from ${patrolPosition(from)} to ${patrolPosition(at)}.`) };
      }
      const matches = alternatingOverlays(second).filter(next => next.size === actor.size && same(next.histogram, actor.histogram));
      const next = matches.length === 1 ? matches[0]! : null;
      const delta: AlternatingPosition = next ? [next.bbox[0] - actor.bbox[0], next.bbox[1] - actor.bbox[1]] : [0, 0];
      const moved = (delta[0] === 0) !== (delta[1] === 0);
      const input = command.action_ref, from = location(actor);
      const matched = !(choice.ordinary || choice.guarded) || choice.to && choice.floor !== null && matchOrdinary(first, second, actor, choice.to, choice.floor);
      const revealed = moved && next && removalAtDeparture(local, second, next.bbox, after.observation_ref);
      const guard = moved && next && local.calibration &&
        !same(alternatingHistogram(first, next.bbox), [[local.calibration.alternating_material_first_value, local.size ** 2]])
        ? alternatingTopology(first, actor, local.calibration)?.guards.find(item => same(item.bbox, next.bbox)
          && !same(item.front, actor.bbox.slice(0, 2))) : null;
      const pendingContact = guard ? { guard, evidence: [before.observation_ref, after.observation_ref] }
        : moved ? null : local.pendingContact ?? null;
      const edges = next ? [...local.edges.filter(edge => !(edge.from === from && edge.input === input)), { input, from, to: location(next) }] : local.edges;
      const samples = moved && !local.samples.some(sample => sample.input === input && same(sample.delta, delta)) ? [...local.samples, { input, delta }] : local.samples;
      state = { ...local, samples, edges, count: local.count + 1,
        lastMoved: moved ? input : local.lastMoved, repeat: moved ? input : null,
        evidence: moved ? [...local.evidence.slice(-5), after.observation_ref] : local.evidence,
        ...(guard || local.pendingContact ? { pendingContact } : {}),
        ...(revealed ? { removals: [...(local.removals ?? []).slice(-7), revealed] } : {}),
        stopped: !next || (delta.some(Boolean) && !moved) || !matched };
      if (revealed && next && local.pendingContact) {
        const exposed = local.pendingContact.guard.bbox;
        const resolutionAnimation = observedTrackedRegions(frames ?? [], second, [
          { label: 'Observed landing of the controlled piece', box: displayBox(next.bbox) },
          { label: 'Open floor exposed after departure', box: displayBox(exposed) },
        ]);
        return { events: [],
          reviewEvidence: `The controlled piece reached ${tilePosition(next.bbox)}. The tile at ${tilePosition(exposed)} became visible and showed the same open floor as the route.`,
          ...(resolutionAnimation ? { resolutionAnimation } : {}) };
      }
      if (next && moved && !choice.contact && matched) {
        const [top, left] = actor.bbox, [nextTop, nextLeft] = next.bbox;
        const displacement = describeAxisTranslation([left, top], [nextLeft, nextTop]);
        const arrival = displacement ? `moved ${displacement} to` : 'reached';
        return { events: [], reviewEvidence: `The controlled piece ${arrival} ${tilePosition(next.bbox)}.${choice.ordinary ? ' The surrounding tiles kept their layout.' : ''}` };
      }
      return { events: [] };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}
