import { coupledClarityRationale as locatedChoice, type CoupledClarityFacts, coupledPairClaritySites, coupledPressureClaritySites, coupledAuxiliaryClaritySites } from './choice-coupled-clarity.ts';
import { coupledChoiceRationale, type CoupledChoiceFacts } from './choice-route-rationales.ts';
import { matchCoupledPair, measureCoupledPairs, type CoupledPair, type CoupledPairBox, type CoupledPairDelta } from '../logos-engine/v6-coupled-pair-observation.ts';
import { jointCoupledPairRoute, type CoupledPairOpening, type CoupledPairRoute } from '../logos-engine/v6-coupled-pair-route.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { cropReturn, encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { supportParts } from '../logos-engine/v6-support-measurements.ts';
import { auxiliarySubjects, describeVerifiedAuxiliaryStep, explainAuxiliaryStep, measureAuxiliaryRoute, rememberAuxiliaryClearance,
  verifyAuxiliaryStep, type AuxiliaryRoute } from './auxiliary-coupled-route.ts';
import type { NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { firstSceneChange, observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { sicNeedId } from './need-identity.ts';
import { admitRole, proposeRole, readRole, recordRole, retainControls, type RoleProposal, type RoleStudy, type RoleTransfer } from './context-route.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { observedCommandLabel } from './public-command-label.ts';
import { confirmedPressureControl, measureHeldPressureMeeting, measurePressureField, planPressureRoute, pressureCellBox, pressureOpen,
  readPressureResponse, verifyPressureFrame, type PressureState, type PressureStep } from './pressure-coupled-route.ts';
import { measurePressureStop, planPressureWithStop, verifyPressureStop, type MovableStop, type MovableStopStep } from './pressure-movable-stop.ts';

export const coupledMotionId = 'sic_coupled_motion';
export const verifyCoupledRouteId = 'sic_verify_coupled_route';
export const continueBoundRoles = 'continue_confirmed_role_route';
export const coupledMotionStrategies = {
  measure_pair_displacement: 'Test a direction and compare the movement of both pieces',
  route_coupled_pieces: 'Move both pieces toward a possible meeting point',
} as const;


// Keep the established explanation when a route has no independently
// checkable locations. Never fill a missing test from an observed outcome.
function coupledClarityRationale(facts: CoupledClarityFacts, evidence: readonly string[]) {
  const located = locatedChoice(facts, evidence);
  if (located) return located;
  const { sites, ...base } = facts;
  return coupledChoiceRationale(base, evidence);
}

type Sample = { input: string; first: CoupledPairDelta; second: CoupledPairDelta };
type State = { epoch: number; pair: CoupledPair; samples: Sample[]; floors: number[]; evidence: string[];
  remainingRoute: { actions: string[]; expected: CoupledPairBox[][] } | null; count: number; stopped: boolean; frame?: string };
type AuxiliaryTransfer = { epoch: number; pairColor: number; auxiliaryColor: number; floor: number;
  leftFirst: boolean; controls: AuxiliaryRoute['field']['controls']; evidence: string[] };
type Candidate = { input: string; route: State['remainingRoute'] };
type PairProposal = NativeProposal & ({ local: State; candidate: Candidate; auxiliary?: undefined } | { auxiliary: AuxiliaryRoute }) & { needId: string };
type PressureProposal = NativeProposal & { pressure: PressureState; pressureSteps: PressureStep[]; pressureStop?: MovableStop; needId: string };
type Proposal = PairProposal | PressureProposal | RoleProposal;
const contextual = (p: Proposal): p is RoleProposal => Object.hasOwn(p, 'contextual');
const isPressure = (proposal: Proposal): proposal is PressureProposal => Object.hasOwn(proposal, 'pressure');
const displayBox = ([t, l, b, r]: CoupledPairBox): NativeBox => [l, t, r, b];
const keys = ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const pairPosition = ([top, left]: CoupledPairBox) => `column ${left + 1}, row ${top + 1}`;
const pressurePosition = (width: number, cell: number) => `column ${cell % width + 1}, row ${Math.floor(cell / width) + 1}`;

/** Copy the actual later consumer of a plate change from the selected route.
 * The route is neither searched again nor changed by this receipt. */
export function pressureChoiceDependency(field: PressureState['field'], positions: PressureState['positions'],
  path: readonly PressureStep[], index: number): CoupledChoiceFacts['passageDependency'] {
  const step = path[index], changed = step?.changes[0];
  const relation = changed === undefined ? undefined : field.relations[changed];
  if (!step || !relation) return;
  const before = path[index - 1]?.positions ?? positions;
  const point = (cell: number) => [cell % field.width, Math.floor(cell / field.width)] as [number, number];
  const opening = pressureOpen(field, step.positions)[changed!];
  if (opening) {
    const holder = step.positions.find(cell => relation.plates.includes(cell));
    for (let later = index + 1; later < path.length; later++) {
      const consumer = path[later]!;
      if (!pressureOpen(field, consumer.positions)[changed!]) break;
      if (!consumer.gateCrossings.includes(changed!)) continue;
      const member = consumer.positions.findIndex(cell => relation.gates.includes(cell));
      if (holder !== undefined && member >= 0) return { kind: 'crossing', plate: point(holder),
        gate: point(consumer.positions[member]!), member, commands: later - index + 1 };
    }
    return;
  }
  const member = before.findIndex((cell, actor) => relation.plates.includes(cell) && !relation.plates.includes(step.positions[actor]!));
  const end = path.at(-1)?.positions;
  if (member < 0 || !end || end[0] !== end[1] || relation.plates.includes(end[member]!)) return;
  let unusedUntil: 'reopening' | 'meeting' = 'meeting';
  for (const later of path.slice(index + 1)) {
    if (pressureOpen(field, later.positions)[changed!]) { unusedUntil = 'reopening'; break; }
    if (later.gateCrossings.includes(changed!)) return;
  }
  return { kind: 'release', plate: point(before[member]!), member, meeting: point(end[member]!),
    unusedUntil, commands: path.length - index };
}

function inBox([t, l, b, r]: CoupledPairBox, y: number, x: number): boolean {
  return t <= y && y <= b && l <= x && x <= r;
}
function pairVisible(rows: NativeRows, value: number, boxes: readonly CoupledPairBox[]): boolean {
  for (const [top, left, bottom, right] of boxes) for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) if (rows[y]?.[x] !== value) return false;
  }
  return true;
}

function matchProjection(rows: NativeRows, later: NativeRows, pair: CoupledPair, next: readonly CoupledPairBox[]): boolean {
  if (!pairVisible(later, pair.value, next)) return false;
  const affected = [...pair.boxes, ...next];
  for (let y = 1; y < rows.length - 1; y++) for (let x = 1; x < rows[y]!.length - 1; x++) {
    if (rows[y]![x] !== later[y]?.[x] && !affected.some(box => inBox(box, y, x))) return false;
  }
  return true;
}

function revealedFloor(previous: CoupledPair, next: readonly CoupledPairBox[], rows: NativeRows): number[] {
  return previous.boxes.flatMap(([top, left, bottom, right]) => {
    const values = new Set<number>();
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      const value = rows[y]?.[x];
      if (value !== undefined && !next.some(box => inBox(box, y, x))) values.add(value);
    }
    return values.size === 1 ? [...values] : [];
  });
}

function describeCoupledProbe(rows: NativeRows, previous: CoupledPair): string {
  const pairs = measureCoupledPairs(rows).filter(pair => pair.value === previous.value && pair.size === previous.size);
  const match = pairs.length === 1 ? matchCoupledPair(previous, pairs[0]!) : null;
  if (!match) return 'The return did not give a unique correspondence for both pieces.';
  return match.deltas.map(([dy, dx], index) => dx || dy
    ? `The piece at ${pairPosition(previous.boxes[index]!)} moved to ${pairPosition(match.boxes[index]!)}.`
    : `The piece at ${pairPosition(previous.boxes[index]!)} stayed in place.`).join(' ');
}

