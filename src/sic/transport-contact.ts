import { transportStances } from './transport-stance.ts';
import { checkRestoration, checkWitness, mayUseTest, type Restoration, type ReadyTest } from './inner-voice-restoration.ts';
import { restoration, transportQuestions, type Transition } from './interaction-questions.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { transportContactChoice } from './choice-access-rationales.ts';
import { explainTransportOccupation } from './transport-occupation-clarity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { exactJointPath, jointLayers, jointStatePair, measureJointTransport, type JointScene } from '../logos-engine/v6-joint-transport.ts';
import type { NativeBox, NativeCompletionWitness, NativeFamily, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedTrackedRegions, projectedMoveBetween } from './completion-evidence.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { sicNeedId } from './need-identity.ts';
import { compileStrategyGraph, observedMechanicsGroup, resolveStrategyGraph } from './strategy-agenda.ts';
import { bestContactPlan, contactScene, newContactHistory, observeContact, type ContactBasis, type ContactHistory } from './contact-induced-layout.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { motionIntoFootprint } from './observed-translation.ts';
import { measureRetainedTransport, rememberTransportAppearance, type TransportAppearance } from './transport-contact-observation.ts';
import { publicActionLabels } from './public-command-label.ts';

export const transportContactId = 'sic_transport_contact';
export const learnTransportAccessId = 'sic_learn_transport_access';
export const transportContactStrategies = {
  prepare_push: 'Move to a position from which to push',
  push_toward_matching_sites: 'Push a body toward the matching sites',
} as const;
const graph = compileStrategyGraph({ id: 'occupy_matching_sites_by_contact', version: 1, order: 'FALLBACK',
  priorities: ['push_toward_matching_sites', 'prepare_push'],
  strategies: {
    push_toward_matching_sites: [{ fact: 'pushNext', expected: true, label: 'The next input makes contact along the conditional route' }],
    prepare_push: [{ fact: 'pushNext', expected: false, label: 'The route first needs another support position' }],
  },
}, ['pushNext']);

const directions: Readonly<Record<string, NativePoint>> = {
  ACTION1: [0, -1], ACTION2: [0, 1], ACTION3: [-1, 0], ACTION4: [1, 0],
};
type Geometry = { scale: number; offset: NativePoint; floor: NativePoint[]; targets: NativePoint[] };
type Occupancy = ReturnType<typeof jointStatePair>;
type TransportLeg = { before: Occupancy; predicted: Occupancy; push: boolean };
type TransportPath = ReturnType<typeof exactJointPath>['path'];
type TransportStart = ReturnType<typeof exactJointPath>['consideredStarts'][number];
type PlannedPush = { from: NativePoint; to: NativePoint; stance: NativePoint; body: { end: NativePoint } };
type Proposal = NativeProposal & { returnTest?: Restoration; interactions: ReturnType<typeof transportQuestions>; geometry: Geometry; route: TransportLeg[]; needId: string; usesRetainedAppearance?: boolean; contactBasis?: ContactBasis };
type PushWitness = { observationRef: string; filledMark: boolean };
type ReadPushWitness = (epoch: number, geometry: Geometry) => PushWitness | undefined;
type MeasuredStep = Transition & { from: Occupancy; to: Occupancy;
  reverse?: { origin: string; actor: boolean; bodies: boolean };
  check?: ReturnType<typeof checkRestoration>; ready?: ReadyTest; receipt?: ReturnType<typeof checkWitness> };
const transportConditions = ([actor, bodies]: Occupancy) => ({
  actor: actor.join(','), bodies: JSON.stringify(bodies.map(point => point.join(',')).sort()),
});
function transportTest(last: MeasuredStep | null, questions: ReturnType<typeof transportQuestions>): Restoration | undefined {
  if (!last) return;
  const q = questions.find(t => t.id === 'C17' && t.source === last.after && t.forecasts[0]?.[1] === last.before);
  if (!q) return;
  return { source: last.after, proof: last.before, action: q.probe[1]!, witness: last.input,
    required: transportConditions(last.from), effect: transportConditions(last.to) };
}
type ReadStep = (ref: string, current: Occupancy) => MeasuredStep | null;
type TransportFamily = NativeFamily<Proposal> & { readPushWitness: ReadPushWitness; readStep: ReadStep };
type State = { epoch: number; geometry: Geometry | null; evidence: readonly string[]; refuted: string[];
  appearance?: TransportAppearance; usesRetainedAppearance?: boolean; pushRef?: string; inputRefs?: Record<string, string>;
  pushWitness?: PushWitness;
  strictEntry?: boolean; contactHistory?: ContactHistory; contactBasis?: ContactBasis };
