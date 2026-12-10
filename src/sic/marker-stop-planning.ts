import { markerStopChoice, type MarkerStopDisplay } from './choice-marker-placement-rationale.ts';
import { temporaryShapePurpose } from './marker-stop-shape-purpose.ts';
import { markerBoardFocus, markerVisibleBox } from './marker-proof-focus.ts';
import type { NativeBox, NativeExecution, NativeObservation, NativeProgramHandle, NativeProposal, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { Point } from '../logos-engine/v6-point-set.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import { assignStopTargets, coversStopMarkers, measureMaterialStopScene, measureStopScene, planStopPlacement,
  reconcileStopMaterial, stopEdgeKey, stopSceneMatches, stopShapeBox,
  type StopLayout, type StopScene, type StopStep } from './marker-stop-placement.ts';
import { describeAxisTranslation, maximumCommittedActions, nextPlanMilestone } from './plan-step.ts';
import { addressedCommandLabel, boardPixelLocation } from './public-command-label.ts';
import { sicNeedId } from './need-identity.ts';

export type StopControls = { motion: [string, Point][]; selector: string; refs: string[] };
export type StopMemory = StopControls & { epoch: number; layout: StopLayout; scene: StopScene; confirmed: string[];
  rejected: string[]; route: StopStep[]; retired?: boolean; confirmedRefs?: Record<string, string>;
  lastMaterialRevision?: MarkerStopDisplay['materialRevision'] };
export type StopProposal = NativeProposal & { stopMemory: StopMemory; stopSteps: StopStep[]; needId: string };
export const isStopProposal = (proposal: NativeProposal): proposal is StopProposal => Object.hasOwn(proposal, 'stopMemory');