function lowerPriority(id: string, reason: string) {
  return { id, applicability: 'applicable', result: 'lower_priority', reason };
}

function explainProbeOrder(input: string, untested: readonly string[]) {
  const selected = observedCommandLabel(input);
  return untested.filter(key => key !== input).flatMap(key => {
    const alternative = observedCommandLabel(key);
    return selected && alternative
      ? [lowerPriority(alternative, `The effect of this direction still needs a test. SIC tests ${selected} first in the current order.`)] : [];
  });
}

function explainPairedMove(route: NonNullable<Candidate['route']>, pair: CoupledPair, index: number, openings: readonly CoupledPairOpening[]) {
  const previous = route.expected[index - 1] ?? pair.boxes, planned = route.expected[index];
  if (!planned || planned.length !== 2) return { why: 'The measured controls give both pieces a route to a common position.',
    expected: 'Compare the position of both pieces after the command.' };
  const gap = (boxes: CoupledPairBox[]) => Math.abs(boxes[0]![0] - boxes[1]![0]) + Math.abs(boxes[0]![1] - boxes[1]![1]);
  const prior = gap(previous), next = gap(planned), moves = route.actions.length - index;
  const finish = route.expected.at(-1)?.[0];
  const held = planned.findIndex((box, member) => same(box, previous[member]));
  const approach = next >= prior && held < 0
    ? route.expected.findIndex((positions, step) => step > index && gap(positions) < prior) : -1;
  const along = next === 0 ? `This command projects both pieces onto the same place at ${pairPosition(planned[0]!)}.`
    : held >= 0 ? `The model leaves the piece at ${pairPosition(previous[held]!)} in place while the other reaches ${pairPosition(planned[1 - held]!)}.`
      : next < prior ? 'The measured responses predict that both pieces will move closer.'
        : approach >= 0 ? `The spacing ${next === prior ? 'stays the same' : 'grows'} on this move. The projected route first brings the pieces closer than they are now after ${approach - index + 1} moves, including this one.`
          : 'The measured responses predict a repositioning that enables a later approach.';
  const alternatives = index === 0 ? openings.filter(opening => opening.action !== route.actions[0]).flatMap(opening => {
    const label = observedCommandLabel(opening.action);
    return label ? [lowerPriority(`Start with ${label}`, `This moves the pieces to ${pairPosition(opening.pieces[0])} and ${pairPosition(opening.pieces[1])} in the model. The search first found a meeting with the selected route, in ${moves} moves.`)] : [];
  }) : [];
  return { why: `${along}${finish ? ` The route leads to ${pairPosition(finish)} in ${moves} ${moves === 1 ? 'move' : 'moves'} from here.` : ''}`,
    expected: next === 0 ? 'Check whether the two pieces reach the same place.'
      : `Check for one piece at ${pairPosition(planned[0]!)} and the other at ${pairPosition(planned[1]!)}.`,
    ...(alternatives.length ? { alternatives } : {}),
  };
}

function explainPairProbe(local: State, input: string, available: readonly string[]) {
  const untested = available.filter(command => !local.samples.some(sample => sample.input === command));
  const remaining = untested.map(observedCommandLabel).filter(Boolean).join(', ');
  const prior = local.samples.at(-1);
  const priorInput = prior && observedCommandLabel(prior.input);
  const response = prior && priorInput ? ` The last tested direction, ${priorInput}, moved ${Number(prior.first.some(Boolean)) + Number(prior.second.some(Boolean))} of the two pieces.` : '';
  const alternatives = explainProbeOrder(input, untested);
  return {
    why: `The two pieces at ${pairPosition(local.pair.boxes[0]!)} and ${pairPosition(local.pair.boxes[1]!)} have the same appearance.${response} ${untested.length === 1
      ? `${observedCommandLabel(input)} is the last direction without a recorded comparison.`
      : `SIC tests the remaining directions in order (${remaining}) to see how each moves the pair.`}`,
    expected: 'Check whether each piece moves, how far it moves and whether it follows the other in the same direction.',
    ...(alternatives.length ? { alternatives } : {}),
  };
}

function observeCoupledContact(before: NativeRows, frames: readonly NativeRows[], pair: CoupledPair) {
  const { value, size } = pair;
  if (!pairVisible(before, value, pair.boxes)) return undefined;
  const boundary = firstSceneChange(before, frames);
  const active = boundary < 0 ? frames : frames.slice(0, boundary);
  let previous = before;
  for (const [frameIndex, frame] of active.entries()) {
    const separate = measureCoupledPairs(previous).find(p => p.size === size && p.value === value);
    previous = frame;
    if (!separate) continue;
    const contacts = supportParts(frame).flatMap(part => {
      const { left, top, width, height } = part.bbox;
      if (part.value !== value || part.area !== 2 * size * size) return [];
      const horizontal = height === size && width === 2 * size;
      if (!horizontal && !(width === size && height === 2 * size)) return [];
      const [otherX, otherY]: readonly [number, number] = horizontal ? [left + size, top] : [left, top + size];
      const box = (x: number, y: number): CoupledPairBox => [y, x, y + size - 1, x + size - 1];
      const next = { ...pair, boxes: [box(left, top), box(otherX, otherY)] };
      const change = matchCoupledPair(separate, next);
      return change?.deltas.some(([dy, dx]) => dx || dy) ? [part.bbox] : [];
    });
    if (contacts.length !== 1) continue;
    const contact = contacts[0]!;
    const bounds = encloseReturnRegions([contact.left, contact.top, contact.right, contact.bottom], pair.boxes.map(displayBox));
    return { resolutionCompletion: { frameIndex, bounds },
      reviewEvidence: 'The animation shows the two matching pieces meet edge to edge and form one visible shape.' };
  }
  return undefined;
}

function routeFromSamples(state: State, rows: NativeRows, available: readonly string[], remaining: number,
  openings?: CoupledPairOpening[]): CoupledPairRoute | null {
  if (!state.floors.length) return null;
  const vectors = new Map<string, Map<string, CoupledPairDelta>>();
  const signs = [new Set<number>(), new Set<number>()];
  for (const { input, first, second } of state.samples) {
    if (first.some(Boolean)) {
      const seen = vectors.get(input) ?? new Map();
      seen.set(first.join(','), first);
      vectors.set(input, seen);
    }
    for (const axis of [0, 1] as const) {
      if (first[axis] && Math.abs(first[axis]) === Math.abs(second[axis])) signs[axis]!.add(Math.sign(first[axis] * second[axis]));
    }
  }
  if (signs.some(axis => axis.size !== 1)) return null;
  const controls = Object.fromEntries([...vectors].flatMap(([input, seen]) => available.includes(input) && seen.size === 1 ? [[input, [...seen.values()][0]!]] : []));
  return jointCoupledPairRoute(rows, state.pair, controls, state.floors, signs.map(axis => [...axis][0]!),
    Math.min(40, remaining), state.evidence, true, openings);
}

function transferredControls(state: State) {
  const normalize = (delta: CoupledPairDelta): CoupledPairDelta => [delta[0] / state.pair.size, delta[1] / state.pair.size];
  const unit = (delta: CoupledPairDelta) => Math.abs(delta[0]) + Math.abs(delta[1]) === state.pair.size;
  const controls = keys.flatMap(input => {
    const candidates = state.samples.filter(sample => sample.input === input && unit(sample.first) && unit(sample.second));
    const reference = candidates[0];
    return reference && candidates.every(sample => same(reference, sample))
      ? [{ first: normalize(reference.first), second: normalize(reference.second) }] : [];
  });
  return controls.length === keys.length && new Set(controls.map(control => control.first.join(','))).size === keys.length
    && new Set(controls.map(control => control.second.join(','))).size === keys.length ? controls : null;
}