type Transfer = { completed: number; appearance: TransportAppearance; evidence: string[]; inputRefs: Record<string, string> };
const empty = (epoch = 0): State => ({ epoch, geometry: null, evidence: [], refuted: [] });
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const measure = (rows: NativeRows, targets: readonly NativePoint[] = []): JointScene | null => {
  try {
    return measureJointTransport(rows, targets.map(([x, y]) => [x, y]));
  } catch {
    return null;
  }
};
const layers = (scene: JointScene) => jointLayers(scene) as Geometry;
const measureWithAppearance = (rows: NativeRows, remembered: Geometry | null, appearance: TransportAppearance): JointScene | null => {
  try {
    return measureRetainedTransport(rows, appearance, remembered?.targets.map(([x, y]) => [x, y]), remembered ?? undefined);
  } catch {
    return null;
  }
};
const sameGeometry = (a: Geometry, b: Geometry) => a.scale === b.scale && equal(a.offset, b.offset)
  && equal(a.floor, b.floor) && equal(a.targets, b.targets);
const contextKey = (geometry: Geometry, current: Occupancy) =>
  JSON.stringify([geometry.scale, geometry.offset, geometry.floor, geometry.targets, current]);
const sprite = ({ scale, offset: [ox, oy] }: Geometry, [x, y]: NativePoint): NativeBox => {
  const left = x * scale + ox, top = y * scale + oy;
  return [left, top, left + scale - 1, top + scale - 1];
};
const sitesOccupied = (geometry: Geometry, bodies: readonly NativePoint[]) =>
  geometry.targets.filter(target => bodies.some(([x, y]) => x === target[0] && y === target[1])).length;
const transportSquare = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;

function tracePlannedPushes(route: TransportPath, start: Occupancy) {
  const bodies = new Map(start[1].map(point => [point.join(','), { end: point }]));
  const pushes = new Map<number, PlannedPush>();
  let stance = start[0];
  for (const [index, [, pushesBody, [player, positions]]] of route.entries()) {
    if (pushesBody) {
      const source = player.join(','), body = bodies.get(source);
      const added = [...positions].find(cell => !bodies.has(cell));
      if (!body || !added) return new Map<number, PlannedPush>();
      const to = added.split(',').map(Number) as [number, number];
      pushes.set(index, { from: player, to, stance, body });
      body.end = to;
      bodies.delete(source);
      bodies.set(added, body);
    }
    stance = player;
  }
  return pushes;
}

function explainTransportStep(geometry: Geometry, leg: TransportLeg, movesToPush: number, nextPush: PlannedPush | undefined,
  shortestRouteLength?: number) {
  const destination = nextPush && geometry.targets.find(point => equal(point, nextPush.body.end));
  const later = nextPush && destination && !equal(destination, nextPush.to)
    ? ` The route later brings this piece to the marked site at ${transportSquare(destination)}.` : '';
  const routeReason = shortestRouteLength === undefined ? ''
    : ` Under the current push model, a shortest route to fill all marked sites takes ${shortestRouteLength} ${shortestRouteLength === 1 ? 'command' : 'commands'} from here.`;
  if (!leg.push) return {
    purpose: nextPush ? 'Get into position for the next push' : 'Test a move without pushing',
    why: nextPush ? `To push the piece at ${transportSquare(nextPush.from)} toward ${transportSquare(nextPush.to)}, the controlled piece needs to stand behind it at ${transportSquare(nextPush.stance)}. This approach takes ${movesToPush} ${movesToPush === 1 ? 'move' : 'moves'}.${later}${routeReason}`
      : 'This move tests the approach while leaving the other bodies in place.',
    expected: `Check that the controlled piece reaches ${transportSquare(leg.predicted[0])} and the other pieces stay in place.`,
    ...(nextPush && shortestRouteLength !== undefined ? {
      boardFocus: [
        { label: 'Position needed for the push', box: sprite(geometry, nextPush.stance) },
        { label: 'Piece to push', box: sprite(geometry, nextPush.from) },
        { label: 'Projected position immediately after the push', box: sprite(geometry, nextPush.to) },
        ...(destination && !equal(destination, nextPush.to)
          ? [{ label: 'Marked site for this piece', box: sprite(geometry, destination) }] : []),
      ],
      retainDecisionBoard: true,
    } : {}),
  };
  const occupied = sitesOccupied(geometry, leg.before[1]), projected = sitesOccupied(geometry, leg.predicted[1]);
  const landing = leg.predicted[1].find(target => !leg.before[1].some(from => equal(from, target)));
  const place = landing ? ` at ${transportSquare(landing)}` : '';
  const displacement = nextPush ? `The push is projected to move the piece at ${transportSquare(nextPush.from)} to ${transportSquare(nextPush.to)}.` : '';
  const reason = projected > occupied ? `The push is projected to fill the marked site${place}, bringing the total to ${projected} of ${geometry.targets.length}.`
    : projected < occupied ? `${displacement} The route temporarily frees a marked site. It now projects ${projected} of ${geometry.targets.length} occupied sites.${later}`.trim()
      : displacement ? `${displacement}${later}` : 'The planned route needs this push to reposition the body before a later placement.';
  return { purpose: projected > occupied ? 'Push a movable piece onto a marked site' : 'Push a movable piece to prepare the route',
    why: `${reason}${routeReason}`, expected: landing
      ? `Check the controlled piece at ${transportSquare(leg.predicted[0])} and the pushed piece${place}.`
      : 'Compare the returned positions of the controlled piece and the body with the projection.',
    ...(nextPush && landing ? {
      boardFocus: [{ label: 'Piece to push', box: sprite(geometry, nextPush.from) },
        { label: projected > occupied ? 'Marked destination' : 'Projected destination', box: sprite(geometry, landing) }],
    } : {}) };
}