const effectKey = (step: StopStep) => step.effect ? `${step.effect}:${step.action}` : null;
const location = ([l, t, r, b]: NativeBox) => `board position (${Math.round((l + r) / 2)}, ${Math.round((t + b) / 2)})`;
const selectionLocation = ([l, t, r, b]: NativeBox) => boardPixelLocation(Math.round((l + r) / 2), Math.round((t + b) / 2));
const dimensions = ([l, t, r, b]: NativeBox) => `${r - l + 1} × ${b - t + 1} pixels`;
const glyph = (shape: StopScene['pieces'][number]['shape']) => shape.kind === 'cross' ? 'cross' : 'outline';
const numberOf = (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'}`;

export function describeMarkerRouteStarts(starts: readonly string[], selected: string, commands: number) {
  return {
    why: `The shortest route the model found fits the assigned markers in ${numberOf(commands, 'command')}.`,
    alternatives: starts.filter(input => input !== selected).map(input => ({
      id: `Start with ${addressedCommandLabel(input) ?? input}`,
      applicability: 'applicable', result: 'lower_priority',
      reason: 'The model could project this first move. Its search reached the marker fit with the selected route first.',
    })),
  };
}

function describeMarkerAssignment(comparison: NonNullable<ReturnType<typeof assignStopTargets>>['assignmentComparison'],
  palette: readonly string[]) {
  return {
    why: `The selected assignment covers the marker groups with ${numberOf(comparison.cost, 'modeled move')} across all pieces.`,
    alternatives: comparison.alternatives.map(({ colors, cost }) => ({
      id: `Assign marker colors in piece order · ${colors.map(color => colorName(color, palette)).join(', ')}`,
      applicability: 'applicable', result: 'lower_priority',
      reason: cost === comparison.cost
        ? `This assignment also uses ${numberOf(cost, 'modeled move')}. SIC keeps the first complete assignment at that cost.`
        : `This assignment needs ${numberOf(cost, 'modeled move')}. The selected assignment needs ${comparison.cost}.`,
    })),
  };
}

function shiftDescription(before: NativeBox, after: NativeBox) {
  return describeAxisTranslation([before[0], before[1]], [after[0], after[1]]);
}

function explainStopStep(prior: StopScene, step: StopStep, route: readonly StopStep[], index: number,
  palette: readonly string[], evidence: string[]) {
  const before = prior.pieces[prior.active]!, next = step.expected.pieces[prior.active]!;
  if (prior.active !== step.expected.active) {
    const incoming = step.expected.pieces[step.expected.active]!;
    const current = `The ${colorName(before.color, palette)} ${glyph(before.shape)}`;
    const completed = before.markers.length ? `${current} covers its ${numberOf(before.markers.length, 'assigned marker')}.`
      : `${current} has no assigned markers.`;
    const recipient = `the ${colorName(incoming.color, palette)} ${glyph(incoming.shape)} at ${selectionLocation(stopShapeBox(incoming.shape))}`;
    const purpose = coversStopMarkers(incoming) ? 'continue through the selection cycle toward a piece with an unfinished fit'
      : 'prepare its unfinished placement';
    return { why: `${completed} The measured selector advances to ${recipient} to ${purpose}.`,
      expected: `Check whether ${recipient} receives the highlight while all outlines stay in place.`, evidence };
  }
  const final = route.at(-1)!.expected.pieces[prior.active]!;
  const markers = numberOf(final.markers.length, 'marker');
  const landing = location(stopShapeBox(next.shape));
  if (step.effect?.startsWith('material:')) return {
    why: next.color === final.color
      ? `This contact is the planned way to give the piece the ${colorName(final.color, palette)} needed by its ${markers}.`
      : `The route passes through this contact before the piece can acquire the ${colorName(final.color, palette)} needed by its ${markers}.`,
    expected: `Check the piece at ${landing} and look for ${colorName(next.color, palette)} after contact.`, evidence,
  };
  if (step.effect) return {
    why: final.markers.length && coversStopMarkers(final)
      ? `This contact tests the shape change needed for the planned ${glyph(final.shape)} at ${location(stopShapeBox(final.shape))}. That placement is projected to cover ${markers}.`
      : `The obstacle offers a contact that could change the shape for the later placement over ${markers}.`,
    expected: `Look for the ${glyph(next.shape)} at ${landing}, measuring ${dimensions(stopShapeBox(next.shape))}. The other pieces should stay in place.`, evidence,
  };
  const contact = nextPlanMilestone(route, index + 1, future => future.effect !== null);
  const movement = shiftDescription(stopShapeBox(before.shape), stopShapeBox(next.shape));
  const why = contact?.step.effect?.startsWith('material:')
    ? `The planned approach reaches a color test in ${numberOf(contact.moves + 1, 'move')}. The piece needs ${colorName(final.color, palette)} to cover its ${markers}.`
    : contact
      ? `The planned approach reaches the shape-changing contact in ${numberOf(contact.moves + 1, 'move')}. That contact prepares the fit over ${markers}.`
      : `The ${colorName(final.color, palette)} ${glyph(final.shape)} needs ${numberOf(route.length - index, 'move')} on this route to cover its ${markers}. The other pieces can stay where they are.`;
  return { why, expected: movement ? `The selected ${glyph(next.shape)} should move ${movement}. The other pieces should stay in place.`
    : `Check the selected ${glyph(next.shape)} at ${landing} and the other pieces in their previous positions.`, evidence };
}

export function describeStopReturn(proposal: StopProposal, index: number, matched: boolean, palette: readonly string[]) {
  const step = proposal.stopSteps[index]!, prior = proposal.stopSteps[index - 1]?.expected ?? proposal.stopMemory.scene;
  if (!matched) return 'The returned positions, outline or selection differ from the projection. SIC stops the route and checks the new arrangement.';
  const result = step.expected.pieces[step.expected.active]!;
  const position = location(stopShapeBox(result.shape));
  if (prior.active !== step.expected.active) return `The highlight moved to the ${colorName(result.color, palette)} ${glyph(result.shape)} at ${selectionLocation(stopShapeBox(result.shape))}. All outlines stayed in place.`;
  const previous = prior.pieces[prior.active]!, originalBox = stopShapeBox(previous.shape), nextBox = stopShapeBox(result.shape);
  const originalSize = dimensions(originalBox), nextSize = dimensions(nextBox);
  const effect = step.effect?.startsWith('material:') ? `Contact changed the piece from ${colorName(prior.pieces[prior.active]!.color, palette)} to ${colorName(result.color, palette)}. `
    : step.effect && originalSize !== nextSize ? `The projected outline changed from ${originalSize} to ${nextSize}. `
      : step.effect ? 'The returned outline matches the contact forecast. ' : '';
  const covered = result.markers.length && !coversStopMarkers(previous) && coversStopMarkers(result)
    ? ` The piece now covers its ${numberOf(result.markers.length, 'marker')}.` : '';
  const pending = step.effect && !step.effect.startsWith('material:') && result.markers.length && !coversStopMarkers(result)
    ? ' Covering the assigned markers still requires the later placement.' : '';
  const shift = step.effect === null ? shiftDescription(originalBox, nextBox) : null;
  return `${effect}${shift ? `The ${glyph(result.shape)} moved ${shift}` : `The piece reached ${position}`} and the other shapes kept their positions.${covered}${pending}`;
}

export function observeStopSelection(before: StopScene, after: StopScene, rows: NativeRows, frames: readonly NativeRows[]) {
  if (before.active === after.active) return;
  return observedTrackedRegions(frames, rows, [
    { label: 'Piece losing the highlight', box: stopShapeBox(before.pieces[before.active]!.shape) },
    { label: 'Piece receiving the highlight', box: stopShapeBox(after.pieces[after.active]!.shape) },
  ]);
}

export function observeStopShapeContact(before: StopScene, step: StopStep, rows: NativeRows, frames: readonly NativeRows[]) {
  if (!step.effect || step.effect.startsWith('material:') || before.active !== step.expected.active) return;
  const initial = before.pieces[before.active]!, returned = step.expected.pieces[before.active]!;
  const markers = returned.markers.map(([x, y]) => [x, y, x, y] as NativeBox);
  const markerArea = markers.length ? encloseReturnRegions(markers[0]!, markers.slice(1)) : undefined;
  return observedTrackedRegions(frames, rows, [
    { label: 'Outline before contact', box: stopShapeBox(initial.shape) },
    { label: 'Outline after contact', box: stopShapeBox(returned.shape) },
    ...(markerArea ? [{ label: `Area of the ${numberOf(markers.length, 'assigned marker')}`, box: markerArea }] : []),
  ]);
}

export function observeStopCompletion(proposal: StopProposal, index: number, frames: readonly NativeRows[]) {
  const prior = proposal.stopSteps[index - 1]?.expected ?? proposal.stopMemory.scene;
  const expected = proposal.stopSteps[index]!.expected;
  if (!expected.pieces.some(piece => piece.markers.length) || prior.pieces.every(coversStopMarkers)
      || !expected.pieces.every(coversStopMarkers)) return undefined;
  const regions = [...prior.pieces, ...expected.pieces].map(piece => stopShapeBox(piece.shape));
  const completion = observedCompletionFrame(frames, encloseReturnRegions(proposal.stopMemory.layout.stop, regions),
    rows => stopProjectionMatches(proposal, index, rows));
  return completion ? { resolutionCompletion: completion,
    reviewEvidence: 'The animation shows the final outlines covering their assigned markers in the required colors.' } : undefined;
}

export async function proposeStopPlacement(observation: NativeObservation, rows: NativeRows, keys: readonly string[], remaining: number,
  retained: StopMemory | null, controls: StopControls | null, decide: NativeProgramHandle | undefined, execution?: NativeExecution) {
  const epoch = observation.level_epoch;
  let local = retained?.epoch === epoch ? retained : null;
  let assignmentComparison: NonNullable<ReturnType<typeof assignStopTargets>>['assignmentComparison'] | undefined;
  if (!local && controls) {
    const vectors = controls.motion.filter(([action]) => keys.includes(action));
    if (vectors.length !== 4 || !keys.includes(controls.selector)) return null;
    const strides = new Set(vectors.map(([, [x, y]]) => Math.abs(x) + Math.abs(y)));
    const stride = [...strides][0]!;
    if (strides.size !== 1 || !stride || vectors.some(([, [x, y]]) => (x === 0) === (y === 0))) return null;
    const measured = measureStopScene(observation, rows, stride);
    if (measured) {
      local = { ...controls, motion: vectors, ...measured, epoch, confirmed: [], rejected: [], route: [] };
    } else {
      const colored = measureMaterialStopScene(observation, rows, stride);
      const assignment = colored ? assignStopTargets(colored.layout, colored.scene, colored.targets, vectors) : null;
      if (colored && assignment) {
        assignmentComparison = assignment.assignmentComparison;
        local = { ...controls, motion: vectors, layout: colored.layout, scene: assignment.scene, route: assignment.route, epoch,
          confirmed: [], rejected: [] };
      }
    }
  }
  if (!local || local.retired || !stopSceneMatches(rows, local.layout, local.scene)) return null;
  const { scene, layout } = local;
  const selecting = coversStopMarkers(scene.pieces[scene.active]!);
  if (selecting && scene.pieces.every(coversStopMarkers)) return null;
  const routeStarts = [...(assignmentComparison?.routeStarts ?? [])];
  const route = selecting ? [{ action: local.selector,
    expected: { ...scene, active: (scene.active + 1) % scene.pieces.length }, effect: null }]
    : local.route.length ? local.route : planStopPlacement(layout, scene, local.motion, local.rejected, routeStarts);
  if (!route?.length) return null;
  const unconfirmed = route.findIndex(step => {
    const effect = effectKey(step);
    return effect !== null && !local!.confirmed.includes(effect);
  });
  const probing = unconfirmed === 0;
  const limit = probing || selecting ? 1 : unconfirmed < 0 ? maximumCommittedActions : unconfirmed;
  const steps = route.slice(0, Math.min(limit, remaining, maximumCommittedActions));
  const mode = execution?.reasoningMode ?? (probing ? 'exploration' : 'solving');
  const strategy = probing ? 'P05' : selecting ? 'P02' : 'P07';
  const facts = { routeSupported: !probing && !selecting, knownInteraction: selecting, eligibleProbe: probing, mode };
  const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
  if (decision?.result !== strategy) return null;
  const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...new Set(local.refs.filter(value => value !== ref))];
  const parent = 'G_official_completion';
  const objective = { kind: 'fit_visible_markers_after_contact', scope: ref.split(':revision:', 1)[0]!,
    subjects: ['selected_piece', 'fixed_stop', 'same_color_markers'], parentObjective: parent,
    satisfactionContract: 'official_progress_after_observed_marker_coverage' };
  const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
  const id = 'stop-placement:' + need.id, actions = steps.map(step => ({ action_ref: step.action, data: {} }));
  const changesMaterial = steps[0]?.effect?.startsWith('material:');
  const source = changesMaterial ? layout.materials?.find(region => region.color === steps[0]!.expected.pieces[scene.active]!.color) : undefined;
  const label = probing ? changesMaterial ? 'Check which color the piece acquires on contact with the source'
    : 'Test how the selected piece changes shape at the fixed obstacle'
    : selecting ? 'Select the next piece after checking marker coverage'
      : layout.materials && scene.pieces[scene.active]!.targetColor !== scene.pieces[scene.active]!.color
        ? 'Reach the color source for this piece and its assigned markers'
        : 'Follow the visible route to the required shape and marker position';
  const compared = routeStarts.length ? describeMarkerRouteStarts(routeStarts, route[0]!.action, route.length) : null;
  const assignment = assignmentComparison ? describeMarkerAssignment(assignmentComparison, observation.palette ?? []) : null;
  const alternatives = [...(assignment?.alternatives ?? []), ...(compared?.alternatives ?? [])];
  return { status: 'proposed', kind: 'sic_verify_marker_placement', actions, stopMemory: { ...local, route },
    stopSteps: steps, needId: need.id, steps: steps.map((step, i) => {
      const before = steps[i - 1]?.expected ?? scene, from = before.pieces[before.active]!, next = step.expected.pieces[before.active]!;
      const final = route.at(-1)!.expected.pieces[before.active]!;
      const contact = nextPlanMilestone(route, i + 1, future => future.effect !== null);
      const requiredColorContact = next.color !== final.color ? nextPlanMilestone(route, i + 1,
        future => !!future.effect?.startsWith('material:') && future.expected.pieces[before.active]?.color === final.color) : null;
      const temporaryFit = temporaryShapePurpose(layout, before, route, i);
      const explanation = { ...explainStopStep(before, step, route, i, observation.palette ?? [], evidence),
        boardFocus: markerBoardFocus(rows),
        choice: markerStopChoice({ selecting: before.active !== step.expected.active, beforeCovered: coversStopMarkers(from), beforeMarkers: from.markers.length,
          incomingCovered: coversStopMarkers(step.expected.pieces[step.expected.active]!), effect: step.effect?.startsWith('material:') ? 'material' : step.effect ? 'shape' : null,
          knownEffect: !!effectKey(step) && local!.confirmed.includes(effectKey(step)!), color: from.color, nextColor: next.color, finalColor: final.color,
          markers: final.markers.length, remainingMoves: route.length - i, contactIn: contact ? contact.moves + 1 : undefined,
          nextContact: contact ? contact.step.effect?.startsWith('material:') ? 'material' : 'shape' : undefined,
          requiredColorContactIn: requiredColorContact ? requiredColorContact.moves + 1 : undefined,
          finalCovered: coversStopMarkers(final), retained: !!(retained?.epoch === epoch && retained.route.length) || i > 0, routeStarts: i === 0 ? routeStarts : [],
          assignment: i === 0 ? assignmentComparison : undefined, before, expected: step.expected, final },
        { command: step.action, before, expected: step.expected, final,
          nextContactPiece: contact?.step.expected.pieces[before.active] ?? null,
          ...(temporaryFit ? { temporaryFit } : {}),
          ...(markerVisibleBox(rows) ? { visibleBox: markerVisibleBox(rows)! } : {}),
          materialRevision: i === 0 ? local!.lastMaterialRevision ?? null : null },
        [...new Set([...evidence, ...Object.values(local!.confirmedRefs ?? {})])]) };
      return { action: actions[i]!, expected_after: step.expected, resolutionExplanation: i === 0 && (compared || assignment)
        ? { ...explanation, why: [explanation.why, assignment?.why, compared?.why].filter(Boolean).join(' '),
          ...(alternatives.length ? { alternatives } : {}) } : explanation };
    }),
    binding: { observation_ref: ref, level_epoch: epoch, levels_completed: observation.levels_completed },
    sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
      edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
    sicSituationCard: { strategy, need: 'Fit the piece to its markers using shape changes observed at contact', mode,
      situation: label, agenda: [], evidence, triggerCard: decision.receipt.workflow,
      actor: stopShapeBox(scene.pieces[scene.active]!.shape), addressedRegion: source?.box ?? layout.stop,
      targets: scene.pieces[scene.active]!.markers.map(([x, y]) => [x - 1, y - 1, x + 1, y + 1]),
      otherSupports: scene.pieces.flatMap((piece, i) => i === scene.active ? [] : [stopShapeBox(piece.shape)]) },
    question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
    sicLocalDecision: { strategy, objective: { id, label, parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
      preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } } satisfies StopProposal;
}

export function stopProjectionMatches(proposal: StopProposal, index: number, rows: NativeRows): boolean {
  return stopSceneMatches(rows, proposal.stopMemory.layout, proposal.stopSteps[index]!.expected);
}

export function observeStopPlacement(local: StopMemory, step: StopStep, rows: NativeRows, ref: string): StopMemory {
  const { layout, scene } = local, refs = [...local.refs.slice(-5), ref];
  if (stopSceneMatches(rows, layout, step.expected)) {
    const key = effectKey(step);
    return { ...local, lastMaterialRevision: null, scene: step.expected, route: local.route.slice(1), refs,
      confirmed: key && !local.confirmed.includes(key) ? [...local.confirmed, key] : local.confirmed,
      ...(key ? { confirmedRefs: { ...local.confirmedRefs, [key]: ref } } : {}) };
  }
  if (step.action === local.selector) {
    const active = scene.pieces.findIndex((_, i) => stopSceneMatches(rows, layout, { ...scene, active: i }));
    if (active >= 0 && active !== scene.active) return { ...local, lastMaterialRevision: null, scene: { ...scene, active }, route: [], refs };
  } else if (stopSceneMatches(rows, layout, scene)) {
    return { ...local, lastMaterialRevision: null, rejected: [...local.rejected, stopEdgeKey(scene, step.action)], route: [], refs };
  } else {
    const reconciled = reconcileStopMaterial(layout, scene, step, rows);
    if (reconciled) return { ...local, ...reconciled, route: [], refs,
      lastMaterialRevision: { expected: step.expected.pieces[scene.active]!.color,
        actual: reconciled.scene.pieces[scene.active]!.color, ref } };
  }
  return { ...local, lastMaterialRevision: null, retired: true, route: [], refs };
}
