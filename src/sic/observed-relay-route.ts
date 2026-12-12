import { observedRelayDetailRationale } from './choice-observed-relay-rationale.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedSettledRegions, observedTrackedRegions } from './completion-evidence.ts';
import { relayChoiceRationale } from './choice-structure-rationales.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { currentRelayControl, inferRelayBindings, planRelayRoute, readRelayScene, recordRelayCalibration, relayPhase, relaySelection, retainScoredRelay, sameRelayLayout,
  type RelayCalibration, type RelayLeg, type RelayRoute, type RelayScene, type RelayWitness } from './relay-configuration.ts';
import { sicNeedId } from './need-identity.ts';
import { boardPixelLocation } from './public-command-label.ts';

export const observedRelayRouteId = 'sic_configure_observed_relay_route';
export const observedRelayStrategies = {
  identify_relay_control: 'Select the controller and verify which relay responds',
  find_observed_relay_phase: 'Turn the selected relay until an observed direction is recognized',
  align_relay_with_receiver: 'Turn the selected relay toward its receiver',
  launch_configured_relay_route: 'Launch the route after the required relay directions are ready',
} as const;

type Strategy = keyof typeof observedRelayStrategies;
type Local = { epoch: number; scene: RelayScene; route: RelayRoute; bindings: Record<number, string>; selected: number | null;
  directions: Record<number, number>; seen: Record<number, string[]>; facts: string[]; stopped: boolean;
  bindingRefs?: Record<number, string>; directionRefs?: Record<number, string>; phaseDirections?: Record<string, number | null>; pendingPhases?: Record<number, string[]> };
type Decision = { strategy: Strategy; command: NativeCommand; slot: number | null; phase: string | null; direction: number | null;
  currentDirection?: number; leg?: RelayLeg; turns?: { chosen: number; other: number } };
type Proposal = NativeProposal & { decision: Decision; local: Local; needId: string };
type Result = { valid: boolean; body?: string; direction?: number | null; phase?: string; recognized?: boolean };

const mod = (a: number, n: number) => ((a % n) + n) % n;
const command = (action_ref: string): NativeCommand => ({ action_ref, data: {} });
const point = ([x, y]: NativePoint): NativeCommand => ({ action_ref: 'ACTION6', data: { x, y } });

function chooseRelay(local: Local, view: RelayScene, rows: NativeRows, witness: RelayWitness): Decision | null {
  const next = local.route.legs.find(leg => {
    const slot = Object.keys(local.bindings).find(i => local.bindings[Number(i)] === leg.body.ref);
    return slot === undefined || local.directions[Number(slot)] !== leg.direction;
  });
  if (!next) return { strategy: 'launch_configured_relay_route', command: command(witness.launch), slot: null, phase: null, direction: null };
  const bound = Object.keys(local.bindings).find(i => local.bindings[Number(i)] === next.body.ref);
  const slot = bound === undefined ? local.scene.controls.findIndex((_control, index) => !local.bindings[index]) : Number(bound);
  if (slot < 0) return null;
  const control = currentRelayControl(view, local.scene.controls[slot]!);
  if (!control) return null;
  if (local.selected !== slot) {
    return { strategy: 'identify_relay_control', command: point(control.point), slot, phase: null, direction: null, leg: next };
  }
  const { direction: measured, phase } = relayPhase(rows, control, witness, witness.sourceMark ? local.phaseDirections : undefined);
  const current = measured ?? local.directions[slot];
  if (current === undefined) {
    if (local.seen[slot]?.includes(phase)) return null;
    return { strategy: 'find_observed_relay_phase', command: command(witness.reverse), slot, phase, direction: null, leg: next };
  }
  const gap = mod(next.direction - current, witness.count);
  if (gap === 0) return null;
  const forward = gap <= witness.count / 2;
  return { strategy: 'align_relay_with_receiver', command: command(forward ? witness.forward : witness.reverse), slot, phase,
    direction: mod(current + (forward ? 1 : -1), witness.count), currentDirection: current, leg: next,
    turns: forward ? { chosen: gap, other: witness.count - gap } : { chosen: witness.count - gap, other: gap } };
}

function relayFocus(scene: RelayScene, route: RelayRoute) {
  return [{ label: 'Source, ordered relay route, receiver and controls',
    box: encloseReturnRegions(scene.frame, [...scene.controls.map(control => control.bbox), route.source.bbox,
      ...route.legs.flatMap(leg => [leg.body.bbox, leg.receiver.bbox]), scene.goal.bbox]) }];
}