function explainTransportStarts(choices: TransportStart[], selected: string, available: readonly string[]) {
  return choices.filter(choice => choice.action !== selected && available.includes(choice.action)).map(choice => {
    const id = publicActionLabels[choice.action] ?? choice.action;
    if (choice.kind === 'blocked') {
      const blocker = choice.obstruction === 'occupied' ? 'already occupied by another piece' : 'outside the mapped floor';
      const move = choice.pushing ? 'The pushed piece would need' : 'The controlled piece would need';
      return { id, applicability: 'inapplicable', result: 'no_plan',
        reason: `${move} ${transportSquare(choice.at)}. That cell is ${blocker}.` };
    }
    if (choice.kind === 'cannot_reach_target') return { id, applicability: 'applicable', result: 'no_plan',
      reason: `This push would leave a piece at ${transportSquare(choice.destination)}. The mapped positions for pushing give it no route to any marked site.` };
    const search = `The search found a complete arrangement first through ${publicActionLabels[selected] ?? selected}.`;
    const destination = choice.kind === 'walk' ? `The controlled piece would reach ${transportSquare(choice.landing)} and leave all other pieces in place.`
      : `This push would move the piece from ${transportSquare(choice.landing)} to ${transportSquare(choice.destination)}.`;
    const mark = choice.kind === 'push' && choice.markedBefore !== choice.markedAfter
      ? choice.markedAfter ? ' That would fill a marked site.' : ' That would free a marked site.'
      : '';
    return { id, applicability: 'applicable', result: 'lower_priority', reason: `${destination}${mark} ${search}` };
  });
}

export function createTransportContactFamilies() {
  const direct = createSicTransportContact(transportContactId, (epoch, geometry) => learned.readPushWitness(epoch, geometry),
    (ref, current) => learned.readStep(ref, current));
  const learned = createSicTransportContact(learnTransportAccessId, direct.readPushWitness, direct.readStep);
  return { direct, learned };
}