export function projectRevalidatedPair(observation: NativeObservation, rows: NativeRows, remaining: number,
  learned: { ink: number; size: number; floors: number[]; trials: Record<string, { ref: string }> }, prior?: State) {
  if (prior?.stopped || (prior?.count ?? 0) >= 60) return null;
  const available = keys.filter(input => observation.available_action_refs.includes(input));
  if (available.length < 3) return null;
  const candidates = prior ? [] : measureCoupledPairs(rows).filter(item => item.value === learned.ink);
  const pair = prior?.pair ?? (candidates.length === 1 ? candidates[0] : undefined);
  if (!pair || !pairVisible(rows, pair.value, pair.boxes)) return null;
  const local: State = prior ?? { epoch: observation.level_epoch, pair, samples: [], floors: [], count: 0, stopped: false,
    remainingRoute: null, evidence: Object.values(learned.trials).map(trial => trial.ref) };
  const probe = available.find(input => !local.samples.some(sample => sample.input === input));
  const route = local.remainingRoute?.actions.every(input => available.includes(input)) ? local.remainingRoute
    : !probe ? routeFromSamples(local, rows, available, remaining) : null;
  const input = route?.actions[0] ?? probe;
  if (!input) return null;
  const gap = (boxes: readonly CoupledPairBox[]) => Math.abs(boxes[0]![0] - boxes[1]![0]) + Math.abs(boxes[0]![1] - boxes[1]![1]);
  const projected = route?.expected[0];
  return { local, input, route, box: displayBox(pair.boxes[0]!), goal: displayBox(pair.boxes[1]!),
    rationale: coupledChoiceRationale({ kind: route ? 'pair' : 'probe', input,
      untested: available.filter(input => !local.samples.some(sample => sample.input === input)), samples: local.samples,
      previous: pair.boxes, projected, route, remaining: route?.actions.length ?? 1, retained: route === local.remainingRoute,
      gapBefore: gap(pair.boxes), gapAfter: projected ? gap(projected) : undefined,
      approachAfter: route && projected && gap(projected) >= gap(pair.boxes)
        ? (() => { const later = route.expected.findIndex((positions, step) => step > 0 && gap(positions) < gap(pair.boxes)); return later >= 0 ? later + 1 : undefined; })() : undefined,
      held: projected?.findIndex((box, member) => same(box, pair.boxes[member])) }, [observation.observation_ref, ...local.evidence]) };
}

export function observeRevalidatedPair({ local, route, input }: NonNullable<ReturnType<typeof projectRevalidatedPair>>,
  first: NativeRows, second: NativeRows, after: NativeObservation) {
  const pair = local.pair, next = measureCoupledPairs(second).filter(item => item.value === pair.value && item.size === pair.size);
  const match = next.length === 1 ? matchCoupledPair(pair, next[0]!) : null;
  const expected = route?.expected[0], projected = expected && matchProjection(first, second, pair, expected) ? expected : null;
  const boxes = projected ?? match?.boxes ?? pair.boxes;
  const samples = route ? local.samples : [...local.samples,
    { input, first: match?.deltas[0] ?? [0, 0] as CoupledPairDelta, second: match?.deltas[1] ?? [0, 0] as CoupledPairDelta }];
  const state: State = { ...local, pair: { ...pair, boxes }, count: local.count + 1, frame: after.frame_hash, samples,
    floors: [...new Set([...local.floors, ...revealedFloor(pair, boxes, second)])],
    evidence: [...local.evidence.slice(-6), after.observation_ref], stopped: route ? !projected : !match,
    remainingRoute: projected && route && route.actions.length > 1 ? { actions: route.actions.slice(1), expected: route.expected.slice(1) } : null };
  return { matched: route ? !!projected : match ? null : false, state };
}