function receiverDirection({ body, receiver }: RelayLeg) {
  const [x, y] = body.point, [u, v] = receiver.point;
  const vertical = Math.abs(v - y) <= 1 ? '' : v < y ? 'above' : 'below';
  const horizontal = Math.abs(u - x) <= 1 ? '' : u < x ? 'to the left' : 'to the right';
  return [vertical, horizontal].filter(Boolean).join(' and ');
}

function explainRelayChoice(decision: Decision, state: Local, linkedControl: boolean) {
  const n = state.route.legs.length;
  if (decision.strategy === 'launch_configured_relay_route') return {
    why: n ? `The ${n === 1 ? 'relay setting matches' : n + ' relay settings match'} the shortest chain found using measured headings. SIC can now test the complete route with one launch.`
      : 'The measured emitter direction points straight at the receiver. SIC can test the contact without turning a relay.',
    expected: 'Watch whether the signal travels along the prepared route and reaches the receiver, then check the game’s progress.',
  };
  if (decision.strategy === 'identify_relay_control') return {
    why: linkedControl ? 'The visible link connects this control to the relay needed next. Selecting it can check that connection before turning the relay.'
      : decision.slot !== null && state.bindings[decision.slot]
        ? 'An earlier selection showed that this control operates the next relay in the route. SIC selects it again so the rotation acts on the correct relay.'
        : 'The chain needs another relay to turn. This is the first control without a known mapping. Its return can show which relay it selects.',
    expected: 'Look for a change on exactly one relay and use it to identify which relay this control selects.',
  };
  if (decision.strategy === 'find_observed_relay_phase') return {
    why: 'The selected relay’s current appearance has no recognized direction. Turning it using the measured control can bring it to a known appearance and establish its heading.',
    expected: 'Check whether the new appearance matches a heading measured earlier. A new appearance alone leaves the heading open.',
  };
  const { turns, leg } = decision;
  if (!turns || !leg) return undefined;
  const bearing = receiverDirection(leg), reference = boardPixelLocation(...leg.receiver.point);
  const target = bearing ? `the receiver ${bearing} (${reference})` : `the receiver at ${reference}`;
  const comparison = turns.chosen === turns.other
    ? `Both directions take ${turns.chosen} turns to align with ${target}. SIC uses the forward control in a tie.`
    : `This direction aligns with ${target} in ${turns.chosen} ${turns.chosen === 1 ? 'turn' : 'turns'}. The other direction takes ${turns.other}.`;
  return { why: comparison, expected: 'Check whether the relay takes the predicted next heading.', retainDecisionBoard: true,
    boardFocus: [{ label: 'Relay being turned', box: leg.body.bbox }, { label: 'Receiver for this stage', box: leg.receiver.bbox }] };
}

function inspectRelayReturn(proposal: Pick<Proposal, 'decision' | 'local'>, witness: RelayWitness, first: NativeRows, second: NativeRows): Result {
  const { decision, local } = proposal, slot = decision.slot;
  const view = readRelayScene(second, local.scene, witness.goalMark);
  if (slot === null || !view || !sameRelayLayout(local.scene, view)) return { valid: false };
  const control = currentRelayControl(view, local.scene.controls[slot]!);
  if (!control) return { valid: false };
  const { phase, direction } = relayPhase(second, control, witness, witness.sourceMark ? local.phaseDirections : undefined);
  if (decision.strategy === 'identify_relay_control') {
    const selected = local.selected === null ? null : local.scene.objects.find(body => body.ref === local.bindings[local.selected!]) ?? null;
    const body = relaySelection(local.scene, first, second, selected);
    const other = Object.keys(local.bindings).some(index => Number(index) !== slot && local.bindings[Number(index)] === body?.ref);
    if (!body || other || body.ref === local.scene.goal.ref || body.ref === local.route.source.ref
      || local.bindings[slot] && local.bindings[slot] !== body.ref) return { valid: false };
    return { valid: true, body: body.ref, direction, phase, recognized: direction !== null };
  }
  return { valid: phase !== decision.phase && (direction === null || decision.direction === null || direction === decision.direction),
    direction: direction ?? decision.direction, phase, recognized: direction !== null };
}