function createSicTransportContact(family: string, readPeerPush: ReadPushWitness, readPeerStep: ReadStep): TransportFamily {
  const learns = family === learnTransportAccessId;
  let state = empty();
  let retained: Transfer | null = null;
  let transition: MeasuredStep | null = null;
  const readStep: ReadStep = (ref, current) => transition?.after === ref && equal(transition.to, current) ? transition : null;
  return {
    id: family,
    readStep,
    readPushWitness(epoch, geometry) {
      return state.epoch === epoch && state.geometry && sameGeometry(state.geometry, geometry) ? state.pushWitness : undefined;
    },
    observePublicOutcome(b,a,c,first,second) {
      if(!learns||b.level_epoch!==a.level_epoch||b.levels_completed!==a.levels_completed||b.state!==a.state)return;
      if(state.epoch!==a.level_epoch)state=empty(a.level_epoch);
      if(!b.available_action_refs.some(input=>/^ACTION[1-4]$/.test(input)))return;
      state.strictEntry??=!!measure(first);
      if(state.contactBasis && !contactScene(state.contactBasis,a,second))state={...empty(a.level_epoch),strictEntry:false,refuted:state.refuted};
      if(state.strictEntry || state.geometry || state.contactBasis)return;
      observeContact(state.contactHistory??=newContactHistory(),b,a,c.action_ref,first,second);
    },
    async proposeInGroup(group,observation,rows,inputs,remaining,execution) {
      if(group===observedMechanicsGroup && !(state.epoch===observation.level_epoch &&
        (state.contactBasis || state.contactHistory?.candidates.some(c=>c.ref===observation.observation_ref))))return null;
      const proposal=await this.propose(observation,rows,inputs,remaining,execution);
      return group===observedMechanicsGroup&&!proposal?.contactBasis ? null : proposal;
    },
    async propose(observation, rows, inputs, remaining, execution) {
      const local = state.epoch === observation.level_epoch ? state : empty(observation.level_epoch);
      const actions = inputs.filter(input => Object.hasOwn(directions, input.action_ref));
      if (actions.length !== 4 || remaining < 1 || local.refuted.length >= 8) return null;
      const transfer = retained?.completed === observation.levels_completed ? retained : null;
      const direct = local.usesRetainedAppearance || local.contactBasis ? null : measure(rows, local.geometry?.targets);
      const legacy = direct ?? (transfer ? measureWithAppearance(rows, local.geometry, transfer.appearance) : null);
      const clock = execution?.now ?? (() => performance.now());
      const deadline = Math.min(clock() + 150, execution?.deadlineMs ?? Infinity) / 1000;
      const induced = !legacy && learns ? bestContactPlan(local.contactBasis?[local.contactBasis]:local.contactHistory?.candidates??[],
        observation,rows,remaining,deadline,()=>clock()/1000,!!local.contactBasis) : null;
      const scene = legacy ?? induced?.scene;
      if (!scene || scene.floor.size > 100 || scene.boxes.size > 5) return null;
      const usesRetainedAppearance = !direct && !induced;
      const geometry = layers(scene), current = jointStatePair(scene), context = contextKey(geometry, current);
      if (local.refuted.includes(context) || (local.geometry && !sameGeometry(local.geometry, geometry))) return null;
      const receipt = learns && !local.geometry ? execution?.readDirectionalMotion?.() : null;
      const observed = receipt?.afterRef === observation.observation_ref && receipt.levelEpoch === observation.level_epoch ? receipt : null;
      const motion = observed && motionIntoFootprint(observed, sprite(geometry, current[0]));
      const direction = observed ? directions[observed.command] : null;
      const established = !!direction && !!motion && motion.every((delta, axis) => delta === direction[axis]! * geometry.scale);
      const previousStep = readStep(observation.observation_ref, current) ?? readPeerStep(observation.observation_ref, current);
      const interactions = transportQuestions(observation.observation_ref, current, directions,
        observation.available_action_refs, previousStep);
      let route: TransportPath, starts: TransportStart[] = [];
      let resumed = false;
      try {
        if (induced) route = induced.route;
        else {
          const searched = exactJointPath(scene, directions, deadline, () => clock() / 1000);
          route = searched.path;
          starts = searched.consideredStarts;
        }
      } catch (err) {
        // Respect the outer deadline and avoid retrying an exhaustive rejection.
        if (!(err instanceof Error) || err.message !== 'Level deadline during finite search' ||
            execution?.signal?.aborted || clock() >= (execution?.deadlineMs ?? Infinity)) return null;
        const replacement = await transportStances(scene,directions,execution);
        if (!replacement) return null;
        route = replacement;
        resumed = true;
      }
      if (!route.length || route.length > remaining) return null;
      const [action, plannedPush, [player, positions]] = route[0]!;
      const push = interactions.some(q => q.id === 'C22' && q.probe[2] === action);
      if (push !== plannedPush) return null;
      const retainedDirection = usesRetainedAppearance ? transfer?.inputRefs?.[action] : undefined;
      if (usesRetainedAppearance && !local.geometry && push && !retainedDirection) return null;
      // A first measurement is allowed only if the projected move leaves all
      // bodies in place. This preserves the current transport options.
      if (learns && !local.geometry && !established && !usesRetainedAppearance && push) return null;
      const command = actions.find(input => input.action_ref === action)!;
      const predicted: Occupancy = [player, [...positions].map(key => key.split(',').map(Number) as [number, number])
        .sort(([ax, ay], [bx, by]) => ax - bx || ay - by)];
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence,
        ...(usesRetainedAppearance ? transfer!.evidence : []), ...(retainedDirection ? [retainedDirection] : []),
        ...(established && observed ? [observed.beforeRef] : []), ...(induced?.model.refs??[])])];
      const normal = resolveStrategyGraph({ graph, mode: 'active',
        facts: { pushNext: { value: push, evidence } },
        planners: { prepare_push: () => command, push_toward_matching_sites: () => command } });
      if (!normal.selected) return null;
      const mode = execution?.reasoningMode ?? 'exploration';
      const offer = { input: action, expected: player, evidence };
      const trial = push || (!local.geometry && !established);
      const primitive = learns ? resolveNavigationPrimitives({ mode, evidence, probe: trial ? offer : null,
        access: trial ? null : offer, interaction: null }) : null;
      const strategy = primitive?.selected?.id ?? normal.selected.id;
      const label = induced && !local.contactBasis ? 'Move the subject away from the observed contact and check that the other body stays in place'
        : usesRetainedAppearance && !local.geometry && push
        ? 'Reuse the confirmed contact rule to test the first push on the newly measured grid'
        : transportContactStrategies[normal.selected.id];
      const objective = 'G_official_completion';
      const goal = { kind: 'test_transport_to_matching_sites', scope: ref.split(':revision:', 1)[0]!,
        subjects: geometry.targets.map(point => point.join(',')), parentObjective: objective,
        satisfactionContract: 'observe_official_progress_after_joint_occupation' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `${learns ? family : 'transport'}:${need.id}`, commands = [command];
      const pushes = tracePlannedPushes(route, current);
      const alternatives = explainTransportStarts(starts, action, observation.available_action_refs);
      const routePoints = route.length <= 255 ? [current[0], ...route.map(([, , [position]]) => position)].map(position => {
        const [left, top, right, bottom] = sprite(geometry, position);
        return [Math.floor((left + right) / 2), Math.floor((top + bottom) / 2)] as NativePoint;
      }) : [];
      const legs: TransportLeg[] = [{ before: current, predicted, push }];
      if (local.geometry && (!push || local.pushRef)) for (const [input, pushing, [next, boxes]] of route.slice(1, maximumCommittedActions)) {
        const previous = legs.at(-1)!.predicted;
        const nextCommand = actions.find(candidate => candidate.action_ref === input);
        if (!nextCommand || pushing && !local.pushRef || local.refuted.includes(contextKey(geometry, previous))) break;
        const occupied: Occupancy = [next, [...boxes].map(key => key.split(',').map(Number) as [number, number])
          .sort(([ax, ay], [bx, by]) => ax - bx || ay - by)];
        legs.push({ before: previous, predicted: occupied, push: pushing });
        commands.push(nextCommand);
      }
      const returnTest = transportTest(previousStep, interactions);
      return { status: 'proposed', kind: family, actions: commands, geometry, interactions, route: legs, ...(resumed ? { stanceRecovery:true } : {}), needId: need.id,
        ...(returnTest?.action === commands[0]?.action_ref ? { returnTest } : {}),
        ...(induced?{contactBasis:induced.model}:{}),
        ...(usesRetainedAppearance ? { usesRetainedAppearance: true } : {}),
        steps: commands.map((action, index) => {
          const nextPush = route.slice(index).findIndex(([, pushing]) => pushing);
          const explanation = explainTransportStep(geometry, legs[index]!, nextPush,
            nextPush >= 0 ? pushes.get(index + nextPush) : undefined, !induced && !resumed && index === 0 ? route.length : undefined);
          const onlyStart = index === 0 && alternatives.length && alternatives.every(option => option.result === 'no_plan');
          const pushPlan = nextPush >= 0 ? pushes.get(index + nextPush) : undefined;
          const choice = transportContactChoice({ push: legs[index]!.push, occupied: sitesOccupied(geometry, legs[index]!.before[1]),
            projected: sitesOccupied(geometry, legs[index]!.predicted[1]), targets: geometry.targets.length,
            nextPush: !!pushPlan, movesToPush: nextPush, shortest: !induced && !resumed ? route.length - index : null,
            onlyStart: !!onlyStart, learned: !!local.pushRef || !!retainedDirection,
            vacates: sitesOccupied(geometry, legs[index]!.predicted[1]) < sitesOccupied(geometry, legs[index]!.before[1]),
            stance: pushPlan?.stance ?? null, from: pushPlan?.from ?? null, to: pushPlan?.to ?? null,
            futureSite: pushPlan ? geometry.targets.find(point => equal(point, pushPlan.body.end)) ?? null : null }, evidence);
          return { action, expected_after: legs[index]!.predicted,
            resolutionExplanation: {
              ...explanation,
              choice: explainTransportOccupation(choice, legs[index]!, geometry.targets, learns),
              ...(onlyStart ? { why: `${explanation.why} Every other available direction either hits an obstruction or leaves a piece where it cannot be pushed to a marked site.` } : {}),
              ...(index === 0 && alternatives.length ? { alternatives } : {}),
              ...(index === 0 && routePoints.length > 2
                ? { projectedPaths: { destination: 'Fill all marked sites', paths: [routePoints] } } : {}),
            } };
        }),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSituationCard: { strategy, need: 'Test whether the bodies can occupy the matching sites',
          mode: learns ? mode : local.evidence.length ? 'solving' : 'exploration', situation: label, agenda: primitive?.entries ?? normal.entries, evidence, distance: route.length,
          subjects: [sprite(geometry, current[0]), ...current[1].slice(0, 4).map(point => sprite(geometry, point)),
            ...geometry.targets.slice(0, 4).map(point => sprite(geometry, point))] },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${objective}`] }],
        sicLocalDecision: { strategy, objective: { id, label: primitive?.selected ? navigationPrimitives[primitive.selected.id] : label, parent: objective }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions: commands, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const scene = index === 0 ? null : proposal.contactBasis ? contactScene(proposal.contactBasis,observation,packet.frame_rows) : proposal.usesRetainedAppearance && retained
        ? measureWithAppearance(packet.frame_rows, proposal.geometry, retained.appearance) : measure(packet.frame_rows, proposal.geometry.targets);
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : proposal.binding?.level_epoch === observation.level_epoch && !!scene && sameGeometry(layers(scene), proposal.geometry)
          && equal(jointStatePair(scene), proposal.route[index]!.before);
      if (!admitted) return { admitted: false, reason: 'transport_scope_changed' };
      // A later command in a prefix is licensed by its current scene.
      // Never promote a projected contact into an observed transition.
      const leg = proposal.route[index]!;
      const interactions = index === 0 ? proposal.interactions : transportQuestions(
        observation.observation_ref, leg.before, directions, observation.available_action_refs, readStep(observation.observation_ref, leg.before));
      const contact = interactions.some(q => q.id === 'C22' && q.probe[2] === proposal.actions[index]!.action_ref);
      return { admitted: contact === leg.push, reason: contact === leg.push ? 'current_transport_scope_bound' : 'transport_contact_changed' };
    },
    after(proposal, index, before, after, _first, second) {
      const scored = after.levels_completed > before.levels_completed;
      const scene = scored ? null : proposal.contactBasis ? contactScene(proposal.contactBasis,after,second) : proposal.usesRetainedAppearance && retained
        ? measureWithAppearance(second, proposal.geometry, retained.appearance) : measure(second, proposal.geometry.targets);
      const matched = scored ? null : !!scene && sameGeometry(layers(scene), proposal.geometry) && equal(jointStatePair(scene), proposal.route[index]!.predicted);
      const from = proposal.route[index]!.before, input = proposal.actions[index]!.action_ref;
      const to = matched && scene ? jointStatePair(scene) : null;
      const prior = readStep(before.observation_ref, from) ?? readPeerStep(before.observation_ref, from);
      const plan = index === 0 ? proposal.returnTest : transportTest(prior, transportQuestions(
        before.observation_ref, from, directions, before.available_action_refs, prior));
      const bound = plan && prior && plan.proof === prior.before && plan.action === input;
      const restored = bound ? restoration(prior.from, to) : null;
      const check = bound ? checkRestoration(plan, before.observation_ref, input, after.observation_ref,
        to && transportConditions(to), after.available_action_refs.includes(plan.witness)) : undefined;
      const receipt = prior?.ready && mayUseTest(prior.ready, before.observation_ref,
        transportConditions(from), before.available_action_refs) ? checkWitness(prior.ready,
        before.observation_ref, input, after.observation_ref, to && transportConditions(to)) : undefined;
      transition = to && before.level_epoch === after.level_epoch && !equal(from, to)
        ? { before: before.observation_ref, after: after.observation_ref, input, from, to,
          ...(restored && prior ? { reverse: { origin: prior.before, ...restored } } : {}),
          ...(check ? { check } : {}), ...(receipt ? { receipt } : {}),
          ...(plan && check?.status === 'ready' ? { ready: { plan, at: after.observation_ref } } : {}) } : null;
      return { matched, seal_prefix: !matched || index + 1 >= proposal.route.length, reason: scored ? 'official_boundary' : matched ? 'observed_joint_occupation' : 'joint_occupation_contradicted',
        ...(matched && scene ? { resolutionObservation: {
          schema: 'sic.transport-occupation.return.v1', family,
          beforeRef: before.observation_ref, afterRef: after.observation_ref,
          before: proposal.route[index]!.before, after: jointStatePair(scene), marks: layers(scene).targets,
          ...(proposal.route[index]!.push && proposal.usesRetainedAppearance && !state.geometry && retained?.evidence[0]
            ? { retainedPushRef: retained.evidence[0] } : {}),
        } } : {}),
        ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
    },
    record(before, after, command, first, second, proposal, index, frames) {
      const { geometry, route } = proposal, leg = route[index]!;
      const appearance = state.appearance;
      const won = after.levels_completed > before.levels_completed;
      if (won && state.appearance && state.pushRef && state.inputRefs) {
        retained = { completed: after.levels_completed, appearance: state.appearance,
          evidence: [state.pushRef, ...state.evidence.slice(-3), after.observation_ref], inputRefs: state.inputRefs };
      }
      let finishExplanation: string | undefined;
      let alignment: { resolutionObservation: Record<string, unknown> } | undefined;
      let lastArrangement: NativeCompletionWitness | undefined;
      const total = geometry.targets.length, occupied = sitesOccupied(geometry, leg.before[1]);
      if (won && leg.push && total > 0 && occupied === total - 1 && sitesOccupied(geometry, leg.predicted[1]) === total) {
        const bounds = encloseReturnRegions(sprite(geometry, leg.before[0]), geometry.targets.map(point => sprite(geometry, point)));
        const visible = new Set(publicCompletionFrames(before, after, second, frames ?? []));
        let measured: Occupancy | undefined;
        const witness = !proposal.contactBasis && observedCompletionFrame(frames ?? [], bounds, frame => {
          if (!visible.has(frame)) return false;
          const observed = (appearance ? measureWithAppearance(frame, geometry, appearance) : null) ?? measure(frame, geometry.targets);
          if (!observed || !sameGeometry(layers(observed), geometry)) return false;
          measured = jointStatePair(observed);
          return equal(measured, leg.predicted);
        });
        if (witness && measured) return { events: [], resolutionCompletion: witness,
          resolutionObservation: { schema: 'sic.transport-occupation.completion.v1', family,
            beforeRef: before.observation_ref, afterRef: after.observation_ref, before: leg.before, after: measured,
            marks: geometry.targets, frameIndex: witness.frameIndex, frameHash: symbolicDigest(frames![witness.frameIndex]) },
          reviewEvidence: 'The winning animation shows every marked site occupied after the last push.' };
        const remaining = geometry.targets.find(target => !leg.before[1].some(body => equal(body, target)))!;
        const pushedFrom = leg.before[1].find(body => equal(body, leg.predicted[0])
          && !leg.predicted[1].some(next => equal(next, body)));
        const localPush = this.readPushWitness(before.level_epoch, geometry);
        const peerPush = localPush?.filledMark ? undefined : readPeerPush(before.level_epoch, geometry);
        const earlier = peerPush?.filledMark ? peerPush : localPush ?? peerPush;
        if (pushedFrom) {
          alignment = { resolutionObservation: { schema: 'sic.transport-alignment.v1', family,
            beforeRef: before.observation_ref, afterRef: after.observation_ref, before: leg.before,
            marks: geometry.targets, command: command.action_ref, from: pushedFrom, to: remaining,
            ...(earlier ? { precedent: earlier.observationRef, filledMark: earlier.filledMark } : {}) } };
          const focus = [
            { label: 'Controlled piece before the push', box: sprite(geometry, leg.before[0]) },
            { label: 'Piece lined up for the push', box: sprite(geometry, pushedFrom) },
            { label: 'Last empty mark before the push', box: sprite(geometry, remaining) },
          ];
          lastArrangement = { frameIndex: null, effectOnly: true,
            bounds: encloseReturnRegions(bounds, [focus[1]!.box]), focus,
            ...(earlier ? { supportingObservationRef: earlier.observationRef } : {}),
            projectedMove: projectedMoveBetween(focus[1]!.box, focus[2]!.box, 'Projected push into the last empty mark') };
        }
        const precedent = earlier?.filledMark ? ' An earlier push visibly filled a mark on this level.'
          : earlier ? ' An earlier push showed that contact moves the piece by one cell on this level.' : '';
        finishExplanation = `Before the push, ${occupied} of ${total} marked sites were occupied. ${pushedFrom
          ? `The piece at ${transportSquare(pushedFrom)} was lined up with the empty mark at ${transportSquare(remaining)}.`
          : `The push targeted the empty mark at ${transportSquare(remaining)}.`}${precedent} The return leaves the last mark’s occupancy unverified.`;
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
        return { events: [], ...(finishExplanation ? { reviewEvidence: finishExplanation } : {}),
          ...(lastArrangement ? { resolutionCompletion: lastArrangement } : {}), ...alignment };
      }
      if (state.epoch !== before.level_epoch) state = empty(before.level_epoch);
      const scene = proposal.contactBasis ? contactScene(proposal.contactBasis,after,second) : proposal.usesRetainedAppearance && retained
        ? measureWithAppearance(second, proposal.geometry, retained.appearance) : measure(second, proposal.geometry.targets);
      if (scene && sameGeometry(layers(scene), proposal.geometry) && equal(jointStatePair(scene), leg.predicted)) {
        const firstMatch = !state.geometry;
        if(proposal.contactBasis)state.contactBasis=proposal.contactBasis;
        state.geometry = layers(scene);
        state.usesRetainedAppearance = proposal.usesRetainedAppearance === true;
        state.evidence = [...state.evidence.slice(-3), after.observation_ref];
        state.inputRefs = { ...state.inputRefs, [command.action_ref]: after.observation_ref };
        if (leg.push) state.pushRef = after.observation_ref;
        const earlier = !firstMatch ? null : proposal.usesRetainedAppearance && retained
          ? measureWithAppearance(first, proposal.geometry, retained.appearance) : measure(first, proposal.geometry.targets);
        const known = earlier ? rememberTransportAppearance(first, earlier) : state.appearance;
        state.appearance = rememberTransportAppearance(second, scene, known);
        const nextOccupied = leg.push ? sitesOccupied(geometry, leg.predicted[1]) : occupied;
        const filledMark = nextOccupied > occupied;
        if (leg.push && (filledMark || !state.pushWitness)) {
          const from = leg.predicted[0];
          const to = leg.predicted[1].find(body => !leg.before[1].some(previous => equal(previous, body)));
          if (to) {
            state.pushWitness = { observationRef: after.observation_ref, filledMark };
            const resolutionAnimation = observedTrackedRegions(frames ?? [], second, [
              { label: 'Controlled piece before the push', box: sprite(geometry, leg.before[0]) },
              { label: 'Origin of the pushed piece', box: sprite(geometry, from) },
              { label: filledMark ? 'Newly occupied mark' : 'Where the pushed piece stopped', box: sprite(geometry, to) },
            ]);
            const movement = `The push moved the piece from ${transportSquare(from)} to ${transportSquare(to)}.`;
            const placement = filledMark ? ` The number of occupied marks rose from ${occupied} to ${nextOccupied} of ${total}.` : '';
            const reused = firstMatch && proposal.usesRetainedAppearance ? 'The new grid confirms the push learned on an earlier level. ' : '';
            return { events: [], reviewEvidence: `${reused}${movement}${placement}`,
              ...(resolutionAnimation ? { resolutionAnimation } : {}) };
          }
        }
        if (firstMatch && proposal.usesRetainedAppearance && leg.push) return {
          events: [], reviewEvidence: 'The new grid shows the player and one body moving together by one cell after contact.',
        };
        return { events: [], reviewEvidence: leg.push
          ? 'The controlled piece and the body moved into the projected positions.'
          : 'The controlled piece reached the planned position and the other bodies stayed in place.' };
      } else {
        state.refuted.push(contextKey(proposal.geometry,leg.before));
        if(proposal.contactBasis)state={...empty(after.level_epoch),strictEntry:false,refuted:state.refuted};
      }
      return { events: [], ...(lastArrangement ? { resolutionCompletion: lastArrangement } : {}), ...alignment, reviewEvidence: finishExplanation
        ?? 'The return differed from the projected positions. SIC discarded this route from the current arrangement.' };
    },
    state: () => ({ ...state, ...(transition ? { transition } : {}), ...(retained ? { retained } : {}) }),
    restore(value: NativeRecord) {
      const { retained: saved, transition: previous, ...local } = structuredClone(value);
      transition = (previous as MeasuredStep | undefined) ?? null;
      state = local as State;
      retained = (saved as Transfer | undefined) ?? null;
    },
  };
}
