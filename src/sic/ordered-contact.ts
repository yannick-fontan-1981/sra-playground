import { measureRootedLine, physicalRootedLine, projectedRootedLine, rootedLineConfiguration } from '../logos-engine/v6-rooted-line-observation.ts';
import { rootedLineEffect, rootedLineModel } from '../logos-engine/v6-rooted-line-mechanics.ts';
import { planCellPush, witnessedCellPush } from '../logos-engine/v6-rooted-line-revision.ts';
import { pythonEqual as equal } from '../logos-engine/v6-operations.ts';
import { searchPiercingPlans, simulatePiercingModel, measurePiercingGoal } from '../logos-engine/v5-piercing-plan.ts';
import { digest } from '../logos-engine/canonical.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { CompiledModule } from '../logos-engine/ir.ts';
import type { NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { RecoveryPack } from './active-recovery.ts';
import { observedCompletionFrame, observedSettledRegions, observedTrackedRegions } from './completion-evidence.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { sicNeedId } from './need-identity.ts';
import { situationChoiceWorkflow } from './situation-choice-workflow.ts';
import { measureFixedGuides, planOrderedLattice } from './contact-lattice.ts';
import { measureReceivingGuides, type ReceivingGuideLayout } from './receiving-guide-scene.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { observeSupportSelection, supportSelectionAt, type ObservedSupportSelection } from './observed-support-selection.ts';
import { observedPressureRecoveryGroup } from './public-input-exploration.ts';
import { contactChoiceRationale, type ContactChoiceFacts } from './choice-delivery-rationales.ts';
import { crossedContactDisplay, orderedContactChoice, rootedContactDisplay, type OrderedContactDisplay } from './choice-ordered-contact-rationale.ts';
import { contactCenter, crossedContactFocus, receivingOrders, rootedContactFocus, type CoupledContact, type RootedContactPose,
  type WithdrawalLimit } from './ordered-contact-evidence.ts';
import { retainedRouteDependencies, type RetainedRouteDependency } from './retained-route-dependency.ts';
import { measureStockedPiercing, planStockedPiercing, stockedPiercingGeometry, stockedPiercingMoves, stockedPlacementKey,
  type RefusedPiercingStep } from './stocked-piercing.ts';
import { crossedPiercingKey, crossedRailStepSupported, crossedReferenceProgress, observeCrossedStockBoundary, planCrossedPiercing, predictCrossedPiercing,
  readCrossedPiercing, sameCrossedRails,
  type CrossedPiercingLayout, type CrossedPiercingRefusal, type CrossedPiercingStep } from './crossed-piercing.ts';

export const orderedContactId = 'sic_ordered_contact';
export const verifyContactOrderId = 'sic_verify_contact_order';
export const learnContactOrderId = 'sic_learn_contact_order';
type EvidenceRow = NonNullable<ReturnType<typeof rootedLineEffect>>;
type Projection = ReturnType<typeof physicalRootedLine>;
type Configuration = Parameters<typeof projectedRootedLine>[0];
type CrossedScene = NonNullable<ReturnType<typeof readCrossedPiercing>>;
type CrossedPose = CrossedScene['pose'];
type CrossedMemory = { layout: CrossedPiercingLayout; active: number | null; pending: CrossedPiercingStep[]; refusals: CrossedPiercingRefusal[];
  refs: string[]; pose: string; selections?: ObservedSupportSelection[]; withdrawal?: WithdrawalLimit };
type Memory = { epoch: number; tried: string[]; effects: Record<string, EvidenceRow>;
  counterexample: readonly string[]; retained: Configuration | null; refused: boolean; guideRefused?: boolean; receiverLayout?: ReceivingGuideLayout;
  transferableContact: readonly string[]; coupled?: CoupledContact; stockRefusals?: RefusedPiercingStep[]; crossed?: CrossedMemory };
type Plan = { command: NativeCommand; prediction: Projection | null; distance: number | null; configuration: Configuration | null;
  omission?: RetainedRouteDependency };
type ContactProposal = NativeProposal & { route: Plan[]; layout: unknown; strategy: ContactPhase; needId: string;
  receiverLayout?: ReceivingGuideLayout; adoptedEffect?: EvidenceRow; stocked?: true;
  crossed?: { scene: CrossedScene; active: number | null; path: CrossedPiercingStep[]; markings?: (string[] | null)[] } };
const empty: Memory = { epoch: 0, tried: [], effects: {}, counterexample: [], retained: null, refused: false, transferableContact: [] };
const objective = 'G_official_completion';
const maximumReceivingGuidePlacements = 20_000;
export const orderedContactStrategies = {
  learn_command_displacement: 'Measure which part moves when this command is applied',
  compose_axial_guide_release: 'Make the reference order by sliding pieces along a fixed guide',
  order_components_by_contact: 'Test a route that aligns the components with the visible reference order',
  revise_contact_chain: 'Replan using the observed displacement of the contact chain',
  revalidate_contact_composition: 'Test whether the observed contact can construct the current reference order',
  compose_stocked_order: 'Rearrange interchangeable pieces to assemble the visible order',
};
const situations = {
  learn_command_displacement: ['Exploration', 'An available command has no measured effect on the support.'],
  compose_axial_guide_release: ['Solving', 'A fixed guide crosses the playfield. Pieces on it can slide along the guide and leave it at the end.'],
  order_components_by_contact: ['Solving', 'The controls are measured and the visible reference gives an order to reproduce.'],
  revise_contact_chain: ['Exploration', 'The last model missed a displacement that affected several pieces.'],
  revalidate_contact_composition: ['Assimilation', 'An observed contact effect can be tested against the new board and reference order.'],
  compose_stocked_order: ['Solving', 'The reference repeats a material or the available stock has duplicates. The route verifies the whole span and each piece displacement.'],
} as const;
const contactPrimitives = {
  learn_command_displacement: 'P05',
  compose_axial_guide_release: 'P07',
  revise_contact_chain: 'P07',
  revalidate_contact_composition: 'P02',
  order_components_by_contact: 'P07',
  compose_stocked_order: 'P07',
} as const;
type ContactPhase = keyof typeof contactPrimitives;
const phases = Object.keys(contactPrimitives) as ContactPhase[];
const moduleId = 'sic.choose_contact_response';
export const chooseContactResponse = moduleId + '.choose';

export async function contactChoiceModule(): Promise<CompiledModule> {
  const workflows = [situationChoiceWorkflow(chooseContactResponse, phases.map(phase => ({ situation: phase, strategy: phase })))];
  const hash = await digest(workflows);
  return { module_id: moduleId, source_name: 'src/sic/ordered-contact.ts', source_hash: hash, semantic_hash: hash, imports: [], workflows };
}

function contactPhase(value: unknown): value is ContactPhase {
  return typeof value === 'string' && Object.hasOwn(contactPrimitives, value);
}

function measureContactScene(rows: NativeRows, receiverLayout?: ReceivingGuideLayout): ReturnType<typeof measureRootedLine> {
  const scene = receiverLayout ? measureReceivingGuides(rows, receiverLayout) : measureRootedLine(rows) ?? measureReceivingGuides(rows);
  if (!scene) return null;
  // Use the visible reference order so palette values cannot affect search ordering.
  const kinds = new Map((scene.order as string[]).map((type, index) => [type, String(index).padStart(2, '0')]));
  const pieces = new Map((scene.pieces as NativeRecord[]).map(piece => [String(piece.type), piece]));
  const receivingGuides = (scene.receivingGuides as NonNullable<ReturnType<typeof measureReceivingGuides>>['receivingGuides'] | undefined)?.map(guide =>
    ({ ...guide, order: guide.order.map(type => kinds.get(type)!) }));
  return { ...scene, ...(receivingGuides ? { receivingGuides } : {}), order: [...kinds.values()], pieces: [...kinds].map(([type, rank]) =>
    ({ ...pieces.get(type), id: 'material:' + rank, type: rank })) };
}

function contactGeometry(rows: NativeRows, receiverLayout?: ReceivingGuideLayout, stocked?: boolean): ReturnType<typeof measureRootedLine> {
  if (!stocked) return measureContactScene(rows, receiverLayout);
  const scene = measureStockedPiercing(rows);
  return scene ? stockedPiercingGeometry(scene, scene.placement) : null;
}

function crossedOutcome(crossed: NonNullable<ContactProposal['crossed']>, rows: NativeRows, index: number) {
  const { scene, path } = crossed;
  const next = readCrossedPiercing(rows, scene.layout.stride, scene.layout);
  const expected = path[index];
  const beforeMarkings = index > 0 ? crossed.markings?.[index - 1] ?? scene.tints : scene.tints;
  const expectedMarkings = crossed.markings?.[index];
  const focusChanged = next?.tints.every((ink, i) => ink !== beforeMarkings[i]) ?? false;
  const matched = !expected ? null : !!next && crossedPiercingKey(next.pose) === crossedPiercingKey(expected.pose)
    && (expected.select ? expectedMarkings ? equal(next.tints, expectedMarkings) : focusChanged : equal(next.tints, beforeMarkings));
  const railsChanged = !!next && !sameCrossedRails(scene.layout, next.layout);
  const nextLegSupported = !!next && crossedRailStepSupported(next.layout, next.pose, path[index + 1]);
  return { next, matched, focusChanged, railsChanged, nextLegSupported };
}

function movedPieces(before: Projection, after: Projection) {
  const placement = ([id, bounds]: [string, NativeBox]) => `${id.split(':', 2).join(':')}:${bounds.join(',')}`;
  const occupied = new Set((before.pieces as [string, NativeBox][]).map(placement));
  return (after.pieces as [string, NativeBox][]).filter(piece => !occupied.has(placement(piece))).length;
}

const lineUnit = ({ root }: Projection) => root[3] - root[1] - 1;
const rootedPose = (p: Projection): RootedContactPose => ({ root: p.root as NativeBox, tip: p.tip, pieces: p.pieces });

function rootedReference(observed: ReturnType<typeof measureRootedLine>): NativeBox | null {
  return Array.isArray(observed?.reference_root) ? observed.reference_root as unknown as NativeBox : null;
}

function rootChange(first: Projection, next: Projection, unit: number) {
  const lift = next.root[1] - first.root[1], reach = next.tip - next.root[2] - (first.tip - first.root[2]);
  const displacement = lift || reach;
  if (!displacement) return 'keep the support in place';
  const distance = Math.abs(displacement) === unit + 2 ? 'one guide position' : `${Math.abs(displacement)} board pixels`;
  return lift ? `shift the support ${lift < 0 ? 'up' : 'down'} by ${distance}`
    : `${reach > 0 ? 'extend' : 'withdraw'} the support by ${distance}`;
}

function pieceChange(count: number) {
  return count === 1 ? 'at least one piece takes a new position' : count ? `at least ${count} pieces take new positions` : 'the measured arrangement stays in place';
}

function matchingRootedPrefix(projection: Projection, order: readonly string[]) {
  const root = projection.root as NativeBox;
  const band = Math.floor((root[1] + root[3]) / 2);
  const loaded = (projection.pieces as [string, NativeBox][]).filter(([, [left, top, right, bottom]]) =>
    left <= projection.tip && right >= root[2] && top <= band && band <= bottom)
    .sort(([, first], [, second]) => first[0] - second[0]);
  const mismatch = order.findIndex((kind, index) => loaded[index]?.[0].split(':')[1] !== kind);
  return mismatch === -1 ? order.length : mismatch;
}

function rootedReason(phase: ContactPhase, step: Plan, previous: Projection, unit: number, evidence: string[],
  counterexample: readonly string[], index: number, receivers: boolean, order: readonly string[]) {
  if (!step.prediction) return { why: 'This direction has no measured effect on the visible support. Testing it shows whether the support shifts along its guide or changes reach.',
    expected: 'Compare the support position, its tip and the nearby pieces after the command.', evidence };
  const shift = rootChange(previous, step.prediction, unit), pieces = pieceChange(movedPieces(previous, step.prediction));
  const approach = phase === 'compose_axial_guide_release' ? receivers ? 'Place the pieces on their receiving guides in the reference order.'
    : 'Use the fixed guide to leave the pieces in the reference order.'
    : phase === 'revise_contact_chain' ? 'Account for the earlier contact that moved several pieces together.'
    : phase === 'revalidate_contact_composition' ? 'Reuse the contact effect measured earlier and check the new arrangement.'
    : phase === 'compose_stocked_order' ? 'Use interchangeable pieces to build the reference order.'
    : 'Use the measured commands to build the reference order.';
  const prefix = !receivers && order.length ? matchingRootedPrefix(step.prediction, order) - matchingRootedPrefix(previous, order) : 0;
  const effect = prefix > 0 ? ' This adds to the matching start of the reference order.'
    : prefix < 0 ? ' This clears part of the current arrangement so the rest of the route can rebuild it.' : '';
  return {
    why: `${approach} This step can ${shift}.${effect} ${step.distance === 1 ? 'This is the last projected command.' : `The route has ${step.distance} projected commands left.`}`,
    expected: `The command should ${shift}. Check that ${pieces}, as projected.`,
    evidence,
    ...(index === 0 && phase === 'revise_contact_chain' && counterexample.length ? { revision: {
      observationRef: counterexample.at(-1), explanation: 'A previous return showed that contact shifts a chain of pieces together. The new route accounts for that displacement.',
    } } : {}),
  };
}

function crossedSupportName(layout: CrossedPiercingLayout, active: number) {
  return layout.shafts[active]!.axis === 0 ? 'horizontal support' : 'vertical support';
}

function crossedCell(layout: CrossedPiercingLayout, column: number, row: number): NativeBox {
  const { origin: [left, top], stride } = layout, x = left + column * stride, y = top + row * stride;
  return [x, y, x + stride - 1, y + stride - 1];
}

function crossedSupportCell(layout: CrossedPiercingLayout, pose: CrossedPose, index: number, tip = false) {
  const { line, reach } = pose.heads[index]!, length = tip ? reach : 0;
  return layout.shafts[index]!.axis === 0 ? crossedCell(layout, length, line) : crossedCell(layout, line, length);
}

const crossedLocation = ([l, t, r, b]: NativeBox) => boardPixelLocation(Math.floor((l + r) / 2), Math.floor((t + b) / 2));

function crossedPieceSites(layout: CrossedPiercingLayout, previous: CrossedPose, next: CrossedPose) {
  const prior = new Set(previous.cubes.map(({ at, type }) => `${at}:${type}`));
  return next.cubes.filter(({ at, type }) => !prior.has(`${at}:${type}`))
    .map(({ at }) => crossedCell(layout, at % layout.width, Math.floor(at / layout.width)));
}

export function projectedCrossedContact(layout: CrossedPiercingLayout, path: readonly CrossedPiercingStep[], index: number,
  includeMotion = true) {
  for (let n = index + 1; n < path.length; n++) {
    const leg = path[n]!;
    if (leg.select) continue;
    const from = path[n - 1]!;
    if (!crossedPieceSites(layout, from.pose, leg.pose).length) continue;
    const projected = crossedContactDisplay(layout, from.pose, leg.pose, from.active, leg.active, null, null, [], []);
    // A later leg can reverse an intervening extension. Its origin belongs
    // to n - 1, even when its endpoint coincides with the current endpoint.
    return { after: n - index, support: projected.after![leg.active]!, landing: projected.landings[0]!.point,
      ...(includeMotion ? { motion: { before: projected.before[leg.active]!, command: leg.action } } : {}) };
  }
  return null;
}

function crossedMovement(layout: CrossedPiercingLayout, previous: CrossedPose, step: CrossedPiercingStep) {
  const { active, pose } = step, from = previous.heads[active]!, to = pose.heads[active]!;
  const support = crossedSupportName(layout, active), guide = crossedLocation(crossedSupportCell(layout, pose, active));
  const tip = crossedLocation(crossedSupportCell(layout, pose, active, true));
  const change = from.line !== to.line ? `shift the ${support} along its guide to ${guide}`
    : to.reach > from.reach ? `extend the ${support} to ${tip}` : `withdraw the ${support} to ${tip}`;
  const moved = crossedPieceSites(layout, previous, pose).map(crossedLocation);
  return { support, change, guide, tip, moved };
}

function describeCrossedPieces(moved: readonly string[]) {
  return moved.length === 0 ? 'The pieces kept their positions.'
    : moved.length === 1 ? `A piece occupies a new position at ${moved[0]}.`
      : `${moved.length} piece positions changed, including ${moved[0]} and ${moved[1]}.`;
}

function nextCrossedContact(layout: CrossedPiercingLayout, path: readonly CrossedPiercingStep[], index: number) {
  for (let next = index + 1; next < path.length; next++) {
    const step = path[next]!;
    if (step.select) continue;
    const movement = crossedMovement(layout, path[next - 1]!.pose, step);
    if (movement.moved.length) {
      const commands = next - index;
      return `After this step, the next projected piece movement takes ${commands} more ${commands === 1 ? 'command' : 'commands'}. The route will ${movement.change} and expects a piece at ${movement.moved[0]}.`;
    }
  }
  return 'This step positions the support for the remaining reference-order route.';
}

function crossedReason(scene: CrossedScene, path: readonly CrossedPiercingStep[], index: number,
  evidence: string[], retainedSelection: boolean) {
  const step = path[index], prior = path[index - 1]?.pose ?? scene.pose, remaining = path.length - index;
  if (!step) return { why: 'Either support could respond to the direction. This command has a feasible landing for at least one support, so a visible movement can identify which one is active.',
    expected: 'Check which of the two supports changes position or reach.', evidence };
  const { support, change, tip, moved } = crossedMovement(scene.layout, prior, step);
  const finish = `This is part of a route with ${remaining} ${remaining === 1 ? 'command' : 'commands'} remaining, including this one.`;
  if (step.select) return { why: `The next part of the route needs the ${support}. ${retainedSelection
    ? 'The same selection and highlighting change were measured earlier.' : 'The matching selector marks it as the next control to test.'}`,
    expected: 'Check that both support marks change while the supports and pieces stay in place.', evidence };
  const before = crossedReferenceProgress(scene.layout, prior), after = crossedReferenceProgress(scene.layout, step.pose);
  const gain = after.findIndex(({ matched }, index) => matched > before[index]!.matched);
  const clears = after.some(({ matched }, index) => matched < before[index]!.matched);
  const placements = moved.length ? ` The route expects ${moved.length === 1 ? 'a piece' : 'pieces'} at ${moved.slice(0, 2).join(' and ')}.` : '';
  return { why: `The route uses this command to ${change}.${placements} ${gain >= 0
    ? `The ${crossedSupportName(scene.layout, gain)} now projects ${after[gain]!.matched} of its ${after[gain]!.total} reference pieces in order from its base.`
    : clears ? 'It temporarily moves a piece out of an already matched position so the later steps can build both orders.'
      : nextCrossedContact(scene.layout, path, index)} ${finish}`,
    expected: `Check that the tip reaches ${tip}. ${moved.length ? `Look for a piece at ${moved[0]}.` : 'The pieces should stay in place.'}`, evidence };
}

function crossedMovementEvidence(layout: CrossedPiercingLayout, previous: CrossedPose, after: CrossedPose,
  active: number, rows: NativeRows, frames: readonly NativeRows[]) {
  const support = crossedSupportName(layout, active);
  const focus = [
    { label: `Earlier ${support} tip`, box: crossedSupportCell(layout, previous, active, true) },
    { label: `Returned ${support} tip`, box: crossedSupportCell(layout, after, active, true) },
    ...crossedPieceSites(layout, previous, after).map(box => ({ label: 'Observed piece position', box })),
    ...crossedPieceSites(layout, after, previous).map(box => ({ label: 'Earlier piece position', box })),
  ];
  const proof = observedTrackedRegions(frames, rows, focus);
  return proof ? { resolutionAnimation: proof } : {};
}

function crossedIdentification(scene: CrossedScene, previous: CrossedPose, next: CrossedPose, active: number,
  rows: NativeRows, frames: readonly NativeRows[]) {
  const { layout } = scene;
  const focus = layout.shafts.flatMap((_, index) => {
    const name = crossedSupportName(layout, index), from = crossedSupportCell(layout, previous, index, true);
    const to = crossedSupportCell(layout, next, index, true);
    return index === active ? [{ label: `Earlier ${name} tip`, box: from }, { label: `Returned ${name} tip`, box: to }]
      : [{ label: `Stationary ${name} tip`, box: to }];
  });
  const from = crossedLocation(crossedSupportCell(layout, previous, active, true));
  const to = crossedLocation(crossedSupportCell(layout, next, active, true));
  const stationary = layout.shafts.findIndex((_, index) => index !== active);
  const still = crossedLocation(crossedSupportCell(layout, next, stationary, true));
  const observed = `The ${crossedSupportName(layout, active)} tip moved from ${from} to ${to}. The ${crossedSupportName(layout, stationary)} tip stayed at ${still}. SIC can now use the ${crossedSupportName(layout, active)} as the active one.`;
  const proof = observedTrackedRegions(frames, rows, focus);
  return { reviewEvidence: observed, resolutionFinding: { verdict: 'supported' as const, observed },
    ...(proof ? { resolutionAnimation: proof } : {}) };
}

function crossedCompletion(scene: CrossedScene, frames: readonly NativeRows[]) {
  const { origin: [left, top], stride, width, height, shafts } = scene.layout;
  const field: NativeBox = [left, top, left + width * stride - 1, top + height * stride - 1];
  const margin = stride / 2 - 1;
  const references: NativeBox[] = shafts.map(({ select: [x, y], targets }) =>
    [x - margin, y - margin, x - margin + (targets.length + 1) * stride - 1, y - margin + stride - 1]);
  const bounds = encloseReturnRegions(field, references);
  const proof = observedCompletionFrame(frames, bounds, frame => {
    const read = readCrossedPiercing(frame, stride, scene.layout);
    return !!read && crossedReferenceProgress(read.layout, read.pose).every(({ matched, total }) => matched === total);
  });
  return proof ? { resolutionCompletion: proof,
    reviewEvidence: 'Both supports display the piece order shown in their references in the same animation frame.' } : undefined;
}

function rootedCompletion(first: NonNullable<ReturnType<typeof measureRootedLine>>, leg: Plan, proposal: ContactProposal,
  frames: readonly NativeRows[]) {
  if (leg.distance !== 1 || !leg.prediction) return undefined;
  const targets = (leg.prediction.pieces as [string, NativeBox][]).map(([, region]) => region);
  const before = (first.pieces as { bbox: NativeBox }[]).map(({ bbox }) => bbox);
  const bounds = encloseReturnRegions(first.root as NativeBox, [...before, ...targets,
    ...(Array.isArray(first.reference_root) ? [first.reference_root as unknown as NativeBox] : [])]);
  const proof = observedCompletionFrame(frames, bounds, frame => {
    const observed = contactGeometry(frame, proposal.receiverLayout, proposal.stocked);
    return !!observed && observed.layout === proposal.layout && equal(physicalRootedLine(observed), leg.prediction);
  });
  return proof ? { resolutionCompletion: proof, reviewEvidence: 'The support and pieces match the final arrangement projected to reproduce the reference order.' } : undefined;
}

export function createSicVerifyContactOrder(policy: Parameters<typeof rootedLineModel>[0], limits: RecoveryPack,
  family = verifyContactOrderId): NativeFamily<ContactProposal> {
  const learns = family === learnContactOrderId;
  const clarify = family === verifyContactOrderId;
  const explainChoice = (facts: ContactChoiceFacts, display: OrderedContactDisplay, evidence: readonly string[]) =>
    family === verifyContactOrderId ? orderedContactChoice(facts, display, evidence) : contactChoiceRationale(facts, evidence);
  let memory: Memory = structuredClone(empty);
  let decide: NativeProgramHandle | undefined;
  function current(epoch: number): Memory {
    return memory.epoch === epoch ? memory : { ...structuredClone(empty), epoch, effects: memory.effects,
      transferableContact: memory.transferableContact, ...(memory.coupled ? { coupled: memory.coupled } : {}) };
  }
  function changedLevel(before: NativeObservation, after: NativeObservation) {
    return before.level_epoch !== after.level_epoch || before.levels_completed !== after.levels_completed || before.state !== after.state;
  }
  async function offerCrossed(observation: NativeObservation, rows: NativeRows, inputs: readonly NativeCommand[],
    remaining: number, previous: Memory, execution?: NativeExecution): Promise<ContactProposal | null> {
    if (learns || previous.refused || !observation.available_action_refs.includes('ACTION6')) return null;
    const effects = Object.values(previous.effects);
    const latticeEffects = effects.map(({ action_ref, extent_delta, root_translation }) => ({ action_ref, extent_delta, root_translation }));
    const steps = new Set(effects.flatMap(effect => [effect.extent_delta, ...effect.root_translation]).filter(value => value !== 0).map(Math.abs));
    if (steps.size !== 1) return null;
    const stride = [...steps][0]!, local = previous.crossed, scene = readCrossedPiercing(rows, stride, local?.layout);
    if (!scene) return null;
    const available = new Map(inputs.filter(input => !Object.keys(input.data).length).map(input => [input.action_ref, input]));
    const directions = stockedPiercingMoves({ stride }, latticeEffects).filter(move => available.has(move.action))
      .map(({ action, dx, dy }) => ({ action, vector: [dx, dy] as NativePoint })).sort((a,b) => a.action.localeCompare(b.action));
    if (directions.length < 2) return null;
    const ref = observation.observation_ref, pose = crossedPiercingKey(scene.pose);
    const active = local?.active ?? null;
    const phase = active === null ? 'learn_command_displacement' : 'compose_stocked_order';
    const facts = { learn_command_displacement: active === null, compose_stocked_order: active !== null,
      compose_axial_guide_release: false, revise_contact_chain: false, revalidate_contact_composition: false, order_components_by_contact: false,
      mode: execution?.reasoningMode ?? 'exploration' };
    const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
    if (decision?.result !== phase) return null;
    const selections = local?.pose === pose && local.refs.at(-1) === ref ? local.selections ?? [] : [];
    const proof: [string, ...string[]] = [ref, ...new Set([...effects.flatMap(effect => effect.evidence_refs as string[]),
      ...(local?.refs ?? []), ...selections.flatMap(effect => effect.refs)].filter(item => item !== ref))];
    const shouldStop = () => !!execution?.signal?.aborted || (execution?.now ?? performance.now.bind(performance))() >= (execution?.deadlineMs ?? Infinity);
    const path = active === null ? [] : local?.pose === pose && local.pending.length
      && crossedRailStepSupported(scene.layout, scene.pose, local.pending[0]) ? local.pending
      : planCrossedPiercing(scene.layout, scene.pose, active, directions,
        Math.min(limits.maxDepth, remaining, execution?.remainingLevelActions ?? remaining), shouldStop, local?.refusals) ?? [];
    const probe = active === null ? directions.find(({ action, vector }) => !previous.tried.includes(action)
      && scene.pose.heads.some((_head, i) => predictCrossedPiercing(scene.layout, scene.pose, i, vector))) : null;
    const first = path[0];
    const omissions=active===null?[]:retainedRouteDependencies(
      [{pose:scene.pose,active},...path.map(leg=>({pose:leg.pose,active:leg.active}))],path,
      (state,leg)=>{if(leg.select)return {...state,active:leg.active};const vector=directions.find(move=>move.action===leg.action)?.vector;
        const pose=vector&&predictCrossedPiercing(scene.layout,state.pose,state.active,vector);return pose?{pose,active:state.active}:null;},
      state=>crossedReferenceProgress(scene.layout,state.pose).every(item=>item.matched===item.total));
    if (shouldStop() || !first && !probe) return null;
    const legs: CrossedPiercingStep[] = [], markings: (string[] | null)[] = [];
    let expectedActive = active, expectedMarkings = scene.tints;
    for (const step of path.slice(0, Math.min(maximumCommittedActions, remaining))) {
      const selected = step.select && expectedActive !== null
        ? supportSelectionAt(selections, expectedActive, step.active, step.action, step.select, expectedMarkings, rows, ref) : null;
      if (step.select && !selected) {
        // A first selection remains a single, sealed experiment.
        if (!legs.length) { legs.push(step); markings.push(null); }
        break;
      }
      if (selected) expectedMarkings = selected.after;
      legs.push(step); markings.push([...expectedMarkings]); expectedActive = step.active;
    }
    const actions = probe ? [available.get(probe.action)!] : legs.map(step => step.select
      ? { action_ref: step.action, data: { x: step.select[0], y: step.select[1] } } : available.get(step.action)!);
    const loci = await Promise.all(legs.map(step => step.select ? ObservedInputDomain.makeLocusWitness(observation, rows, step.select,
      { reason: 'Select the support paired with this reference', evidence: proof }) : undefined));
    if (actions.some(action => !action)) return null;
    const goal = { kind: active === null ? 'measure_control_effect' : 'achieve_observed_reference_order',
      scope: ref.split(':revision:', 1)[0]!, subjects: scene.layout.shafts.map(shaft => shaft.select.join(',')),
      parentObjective: objective, satisfactionContract: active === null ? 'observe_displacement_in_public_return' : 'observe_game_advance_after_alignment' };
    const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence: proof };
    const id = 'contact:' + need.id, strategy = contactPrimitives[phase];
    const situation = active === null ? 'Check which support responds to the directional command'
      : first?.select ? 'Select the other support and verify which one is active'
        : 'Assemble both reference orders and verify the supports and cubes after each movement';
    const box = ([x,y]: NativePoint) => [x, y, x + stride - 1, y + stride - 1];
    const withdrawal = local?.withdrawal;
    const crossedDisplay = (i: number): OrderedContactDisplay => {
      const display = crossedContactDisplay(scene.layout, path[i - 1]?.pose ?? scene.pose, path[i]?.pose ?? null,
        path[i - 1]?.active ?? active, path[i]?.active ?? null, path[i]?.select ?? null, path.length ? path.length - i : null,
        probe ? scene.pose.heads.flatMap((_head, index) => predictCrossedPiercing(scene.layout, scene.pose, index, probe.vector) ? [index] : []) : [],
        probe ? directions.filter(({ action, vector }) => !previous.tried.includes(action)
          && scene.pose.heads.some((_head, index) => predictCrossedPiercing(scene.layout, scene.pose, index, vector))).map(move => move.action) : []);
      const step = path[i];
      const explainsContact = !!step && !step.select && equal(
        crossedReferenceProgress(scene.layout, path[i - 1]?.pose ?? scene.pose), crossedReferenceProgress(scene.layout, step.pose));
      const later = projectedCrossedContact(scene.layout, path, i, explainsContact);
      // before() checks a retained step against the then-current links.
      // No statement here assumes that a new rail change has already occurred.
      const crosses = i > 0 && step && !step.select
        && path[i - 1]!.pose.heads[step.active]!.line !== step.pose.heads[step.active]!.line;
      return { ...display, ...(later ? { later } : {}),
        ...(crosses ? { crossesLink: true as const } : {}),
        ...(i === 0 && withdrawal && local?.pose === pose && withdrawal.refs[1] === ref && scene.layout.innerStockOnly
          ? { withdrawal } : {}) };
    };
    return { status: 'proposed', kind: family, strategy: phase, layout: null, needId: need.id, actions,
      route: actions.map(command => ({ command, prediction: null, configuration: null, distance: path.length || null })),
      crossed: { scene, active, path, markings }, steps: actions.map((action, i) => ({ action, expected_after: legs[i]?.pose ?? null,
        resolutionExplanation: { ...crossedReason(scene, path, i, proof, !!markings[i]),
          ...(clarify ? { boardFocus: crossedContactFocus(rows, scene.layout, path[i - 1]?.pose ?? scene.pose, path[i]?.pose ?? null) } : {}),
          choice: explainChoice({ phase, command: action.action_ref, index: i, remaining: path.length || null,
            order: scene.layout.shafts.flatMap(shaft=>shaft.targets.map(String)), measured: effects.map(effect=>String(effect.action_ref)),
            prefixBefore:0,prefixAfter:0,predicted:!!path[i],moved:0,rootBefore:[],reachBefore:0,guides:0,receivers:false,
            counterexample:previous.counterexample,transferred:previous.transferableContact,probeOrder:directions.map(item=>item.action),rejectedPhases:[],
            ...(omissions[i]?{omission:omissions[i]}:{}),
            crossed: { axis: scene.layout.shafts[path[i]?.active ?? active ?? 0]!.axis, select:!!path[i]?.select,knownSelection:!!markings[i],active,
              possible: probe ? scene.pose.heads.filter((_head,n)=>predictCrossedPiercing(scene.layout,scene.pose,n,probe.vector)).length:1,
              progressBefore:crossedReferenceProgress(scene.layout,path[i-1]?.pose??scene.pose),
              progressAfter:crossedReferenceProgress(scene.layout,path[i]?.pose??scene.pose),
              ...(() => { const next=path.findIndex((leg,n)=>n>i&&!leg.select&&crossedPieceSites(scene.layout,path[n-1]!.pose,leg.pose).length>0);
                return next<0?{}:{nextContact:{after:next-i,moved:crossedPieceSites(scene.layout,path[next-1]!.pose,path[next]!.pose).length,
                  axis:scene.layout.shafts[path[next]!.active]!.axis}}; })() } },
          crossedDisplay(i), proof) },
        ...(loci[i] ? { point_binding: loci[i] } : {}) })),
      binding: { observation_ref: ref, level_epoch: observation.level_epoch },
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
        instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: { ...facts, phase } },
      sicSituationCard: { strategy, mode: active === null ? 'Exploration' : 'Solving', need: active === null ? 'Understand a command' : 'Reproduce both visible orders',
        situation, agenda: [], triggerCard: decision.receipt.workflow, evidence: proof, distance: path.length || null,
        motifs: scene.handles.map(box), ...(active === null ? {} : { controlledPiece: box(scene.handles[active]!) }) },
      question: { reason: situation, hypothesis_refs: proof }, route_refs: proof,
      compositions: [{ id, observed: false, open_question: situation, relations: [`contributes_to:${objective}`] }],
      sicLocalDecision: { strategy, objective: { id, label: situation, parent: objective }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective, purpose: situation,
        preconditions: {}, preserve_refs: [], evidence: proof, actions, outcome_guard: { path: ['value'], contains: id } } };
  }

  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseContactResponse, {}, await contactChoiceModule());
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedPressureRecoveryGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (remaining < 1 || !policy) return null;
      const local = memory.crossed;
      if (learns || memory.epoch !== observation.level_epoch || !local?.pending.length || local.active === null
        || local.refs.at(-1) !== observation.observation_ref || !local.selections?.length) return null;
      const scene = readCrossedPiercing(rows, local.layout.stride, local.layout);
      if (!scene || crossedPiercingKey(scene.pose) !== local.pose
        || !local.selections.some(effect => effect.to === local.active && equal(effect.after, scene.tints))) return null;
      const proposal = await offerCrossed(observation, rows, inputs, remaining, memory, execution);
      // An unknown selector remains an ordinary experiment; only an acquired
      // current role with an unspent route precedes unrelated preparations.
      return proposal?.crossed?.path.length && proposal.crossed.markings?.[0] ? proposal : null;
    },
    async propose(observation, rows, inputs, remaining, execution) {
      if (remaining < 1 || !policy) return null;
      let retainedMemory = current(observation.level_epoch);
      const fixedScene = measureContactScene(rows, retainedMemory.receiverLayout);
      const stock = fixedScene ? null : measureStockedPiercing(rows);
      const scene = fixedScene ?? (stock && stockedPiercingGeometry(stock, stock.placement));
      if (!scene) return offerCrossed(observation, rows, inputs, remaining, retainedMemory, execution);
      let adoptedEffect: EvidenceRow | null = null;
      if (learns && memory.epoch !== observation.level_epoch) {
        const prior = execution?.readPriorDirectionalScene?.(rows => contactGeometry(rows, retainedMemory.receiverLayout, !!stock));
        if (!prior || prior.afterRef !== observation.observation_ref || prior.levelEpoch !== observation.level_epoch) return null;
        adoptedEffect = rootedLineEffect(prior.command, prior.scene, scene, [prior.beforeRef, prior.afterRef]);
        if (!adoptedEffect) return null;
        retainedMemory = { ...retainedMemory, effects: { ...retainedMemory.effects, [prior.command]: adoptedEffect } };
      }
      const { tried, effects, counterexample, retained, refused, guideRefused, transferableContact } = retainedMemory;
      if (refused) return null;
      const available = new Map(inputs.filter(input => !Object.keys(input.data).length).map(input => [input.action_ref, input]));
      const ref = observation.observation_ref;
      const unmeasured = (policy.probe_order as string[]).find(action =>
        available.has(action) && !tried.includes(action) && !Object.hasOwn(effects, action));
      const currentEffects = Object.fromEntries(Object.entries(effects).filter(([action]) => available.has(action)));
      const latticeEffects = Object.values(currentEffects).map(effect => ({
        action_ref: effect.action_ref, extent_delta: effect.extent_delta, root_translation: effect.root_translation,
      }));
      const lattice = scene as Parameters<typeof planOrderedLattice>[0] & { background: number };
      const receivers = fixedScene?.receivingGuides as NonNullable<ReturnType<typeof measureReceivingGuides>>['receivingGuides'] | undefined;
      const guides = guideRefused || stock ? [] : receivers?.map(receiver => receiver.box) ?? measureFixedGuides(rows, lattice);
      const effectEvidence = Object.values(currentEffects).flatMap(effect => effect.evidence_refs as string[]);
      const proof: [string, ...string[]] = [ref, ...new Set([...effectEvidence, ...counterexample, ...transferableContact])];
      const now = execution?.now ?? (() => performance.now());
      const deadlineMs = execution?.deadlineMs ?? Infinity;
      const shouldStop = () => !!execution?.signal?.aborted || now() >= deadlineMs;
      const planFrom = (action: string, prediction: Projection | null = null, distance: number | null = null,
        configuration: Configuration | null = null): Plan | null => {
        const command = available.get(action);
        return command ? { command, prediction, distance, configuration } : null;
      };
      const retainedRoute = (path: { command: string; prediction: Projection; configuration?: Configuration; omission?:RetainedRouteDependency }[], distance: number) => {
        const steps: Plan[] = [];
        for (const step of path.slice(0, maximumCommittedActions)) {
          const planned = planFrom(step.command, step.prediction, distance - steps.length, step.configuration);
          if (!planned) break;
          steps.push({...planned,...(step.omission?{omission:step.omission}:{})});
        }
        return steps.length ? steps : null;
      };
      const depth = Math.min(limits.maxDepth, remaining, execution?.remainingLevelActions ?? remaining);
      const facts = {
        learn_command_displacement: !!unmeasured,
        compose_axial_guide_release: guides.length > 0 && latticeEffects.length > 0,
        revise_contact_chain: !stock && !receivers && !!counterexample.length,
        revalidate_contact_composition: !stock && !receivers && !!transferableContact.length,
        order_components_by_contact: !stock && !receivers && !unmeasured && !counterexample.length,
        compose_stocked_order: !!stock && !unmeasured && latticeEffects.length > 0,
        mode: execution?.reasoningMode ?? 'exploration',
      };
      const planners: Record<ContactPhase, () => Plan[] | null> = {
        learn_command_displacement: () => {
          const trial = unmeasured ? planFrom(unmeasured) : null;
          return trial ? [trial] : null;
        },
        compose_axial_guide_release: () => {
          const maximumPlacements = receivers ? maximumReceivingGuidePlacements : limits.maxNodes;
          const plan = planOrderedLattice(lattice, latticeEffects, depth, maximumPlacements, shouldStop, guides, receivers);
          return plan ? retainedRoute(plan.route, plan.distance) : null;
        },
        revise_contact_chain: () => {
          const revised = planCellPush(scene, currentEffects, depth, limits.maxNodes, shouldStop, { retainRoute: true });
          return revised?.route ? retainedRoute(revised.route, revised.predictedGoalDistance) : null;
        },
        revalidate_contact_composition: () => {
          const revised = planOrderedLattice(lattice, latticeEffects, depth, limits.maxNodes, shouldStop);
          return revised ? retainedRoute(revised.route, revised.distance) : null;
        },
        compose_stocked_order: () => {
          if (!stock) return null;
          const moves = stockedPiercingMoves(stock.layout, latticeEffects).sort((a, b) => a.action.localeCompare(b.action));
          const path = planStockedPiercing(stock, moves, depth, shouldStop, retainedMemory.stockRefusals);
          return path ? retainedRoute(path.map(leg => ({ command: leg.action,
            prediction: physicalRootedLine(stockedPiercingGeometry(stock, leg.expected)),...(leg.omission?{omission:leg.omission}:{}) })), path.length) : null;
        },
        order_components_by_contact: () => {
          if (!fixedScene || shouldStop() || !Object.keys(currentEffects).length) return null;
          const configuration = retained && equal(projectedRootedLine(retained), physicalRootedLine(scene))
            ? { ...retained, frame_ref: ref } : rootedLineConfiguration(scene, ref, observation.level_epoch);
          const result = searchPiercingPlans({ configuration, effects: Object.values(currentEffects), models: [rootedLineModel(policy)],
            goal_requested_root_ref: 'current_root', goal_requested_type_order: [...fixedScene.order], max_microsteps: policy.max_microsteps,
            max_depth: depth, max_nodes: limits.maxNodes, max_plans: 1 }, { now, deadlineMs, shouldStop });
          const plan = result.plans.find((offer: { effects: unknown[] }) => offer.effects.length > 0);
          const omissions=plan?retainedRouteDependencies<any,any>([configuration,...plan.steps.map((step:any)=>step.configuration)],plan.effects,
            (state,effect)=>{const next=simulatePiercingModel({configuration:state,effect,models:[rootedLineModel(policy)],max_microsteps:policy.max_microsteps,require_finite_domain:true},rootedLineModel(policy));
              return next.unresolved_refs.length||next.missing_premise_refs.length||next.truncated?null:next.configuration;},
            state=>!!measurePiercingGoal({configuration:state,requested_root_ref:'current_root',requested_type_order:[...fixedScene.order]}).predicted_rooted_match):[];
          return plan ? retainedRoute(plan.effects.map((effect: { action_ref: string }, index: number) => ({
            command: effect.action_ref, prediction: projectedRootedLine(plan.steps[index].configuration),
            configuration: plan.steps[index].configuration,
            ...(omissions[index]?{omission:omissions[index]}:{}),
          })), plan.effects.length) : null;
        },
      };
      const rejectedPhases: string[] = [];
      const selectPlan = async () => {
        while (!shouldStop()) {
          const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
          const phase = decision?.result;
          if (!decision || !contactPhase(phase) || !facts[phase]) return null;
          const plan = planners[phase]();
          if (plan) return { phase, plan, decision };
          rejectedPhases.push(phase);
          facts[phase] = false;
        }
        return null;
      };
      const selected = await selectPlan();
      if (!selected || shouldStop()) return null;
      const { phase, plan: route, decision } = selected;
      const plan = route[0]!;
      const strategy = contactPrimitives[phase];
      const goal = { kind: phase === 'learn_command_displacement' ? 'measure_control_effect' : 'achieve_observed_reference_order',
        scope: ref.split(':revision:', 1)[0]!, subjects: [scene.layout as string],
        parentObjective: objective, satisfactionContract: phase === 'learn_command_displacement'
          ? 'observe_displacement_in_public_return' : 'observe_game_advance_after_alignment' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence: proof };
      const id = `contact:${need.id}`, label = orderedContactStrategies[phase], actions = route.map(step => step.command);
      const [mode, explanation] = situations[phase];
      const situation = receivers && phase === 'compose_axial_guide_release'
        ? 'Use the mobile support to distribute the pieces in the reference order on each receiving guide' : explanation;
      const initialProjection = physicalRootedLine(scene);
      const visibleOrder: string[] = stock ? stock.layout.order.map(String) : fixedScene?.order ?? [];
      // Stock recognition reads the same public observation but its lattice
      // omits the reference anchor and palette, both needed by the reader.
      const referenceScene = stock && clarify ? measureRootedLine(rows, true) : fixedScene;
      const referenceBox = rootedReference(referenceScene);
      const receiverLayout = fixedScene?.receiverLayout as ReceivingGuideLayout | undefined;
      const stockColors = stock && referenceScene ? [...new Set<string>(referenceScene.order)] : [];
      const stockSummary = stock ? stockColors.map((ink, type) => ({
        ink: Number(ink), available: stock.placement.stock.filter(item => item.type === type).length,
        required: stock.layout.order.filter(item => item === type).length,
      })).filter(item => Number.isInteger(item.ink)) : [];
      const routedDisplay = (before: Projection, step: Plan): OrderedContactDisplay => {
        const display = rootedContactDisplay(rootedPose(before), step.prediction ? rootedPose(step.prediction) : null,
          referenceBox, step.distance, (policy.probe_order as string[]).filter(action =>
            available.has(action) && !tried.includes(action) && !Object.hasOwn(effects, action)));
        const coupled = retainedMemory.coupled;
        return { ...display,
          ...(receiverLayout && step.prediction ? { receivers: receivingOrders(receiverLayout, rootedPose(step.prediction)) } : {}),
          ...(guides.length && !receivers ? { fixedGuides: guides } : {}),
          ...(stockSummary.length ? { stock: stockSummary } : {}),
          ...(coupled && (phase === 'revise_contact_chain' || phase === 'revalidate_contact_composition') ? { coupled } : {}) };
      };
      return { status: 'proposed', kind: family, strategy: phase, route, layout: scene.layout, needId: need.id, actions,
        ...(stock ? { stocked: true as const } : {}),
        ...(adoptedEffect ? { adoptedEffect } : {}),
        ...(fixedScene?.receiverLayout ? { receiverLayout: fixedScene.receiverLayout as ReceivingGuideLayout } : {}),
        rooted_line_plan: { scene: { root: scene.root, pieces: scene.pieces.slice(0, 8),
          guides: phase === 'compose_axial_guide_release' ? guides : [] } },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: { ...facts, phase } },
        sicSituationCard: { strategy, need: goal.kind === 'measure_control_effect' ? 'Understand a command' : 'Reproduce the visible reference order',
          mode, situation, agenda: [], triggerCard: decision.receipt.workflow, evidence: proof, distance: plan.distance },
        steps: route.map((step, index) => ({ action: step.command, expected_after: step.prediction,
          resolutionExplanation: { ...rootedReason(phase, step, route[index - 1]?.prediction ?? initialProjection,
            lineUnit(initialProjection), proof, counterexample, index, !!receivers, visibleOrder),
            ...(clarify ? { boardFocus: rootedContactFocus(rows, rootedPose(route[index - 1]?.prediction ?? initialProjection),
              step.prediction ? rootedPose(step.prediction) : null, referenceBox, guides, receiverLayout) } : {}),
            choice: (() => { const before=route[index-1]?.prediction??initialProjection;
              const next=route.findIndex((leg,n)=>n>index&&leg.prediction&&movedPieces(route[n-1]?.prediction??initialProjection,leg.prediction)>0);
              return explainChoice({ phase,command:step.command.action_ref,index,remaining:step.distance,
                order:visibleOrder,measured:Object.keys(currentEffects),prefixBefore:matchingRootedPrefix(before,visibleOrder),
                prefixAfter:step.prediction?matchingRootedPrefix(step.prediction,visibleOrder):matchingRootedPrefix(before,visibleOrder),
                predicted:!!step.prediction,moved:step.prediction?movedPieces(before,step.prediction):0,rootBefore:before.root,
                ...(step.prediction?{rootAfter:step.prediction.root,reachAfter:step.prediction.tip}:{}),reachBefore:before.tip,
                guides:guides.length,receivers:!!receivers,counterexample,transferred:transferableContact,
                probeOrder:policy.probe_order as string[],rejectedPhases,
                ...(step.omission?{omission:step.omission}:{}),
                ...(next<0?{}:{nextContact:{after:next-index,moved:movedPieces(route[next-1]?.prediction??initialProjection,route[next]!.prediction!),
                  root:route[next]!.prediction!.root,reach:route[next]!.prediction!.tip}}) },
              routedDisplay(before, step), proof); })() } })),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${objective}`] }],
        question: { reason: label, hypothesis_refs: proof }, route_refs: proof,
        sicLocalDecision: { strategy, objective: { id, label, parent: objective }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective, purpose: label,
          evidence: proof, preconditions: {}, preserve_refs: [], actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index > 0 && proposal.crossed) {
        const { scene, path } = proposal.crossed;
        const current = readCrossedPiercing(packet.frame_rows, scene.layout.stride, scene.layout);
        const admitted = proposal.binding?.level_epoch === observation.level_epoch && !!current
          && crossedRailStepSupported(current.layout, current.pose, path[index])
          && equal(current.tints, proposal.crossed.markings?.[index - 1] ?? scene.tints)
          && crossedPiercingKey(current.pose) === crossedPiercingKey(path[index - 1]!.pose);
        return { admitted, reason: admitted ? 'crossed_supports_bound' : 'crossed_supports_changed' };
      }
      const scene = index > 0 ? contactGeometry(packet.frame_rows, proposal.receiverLayout, proposal.stocked) : null;
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : proposal.binding?.level_epoch === observation.level_epoch && !!scene && scene.layout === proposal.layout
          && equal(physicalRootedLine(scene), proposal.route[index - 1]!.prediction);
      return { admitted, reason: admitted ? 'current_reference_order_bound' : 'reference_order_scene_changed' };
    },
    after(proposal, index, before, after, _oldRows, newRows) {
      const boundary = changedLevel(before, after);
      if (proposal.crossed) {
        const advanced = after.levels_completed > before.levels_completed;
        const outcome = boundary ? null : crossedOutcome(proposal.crossed, newRows, index);
        const matched = advanced ? true : outcome?.matched ?? null;
        const step = proposal.crossed.path[index], previous = proposal.crossed.path[index - 1]?.pose ?? proposal.crossed.scene.pose;
        const movement = step && crossedMovement(proposal.crossed.scene.layout, previous, step);
        const observed = boundary ? undefined
          : matched === false ? 'The visible supports, pieces or selection marks differ from the forecast. SIC stops this route to reassess.'
          : matched && movement && !outcome?.railsChanged && !step?.select
            ? `The ${movement.support} is on the guide at ${movement.guide} with its tip at ${movement.tip}. ${describeCrossedPieces(movement.moved)}` : undefined;
        return { matched, seal_prefix: boundary || matched !== true || !outcome?.nextLegSupported || index + 1 >= proposal.route.length,
          reason: boundary ? 'official_boundary' : matched === null ? 'support_control_awaits_measurement'
            : matched ? outcome?.railsChanged ? 'crossed_rail_connections_changed'
              : proposal.crossed.path[index]?.select ? 'active_support_switched' : 'crossed_support_projection_confirmed'
              : 'crossed_support_projection_contradicted', ...(observed ? { observed } : {}),
          ...(advanced ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
      }
      const scene = boundary ? null : contactGeometry(newRows, proposal.receiverLayout, proposal.stocked);
      const { prediction } = proposal.route[index]!;
      const matched = scene && prediction ? scene.layout === proposal.layout && equal(physicalRootedLine(scene), prediction) : null;
      const advanced = after.levels_completed > before.levels_completed;
      return { matched, seal_prefix: matched !== true || index + 1 >= proposal.route.length, reason: boundary ? 'official_boundary'
        : matched === null ? 'control_effect_awaits_measurement' : matched ? 'contact_projection_confirmed' : 'contact_projection_contradicted',
        ...(matched === true ? { observed: 'The support, its tip and the visible pieces are in the projected positions.' }
          : matched === false ? { observed: 'The measured support or pieces differ from the projection. SIC ended this route and will reassess from the return.' } : {}),
        ...(advanced ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
    },
    record(before, after, command, oldRows, newRows, proposal, index, frames) {
      if (proposal.crossed) {
        if (changedLevel(before, after)) return { events: [],
          ...(after.levels_completed > before.levels_completed ? crossedCompletion(proposal.crossed.scene, frames) : {}) };
        const previous = current(before.level_epoch), { scene, path, active } = proposal.crossed;
        const { next, matched, focusChanged, railsChanged, nextLegSupported } = crossedOutcome(proposal.crossed, newRows, index);
        if (!next) {
          memory = { ...previous, refused: true };
          return { events: [] };
        }
        const leg = path[index], previousPose = path[index - 1]?.pose ?? scene.pose;
        const previousActive = path[index - 1]?.active ?? active;
        const previousMarkings = index > 0 ? proposal.crossed.markings?.[index - 1] ?? scene.tints : scene.tints;
        const changed = next.pose.heads.flatMap(({ line, reach }, i) =>
          line !== previousPose.heads[i]!.line || reach !== previousPose.heads[i]!.reach ? [i] : []);
        const chosen = previousActive === null ? changed.length === 1 ? changed[0]! : null
          : leg?.select ? matched && focusChanged ? leg.active : null : previousActive;
        const boundary = matched === false && previousActive !== null && leg && !leg.select && equal(next.tints, previousMarkings)
          ? observeCrossedStockBoundary(scene.layout, previousPose, leg.pose, next.pose, previousActive) : null;
        // This branch adopts a new travel limit instead of adding a refusal.
        // Keep only the transition that justified it, for the next decision.
        const withdrawal: WithdrawalLimit | null = clarify && boundary && previousActive !== null ? {
          axis: scene.layout.shafts[previousActive]!.axis,
          before: contactCenter(crossedSupportCell(scene.layout, previousPose, previousActive, true)),
          after: contactCenter(crossedSupportCell(scene.layout, next.pose, previousActive, true)),
          unchangedPieces: !crossedPieceSites(scene.layout, previousPose, next.pose).length
            && !crossedPieceSites(scene.layout, next.pose, previousPose).length,
          refs: [before.observation_ref, after.observation_ref],
        } : null;
        const refusals = previous.crossed?.refusals ?? [];
        const refs = [...(previous.crossed?.refs ?? []).slice(-4), before.observation_ref, after.observation_ref];
        const priorSelections = previous.crossed?.selections ?? [];
        const selections = leg?.select && previousActive !== null ? observeSupportSelection(priorSelections,
          { from: previousActive, to: leg.active, action: command.action_ref, point: leg.select,
            ink: oldRows[leg.select[1]]![leg.select[0]]!, before: [...previousMarkings], after: [...next.tints],
            refs: [before.observation_ref, after.observation_ref] },
          crossedPiercingKey(previousPose) === crossedPiercingKey(next.pose)
            && oldRows[leg.select[1]]?.[leg.select[0]] === newRows[leg.select[1]]?.[leg.select[0]], matched === true) : priorSelections;
        memory = { ...previous, tried: active === null ? [...previous.tried, command.action_ref] : previous.tried,
          crossed: { layout: boundary ? { ...next.layout, innerStockOnly: true } : next.layout, active: chosen,
            pending: matched && nextLegSupported ? path.slice(index + 1) : [], refs, selections,
            pose: crossedPiercingKey(next.pose), ...(withdrawal ? { withdrawal } : {}),
            refusals: previousActive !== null && matched === false && !boundary ? [...refusals.slice(-23),
              { placement: crossedPiercingKey(previousPose), active: previousActive, action: command.action_ref }] : refusals } };
        const focus = clarify ? crossedContactFocus(oldRows, scene.layout, previousPose, next.pose) : [];
        const comparison = clarify ? observedTrackedRegions(frames, newRows, focus) ?? observedSettledRegions(oldRows, newRows, focus) : null;
        return { events: [], ...(active === null && chosen !== null ? crossedIdentification(scene, previousPose, next.pose, chosen, newRows, frames)
          : boundary ? { reviewEvidence: 'The support withdrew but the cubes stayed inside the rails. The next plan respects that limit.' }
          : railsChanged ? { reviewEvidence: 'The visible rail connections changed. The next move is checked against the new connections.' }
          : matched && leg?.select ? { reviewEvidence: 'Both support markings changed while the cubes stayed in place.' }
          : matched && leg ? crossedMovementEvidence(scene.layout, previousPose, next.pose, leg.active, newRows, frames) : {}),
          ...(comparison ? { resolutionAnimation: comparison } : {}) };
      }
      memory = structuredClone(current(before.level_epoch));
      if (index === 0 && proposal.adoptedEffect) memory.effects[proposal.adoptedEffect.action_ref] = proposal.adoptedEffect;
      const first = contactGeometry(oldRows, proposal.receiverLayout, proposal.stocked), second = contactGeometry(newRows, proposal.receiverLayout, proposal.stocked);
      if (changedLevel(before, after) || !first) return { events: [],
        ...(first && after.levels_completed > before.levels_completed ? rootedCompletion(first, proposal.route[index]!, proposal, frames) : {}) };
      const observed = () => {
        if (!clarify || !second) return {};
        const start = rootedPose(physicalRootedLine(first)), finish = rootedPose(physicalRootedLine(second));
        const reference = rootedReference(proposal.stocked ? measureRootedLine(oldRows, true) : first);
        const guides = proposal.receiverLayout?.receivingGuides.map(guide => guide.box)
          ?? (proposal.strategy === 'compose_axial_guide_release' ? measureFixedGuides(oldRows,
            first as Parameters<typeof measureFixedGuides>[1]) : []);
        const focus = rootedContactFocus(oldRows, start, finish, reference, guides, proposal.receiverLayout);
        const proof = observedTrackedRegions(frames, newRows, focus) ?? observedSettledRegions(oldRows, newRows, focus);
        return proof ? { resolutionAnimation: proof } : {};
      };
      if (proposal.stocked && proposal.strategy === 'compose_stocked_order' && (!second || !equal(physicalRootedLine(second), proposal.route[index]!.prediction))) {
        const stock = measureStockedPiercing(oldRows);
        if (stock) {
          memory.stockRefusals = [...(memory.stockRefusals ?? []).slice(-23), { placement: stockedPlacementKey(stock.placement), action: command.action_ref }];
          memory.counterexample = [before.observation_ref, after.observation_ref];
        }
        return { events: [], ...observed() };
      }
      if (!second) return { events: [] };
      if (proposal.receiverLayout) memory.receiverLayout = proposal.receiverLayout;
      const refs = [before.observation_ref, after.observation_ref] as const;
      const action = command.action_ref;
      const previousEffect = memory.effects[action];
      const leg = proposal.route[index]!;
      if (proposal.strategy === 'learn_command_displacement') {
        memory.tried.push(action);
        const effect = rootedLineEffect(action, first, second, refs);
        if (effect) {
          memory.effects[action] = effect;
          const start = physicalRootedLine(first), finish = physicalRootedLine(second);
          const shift = rootChange(start, finish, lineUnit(start));
          return { events: [], ...observed(), reviewEvidence: `The command was observed to ${shift}. SIC can reuse this measured displacement.` };
        }
      } else if (equal(physicalRootedLine(second), leg.prediction)) {
        memory.retained = leg.configuration;
      } else if (proposal.strategy === 'compose_axial_guide_release') {
        memory.guideRefused = true;
        memory.retained = null;
      } else if (!memory.counterexample.length && leg.prediction && previousEffect
        && witnessedCellPush(first, second, leg.prediction, previousEffect)) {
        memory.counterexample = refs;
        memory.transferableContact = refs;
        if (clarify) memory.coupled = { refs, command: action, shift: second.root[1] - first.root[1],
          moved: movedPieces(physicalRootedLine(first), physicalRootedLine(second)) };
        memory.retained = null;
        return { events: [], ...observed(), reviewEvidence: 'Contact moved a chain of pieces together. The next route accounts for the coupled movement.' };
      } else {
        memory.refused = true;
        memory.retained = null;
      }
      return { events: [], ...observed() };
    },
    state: () => ({ ...memory }),
    restore(state: NativeRecord) { memory = structuredClone(state as Memory); },
  };
}