function describeRelayReturn(strategy: Strategy, returned: Result | null) {
  if (strategy === 'launch_configured_relay_route') return 'The launch did not produce official progress. This route closes so SIC can reassess the board.';
  if (!returned?.valid) return 'The board did not confirm the expected selection or change of heading. SIC ended this route to check the state again.';
  if (strategy === 'identify_relay_control') return returned.recognized
    ? 'The selected relay changed appearance in response to the control. Its appearance also matches a measured heading.'
    : 'The control selected a single visible relay. Its heading is still open.';
  if (returned.recognized) return strategy === 'find_observed_relay_phase'
    ? 'The relay changed to a recognized appearance. SIC can now use the heading associated with it.'
    : 'The returned appearance matches the projected next heading.';
  return strategy === 'find_observed_relay_phase' ? 'The relay changed appearance. Its direction is still open.'
    : 'The relay changed appearance as expected. Its new heading is projected from the measured turn.';
}

function rememberRelayPhases(state: Local, decision: Decision, returned: Result, slot: number, count: number) {
  if (!returned.phase) return {};
  const measuring = decision.strategy === 'find_observed_relay_phase' && decision.phase;
  const pending = measuring ? [...(state.pendingPhases?.[slot] ?? []), decision.phase!] : [];
  if (returned.direction == null) return { pendingPhases: { ...state.pendingPhases, [slot]: pending } };
  const phaseDirections = { ...state.phaseDirections };
  const observed = [...pending, returned.phase];
  for (const [index, phase] of observed.entries()) {
    const direction = mod(returned.direction + pending.length - index, count);
    phaseDirections[phase] = !Object.hasOwn(phaseDirections, phase) || phaseDirections[phase] === direction ? direction : null;
  }
  return { phaseDirections, pendingPhases: { ...state.pendingPhases, [slot]: [] } };
}

export type RelayAcquisition = { calibration: RelayCalibration; witness?: RelayWitness };

export function acquireRelayReturn(prior: RelayAcquisition | undefined, before: NativeObservation, after: NativeObservation,
  action: NativeCommand, first: NativeRows, second: NativeRows, frames: readonly NativeRows[]): RelayAcquisition | undefined {
  if (!before.available_action_refs.includes('ACTION6') || !before.available_action_refs.includes('ACTION5')
    || before.available_action_refs.includes('ACTION1') || before.available_action_refs.includes('ACTION2')) return prior;
  if (frames.length < 3 && prior?.calibration.epoch !== before.level_epoch) return prior;
  const measured = recordRelayCalibration(prior?.calibration ?? null, before, after, action, first, second, frames);
  if (!measured) return prior;
  const witness = measured.witness ?? prior?.witness;
  return { calibration: measured.local, ...(witness ? { witness } : {}) };
}

export function projectRecalledRelay(prior: Local | null, observation: NativeObservation, rows: NativeRows, memory: RelayWitness) {
  if (memory.epoch !== observation.level_epoch) return null;
  const previous = prior?.epoch === observation.level_epoch ? prior : null;
  const view = readRelayScene(rows, previous?.scene, memory.goalMark);
  if (!view) return null;
  if (previous?.stopped || previous && !sameRelayLayout(previous.scene, view)) return null;
  const route = previous?.route ?? planRelayRoute(view, rows, memory);
  if (!route) return null;
  const bindings = !previous && view.recoveredGoal ? inferRelayBindings(view, route.source, rows) : {};
  const directions = Object.fromEntries(Object.keys(bindings).flatMap(index => {
    const slot = Number(index), { direction } = relayPhase(rows, view.controls[slot]!, memory, memory.phaseDirections);
    return direction === null ? [] : [[slot, direction]];
  }));
  const state: Local = previous ?? { epoch: observation.level_epoch, scene: view, route, bindings,
    selected: null, directions, seen: {}, facts: [], stopped: false,
    bindingRefs: Object.fromEntries(Object.keys(bindings).map(slot => [slot, observation.observation_ref])),
    directionRefs: Object.fromEntries(Object.keys(directions).map(slot => [slot, observation.observation_ref])),
    ...(memory.phaseDirections ? { phaseDirections: memory.phaseDirections } : {}) };
  const decision = chooseRelay(state, view, rows, memory);
  if (!decision || !observation.available_action_refs.includes(decision.command.action_ref)) return null;
  return { state, decision, view, route,
    rationale: relayChoiceRationale({ strategy: decision.strategy, command: decision.command.action_ref, slot: decision.slot,
      linked: Boolean(decision.slot !== null && view.recoveredGoal && state.bindings[decision.slot]),
      bound: decision.slot !== null && Boolean(state.bindings[decision.slot]), legs: route.legs.length, phase: decision.phase,
      direction: decision.direction, targetDirection: decision.leg?.direction, chosenTurns: decision.turns?.chosen, otherTurns: decision.turns?.other,
      bindings: state.bindings, directions: state.directions, route }, [observation.observation_ref, ...memory.evidence,
        ...state.facts.slice(-5), ...Object.values(state.bindingRefs ?? {}), ...Object.values(state.directionRefs ?? {})]) };
}

