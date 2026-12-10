import { bandAlignmentChoice, bandAlignmentFollowingUse, bandAlignmentReturnFocus, measureBandAlignmentReturn, readBandAlignmentReturn, simpleBandCenters, passageBandCenters, type BandAlignmentIntent } from './band-alignment-clarity.ts';
import { bandEffect, bandQuantities, findBandPath, measureBandGeometry, type BandSense } from '../logos-engine/v6-band-transfer.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { firstSceneChange, observedCompletionFrame, observedTrackedRegions, observedSettledRegions } from './completion-evidence.ts';
import { findPassage, hasCompoundPassages, measurePassage, passageAction, passageBox, passageCommand, passageKey, passageTargetsAligned, passageThresholds, readPassage, samePassage,
  type IntakeLimit, type LegacyPassageLayout, type PassageLayout, type PassageStep, type PassageReading } from './band-passage.ts';
import type { ReasoningMode } from './reasoning-mode.ts';

export const bandAlignmentId = 'sic_band_alignment';
export const verifyBandTransferId = 'sic_verify_band_transfer';
export const learnBandTransferId = 'sic_learn_band_transfer';
export const bandAlignmentStrategies = {
  measure_transfer_direction: 'Measure how the control transfers between bands',
  align_bands_by_transfer: 'Compose transfers to align the markers',
} as const;
type Model = NonNullable<ReturnType<typeof measureBandGeometry>>;
type Trial = [number[], number];
type State = { epoch: number; model: Model | null; sense: BandSense | null; tried: Trial[]; blocked: Trial[]; rejected: boolean;
  start: number[]; evidence: string[] };
type TransferWitness = { epoch: number; score: number; sense: BandSense; refs: string[] };
type IntakeRefusal = IntakeLimit & { donor: number; supply: number; ref: string };
type PassageState = { epoch: number; layout: PassageLayout; sense: BandSense; refs: string[]; blocked: string[];
  confirmedDoors: number[]; confirmedSwaps?: number[]; refusals?: IntakeRefusal[];
  continuation?: { from: PassageStep['next']; steps: PassageStep[] } };
type PassageProposal = { passage: { state: PassageState; current: PassageReading; moves: PassageStep[]; route?: PassageStep[] } };
type TransferLeg = { current: number[]; control: number; expected: number[] | null };
type Proposal = NativeProposal & { needId: string } & (PassageProposal
  | (TransferLeg & { passage?: undefined; model: Model; start: number[]; route?: TransferLeg[]; adopted?: State }));
const empty = (epoch = 0): State => ({ epoch, model: null, sense: null, tried: [], blocked: [], rejected: false, start: [], evidence: [] });
const equal = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((value, i) => value === b[i]);
const senses = ['into_clicked', 'away_from_clicked'] as const;
const swapsMarkers = (current: Pick<PassageReading, 'carried'>, move: PassageStep) =>
  move.next.carried.filter((band, i) => band !== current.carried[i]).length > 1;
type FillTarget = ReturnType<typeof passageThresholds>[number];

function bandChange(current: readonly number[], next: readonly number[], axis: 0 | 1, area = 'band') {
  if (current.length !== next.length) return;
  const donor = next.findIndex((length, index) => length < current[index]!);
  const receiver = next.findIndex((length, index) => length > current[index]!);
  if (donor < 0 || receiver < 0) return;
  const unit = current[donor]! - next[donor]!;
  if (next[receiver]! - current[receiver]! !== unit
    || next.some((length, index) => index !== donor && index !== receiver && length !== current[index])) return;
  const bands = `${area} ${donor + 1} to ${area} ${receiver + 1}, counted ${axis === 0 ? 'from the top' : 'from the left'}`;
  return `${unit} ${unit === 1 ? 'pixel' : 'pixels'} of filled length from ${bands}`;
}

function fillProgress(current: readonly number[], next: readonly number[], targets: readonly FillTarget[], area: string,
  purpose: string, subject = 'This transfer') {
  return targets.flatMap(({ band, amount }) => {
    const before = current[band]!, after = next[band]!;
    if (Math.abs(after - amount) >= Math.abs(before - amount)) return [];
    const outcome = after === amount ? `reaching the ${amount} ${purpose}` : `closer to the ${amount} ${purpose}`;
    return [`${subject} takes ${area} ${band + 1} from ${before} to ${after} pixels of fill, ${outcome}.`];
  }).join(' ');
}