export function createSicVerifyCoupledRoute(): NativeFamily<Proposal> {
  let role: RoleStudy | undefined;
  let roleTransfer: RoleTransfer | undefined;
  let state: State | null = null;
  let auxiliary: AuxiliaryRoute | null = null;
  let auxiliaryTransfer: AuxiliaryTransfer | null = null;
  let pressure: PressureState | null = null;
  let pressureStop: MovableStop | null = null;
  let decide: NativeProgramHandle | undefined;
  async function proposePressure(observation: NativeObservation, rows: NativeRows, remaining: number,
    execution?: NativeExecution): Promise<PressureProposal | null> {
    const epoch = observation.level_epoch, ref = observation.observation_ref;
    const available = keys.filter(key => observation.available_action_refs.includes(key));
    if (available.length !== keys.length || remaining < 1) return null;
    let local = pressure?.epoch === epoch ? pressure : null;
    let stop = local ? pressureStop : null;
    const transfer = auxiliaryTransfer?.epoch === epoch - 1 ? auxiliaryTransfer : null;
    const prior = pressure?.epoch === epoch - 1 && !pressure.stopped && pressure.opened.length ? pressure : null;
    if (!local && (transfer || prior)) {
      const pairColor = prior?.field.paint ?? transfer!.pairColor, floor = prior?.field.floor ?? transfer!.floor;
      const measured = measureCoupledPairs(rows).filter(pair => pair.value === pairColor);
      if (measured.length !== 1) return null;
      const field = measurePressureField(rows, measured[0]!, floor);
      if (!field) return null;
      local = { ...field, epoch, controls: {}, evidence: prior?.evidence ?? transfer!.evidence,
        tested: [], opened: [], closed: [], stopped: false };
    }
    if (!local || local.stopped || (stop ? !verifyPressureStop(rows, local.field, stop, stop.pose)
      : !verifyPressureFrame(rows, local.field, local.positions))) return null;
    const untested = stop ? [] : available.filter(key => !local!.controls[key] && !local!.tested.includes(JSON.stringify([key, local!.positions])));
    const probe = untested[0];
    const interrupted = () => !!execution?.signal?.aborted || (execution?.deadlineMs !== undefined
      && (execution.now ?? (() => performance.now()))() >= execution.deadlineMs);
    const pressureOpenings: PressureStep[] = [], stopOpenings: MovableStopStep[] = [];
    const path = probe || stop ? [] : planPressureRoute(local, available, remaining, interrupted, pressureOpenings);
    if (!probe && !path[0] && !stop && auxiliaryTransfer && auxiliaryTransfer.pairColor === local.field.paint
      && auxiliaryTransfer.floor === local.field.floor && observation.available_action_refs.includes('ACTION6')
      && available.every(command => local!.controls[command]) && !interrupted()) {
      const measured = measurePressureStop(rows, local, auxiliaryTransfer.auxiliaryColor);
      if (measured) {
        const route = planPressureWithStop(measured.field, measured.stop.pose, local.controls, available, remaining, interrupted, stopOpenings);
        if (route.length) {
          stop = { ...measured.stop, remaining: route };
          local = { ...local, field: measured.field, evidence: [...new Set([...local.evidence, ...auxiliaryTransfer.evidence])] };
        }
      }
    }
    const { field, positions } = local, open = pressureOpen(field, positions);
    const stopStep = stop?.remaining[0], first = stopStep ?? path[0];
    if (!probe && !first) return null;
    const held = stopStep?.heldMember;
    const heldRelation = held === undefined ? -1 : field.relations.findIndex(candidate => candidate.plates.includes(positions[held]!));
    const relation = heldRelation >= 0 ? heldRelation : first?.changes[0] ?? first?.gateCrossings[0] ?? open.findIndex(Boolean);
    const relationEffectsKnown = (index: number) => (open[index] ? local!.closed : local!.opened).includes(index);
    const testingGate = !!first?.changes.some(index => !relationEffectsKnown(index));
    const learning = !!probe || testingGate || (stopStep?.command === 'ACTION6' && !stop?.focus);
    const mode = execution?.reasoningMode ?? (learning ? 'exploration' : 'solving'), strategy = learning ? 'P05' : 'P07';
    const facts = { routeSupported: !learning, eligibleProbe: learning, knownInteraction: false, mode };
    const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
    if (decision?.result !== strategy) return null;
    const steps: PressureStep[] = [];
    for (const move of (stopStep ? [stopStep] : path.slice(0, Math.min(remaining, maximumCommittedActions)))) {
      if (steps.length && move.changes.length) break;
      steps.push(move);
      if (move.changes.length) break;
    }
    const actions: NativeCommand[] = stopStep ? [stopStep.action] : probe ? [{ action_ref: probe, data: {} }]
      : steps.map(move => ({ action_ref: move.command, data: {} }));
    const selectedRelation = field.relations[relation];
    const holderPositions = first?.positions ?? positions;
    const holder = selectedRelation ? holderPositions.findIndex(cell => selectedRelation.plates.includes(cell)) : -1;
    const stopLabel = stopStep?.command === 'ACTION6' ? (stopStep.pose.selected ? 'Select the movable stop'
      : 'Return the directional controls to the two pieces')
      : stopStep?.pose.selected ? (stopStep.gateCrossings.length ? 'Move the selected stop through the open passage'
        : 'Reposition the selected stop while both pieces stay in place')
        : held !== undefined ? (heldRelation >= 0 ? 'Keep one piece on its plate while the other moves'
          : 'Use the movable stop to hold one piece while the other moves') : null;
    const label = probe ? 'Measure how this direction moves each member on the new board'
      : stopLabel ?? (testingGate ? 'Compare the marked passage before and after the move onto or off its plate'
        : holder >= 0 && selectedRelation ? 'Keep one member at the plate while the other approaches or crosses the passage'
          : 'Reach the next joint position using the observed shared controls');
    const evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
    const point = stopStep?.command === 'ACTION6' ? [stopStep.action.data.x!, stopStep.action.data.y!] as const : null;
    const witness = point ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence }) : null;
    if (point && !witness) return null;
    const parent = 'G_official_completion', objective = { kind: 'bring_jointly_controlled_pieces_together', scope: ref.split(':revision:', 1)[0]!,
      subjects: ['first_piece', 'second_piece', 'pressure_plates', 'held_passages'], parentObjective: parent,
      satisfactionContract: 'official_progress_after_the_joint_meeting_test' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = 'coupled-pressure:' + need.id;
    const explainPressure = (index: number) => {
      const step = steps[index], previous = steps[index - 1]?.positions ?? positions;
      const cell = (position: number) => pressurePosition(field.width, position);
      if (!step) {
        const alternatives = probe ? explainProbeOrder(probe, untested) : [];
        return {
          why: `SIC measures ${probe ? observedCommandLabel(probe) : 'this direction'} with the pieces at ${cell(previous[0])} and ${cell(previous[1])}. It takes the first direction whose effect still needs a test in this arrangement.`,
          expected: 'Check which piece moves and whether reaching or leaving a marked surface changes a passage.',
          ...(alternatives.length ? { alternatives } : {}),
        };
      }
      const crossing = step.gateCrossings[0];
      const changed = step.changes[0];
      const holder = previous.find((site, member) => site === step.positions[member] && field.relations.some(relation => relation.plates.includes(site)));
      const positionsAfter = `Check for the two pieces at ${cell(step.positions[0])} and ${cell(step.positions[1])}.`;
      const rule = changed === undefined ? undefined : field.relations[changed];
      const plate = rule && [...previous, ...step.positions].find(site => rule.plates.includes(site));
      const intendedOpen = changed !== undefined && pressureOpen(field, step.positions)[changed];
      const crossingCell = crossing === undefined ? undefined : step.positions.find((site, member) =>
        field.gateOf[site] === crossing && previous[member] !== site);
      if (stop && stopStep) {
        const projected = stopStep.pose;
        const final = stop.remaining.at(-1)!.pose.positions;
        const total = stop.remaining.length;
        const target = final[0] === final[1]
          ? `The plan projects a meeting at ${cell(final[0])} in ${total} ${total === 1 ? 'command' : 'commands'}, including this one.`
          : 'The plan uses the movable obstacle to bring the two pieces together.';
        const nextStop = stop.remaining.find(candidate => candidate.pose.cell !== stop.pose.cell)?.pose.cell;
        const nextStopText = nextStop === undefined ? '' : ` The route next moves it to ${cell(nextStop)}.`;
        const passage = crossingCell !== undefined ? `One piece is projected to cross the passage at ${cell(crossingCell)}.`
          : rule && plate !== undefined ? `Changing the occupancy of the mark at ${cell(plate)} is projected to ${intendedOpen ? 'open' : 'close'} the passage at ${cell(rule.gates[0]!)}.` : '';
        const why = stopStep.command === 'ACTION6' ? (projected.selected
          ? `SIC selects the obstacle at ${cell(stop.pose.cell)} to test moving it independently.${nextStopText}`
          : `The obstacle is in its planned position at ${cell(stop.pose.cell)}. Select the pair to restore its shared controls.`)
          : projected.selected ? `The selected obstacle moves toward ${cell(projected.cell)} while the two pieces stay in place.`
            : held !== undefined ? `The obstacle at ${cell(stop.pose.cell)} holds the piece at ${cell(previous[held]!)} while the other advances.`
              : passage || 'The measured directions advance the two pieces toward their meeting point.';
        const observedFocus = stopStep.command === 'ACTION6'
          ? (projected.selected ? 'Check for the selection color on the obstacle. ' : 'Check for the shared color of the two pieces. ') : '';
        const expectedGate = rule ? ` Check whether the passage at ${cell(rule.gates[0]!)} ${intendedOpen ? 'opens' : 'closes'}.` : '';
        const alternatives = stopOpenings.filter(opening => opening !== stopStep).map(opening => {
          const label = opening.command === 'ACTION6' ? (opening.pose.selected ? 'Select the obstacle' : 'Return control to the two pieces')
            : `Start with ${observedCommandLabel(opening.command)}`;
          return lowerPriority(label, `The model puts the two pieces at ${cell(opening.positions[0])} and ${cell(opening.positions[1])}, with the obstacle at ${cell(opening.pose.cell)}. The search found a meeting with the selected route first, in ${total} commands.`);
        });
        return { why: `${why} ${target}`,
          expected: `${observedFocus}${positionsAfter} Check for the obstacle at ${cell(projected.cell)}.${expectedGate}`,
          ...(alternatives.length ? { alternatives } : {}),
        };
      }
      const alternatives = index === 0 ? pressureOpenings
        .filter(opening => opening !== step)
        .map(opening => lowerPriority(`Start with ${observedCommandLabel(opening.command)}`,
          `This start puts the pieces at ${cell(opening.positions[0])} and ${cell(opening.positions[1])} in the model. The search first found a meeting with the selected route, in ${path.length} commands.`)) : [];
      const final = path.at(-1)?.positions;
      const meeting = final && final[0] === final[1] ? final[0] : undefined;
      const remaining = path.length - index;
      const routeGoal = meeting === undefined ? '' : ` The model projects a meeting at ${cell(meeting)} in ${remaining} ${remaining === 1 ? 'command' : 'commands'}, including this one.`;
      const motive = crossingCell !== undefined ? `One piece can use the predicted opening at ${cell(crossingCell)} on the route toward the other.`
        : plate !== undefined ? `This move ${intendedOpen ? 'places a piece on' : 'takes a piece off'} the mark at ${cell(plate)}. The matching passage is predicted to ${intendedOpen ? 'open' : 'close'}.`
          : holder !== undefined ? `Keeping a piece on the mark at ${cell(holder)} holds the passage open while the other advances.`
            : 'The measured response advances the plan to bring the pieces together.';
      return {
        why: motive + routeGoal,
        expected: (meeting !== undefined && remaining === 1 ? `Check whether the two pieces form one visible shape at ${cell(meeting)}.` : positionsAfter)
          + (rule ? ` Check whether the passage at ${cell(rule.gates[0]!)} ${intendedOpen ? 'opens' : 'closes'}.` : ''),
        ...(meeting === undefined ? {} : { boardFocus: [{ label: 'Projected meeting square', box: pressureCellBox(field, meeting) }] }),
        ...(alternatives.length ? { alternatives } : {}),
      };
    };
    return { status: 'proposed', kind: verifyCoupledRouteId, actions, pressure: local, pressureSteps: steps, needId: need.id,
      ...(stop ? { pressureStop: stop } : {}),
      binding: { observation_ref: ref, level_epoch: epoch },
      steps: actions.map((action, i) => ({ action, expected_after: steps[i] ?? null,
        ...(witness ? { locus_witness: witness } : {}), resolutionExplanation: { ...explainPressure(i), choice: (() => {
          const step = steps[i], previous = steps[i - 1]?.positions ?? positions;
          const holder = step ? previous.find((site, member) => step.positions[member] === site && field.relations.some(relation => relation.plates.includes(site))) : undefined;
          return coupledClarityRationale({ kind: probe ? 'probe' : 'pressure', input: action.action_ref, untested, samples: local.controls,
            previous, projected: step?.positions, route: stop?.remaining ?? path, remaining: stop?.remaining.length ?? path.length - i,
            ...(stopStep?.command === 'ACTION6' ? { select: stopStep.pose.selected ? 'obstacle' as const : 'pair' as const } : {}),
            selectedObstacle: !!stopStep?.pose.selected && stopStep.command !== 'ACTION6', knownSelection: !!stop?.focus, held: stopStep?.heldMember,
            crossing: step?.gateCrossings[0], changed: step?.changes[0], holder,
            intendedOpen: step?.changes[0] === undefined ? undefined : pressureOpen(field, step.positions)[step.changes[0]],
            knownGate: step?.changes[0] === undefined ? undefined : relationEffectsKnown(step.changes[0]),
            passageDependency: pressureChoiceDependency(field, positions, stop?.remaining ?? path, i),
            field, alternatives: stop ? stopOpenings : pressureOpenings,
            sites: coupledPressureClaritySites(local, stop?.remaining ?? path, i, stop ?? undefined) }, evidence);
        })() } })),
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
        instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
      sicSituationCard: { strategy, need: 'Keep the passages open so the two pieces can meet',
        mode, situation: label, evidence, agenda: [], triggerCard: decision.receipt.workflow,
        members: positions.map(cell => pressureCellBox(field, cell)), nextMembers: first?.positions.map(cell => pressureCellBox(field, cell)) ?? [],
        ...(stop && stopStep ? { auxiliary: pressureCellBox(field, stop.pose.cell), nextAuxiliary: pressureCellBox(field, stopStep.pose.cell) } : {}),
        ...(selectedRelation ? { pressurePlates: selectedRelation.plates.map(cell => pressureCellBox(field, cell)),
          pressureGates: selectedRelation.gates.map(cell => pressureCellBox(field, cell)),
          pressureHolder: holder >= 0 ? pressureCellBox(field, holderPositions[holder]!) : null } : {}) },
      question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy, objective: { id, label, parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  }
  return {
    id: verifyCoupledRouteId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async proposeInSubquestion(_group, question, observation, rows, _inputs, remaining, execution) {
      const committed = role?.board.delivery?.links && role.path.length && !role.stopped &&
        role.epoch === observation.level_epoch && role.ref === observation.observation_ref;
      if (question !== continueBoundRoles || (!roleTransfer && !committed)) return null;
      // The controls have receipts, but the scene and plan still have to
      // bind to the current public observation. Unknown cases pass through.
      const next = await proposeRole(verifyCoupledRouteId, decide, role, observation, rows, remaining, execution, roleTransfer);
      return next && !next.motions[0]?.probe ? next : null;
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution): Promise<Proposal | null> {
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, inputs, remaining, execution);
      const epoch = observation.level_epoch, ref = observation.observation_ref;
      if (remaining < 1 || !['ACTION6', ...keys].every(input => observation.available_action_refs.includes(input))) return null;
      const held = await proposePressure(observation, rows, remaining, execution);
      if (held) return held;
      let local = auxiliary?.epoch === epoch ? auxiliary : null;
      if (local && (local.stopped || local.frame !== observation.frame_hash)) return null;
      if (!local && auxiliaryTransfer?.epoch === epoch - 1) {
        const recalled = auxiliaryTransfer;
        const pairs = measureCoupledPairs(rows).filter(pair => pair.value === recalled.pairColor);
        const pair = pairs.length === 1 ? pairs[0]! : null;
        if (pair && pair.boxes[0]![1] !== pair.boxes[1]![1]) {
          const leftFirst = pair.boxes[0]![1] < pair.boxes[1]![1];
          const controls = leftFirst === recalled.leftFirst ? recalled.controls
            : recalled.controls.map(({ first, second }) => ({ first: second, second: first }));
          local = measureAuxiliaryRoute(rows, pair, [recalled.floor], controls, epoch, observation.frame_hash, recalled.evidence,
            recalled.auxiliaryColor, remaining);
        }
      }
      if (!local && state?.epoch === epoch - 1 && !state.stopped) {
        const controls = transferredControls(state);
        const pair = measureCoupledPairs(rows).filter(candidate => candidate.size === state!.pair.size);
        if (controls && pair.length === 1 && pair[0]!.value === state.pair.value) {
          local = measureAuxiliaryRoute(rows, pair[0]!, state.floors, controls, epoch, observation.frame_hash, state.evidence);
        }
      }
      const step = local?.steps[0];
      if (!local || !step) return null;
      const mode = execution?.reasoningMode ?? (local.focusPaint ? 'solving' : 'exploration');
      const facts = { routeSupported: !step.click, eligibleProbe: !!step.click && !local.focusPaint,
        knownInteraction: !!step.click && !!local.focusPaint, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = decision?.result;
      if (!decision || strategy !== (facts.routeSupported ? 'P07' : facts.knownInteraction ? 'P02' : 'P05')) return null;
      const evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
      const label = local.singleAuxiliary && step.stoppedMember !== undefined
        ? 'Use the relocated obstacle to hold one piece while the other moves'
        : local.singleAuxiliary && step.auxiliary !== undefined && !step.click
          ? 'Move the selected obstacle to clear the passage and prepare a directional stop'
          : step.click ? step.auxiliary === undefined ? 'Return control to the two pieces'
        : local.focusPaint ? 'Select an obstacle to clear the passage' : 'Test whether selecting the obstacle transfers directional control'
        : step.auxiliary === undefined ? 'Bring together the two pieces with shared controls' : 'Move the selected obstacle into a side pocket';
      const point = step.click ? [Math.floor((step.click[0] + step.click[2] + Number(step.auxiliary !== undefined)) / 2),
        Math.floor((step.click[1] + step.click[3] + Number(step.auxiliary !== undefined)) / 2)] as const : null;
      const witness = point ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence }) : null;
      if (point && !witness) return null;
      const action: NativeCommand = point ? { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } }
        : { action_ref: keys[step.direction!]!, data: {} };
      const actions = [action], parent = 'G_official_completion';
      const objective = { kind: 'bring_jointly_controlled_pieces_together', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['first_piece', 'second_piece', 'shared_controls'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_the_joint_meeting_test' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'coupled-motion:' + need.id, subjects = auxiliarySubjects(local);
      const resolutionExplanation = { ...explainAuxiliaryStep(local), choice: coupledClarityRationale({ kind: 'auxiliary', input: action.action_ref,
        previous: local.position, projected: step.position, route: local.steps, remaining: local.steps.length,
        ...(step.click ? { select: step.auxiliary === undefined ? 'pair' as const : 'obstacle' as const } : {}),
        selectedObstacle: !step.click && step.auxiliary !== undefined, knownSelection: !!local.focusPaint, parking: step.parking,
        stoppedMember: step.stoppedMember, field: local.field, alternatives: local.startingChoices,
        sites: coupledAuxiliaryClaritySites(local) },
        [...new Set([...evidence, ...(local.clearances?.map(clearance => clearance.evidence) ?? [])])]) };
      return { status: 'proposed', kind: verifyCoupledRouteId, auxiliary: local, actions, needId: need.id,
        binding: { observation_ref: ref, level_epoch: epoch },
        steps: [{ action, expected_after: subjects, ...(witness ? { point_binding: witness } : {}), resolutionExplanation }],
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Make room for the two pieces to meet', situation: label, evidence, agenda: [],
          mode, triggerCard: decision.receipt.workflow, ...subjects },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      const board = await proposeRole(verifyCoupledRouteId, decide, role, observation, rows, remaining, execution, roleTransfer);
      if (board) return board;
      const available = keys.filter(input => observation.available_action_refs.includes(input));
      if (remaining < 1 || available.length < 3 || rows.length < 3) return null;
      if (pressure?.epoch === observation.level_epoch) return proposePressure(observation, rows, remaining, execution);
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior?.stopped || (prior?.count ?? 0) >= 60) return null;
      const measured = measureCoupledPairs(rows);
      const separate = prior ? measured.find(pair => pair.value === prior.pair.value && pair.size === prior.pair.size
        && pair.boxes.every(box => prior.pair.boxes.some(bound => same(box, bound)))) : measured.length === 1 ? measured[0] : null;
      const retained = prior?.frame === observation.frame_hash && pairVisible(rows, prior.pair.value, prior.pair.boxes) ? prior.pair : null;
      const pair = separate ?? retained;
      if (!pair || Math.floor(rows.length / pair.size) * Math.floor(rows[0]!.length / pair.size) > 4096) return null;
      const [a, b] = pair.boxes;
      if (!a || !b || (a[0] - b[0]) % pair.size || (a[1] - b[1]) % pair.size) return null;
      if (!prior && new Set(rows.flat()).size < 4) return null;
      if (!prior) {
        const stationary = execution?.readPriorDirectionalScene?.(first => pairVisible(first, pair.value, pair.boxes) ? true : null);
        const motion = stationary ? execution?.readDirectionalMotion?.() : null;
        const moving = motion?.translations.length === 1 ? motion.translations[0] : null;
        // A verified translation of a separate piece takes precedence over a fresh pair hypothesis.
        if (stationary?.afterRef === observation.observation_ref && moving && moving.color !== pair.value
          && moving.area === pair.size ** 2 && moving.to[2] - moving.to[0] + 1 === pair.size
          && moving.to[3] - moving.to[1] + 1 === pair.size) return null;
      }
      const local: State = prior ?? { epoch: observation.level_epoch, pair, samples: [], floors: [], evidence: [],
        remainingRoute: null, count: 0, stopped: false };
      const untested = available.find(input => !local.samples.some(sample => sample.input === input));
      const openings: CoupledPairOpening[] = [];
      const route = local.remainingRoute?.actions.every(input => available.includes(input)) ? local.remainingRoute
        : !untested ? routeFromSamples(local, rows, available, remaining, openings) : null;
      const first = route?.actions[0];
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
      const mode = execution?.reasoningMode ?? (first ? 'solving' : 'exploration');
      const facts = { routeSupported: !!first, eligibleProbe: !!untested, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = decision?.result;
      if (!decision || (strategy !== 'P07' && strategy !== 'P05')) return null;
      const candidate: Candidate | null = strategy === 'P07'
        ? first && route ? { input: first, route: { actions: route.actions, expected: route.expected } } : null
        : untested ? { input: untested, route: null } : null;
      if (!candidate) return null;
      const label = strategy === 'P07' ? coupledMotionStrategies.route_coupled_pieces : coupledMotionStrategies.measure_pair_displacement;
      const parent = 'G_official_completion';
      const objective = { kind: 'bring_jointly_controlled_pieces_together', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['first_piece', 'second_piece', 'shared_controls'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_the_joint_meeting_test' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'coupled-motion:' + need.id;
      const inputs = candidate.route?.actions.slice(0, Math.min(remaining, maximumCommittedActions, 60 - local.count)) ?? [candidate.input];
      const actions = inputs.map(action_ref => ({ action_ref, data: {} }));
      return { status: 'proposed', kind: verifyCoupledRouteId, candidate, local, actions, needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: actions.map((action, index) => ({ action, expected_after: candidate.route?.expected[index] ?? null,
          resolutionExplanation: { ...(candidate.route
            ? explainPairedMove(candidate.route, local.pair, index, openings)
            : explainPairProbe(local, candidate.input, available)),
            choice: (() => {
              const previous = candidate.route?.expected[index - 1] ?? local.pair.boxes;
              const projected = candidate.route?.expected[index];
              const gap = (boxes: readonly CoupledPairBox[]) => Math.abs(boxes[0]![0] - boxes[1]![0]) + Math.abs(boxes[0]![1] - boxes[1]![1]);
              return coupledClarityRationale({ kind: candidate.route ? 'pair' : 'probe', input: action.action_ref,
                untested: available.filter(input => !local.samples.some(sample => sample.input === input)), samples: local.samples,
                previous, projected, route: candidate.route, remaining: (candidate.route?.actions.length ?? 1) - index,
                retained: route === local.remainingRoute, gapBefore: gap(previous), gapAfter: projected ? gap(projected) : undefined,
                approachAfter: candidate.route && projected && gap(projected) >= gap(previous)
                  ? (() => { const later = candidate.route!.expected.findIndex((positions, step) => step > index && gap(positions) < gap(previous)); return later >= 0 ? later - index + 1 : undefined; })() : undefined,
                held: projected?.findIndex((box, member) => same(box, previous[member])), alternatives: openings,
                sites: coupledPairClaritySites(local.pair, previous, projected, candidate.route, index) }, evidence);
            })() } })),
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Find how to bring together pieces that share controls', situation: label, evidence, agenda: [],
          mode, triggerCard: decision.receipt.workflow, members: local.pair.boxes.map(displayBox),
          nextMembers: candidate.route?.expected[0]?.map(displayBox) ?? [] },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (contextual(proposal)) {
        const admitted = admitRole(proposal, index, packet.frame_rows, observation);
        return { admitted, reason: admitted ? 'role_state_confirmed' : 'role_state_changed' };
      }
      if (isPressure(proposal)) {
        const previous = proposal.pressureSteps[index - 1];
        const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
          : !!previous && proposal.pressure.epoch === observation.level_epoch
            && verifyPressureFrame(packet.frame_rows, proposal.pressure.field, previous.positions);
        return { admitted, reason: admitted ? 'coupled_positions_and_gates_confirmed' : 'pressure_route_context_changed' };
      }
      let admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      if (index > 0 && !proposal.auxiliary && proposal.local.epoch === observation.level_epoch) {
        const previous = proposal.candidate.route?.expected[index - 1], expected = proposal.candidate.route?.expected[index];
        if (previous && expected && pairVisible(packet.frame_rows, proposal.local.pair.value, previous)) {
          const floors = proposal.local.floors;
          admitted = expected.every(([top, left, bottom, right]) => {
            for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
              const value = packet.frame_rows[y]?.[x];
              if (!previous.some(box => inBox(box, y, x)) && (value === undefined || !floors.includes(value))) return false;
            }
            return true;
          });
        }
      }
      return { admitted, reason: admitted ? 'current_joint_control_and_pieces_bound' : 'joint_control_context_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (contextual(proposal)) {
        const outcome = before.level_epoch === after.level_epoch && readRole(proposal, index, second, first);
        const matched = !!outcome;
        const revisedContact = !!outcome && 'contact' in outcome && 'revised' in outcome && !!outcome.revised;
        return { matched, seal_prefix: !matched || revisedContact || index + 1 === proposal.actions.length,
          reason: !outcome ? 'contextual_prediction_refuted' : revisedContact ? 'revised_contextual_contact' : 'blocked' in outcome ? 'observed_contextual_obstruction'
            : 'revised' in outcome && outcome.revised ? 'observed_contextual_substrate'
            : (outcome.board.delivery || outcome.board.positions.length > 2) && proposal.motions[index]?.change ? 'observed_contextual_switch' : 'observed_contextual_translation' };
      }
      if (isPressure(proposal)) {
        const { field } = proposal.pressure, step = proposal.pressureSteps[index];
        const inScope = before.level_epoch === after.level_epoch && before.state === after.state;
        const stop = proposal.pressureStop, stopStep = stop?.remaining[0];
        if (stop && stopStep) {
          const matched = inScope && !!verifyPressureStop(second, field, stop, stopStep.pose);
          return { matched, seal_prefix: true, reason: matched ? 'verify_movable_stop_joint_positions_and_passages'
            : 'movable_stop_or_passage_prediction_refuted' };
        }
        const matched = !inScope ? false : step ? verifyPressureFrame(second, field, step.positions)
          : readPressureResponse(second, field, proposal.pressure.positions) ? null : false;
        return { matched, seal_prefix: matched !== true || !!step?.changes.length,
          reason: !step ? 'measure_both_displacements_on_the_current_board' : matched
            ? step.changes.length ? 'pressure_plate_changed_matching_passages' : 'verify_joint_positions_and_held_passages'
            : 'joint_positions_or_passage_prediction_refuted' };
      }
      if (proposal.auxiliary) {
        const matched = !!verifyAuxiliaryStep(proposal.auxiliary, first, second);
        const step = proposal.auxiliary.steps[0]!;
        return { matched, seal_prefix: true, reason: !matched ? 'auxiliary_route_prediction_contradicted'
          : step.click ? 'observed_directional_focus_transfer'
          : step.stoppedMember !== undefined ? 'observed_one_piece_stopped_by_auxiliary'
          : step.auxiliary === undefined ? 'observed_joint_displacement' : 'observed_auxiliary_displacement_while_pair_stationary' };
      }
      const expected = proposal.candidate.route?.expected[index];
      const boxes = proposal.candidate.route?.expected[index - 1] ?? proposal.local.pair.boxes;
      const matched = expected ? matchProjection(first, second, { ...proposal.local.pair, boxes }, expected) : null;
      return { matched, seal_prefix: matched !== true || index + 1 >= proposal.actions.length,
        reason: matched === true ? 'observed_joint_displacement' : 'compare_both_piece_returns',
        ...(!expected ? { resolutionObservation: { schema: 'sic.framed-step.v1', family: verifyCoupledRouteId,
          beforeRef: before.observation_ref, afterRef: after.observation_ref, input: proposal.actions[index]!.action_ref },
          observed: describeCoupledProbe(second, { ...proposal.local.pair, boxes }) } : {}) };
    },
    record(before, after, command, first, second, proposal, index, frames) {
      const won = after.levels_completed > before.levels_completed;
      if (contextual(proposal)) {
        const aligned = proposal.motions[index]?.input === command.action_ref;
        role = !aligned ? { ...proposal.contextual, stopped: true }
          : won ? undefined : recordRole(proposal, index, before, after, second, role, first);
        if (won || role?.stopped) roleTransfer = won && aligned ? retainControls(proposal.contextual) : undefined;
        return { events: [] };
      }
      const visible = won && new Set(publicCompletionFrames(before, after, second, frames));
      if (isPressure(proposal)) {
        const local = index > 0 && pressure?.epoch === before.level_epoch ? pressure : proposal.pressure;
        if (visible) {
          const { field } = local, expected = proposal.pressureSteps[index];
          const stop = proposal.pressureStop, stopStep = stop?.remaining[0];
          const prior = stop?.pose.positions ?? proposal.pressureSteps[index - 1]?.positions ?? local.positions;
          if (expected && expected.positions[0] === expected.positions[1] && prior[0] !== prior[1]) {
            const bounds = encloseReturnRegions(pressureCellBox(field, expected.positions[0]), prior.map(cell => pressureCellBox(field, cell)));
            const witness = observedCompletionFrame(frames, bounds, frame => visible.has(frame) && (stop && stopStep
              ? !!verifyPressureStop(frame, field, stop, stopStep.pose) : verifyPressureFrame(frame, field, expected.positions)));
            if (witness) return { events: [], resolutionCompletion: witness,
              reviewEvidence: 'The winning animation shows one shape at the projected meeting square.' };
          }
          if (expected && (stop ? verifyPressureStop(first, field, stop, stop.pose) : verifyPressureFrame(first, field, prior))) {
            const cell = (position: number) => pressurePosition(field.width, position);
            const obstacleBox = stop && stopStep?.pose.cell === stop.pose.cell
              ? pressureCellBox(field, stop.pose.cell) : undefined;
            const areas = prior.map(position => pressureCellBox(field, position));
            if (obstacleBox) areas.push(obstacleBox);
            const reaction = observedCompletionFrame(frames, encloseReturnRegions(areas[0]!, areas.slice(1)),
              frame => visible.has(frame) && !!measureHeldPressureMeeting(first, frame, field, prior, expected.positions));
            if (reaction) {
              const frame = frames[reaction.frameIndex]!;
              const { departure, destination } = measureHeldPressureMeeting(first, frame, field, prior, expected.positions)!;
              const settled = before.level_epoch === after.level_epoch && before.level === after.level
                && frame.length === second.length && frame.every((row, y) =>
                  row.length === second[y]?.length && row.every((ink, x) => ink === second[y]?.[x]));
              const obstacle = obstacleBox && JSON.stringify(cropReturn(first, obstacleBox, 1)) === JSON.stringify(cropReturn(frame, obstacleBox, 1))
                ? ` The obstacle stays at ${cell(stop!.pose.cell)}.` : '';
              return { events: [], resolutionCompletion: { ...reaction, effectOnly: true, ...(settled ? { settled } : {}) },
                reviewEvidence: `The moving piece’s starting tile at ${cell(departure)} shows floor again. One piece shape is visible at the projected meeting tile at ${cell(destination)}.${obstacle} The return supports the planned meeting at that tile.` };
            }
            const holder = prior.find(position => field.relations.some(relation => relation.plates.includes(position)));
            const gateVisible = field.relations.find(relation => holder !== undefined && relation.plates.includes(holder))?.gates
              .some(gate => !prior.includes(gate) && gate !== stop?.pose.cell);
            const plate = holder === undefined ? '' : `Before this command, one piece was on the mark at ${cell(holder)}${gateVisible ? ' and its passage was visibly open' : ''}.`;
            const held = stopStep?.heldMember;
            const barrier = stop && held !== undefined ? `The plan used the object at ${cell(stop.pose.cell)} to hold the piece at ${cell(prior[held]!)} in place.` : '';
            const forecast = expected.positions[0] === expected.positions[1] ? `The two pieces were expected to meet at ${cell(expected.positions[0])}.`
              : `SIC expected the pieces at ${cell(expected.positions[0])} and ${cell(expected.positions[1])} as the next positions on the route.`;
            return { events: [], reviewEvidence: [plate, barrier, forecast,
              'The board transition leaves the final positions unverified.'].filter(Boolean).join(' ') };
          }
          return { events: [] };
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
        const stop = proposal.pressureStop, stopStep = stop?.remaining[0];
        const proof = stop && stopStep ? verifyPressureStop(second, local.field, stop, stopStep.pose) : null;
        if (stop && stopStep) pressureStop = proof ? { ...stop, ...proof, pose: stopStep.pose, remaining: stop.remaining.slice(1) } : null;
        else pressureStop = null;
        const step = proposal.pressureSteps[index];
        const expected = stop ? !!proof : step && verifyPressureFrame(second, local.field, step.positions);
        const seen = expected || stop ? null : readPressureResponse(second, local.field, local.positions);
        const positions = expected && step ? step.positions : seen?.positions ?? local.positions;
        const learned = !step && seen ? confirmedPressureControl(local.field, local.positions, seen, command.action_ref, local.controls) : null;
        const controls = learned ? { ...local.controls, [command.action_ref]: learned } : local.controls;
        const pre = pressureOpen(local.field, local.positions), post = pressureOpen(local.field, positions);
        const opened = post.flatMap((open, i) => open && !pre[i] ? [i] : []);
        const closed = pre.flatMap((open, i) => open && !post[i] ? [i] : []);
        pressure = { ...local, positions, controls, evidence: [...local.evidence.slice(-7), after.observation_ref],
          tested: [...new Set([...local.tested, ...(!step ? [JSON.stringify([command.action_ref, local.positions])] : [])])],
          opened: [...new Set([...local.opened, ...opened])], closed: [...new Set([...local.closed, ...closed])],
          stopped: !expected && !seen };
        const describePassages = (relations: readonly number[], effect: 'opened' | 'closed') => relations.map(relation => {
          const gate = local.field.relations[relation]!.gates[0]!;
          return `The passage at ${pressurePosition(local.field.width, gate)} ${effect} when ${effect === 'opened' ? 'a piece reached' : 'the last piece left'} its matching mark.`;
        });
        const changes = [...describePassages(opened, 'opened'), ...describePassages(closed, 'closed')];
        if (stop && stopStep && proof) {
          const cell = (position: number) => pressurePosition(local.field.width, position);
          const next = stopStep.pose;
          const focus = stop.pose.selected !== next.selected ? (next.selected
            ? 'The obstacle shows the selection color.' : 'The two pieces show their shared color.') : '';
          const obstacle = `The obstacle ${stop.pose.cell === next.cell ? 'stayed' : 'arrived'} at ${cell(next.cell)}.`;
          const members = `The two pieces are visible at ${cell(next.positions[0])} and ${cell(next.positions[1])}.`;
          return { events: [], reviewEvidence: [focus, obstacle, members, ...changes].filter(Boolean).join(' ') };
        }
        if (changes.length) return { events: [], reviewEvidence: changes.join(' ') };
        if (expected || seen) {
          const moved = positions.flatMap((cell, member) => cell === local.positions[member] ? []
            : [`A piece moved from ${pressurePosition(local.field.width, local.positions[member]!)} to ${pressurePosition(local.field.width, cell)}.`]);
          const resolutionAnimation = moved.length ? observedTrackedRegions(frames ?? [], second, [
            ...local.positions.map(cell => ({ label: 'Earlier piece position', box: pressureCellBox(local.field, cell) })),
            ...positions.map(cell => ({ label: 'Observed piece position', box: pressureCellBox(local.field, cell) })),
          ]) : undefined;
          return { events: [], reviewEvidence: moved.length ? `${moved.join(' ')} The passages stayed as they were.`
            : 'Both pieces stayed in place and the passages stayed as they were.',
            ...(resolutionAnimation ? { resolutionAnimation } : {}) };
        }
        return { events: [] };
      }
      if (proposal.auxiliary && visible) {
        const { field, focusPaint, initialLeftFirst, steps, epoch, evidence, position } = proposal.auxiliary;
        const [a, b] = steps[0]!.position.members;
        if (a === b && focusPaint && initialLeftFirst !== undefined && field.floorColor !== undefined) {
          auxiliaryTransfer = { epoch, pairColor: field.pairColor, auxiliaryColor: field.auxiliaryColor, floor: field.floorColor,
            leftFirst: initialLeftFirst, controls: field.controls, evidence: [...evidence.slice(-7), after.observation_ref] };
        }
        if (a === b && position.members[0] !== position.members[1]) {
          const subjects = auxiliarySubjects(proposal.auxiliary);
          const bounds = encloseReturnRegions(subjects.nextMembers[0]!, subjects.members);
          const witness = observedCompletionFrame(frames, bounds,
            frame => visible.has(frame) && !!verifyAuxiliaryStep(proposal.auxiliary!, first, frame));
          if (witness) return { events: [], resolutionCompletion: witness,
            reviewEvidence: 'The winning animation shows one visible shape where the route predicted the two pieces would meet.' };
        }
      }
      let contact;
      if (!proposal.auxiliary && visible) {
        const { local, candidate } = proposal, planned = candidate.route?.expected[index];
        const boxes = candidate.route?.expected[index - 1] ?? local.pair.boxes;
        const pair = { ...local.pair, boxes };
        contact = observeCoupledContact(first, frames, pair);
        if (!contact && planned?.length === 2 && same(planned[0], planned[1]) && pairVisible(first, pair.value, boxes)) {
          const landing = planned[0]!, bounds = encloseReturnRegions(displayBox(landing), boxes.map(displayBox));
          const witness = observedCompletionFrame(frames, bounds, frame => visible.has(frame) && matchProjection(first, frame, pair, planned)
            && boxes.every(box => same(box, landing) || !pairVisible(frame, pair.value, [box])));
          if (witness) contact = { resolutionCompletion: witness,
            reviewEvidence: 'The winning animation shows one shape at the projected meeting point of the two pieces.' };
        }
      }
      const receipt = { events: [], ...contact };
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return receipt;
      if (proposal.auxiliary) {
        const local = proposal.auxiliary, verified = verifyAuxiliaryStep(local, first, second);
        const step = local.steps[0]!;
        const clearances = verified ? rememberAuxiliaryClearance(local, second, after.observation_ref) : undefined;
        auxiliary = verified ? { ...local, focusPaint: verified.focusPaint, position: step.position, steps: local.steps.slice(1),
          clearances,
          evidence: [...local.evidence.slice(-7), after.observation_ref], frame: after.frame_hash } : { ...local, stopped: true };
        const cleared = clearances?.find(entry => entry.evidence === after.observation_ref)?.cell;
        return { events: [], ...(verified ? { reviewEvidence: describeVerifiedAuxiliaryStep(local, cleared) } : {}) };
      }
      const local = (index > 0 && state?.frame === before.frame_hash ? state : null) ?? proposal.local;
      const previous = local.pair, route = proposal.candidate.route, expected = route?.expected[index];
      const measured = measureCoupledPairs(second).filter(pair => pair.value === previous.value && pair.size === previous.size);
      const match = measured.length === 1 ? matchCoupledPair(previous, measured[0]!) : null;
      const projected = expected && matchProjection(first, second, previous, expected) ? expected : null;
      const boxes = projected ?? match?.boxes ?? previous.boxes;
      const sample: Sample | null = !route ? { input: command.action_ref, first: match?.deltas[0] ?? [0, 0],
        second: match?.deltas[1] ?? [0, 0] } : null;
      state = { ...local, pair: { ...previous, boxes }, count: local.count + 1, frame: after.frame_hash,
        samples: sample ? [...local.samples, sample] : local.samples, floors: [...new Set([...local.floors, ...revealedFloor(previous, boxes, second)])],
        evidence: [...local.evidence.slice(-7), after.observation_ref], stopped: route ? !projected : !match,
        remainingRoute: projected && route && route.actions.length > index + 1
          ? { actions: route.actions.slice(index + 1), expected: route.expected.slice(index + 1) } : null };
      if (contact) return receipt;
      // Preserve the unique match itself. The planner's zero-vector fallback is not a measurement.
      const probe = !route && !won ? { resolutionObservation: {
        schema: 'sic.pair-probe-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
        previous, detected: measured, match, command: command.action_ref,
      } } : {};
      return { events: [], ...probe, reviewEvidence: route ? projected
        ? 'Both pieces reached their projected positions.'
        : 'The returned positions differ from the joint forecast. SIC stops the planned sequence.'
        : describeCoupledProbe(second, previous) };
    },
    state: () => ({ state, auxiliary, auxiliaryTransfer, ...(pressure ? { pressure } : {}), ...(pressureStop ? { pressureStop } : {}),
      ...(role ? { role } : {}), ...(roleTransfer ? { roleTransfer } : {}) }),
    restore(value: NativeRecord) {
      role = structuredClone(value.role as RoleStudy | undefined);
      roleTransfer = structuredClone(value.roleTransfer as RoleTransfer | undefined);
      state = structuredClone(value.state as State | null);
      auxiliary = structuredClone((value.auxiliary as AuxiliaryRoute | undefined) ?? null);
      auxiliaryTransfer = structuredClone((value.auxiliaryTransfer as AuxiliaryTransfer | undefined) ?? null);
      pressure = structuredClone((value.pressure as PressureState | undefined) ?? null);
      pressureStop = structuredClone((value.pressureStop as MovableStop | undefined) ?? null);
    },
  };
}