export function observeRecalledRelay(proposal: Pick<Proposal, 'decision' | 'local'>, witness: RelayWitness,
  first: NativeRows, second: NativeRows, observationRef: string) {
  const state = proposal.local, decision = proposal.decision, slot = decision.slot;
  const returned = inspectRelayReturn(proposal, witness, first, second);
  const next: Local = { ...state, stopped: !returned.valid, facts: [...state.facts.slice(-5), observationRef] };
  if (!returned.valid || slot === null) return { matched: returned.valid, local: next, returned };
  next.selected = slot;
  if (returned.body) { next.bindings = { ...state.bindings, [slot]: returned.body }; next.bindingRefs = { ...state.bindingRefs, [slot]: observationRef }; }
  if (returned.direction !== undefined && returned.direction !== null) {
    next.directions = { ...state.directions, [slot]: returned.direction }; next.directionRefs = { ...state.directionRefs, [slot]: observationRef }; }
  if (decision.phase) next.seen = { ...state.seen, [slot]: [...(state.seen[slot] ?? []), decision.phase] };
  Object.assign(next, rememberRelayPhases(state, decision, returned, slot, witness.count));
  return { matched: returned.valid, local: next, returned };
}

export function createSicObservedRelayRoute(): NativeFamily<Proposal> {
  let calibration: RelayCalibration | null = null, witness: RelayWitness | null = null, local: Local | null = null;
  return {
    id: observedRelayRouteId,
    observePublicOutcome(before, after, action, first, second, frames = []) {
      if (!before.available_action_refs.includes('ACTION6') || !before.available_action_refs.includes('ACTION5')
        || before.available_action_refs.includes('ACTION1') || before.available_action_refs.includes('ACTION2')) return;
      if (frames.length < 3 && calibration?.epoch !== before.level_epoch) return;
      const measured = recordRelayCalibration(calibration, before, after, action, first, second, frames);
      if (!measured) return;
      calibration = measured.local;
      if (measured.witness) witness = measured.witness;
    },
    async propose(observation, rows, _inputs, remaining) {
      const memory = witness;
      if (remaining < 1 || memory?.epoch !== observation.level_epoch) return null;
      const selected = projectRecalledRelay(local, observation, rows, memory);
      if (!selected) return null;
      const { state, decision, view, route } = selected;
      const ref = observation.observation_ref, parent = 'G_official_completion';
      const traceableControl = decision.slot !== null && view.recoveredGoal && state.bindings[decision.slot];
      const label = decision.strategy === 'identify_relay_control' && traceableControl
        ? 'Select the relay linked by the visible wire to verify its direction' : observedRelayStrategies[decision.strategy];
      const action = decision.command, actions = [action];
      const evidence: [string, ...string[]] = [ref, ...new Set([...memory.evidence, ...state.facts.slice(-5)].filter(value => value !== ref))];
      const control = decision.slot === null ? null : currentRelayControl(view, state.scene.controls[decision.slot]!);
      const binding = control && action.action_ref === 'ACTION6'
        ? await ObservedInputDomain.makeLocusWitness(observation, rows, control.point, { reason: label, evidence }) : null;
      if (action.action_ref === 'ACTION6' && !binding) return null;
      const objective = { kind: 'prepare_visible_relay_chain', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['sender', 'selected_relay', 'receiver'], parentObjective: parent,
        satisfactionContract: 'public_route_prepared_and_official_progress_observed' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'relay-route:' + need.id;
      const detailedChoice = observedRelayDetailRationale({ strategy: decision.strategy, command: action,
        slot: decision.slot, linked: Boolean(traceableControl), selected: state.selected,
        phase: decision.phase, direction: decision.direction, currentDirection: decision.currentDirection ?? null,
        chosenTurns: decision.turns?.chosen ?? null, otherTurns: decision.turns?.other ?? null,
        controls: state.scene.controls.map(item => currentRelayControl(view, item) ?? item), goal: view.goal, route,
        bindings: state.bindings, directions: state.directions, bindingRefs: state.bindingRefs ?? {}, directionRefs: state.directionRefs ?? {},
        calibration: { origin: memory.origin, count: memory.count, forward: memory.forward, reverse: memory.reverse,
          launch: memory.launch, angles: memory.angles }, phaseDirections: state.phaseDirections ?? {} },
        [...new Set([...evidence, ...Object.values(state.bindingRefs ?? {}), ...Object.values(state.directionRefs ?? {})])]);
      return { status: 'proposed', kind: observedRelayRouteId, actions, local: state, decision, needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: [{ action, ...(binding ? { point_binding: binding } : {}), expected_after: decision.direction,
          resolutionExplanation: { ...explainRelayChoice(decision, state, Boolean(traceableControl)),
            boardFocus: relayFocus(state.scene, route),
            choice: detailedChoice ?? relayChoiceRationale({ strategy: decision.strategy, command: action.action_ref, slot: decision.slot, linked: Boolean(traceableControl),
              bound: decision.slot !== null && Boolean(state.bindings[decision.slot]), legs: route.legs.length, phase: decision.phase,
              direction: decision.direction, targetDirection: decision.leg?.direction, chosenTurns: decision.turns?.chosen, otherTurns: decision.turns?.other,
              bindings: state.bindings, directions: state.directions, route }, [...new Set([...evidence,
                ...Object.values(state.bindingRefs ?? {}), ...Object.values(state.directionRefs ?? {})])]) } }],
        sicSituationCard: { strategy: decision.strategy, need: 'Prepare a visible path from the emitter to the receiver',
          situation: label, mode: decision.strategy === 'identify_relay_control' ? 'assimilation' : 'solving', evidence, agenda: [],
          source: route.source.bbox, control: control?.bbox ?? null, receivers: route.legs.map(leg => leg.receiver.bbox) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy: decision.strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label, preconditions: {},
          preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_relay_bound' : 'relay_context_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) {
        return { matched: true, seal_prefix: true, reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      }
      const returned = witness ? inspectRelayReturn(proposal, witness, first, second) : null;
      const matched = !!returned?.valid;
      return { matched, seal_prefix: true, reason: matched ? 'relay_selection_or_phase_confirmed' : 'relay_prediction_unconfirmed',
        observed: describeRelayReturn(proposal.decision.strategy, returned) };
    },
    record(before, after, _action, first, second, proposal, _index, frames) {
      const reviewed = witness && after.levels_completed > before.levels_completed && proposal.decision.strategy === 'launch_configured_relay_route'
        ? retainScoredRelay(witness, proposal.local.route, before, after, first, frames, proposal.local.phaseDirections, proposal.local.scene) : null;
      witness = reviewed?.retained ?? witness;
      let resolutionObservation: NativeRecord | undefined;
      if (witness && before.level_epoch === after.level_epoch) {
        const result = observeRecalledRelay(proposal, witness, first, second, after.observation_ref);
        local = result.local;
        const { returned } = result, { slot } = proposal.decision;
        if (returned.valid && slot !== null && returned.phase && local.bindings[slot]) {
          resolutionObservation = { schema: 'sic.relay-observation.v1', beforeRef: before.observation_ref,
            afterRef: after.observation_ref, slot, body: local.bindings[slot], phase: returned.phase,
            direction: returned.direction ?? null, recognized: !!returned.recognized };
        }
      }
      const focus = relayFocus(proposal.local.scene, proposal.local.route);
      if (reviewed?.proof?.resolutionCompletion) return { events: [], ...reviewed.proof,
        resolutionCompletion: { ...reviewed.proof.resolutionCompletion, bounds: focus[0]!.box, focus } };
      const resolutionAnimation = before.level_epoch === after.level_epoch
        ? observedTrackedRegions(frames, second, focus) ?? observedSettledRegions(first, second, focus) : undefined;
      return { events: [], ...reviewed?.proof, ...(resolutionObservation ? { resolutionObservation } : {}), ...(resolutionAnimation ? { resolutionAnimation } : {}) };
    },
    state: () => ({ calibration, witness, local }),
    restore(value: NativeRecord) {
      calibration = structuredClone((value.calibration as RelayCalibration | undefined) ?? null);
      witness = structuredClone((value.witness as RelayWitness | undefined) ?? null);
      local = structuredClone((value.local as Local | undefined) ?? null);
    },
  };
}