function passageTransferPurpose(current: readonly number[], next: readonly number[], targets: readonly FillTarget[],
  purpose: string, following: readonly PassageStep[]) {
  const progress = fillProgress(current, next, targets, 'compartment', purpose);
  if (progress) return progress;
  const receiver = next.findIndex((amount, band) => amount > current[band]!);
  const use = receiver >= 0 ? following.findIndex((step, index) =>
    step.next.quantities[receiver]! < (following[index - 1]?.next.quantities ?? next)[receiver]!) : -1;
  if (use >= 0) {
    const afterUse = following[use]!.next.quantities;
    const beforeUse = following[use - 1]?.next.quantities ?? next;
    const effect = fillProgress(beforeUse, afterUse, targets, 'compartment', purpose, 'That later transfer');
    const when = use === 0 ? 'on the next move' : `in ${use + 1} moves`;
    return `This puts fill in compartment ${receiver + 1}, where the route draws from it ${when}.${effect ? ` ${effect}` : ''}`;
  }
  const movedAway = targets.filter(({ band, amount }) => Math.abs(next[band]! - amount) > Math.abs(current[band]! - amount));
  return movedAway.map(({ band, amount }) => `This temporarily takes compartment ${band + 1} from ${current[band]} to ${next[band]} pixels of fill. It must still reach the ${amount} ${purpose}.`).join(' ');
}

function bandsAtTargets(quantities: readonly number[], model: Model) {
  return Object.entries<number>(model.targets).every(([index, amount]) => quantities[Number(index)] === amount);
}

function observedIntakeLimits(refusals: readonly IntakeRefusal[]) {
  const limits = new Map<string, IntakeRefusal & { support: string }>();
  const first = new Map<string, IntakeRefusal>();
  for (const refusal of refusals) {
    const scope = [refusal.band, refusal.occupant, refusal.amount].join(',');
    const prior = first.get(scope);
    if (!prior) first.set(scope, refusal);
    else if (prior.donor !== refusal.donor || prior.supply !== refusal.supply) limits.set(scope, { ...refusal, support: prior.ref });
  }
  return [...limits.values()];
}

function markersMatch(rows: NativeRows, model: Model, start: readonly number[], current: readonly number[]): boolean {
  const markers: { band: number; reference: NativeBox; mobile: NativeBox; color: number }[] = model.markers;
  return markers.every(({ band, reference, mobile, color }) => {
    const box = [...mobile] as [number, number, number, number];
    const axis = model.axis as 0 | 1, delta = model.side * (current[band]! - start[band]!);
    box[axis] += delta;
    box[axis + 2] = box[axis + 2]! + delta;
    const visible = ([l, t, r, b]: NativeBox) => l >= 0 && t >= 0 && r < rows[0]!.length && b < rows.length
      && rows.slice(t, b + 1).every(row => row.slice(l, r + 1).every(pixel => pixel === color));
    return visible(reference) && visible(box);
  });
}

function supportsExpandedTransfer(amounts: readonly number[], quantum: number): boolean {
  if (quantum <= 0) return false;
  const units = amounts.reduce((total, amount) => total + Math.floor(amount / quantum), 0);
  // Transfers preserve the total and the remainder of each band. This bounds
  // the number of quantity states even when the capacity of each band is unknown.
  let combinations = 1;
  for (let separators = 1; separators < amounts.length; separators++) {
    combinations = combinations * (units + separators) / separators;
    if (combinations > 32_768) return false;
  }
  return true;
}

export function createSicVerifyBandTransfer(family = verifyBandTransferId): NativeFamily<Proposal> {
  const learns = family === learnBandTransferId;
  let state = empty();
  let retained: TransferWitness | null = null;
  let passage: PassageState | null = null;
  let decide: NativeProgramHandle | undefined;

  async function offerPassage(observation: NativeObservation, rows: NativeRows, known: TransferWitness,
    remaining: number, mode: ReasoningMode, signal?: AbortSignal, measured?: PassageLayout): Promise<Proposal | null> {
    const prior = passage?.epoch === observation.level_epoch ? passage : null;
    const layout = prior?.layout ?? measured ?? measurePassage(rows);
    if (!layout) return null;
    const local = prior ?? { layout, epoch: observation.level_epoch, sense: known.sense, refs: known.refs, blocked: [], confirmedDoors: [] };
    const current = readPassage(rows, layout);
    if (!current) return null;
    const limits = observedIntakeLimits(local.refusals ?? []);
    const pending = local.continuation;
    const retainedSteps = pending && samePassage(pending.from, current) && pending.steps.length <= remaining ? pending.steps : null;
    const plan = retainedSteps ? {
      steps: retainedSteps, distance: retainedSteps.length,
      gate: retainedSteps.find(step => layout.controls[step.index]!.kind === 'door')?.index ?? null,
    } : findPassage(layout, current, local.sense, local.blocked, remaining, limits);
    if (!plan) return null;
    const move = plan.steps[0]!;
    const control = layout.controls[move.index]!, ref = observation.observation_ref;
    const evidence: [string, ...string[]] = [ref, ...new Set([...local.refs, ...limits.flatMap(limit => [limit.ref, limit.support])]
      .filter(value => value !== ref))];
    const confirmed = swapsMarkers(current, move) ? local.confirmedSwaps ?? [] : local.confirmedDoors;
    const probe = control.kind === 'door' && !confirmed.includes(move.index);
    const facts = { routeSupported: !probe, eligibleProbe: probe, knownInteraction: false, mode };
    const decision = await decide?.run({ situation: facts }, { signal });
    if (!decision || decision.result !== (probe ? 'P05' : 'P07')) return null;
    const gate = plan.gate === null ? null : layout.controls[plan.gate], strategy = decision.result;
    const preparing = control.kind === 'door' ? control : gate?.kind === 'door' ? gate : null;
    const thresholds = preparing ? passageThresholds(preparing) : null;
    const label = thresholds ? `${control.kind === 'door' ? 'Test' : 'Prepare'} the passage with ${
      thresholds[0].amount === thresholds[1].amount ? thresholds[0].amount / layout.unit + ' units on each side'
        : thresholds.map(({ amount }) => amount / layout.unit).join(' and ') + ' units in the connected compartments'}`
      : 'Transfer material until the marker aligns with its reference';
    const needLabel = layout.markers.length === 1 ? 'Move the marker to its reference and align their heights'
      : 'Bring each marker to its reference and match the heights';
    const goal = { kind: 'transport_and_align_band_marker', scope: ref.split(':revision:', 1)[0]!, subjects: ['moving_marker'],
      parentObjective: 'G_official_completion', satisfactionContract: 'observe_official_progress_after_passage_and_alignment' };
    const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence }, id = `band-passage:${need.id}`;
    const nextDoor = plan.steps.findIndex(step => layout.controls[step.index]!.kind === 'door');
    const end = plan.steps.at(-1)!.next;
    const finalTargets = end.carried.map(band => ({ band, amount: end.quantities[band]! }));
    const targets = thresholds ?? finalTargets;
    const passageStep = nextDoor >= 0 ? plan.steps[nextDoor] : undefined;
    const passageGoal = passageStep && { control: (() => {
      const command = passageCommand(layout, layout.controls[passageStep.index]!);
      return [command.data.x!, command.data.y!] as const;
    })(), before: (plan.steps[nextDoor - 1]?.next ?? current).carried, after: passageStep.next.carried };
    const targetPurpose = thresholds ? 'the passage needs' : 'needed to match the reference height';
    const batch = (layout.markers.length > 1 || layout.depths) && control.kind === 'transfer'
      ? plan.steps.slice(0, Math.min(maximumCommittedActions, nextDoor < 0 ? plan.steps.length : nextDoor)) : [move];
    const actions: NativeCommand[] = [], steps: NativeRecord[] = [];
    for (const step of batch) {
      const operation = layout.controls[step.index]!;
      const action = passageCommand(layout, operation);
      const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, [action.data.x!, action.data.y!], { reason: label, evidence });
      if (!witness) break;
      const remainingMoves = plan.distance - actions.length;
      const reachesReference = passageTargetsAligned(layout, step.next);
      const previous = batch[actions.length - 1]?.next ?? current;
      const transfer = operation.kind === 'transfer'
        ? bandChange(previous.quantities, step.next.quantities, layout.view.axis, 'compartment') : undefined;
      const purpose = operation.kind === 'transfer' ? passageTransferPurpose(previous.quantities, step.next.quantities,
        targets, targetPurpose, plan.steps.slice(actions.length + 1, nextDoor < 0 ? undefined : nextDoor)) : '';
      const later = remainingMoves > 1
        ? `The route has ${remainingMoves - 1} more ${remainingMoves === 2 ? 'move' : 'moves'} after this transfer.` : '';
      const why = operation.kind === 'door' ? (probe
        ? 'The two compartments have reached the measured passage levels. A click can now test whether the passage moves the markers.'
        : 'The compartments are at the levels where this passage was observed to move a marker.')
        : [purpose, reachesReference ? 'The projected fill lines up the markers with their references.' : later].filter(Boolean).join(' ');
      const expected = reachesReference ? 'The transported markers reach their reference heights in the expected compartments.'
        : operation.kind === 'door' ? 'The predicted markers move between compartments while the quantities stay the same.'
          : transfer ? `Check for a transfer of ${transfer} and compare the positions of the markers above the fill.`
            : 'The two affected quantities change by the measured amount and the markers follow the material levels.';
      actions.push(action);
      steps.push({ action, point_binding: witness, expected_after: step.next, resolutionExplanation: { why, expected, evidence,
        choice: bandAlignmentChoice({ kind: operation.kind === 'door' ? 'door' : 'transfer', known: !probe,
          area: 'compartment', axis: layout.view.axis, control: [action.data.x!, action.data.y!], centers: passageBandCenters(layout),
          connected: operation.kind === 'door' ? passageThresholds(operation).map(target => target.band)
            : 'link' in operation ? operation.link : [Math.floor(operation.index / 2), Math.floor(operation.index / 2) + 1],
          before: previous.quantities, projected: step.next.quantities, targets, routeLength: remainingMoves,
          targetPurpose: thresholds ? 'passage' : 'alignment', ...(thresholds ? { finalTargets } : {}), ...(passageGoal ? { passageGoal } : {}),
          markerInks: layout.markers.map(marker => marker.accent),
          followingUse: bandAlignmentFollowingUse(previous.quantities, step.next.quantities,
            plan.steps.slice(actions.length, nextDoor < 0 ? undefined : nextDoor).map(later => later.next.quantities), targets),
          ...(actions.length === 1 && local.refusals?.at(-1)?.ref === ref ? { recentRefusal: local.refusals.at(-1)! } : {}),
          carried: previous.carried, projectedCarried: step.next.carried, measuredLimits: limits, markerCount: layout.markers.length }, evidence) } });
    }
    if (!actions.length) return null;
    return { status: 'proposed', kind: verifyBandTransferId, actions, needId: need.id,
      passage: { state: local, current, moves: batch.slice(0, actions.length),
        ...(hasCompoundPassages(layout) ? { route: plan.steps } : {}) },
      steps, binding: { observation_ref: ref, level_epoch: observation.level_epoch },
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
        edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
      sicSituationCard: { strategy, need: needLabel, mode, situation: label, agenda: [], evidence,
        triggerCard: decision.receipt.workflow, addressedRegion: passageBox(layout.view, control.box), bandOperation: control.kind,
        subjects: layout.markers.flatMap((marker, i) => [passageBox(layout.view, current.markerBoxes[i]!), passageBox(layout.view, marker.target)]),
        distance: plan.distance,
        ...(gate?.kind === 'door' && control.kind === 'transfer' ? { gate: passageBox(layout.view, gate.box) } : {}) },
      question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${goal.parentObjective}`] }],
      sicLocalDecision: { strategy, objective: { id, label, parent: goal.parentObjective }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: goal.parentObjective, purpose: label,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  }
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, inputs, remaining, execution) {
      let local = state.epoch === observation.level_epoch ? state : empty(observation.level_epoch);
      if (remaining < 1 || local.rejected || local.tried.length >= 32 || !observation.available_action_refs.includes('ACTION6')) return null;
      let adopted: State | undefined;
      if (learns && !local.model && !retained) {
        const click = await execution?.readPriorClickScene?.((first, original, command) => {
          const model = measureBandGeometry(original, first, inputs);
          if (!model || model.controls.length > 6 || model.probes.length > 4) return null;
          const control = (model.controls as NativeCommand[]).findIndex(candidate => candidate.data.x === command.data.x && candidate.data.y === command.data.y);
          if (control < 0) return null;
          const start = bandQuantities(first, model), next = bandQuantities(rows, model);
          if (!start.length || equal(start, next) || !markersMatch(rows, model, start, next)) return null;
          const matched = senses.filter(sense => equal(next, bandEffect(start, control, sense, model.step)));
          return matched.length === 1 ? { model, start, sense: matched[0]!, control } : null;
        });
        if (!click || click.afterRef !== observation.observation_ref || click.levelEpoch !== observation.level_epoch) return null;
        const { control, ...learned } = click.scene;
        adopted = { ...local, ...learned, tried: [[learned.start, control]], evidence: [click.beforeRef, click.afterRef] };
        local = adopted;
      }
      const known = retained?.epoch === observation.level_epoch && retained.score === observation.levels_completed ? retained : null;
      if (passage?.epoch === observation.level_epoch && known) {
        return offerPassage(observation, rows, known, remaining, execution?.reasoningMode ?? 'assimilation', execution?.signal);
      }
      const model = local.model ?? measureBandGeometry(observation, rows, inputs);
      if (known && !local.model) {
        const layout = measurePassage(rows);
        if (layout && (!model || layout.markers.length > 1 || layout.depths)) {
          return offerPassage(observation, rows, known, remaining, execution?.reasoningMode ?? 'assimilation', execution?.signal, layout);
        }
      }
      if (!model) return null;
      const expanded = model.controls.length > 6 || model.probes.length > 4;
      const previous = expanded ? known : null;
      if (expanded && !previous) return null;
      const current = bandQuantities(rows, model);
      if (!current.length || Object.entries<number>(model.targets).every(([i, value]) => current[Number(i)] === value)) return null;
      if (expanded && !supportsExpandedTransfer(current, model.step)) return null;
      const start = local.start.length ? local.start : current;
      if (!markersMatch(rows, model, start, current)) return null;
      const sense = local.sense ?? previous?.sense;
      const path = sense ? findBandPath(current, model.targets, sense, model.step, local.blocked, Math.min(remaining, 24)) : [];
      const trial = (model.controls as NativeCommand[]).findIndex((_, i) => !local.tried.some(([before, index]) => i === index && equal(current, before)));
      const mode = execution?.reasoningMode ?? (path.length ? 'solving' : 'exploration');
      const facts = { routeSupported: path.length > 0, eligibleProbe: trial >= 0, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = decision?.result;
      if (!decision || (strategy !== 'P07' && strategy !== 'P05')) return null;
      const control = strategy === 'P07' ? path[0] : trial;
      if (control === undefined || control < 0) return null;
      const command = model.controls[control] as NativeCommand;
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...local.evidence.slice(-4)];
      if (previous && !local.sense) evidence.push(...previous.refs.filter(value => !evidence.includes(value)));
      const label = strategy === 'P07' ? bandAlignmentStrategies.align_bands_by_transfer : bandAlignmentStrategies.measure_transfer_direction;
      const objective = 'G_official_completion';
      const goal = { kind: 'align_band_markers', scope: ref.split(':revision:', 1)[0]!,
        subjects: Object.keys(model.targets), parentObjective: objective, satisfactionContract: 'observe_official_progress_after_marker_alignment' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `band-alignment:${need.id}`, actions = [command];
      const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, [command.data.x!, command.data.y!], { reason: label, evidence });
      const expected = sense ? bandEffect(current, control, sense, model.step) : null;
      const route: TransferLeg[] = [{ current, control, expected }];
      const steps = [{ action: command, point_binding: witness, expected_after: expected }];
      if (strategy === 'P07' && sense && expected) {
        let quantities = expected;
        for (const control of path.slice(1, Math.min(maximumCommittedActions, remaining, 32 - local.tried.length))) {
          const action = model.controls[control] as NativeCommand;
          const point_binding = await ObservedInputDomain.makeLocusWitness(observation, rows, [action.data.x!, action.data.y!], { reason: label, evidence });
          const expected = bandEffect(quantities, control, sense, model.step);
          if (equal(quantities, expected)) break;
          route.push({ current: quantities, control, expected });
          steps.push({ action, point_binding, expected_after: expected });
          actions.push(action);
          quantities = expected;
        }
      }
      const targets = Object.entries<number>(model.targets).map(([band, amount]) => ({ band: Number(band), amount }));
      return { status: 'proposed', kind: family, actions, model, current, start, control, expected, needId: need.id,
        ...(route.length > 1 ? { route } : {}), ...(adopted ? { adopted } : {}), steps: steps.map((step, index) => {
          const leg = route[index]!;
          const transfer = leg.expected && bandChange(leg.current, leg.expected, model.axis);
          const projected = strategy === 'P07' && transfer;
          const remainingMoves = path.length - index;
          const purpose = leg.expected && fillProgress(leg.current, leg.expected, targets, 'band', 'needed to match the reference height');
          let followingQuantities = leg.expected;
          const following = sense && followingQuantities ? path.slice(index + 1).map(control =>
            followingQuantities = bandEffect(followingQuantities!, control, sense, model.step)) : [];
          const choice = bandAlignmentChoice({ kind: projected ? 'transfer' : 'probe', known: !!sense, before: leg.current,
            area: 'band', axis: model.axis, control: [step.action.data.x!, step.action.data.y!], centers: simpleBandCenters(model),
            connected: [Math.floor(leg.control / 2), Math.floor(leg.control / 2) + 1],
            projected: leg.expected, targets, targetPurpose: 'alignment',
            markerInks: (model.markers as { color: number }[]).map(marker => marker.color),
            followingUse: bandAlignmentFollowingUse(leg.current, leg.expected, following, targets),
            routeLength: Math.max(0, remainingMoves), measuredLimits: local.blocked, markerCount: targets.length }, evidence);
          return { ...step, resolutionExplanation: projected ? {
            choice,
            why: `${purpose || 'Earlier clicks showed how filled length transfers between bands.'} ${remainingMoves === 1
              ? 'This is the last transfer needed to line up the markers.'
              : `This transfer starts the remaining ${remainingMoves} moves that bring every moving marker into line.`}`,
            expected: `Look for a transfer of ${transfer}. Compare the moving markers with their fixed references.`,
          } : {
            choice,
            why: 'The control is beside two bands and its effect in this arrangement is still untested. The two bands give SIC a way to tell which direction the material moves.',
            expected: 'Compare the filled length of both bands and watch whether their markers move with the transfer.',
          } };
        }),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Bring the moving markers into alignment with the fixed markers', mode,
          situation: label, agenda: [], evidence, triggerCard: decision.receipt.workflow,
          addressedRegion: model.boxes[control], subjects: model.markers.flatMap((marker: { reference: NativeBox; mobile: NativeBox }) =>
            [marker.reference, marker.mobile]).slice(0, 6), ...(strategy === 'P07' ? { distance: path.length } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${objective}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent: objective }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : proposal.binding?.level_epoch === observation.level_epoch && (proposal.passage
          ? samePassage(proposal.passage.moves[index - 1]!.next, readPassage(packet.frame_rows, proposal.passage.state.layout))
          : !!proposal.route && equal(bandQuantities(packet.frame_rows, proposal.model), proposal.route[index]!.current)
            && markersMatch(packet.frame_rows, proposal.model, proposal.start, proposal.route[index]!.current));
      return { admitted, reason: admitted ? 'current_band_scope_bound' : 'band_scope_changed' };
    },
    after(proposal, index, before, after, first, second) {
      const scored = after.levels_completed > before.levels_completed;
      // Only a continuing, measured edge can publish here. record() retains
      // the independent closure measurement and any winning frame proof.
      const continuingReturn = () => {
        if (scored || before.level_epoch !== after.level_epoch || before.state !== after.state
          || before.observation_ref === after.observation_ref) return {};
        const explanation = proposal.steps?.[index]?.resolutionExplanation as { choice?: { facts?: BandAlignmentIntent } } | undefined;
        const intent = explanation?.choice?.facts;
        const command = proposal.actions[index];
        if (!intent?.projected || command?.action_ref !== 'ACTION6'
          || intent.control[0] !== command.data.x || intent.control[1] !== command.data.y) return {};
        const geometry = proposal.passage ? { layout: proposal.passage.state.layout } : { model: proposal.model, start: proposal.start };
        const result = measureBandAlignmentReturn(intent, geometry, first, second, before.observation_ref, after.observation_ref);
        if (!result?.after || !equal(intent.projected, result.after.quantities)
          || ![result.before, result.after].every(reading => reading.markers.every(marker => marker.visible && marker.referenceVisible))
          || intent.projectedCarried && !equal(intent.projectedCarried, result.after.markers.map(marker => marker.band))
          || !readBandAlignmentReturn(result, before.observation_ref, after.observation_ref)) return {};
        return { resolutionObservation: result };
      };
      if (proposal.passage) {
        const { moves, state: local } = proposal.passage, move = moves[index]!;
        const matched = !scored && samePassage(move.next, readPassage(second, local.layout));
        return { ...(matched && index + 1 < moves.length ? continuingReturn() : {}),
          matched: scored || matched, seal_prefix: scored || !matched || index + 1 >= moves.length, reason: scored ? 'official_boundary'
          : !matched ? 'band_passage_prediction_contradicted' : local.layout.controls[move.index]!.kind === 'door'
            ? 'marker_transfer_preserved_quantities' : 'observed_band_return',
          ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
      }
      const expected = proposal.route?.[index]?.expected ?? proposal.expected;
      const matched = !scored && expected ? equal(bandQuantities(second, proposal.model), expected) : null;
      return { ...(matched && index + 1 < proposal.actions.length ? continuingReturn() : {}),
        matched, seal_prefix: !matched || index + 1 >= proposal.actions.length,
        reason: scored ? 'official_boundary' : matched === false ? 'band_transfer_contradicted' : 'observed_band_return',
        ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
    },
    record(before, after, _command, first, second, proposal, index, frames) {
      const explanation = proposal.steps?.[index]?.resolutionExplanation as { choice?: { facts?: BandAlignmentIntent } } | undefined;
      const intent = explanation?.choice?.facts;
      const geometry = proposal.passage ? { layout: proposal.passage.state.layout } : { model: proposal.model, start: proposal.start };
      const completion = after.levels_completed > before.levels_completed ? { level: before.levels_completed + 1 } : undefined;
      let resolutionObservation = intent && measureBandAlignmentReturn(intent, geometry, first,
        completion || before.level_epoch !== after.level_epoch || before.state !== after.state ? null : second,
        before.observation_ref, after.observation_ref, completion);
      const focus = !completion && resolutionObservation?.after ? bandAlignmentReturnFocus(geometry, first, second) : [];
      const resolutionAnimation = focus.length ? observedTrackedRegions(frames, second, focus) ?? observedSettledRegions(first, second, focus) : undefined;
      const observed = () => ({ ...(resolutionObservation ? { resolutionObservation } : {}), ...(resolutionAnimation ? { resolutionAnimation } : {}) });
      const complete = (frameIndex: number) => {
        const boundary = firstSceneChange(first, frames);
        const frame = (boundary < 0 || frameIndex < boundary) ? frames[frameIndex] : undefined;
        if (intent && completion && frame) resolutionObservation = measureBandAlignmentReturn(intent, geometry, first, frame,
          before.observation_ref, after.observation_ref, { ...completion, animationFrame: frameIndex + 1 });
      };
      if (proposal.passage) {
        const { state: source, moves } = proposal.passage, move = moves[index]!;
        const local = index > 0 && passage?.epoch === before.level_epoch ? passage : source;
        const current = index > 0 ? moves[index - 1]!.next : proposal.passage.current;
        const ref = after.observation_ref;
        if (after.levels_completed > before.levels_completed) {
          retained = { epoch: after.level_epoch, score: after.levels_completed, sense: local.sense, refs: [...local.refs.slice(-3), ref] };
          const { layout } = local, { view } = layout;
          const bounds = passageBox(view, [0, 0, view.breadth - 1, view.depth - 1]);
          const witness = !passageTargetsAligned(layout, current) && passageTargetsAligned(layout, move.next)
            ? observedCompletionFrame(frames, bounds, frame => samePassage(move.next, readPassage(frame, layout))) : undefined;
          if (witness) complete(witness.frameIndex);
          return { events: [], ...observed(), ...(witness ? { resolutionCompletion: witness, reviewEvidence: layout.markers.length === 1
            ? 'The winning animation shows the transported marker at the reference height in a matching compartment.'
            : `The winning animation shows all ${layout.markers.length} markers at their reference heights in matching compartments.` } : {}) };
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...observed() };
        const returned = readPassage(second, local.layout), matched = samePassage(move.next, returned);
        const opposite = local.sense === 'into_clicked' ? 'away_from_clicked' : 'into_clicked';
        const door = local.layout.controls[move.index]!.kind === 'door';
        const other = !matched && !door ? passageAction(local.layout, current, opposite, move.index) : null;
        const reversed = other !== null && samePassage(other, returned);
        const newConfirmation = matched && door ? swapsMarkers(current, move)
          ? { confirmedSwaps: [...new Set([...(local.confirmedSwaps ?? []), move.index])] }
          : { confirmedDoors: [...new Set([...local.confirmedDoors, move.index])] } : {};
        let refusals = local.refusals ?? [];
        if (returned) refusals = refusals.filter(({ band, occupant, amount }) =>
          returned.carried.indexOf(band) !== occupant || returned.quantities[band]! <= amount);
        if (!door && local.layout.markers.length > 1 && samePassage(current, returned)) {
          const band = move.next.quantities.findIndex((amount, i) => amount > current.quantities[i]!);
          const donor = move.next.quantities.findIndex((amount, i) => amount < current.quantities[i]!);
          if (band >= 0 && donor >= 0) {
            refusals = [...refusals, { band, occupant: current.carried.indexOf(band), amount: current.quantities[band]!,
              donor, supply: current.quantities[donor]!, ref }];
          }
        }
        passage = { ...local, sense: reversed ? opposite : local.sense, refs: [...local.refs.slice(-4), ref], ...newConfirmation,
          ...(refusals.length || local.refusals ? { refusals } : {}),
          blocked: matched || reversed ? local.blocked : [...local.blocked, passageKey(current, move.index)] };
        const steps = matched ? proposal.passage.route?.slice(index + 1) : null;
        if (steps?.length) passage.continuation = { from: move.next, steps };
        else delete passage.continuation;
        if (!returned) return { events: [], ...observed() };
        if (door && matched) return { events: [], ...observed(), reviewEvidence: swapsMarkers(current, move)
          ? 'The markers swapped compartments while the material quantities stayed constant.'
          : 'The marker changed compartments and all material quantities stayed constant.' };
        if (samePassage(current, returned)) return { events: [], ...observed(), reviewEvidence: 'The measured fill lengths stayed the same, and each marker stayed in its compartment.' };
        const transfer = bandChange(current.quantities, returned.quantities, local.layout.view.axis, 'compartment');
        if (!transfer) return { events: [], ...observed() };
        const carried = returned.carried.filter((band, i) => band === current.carried[i] && returned.quantities[band] !== current.quantities[band]);
        const markers = carried.length === 1 ? ' One marker followed the changing fill level.'
          : carried.length > 1 ? ` ${carried.length} markers followed the changing fill levels.` : '';
        const comparison = reversed ? ' The observed transfer went in the opposite direction.'
          : matched ? '' : ' The return differs from the planned quantities or marker positions.';
        return { events: [], ...observed(), reviewEvidence: `The filled lengths show a transfer of ${transfer}.${markers}${comparison}` };
      }
      if (after.levels_completed > before.levels_completed && state.epoch === before.level_epoch
        && state.sense && proposal.expected && state.evidence.length) {
        retained = { epoch: after.level_epoch, score: after.levels_completed, sense: state.sense,
          refs: [...state.evidence.slice(-3), after.observation_ref] };
      }
      const { model } = proposal, { current, control, expected } = proposal.route?.[index] ?? proposal;
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
        if (after.levels_completed > before.levels_completed && expected && bandsAtTargets(expected, model) && !bandsAtTargets(current, model)) {
          const bounds: NativeBox = [0, 0, first[0]!.length - 1, first.length - 1];
          const witness = observedCompletionFrame(frames, bounds, frame => equal(bandQuantities(frame, model), expected)
            && markersMatch(frame, model, proposal.start, expected));
          if (witness) complete(witness.frameIndex);
          if (witness) return { events: [], ...observed(), resolutionCompletion: witness,
            reviewEvidence: 'The winning animation shows the predicted filled lengths, with the moving markers lined up at their fixed references.' };
          return { events: [], ...observed(), reviewEvidence: 'The model projected that this transfer would line up the moving and fixed markers. Their alignment remains unverified in the return.' };
        }
        return { events: [], ...observed() };
      }
      if (state.epoch !== before.level_epoch) {
        state = proposal.adopted ? structuredClone(proposal.adopted) : empty(before.level_epoch);
        state.start = proposal.start;
        state.model = proposal.model;
      }
      const next = bandQuantities(second, model), test: Trial = [current, control];
      state.tried.push(test);
      if (equal(current, next)) {
        state.blocked.push(test);
      } else {
        const rivals = senses.filter(sense => equal(next, bandEffect(current, control, sense, model.step)));
        if (rivals.length === 1 && (!state.sense || rivals[0] === state.sense)) {
          state.sense = rivals[0]!;
          state.evidence.push(after.observation_ref);
        } else state.rejected = true;
      }
      const transfer = bandChange(current, next, model.axis);
      return { events: [], ...observed(), reviewEvidence: transfer ? `The return transferred ${transfer}.${expected && !equal(next, expected)
        ? ' The transfer differs from the projection, so the route needs to be checked again.' : ''}`
        : equal(current, next) ? 'The measured filled lengths of both bands stayed the same.'
          : 'The returned bands did not show the same amount leaving one band and entering another.' };
    },
    state: () => ({ ...state, retained, passage }),
    restore(value: NativeRecord) {
      const { retained: prior, passage: savedPassage, ...local } = value as State & {
        retained?: TransferWitness | null;
        passage?: Omit<PassageState, 'layout'> & { layout: PassageLayout | LegacyPassageLayout } | null;
      };
      state = structuredClone(local);
      retained = structuredClone(prior ?? null);
      passage = null;
      if (savedPassage) {
        const { layout, ...saved } = savedPassage;
        const { marker, targets, ...legacy } = layout as LegacyPassageLayout;
        passage = structuredClone({ ...saved, layout: 'markers' in layout ? layout : { ...legacy, markers: [{ ...marker, targets }] } });
      }
    },
  };
}
