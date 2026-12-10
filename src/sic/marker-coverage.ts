import { markerChoiceRationale, type MarkerChoiceFacts } from './choice-structure-rationales.ts';
import { markerPlacementChoice, type MarkerPlacementDisplay } from './choice-marker-placement-rationale.ts';
import { markerBoardFocus, markerReturnComparison } from './marker-proof-focus.ts';
import {
  acquireConstellation, constellationAgreement, constellationBodyPixels, constellationCursorAt, constellationFocus,
  constellationJointGoal, constellationMaterial, constellationMechanicalPoseOptions, constellationMinus, constellationOutside,
  constellationPlus, ConstellationEvidence, measureConstellationLayout,
} from '../logos-engine/v6-constellation-cover.ts';
import { PointSet, type Point } from '../logos-engine/v6-point-set.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { colorName } from './contact-discoveries.ts';
import { markerAcquisitionRisk, markerContactKey, measureMarkerMaterialRegions, nextMarkerMaterialMove, type MaterialContact } from './marker-material-route.ts';
import { sicNeedId } from './need-identity.ts';
import { describeAxisTranslation } from './plan-step.ts';
import { addressedCommandLabel, boardPixelLocation } from './public-command-label.ts';
import { measureUnassignedMaterial, rememberExposedMarkers } from './marker-layers.ts';
import { describeMarkerRouteStarts, describeStopReturn, isStopProposal, observeStopCompletion, observeStopPlacement, observeStopSelection, observeStopShapeContact, proposeStopPlacement, stopProjectionMatches,
  type StopControls, type StopMemory, type StopProposal } from './marker-stop-planning.ts';

export const markerCoverageId = 'sic_marker_coverage';
export const verifyMarkerPlacementId = 'sic_verify_marker_placement';
export const markerCoverageStrategies = {
  measure_support_motion: 'Test how the selected piece moves',
  measure_remaining_directions: 'Complete the observed movement controls',
  change_controlled_support: 'Change which piece is controlled',
  cover_compatible_markers: 'Move the selected piece toward compatible markers',
} as const;

const phaseLabels = {
  acquire: markerCoverageStrategies.measure_support_motion,
  calibrate: markerCoverageStrategies.measure_remaining_directions,
  cycle: markerCoverageStrategies.change_controlled_support,
  move: markerCoverageStrategies.cover_compatible_markers,
};

type MarkerAssignment = { ink: number; sites: readonly Point[] };
type Step = { action: NativeCommand; cursor: Point; mode: 'acquire' | 'calibrate' | 'cycle' | 'move';
  poses?: readonly Point[]; expected_after: readonly Point[] | null; acquisition_focus_projection?: Point; unobserved_support_pixels?: number;
  materialContact?: MaterialContact; oppositeUnmeasured?: true; markerAssignment?: MarkerAssignment;
  acquisitionCandidates?: MarkerChoiceFacts['acquisitionCandidates']; excludedProbes?: MarkerPlacementDisplay['excludedProbes'] };
type PlacementExplanation = { pose: Point; markers: number; color: string; assignment: MarkerAssignment };
type RigidProposal = NativeProposal & { steps: readonly Step[]; measured: NativeRecord; count: number; needId: string; dismissedContacts?: readonly string[] };
type Proposal = RigidProposal | StopProposal;

const command = (action_ref: string): NativeCommand => ({ action_ref, data: {} });
const samePoint = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
const distance = ([x, y]: Point) => Math.abs(x) + Math.abs(y);
const position = ([x, y]: Point) => boardPixelLocation(x, y);
const location = ([l, t, r, b]: NativeBox) => position([Math.round((l + r) / 2), Math.round((t + b) / 2)]);
function bounds(points: Iterable<Point>): NativeBox | null {
  const entries = [...points];
  if (!entries.length) return null;
  const xs = entries.map(point => point[0]), ys = entries.map(point => point[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

function measurements(snapshot: NativeRecord | null): ConstellationEvidence {
  const measured = new ConstellationEvidence();
  if (snapshot) measured.restore(snapshot);
  return measured;
}

function contactObserved(measured: ConstellationEvidence, step: Step, rows: NativeRows): boolean {
  if (!step.materialContact || !step.expected_after || measured.active === null) return false;
  const active = measured.active, body = measured.bodies[active]!, model = measured.model!;
  const color = step.materialContact.region.color, pose = step.expected_after[active]!;
  if (body.color === color) return false;
  const otherSameColor = new PointSet(measured.bodies.flatMap((piece, index) => index !== active && piece.color === color
    ? [...constellationBodyPixels(piece, step.expected_after![index]!)] : []));
  const visibleChange = [...constellationBodyPixels(body, pose)].some(([x, y]) => !model.excluded.has([x, y])
    && !model.boundary_overlay.has([x, y]) && !otherSameColor.has([x, y]) && rows[y]?.[x] === color);
  if (!visibleChange) return false;
  const bodies = measured.bodies.map((piece, index) => index === active ? { ...body, color } : piece);
  return constellationAgreement(rows, model, bodies, step.expected_after, pose, active);
}

function explainMarkerStep(step: Step, active: number | null, placement: PlacementExplanation | undefined, colorSource: NativeBox | undefined,
  knownSelector: boolean, focusColor: string, evidence: string[]) {
  if (step.materialContact) return {
    why: `The projected move touches the color source at ${location(step.materialContact.region.box)}. ${placement
      ? `The piece needs ${placement.color} to cover its ${placement.markers} matching markers.` : 'The piece needs a matching color to cover its assigned markers.'}`,
    expected: 'Compare the piece’s color after contact and verify that the other pieces keep their positions.', evidence,
  };
  const next = active === null ? undefined : step.expected_after?.[active];
  if (next) {
    const from = active === null ? step.cursor : step.poses?.[active] ?? step.cursor;
    const shift = describeAxisTranslation(from, next);
    const marks = placement ? `${placement.markers} ${placement.color} ${placement.markers === 1 ? 'marker' : 'markers'}` : 'the matching markers';
    const closer = placement && distance(constellationMinus(next, placement.pose)) < distance(constellationMinus(from, placement.pose));
    return {
      why: colorSource ? `The piece needs the right color for ${marks}. This move follows the route to a possible source at ${location(colorSource)}.`
        : `${closer ? 'This move reduces the gap' : 'This move follows the projected route'} to a placement covering ${marks}. The other pieces can stay where they are.`,
      expected: `${shift ? `The selected piece should move ${shift}` : `Check the selected piece at ${position(next)}`} while the other pieces stay in place.${step.unobserved_support_pixels
        ? ' Part of the projected outline extends beyond the observed play area.' : ''}`, evidence,
    };
  }
  const input = addressedCommandLabel(step.action.action_ref) ?? step.action.action_ref;
  if (step.mode === 'cycle') return {
    why: knownSelector ? 'The route needs control of a different piece. An earlier test associated this input with a change of selection.'
      : `The directional controls are measured. ${input} is the first available command without a measured displacement, so SIC tests whether it selects another piece.`,
    expected: 'Check which piece receives the selection highlight before trying its movement controls.', evidence,
  };
  const unmeasured = `${input} comes first among the unmeasured commands SIC can test from here.`;
  return { why: step.acquisition_focus_projection
    ? `An earlier test measured how ${input} moves the highlight. From here it should reach ${position(step.acquisition_focus_projection)}, where SIC can compare which pixels follow it.`
    : step.oppositeUnmeasured
      ? `${input} has a measured displacement with no observed opposite. SIC repeats it from this untested position to check which movements are possible here.`
      : step.mode === 'calibrate' ? `SIC has identified the selected piece and needs to measure its remaining controls. ${unmeasured}`
        : `A single ${focusColor} pixel at ${position(step.cursor)} may mark which piece receives the controls. ${unmeasured}`,
  expected: 'Compare the highlight and the adjacent pieces before and after the input.', evidence };
}

function advancedMarkerFit(measured: ConstellationEvidence, step: Step) {
  const { active, bodies, model } = measured;
  if (active === null || !step.expected_after || step.materialContact) return;
  const piece = bodies[active]!;
  const assigned = step.markerAssignment?.ink === piece.color ? step.markerAssignment.sites : undefined;
  const target = assigned ?? [...(model?.targets.get(piece.color) ?? [])];
  if (!target.length) return;
  const from = constellationBodyPixels(piece, step.poses?.[active] ?? step.cursor);
  const to = constellationBodyPixels(piece, step.expected_after[active]!);
  const covered = target.filter(point => to.has(point));
  if (!covered.some(point => !from.has(point))) return;
  return { from, to, covered, total: target.length, color: piece.color, assigned: !!assigned };
}

function describeMarkerReturn(measured: ConstellationEvidence, step: Step, rows: NativeRows, matched: boolean | null,
  palette: readonly string[]) {
  if (matched === true && measured.active !== null && step.expected_after) {
    const next = step.expected_after[measured.active]!, from = step.poses?.[measured.active] ?? step.cursor;
    const shift = describeAxisTranslation(from, next);
    const fit = advancedMarkerFit(measured, step);
    const count = fit && (fit.total === 1 ? 'the' : fit.covered.length === fit.total ? `${fit.total}` : `${fit.covered.length} of ${fit.total}`);
    const coverage = fit ? ` Its returned outline matches a placement covering ${count} ${fit.assigned ? 'assigned' : 'known'} ${colorName(fit.color, palette)} ${fit.total === 1 ? 'marker' : 'markers'}.` : '';
    return `The selected piece ${shift ? `moved ${shift}` : `reached ${position(next)}`} and the other tracked pieces fit their previous positions.${coverage}`;
  }
  if (matched === false) return 'The visible shapes or selection differ from the projected arrangement. SIC stops this route.';
  const focus = measured.model && constellationFocus(rows, measured.model);
  return focus && !samePoint(focus, step.cursor) ? `The highlight moved from ${position(step.cursor)} to ${position(focus)}. SIC uses that observation to check which piece responds.`
    : focus ? 'The highlight stayed in the same position. SIC checks whether the input changed the surrounding pieces.' : undefined;
}

function observeMarkerFit(measured: ConstellationEvidence, step: Step, rows: NativeRows, frames: readonly NativeRows[]) {
  const fit = advancedMarkerFit(measured, step);
  if (!fit || !frames.length) return;
  const { model, active, bodies } = measured, poses = step.expected_after!;
  if (!model || active === null || !constellationAgreement(rows, model, bodies, poses, poses[active]!, active)) return;
  return observedTrackedRegions(frames, rows, [
    { label: 'Selected piece before the move', box: bounds(fit.from)! },
    { label: 'Selected piece after the move', box: bounds(fit.to)! },
    { label: 'Known matching markers under the returned outline', box: bounds(fit.covered)! },
  ]);
}

function observeMarkerCompletion(measured: ConstellationEvidence, step: Step, frames: readonly NativeRows[]) {
  const { model, active, bodies } = measured, poses = step.expected_after;
  if (!model?.targets.size || active === null || !poses || !step.poses) return undefined;
  const markers = [...model.targets].flatMap(([color, points]) => [...points].map(point => ({ color, point })));
  if (!markers.length) return undefined;
  const covers = (pieces: typeof bodies, positions: readonly Point[]) => {
    const occupied = pieces.map((piece, i) => constellationBodyPixels(piece, positions[i]!));
    return markers.every(({ color, point }) => pieces.some((piece, i) => piece.color === color && occupied[i]!.has(point)));
  };
  if (covers(bodies, step.poses)) return undefined;
  const expected = step.materialContact ? bodies.map((body, i) => i === active ? { ...body, color: step.materialContact!.region.color } : body) : bodies;
  if (!covers(expected, poses)) return undefined;
  const targetBox = bounds(markers.map(marker => marker.point));
  if (!targetBox) return undefined;
  const regions = bodies.flatMap((body, i) => [bounds(constellationBodyPixels(body, step.poses![i]!)),
    bounds(constellationBodyPixels(body, poses[i]!))].filter((box): box is NativeBox => box !== null));
  const projected = encloseReturnRegions(targetBox, regions);
  const [left, top, right, bottom] = projected;
  const visible: NativeBox = [Math.max(0, left), Math.max(0, top), Math.min(model.width - 1, right), Math.min(model.height - 1, bottom)];
  const clipped = visible.some((value, index) => value !== projected[index]);
  const proof = observedCompletionFrame(frames, visible, frame =>
    (!step.materialContact || contactObserved(measured, step, frame))
    && constellationAgreement(frame, model, expected, poses, poses[active]!, active));
  return proof ? { resolutionCompletion: proof,
    reviewEvidence: 'The winning animation shows the pieces in the projected arrangement that covers the markers of each color.'
      + (clipped ? ' Part of the projected outline extends outside the visible board.' : '') } : undefined;
}

export function nextMarkerProbe(measured: ConstellationEvidence, rows: NativeRows, cursor: Point, inputs: readonly string[], retainProbeExclusions = false): Step | null {
  const model = measured.model!;
  const untried = (input: string) => !measured.tried.has(JSON.stringify([input, cursor]));
  const unknown = inputs.find(input => !measured.motion.has(input) && input !== measured.selector && untried(input));
  if (measured.active === null) {
    if (unknown) return { action: command(unknown), cursor, mode: 'acquire', expected_after: null };
    const origin = measured.samples[0]!.focus;
    const offsets = measured.samples.map(sample => constellationMinus(sample.focus, origin));
    const contactRisk = markerAcquisitionRisk(measured, rows, cursor);
    const exclusions: NonNullable<MarkerPlacementDisplay['excludedProbes']>[number][] = [];
    const candidates = [...measured.motion].flatMap(([input, vector]) => {
      const point = constellationPlus(cursor, vector), [x, y] = point;
      // Same short-circuit order as the acquisition filter. Retain the first
      // actual rejection rather than reconstructing it from missing ranks.
      const reason = !inputs.includes(input) ? 'unavailable' as const
        : !untried(input) ? 'already_tested' as const
        : constellationOutside(new PointSet([point]), model).size ? 'outside' as const
        : measured.bodies.some((body, i) => constellationBodyPixels(body, measured.poses[i]!).has(point)) ? 'occupied' as const
        : null;
      if (reason) { if (retainProbeExclusions) exclusions.push({ input, point, reason }); return []; }
      const independent = offsets.some(offset => vector[0] * offset[1] !== vector[1] * offset[0]);
      const risk = contactRisk(point), backgroundMatching = rows[y]![x] === model.background;
      return [{ input, point, rank: 4 * risk + 2 * Number(!independent) + Number(!backgroundMatching), risk, independent, backgroundMatching }];
    });
    candidates.sort((a, b) => a.rank - b.rank);
    const choice = candidates[0];
    if (!choice) return null;
    const displacement = constellationMinus(choice.point, cursor);
    const excludedProbes = exclusions.filter(({ point }) => {
      const opposite = constellationMinus(point, cursor);
      return opposite[0] === -displacement[0] && opposite[1] === -displacement[1];
    });
    return { action: command(choice.input), cursor, mode: 'acquire', expected_after: null,
      acquisition_focus_projection: choice.point, acquisitionCandidates: candidates,
      ...(excludedProbes.length ? { excludedProbes } : {}) };
  }
  if (measured.motion.size < 4) {
    const vectors = [...measured.motion.values()];
    const input = unknown ?? [...measured.motion].find(([key, vector]) =>
      inputs.includes(key) && untried(key) && !vectors.some(other => samePoint(other, [-vector[0], -vector[1]])))?.[0];
    return input ? { action: command(input), cursor, mode: 'calibrate', expected_after: null,
      ...(!unknown ? { oppositeUnmeasured: true } : {}) } : null;
  }
  const input = measured.selector ?? inputs.find(key => !measured.motion.has(key));
  return input && inputs.includes(input) ? { action: command(input), cursor, mode: 'cycle', expected_after: null } : null;
}

export function measureMarkerSelection(observation: NativeObservation, rows: NativeRows, snapshot: NativeRecord | null) {
  const measured = measurements(snapshot);
  if (!snapshot) {
    measured.epoch = observation.level_epoch;
    measured.firstObservation = observation.observation_ref;
    const regions = measureMarkerMaterialRegions(observation, rows);
    measured.model = (regions.length ? measureConstellationLayout(observation, rows, regions) : null)
      ?? measureConstellationLayout(observation, rows);
    if (measured.model) {
      const movingColors = measureUnassignedMaterial(observation, rows, measured.model);
      if (movingColors.length) measured.model.movingColors = movingColors;
    }
  }
  return measured;
}

export function bindMarkerSelection(measured: ConstellationEvidence, model: NonNullable<ConstellationEvidence['model']>, rows: NativeRows) {
  const retained = measured.active === null ? null : measured.poses[measured.active]!;
  const cursor = constellationFocus(rows, model) ?? (measured.complete && retained
    && constellationCursorAt(rows, model, retained, measured.bodies, measured.poses, measured.active) ? retained : null);
  if (!cursor) return null;
  if (!measured.samples.length) measured.samples.push({ focus: cursor, material: constellationMaterial(rows, model) });
  if (measured.active === null) {
    const learned = acquireConstellation(measured.samples, model);
    if (learned) {
      measured.active = measured.bodies.length;
      measured.bodies.push(learned);
      measured.poses.push(cursor);
    }
  }

  return cursor;
}

export async function projectMarkerStep(observation: NativeObservation, rows: NativeRows, keys: readonly string[], snapshot: NativeRecord | null) {
  const measured = measureMarkerSelection(observation, rows, snapshot), model = measured.model;
  if (!model || measured.retired) return null;
  const cursor = bindMarkerSelection(measured, model, rows);
  if (!cursor) return null;
  const current = bounds([cursor])!;
  const rationale = (step: Step, target?: Point) => {
    const active = measured.active, body = active === null ? undefined : measured.bodies[active];
    const markers = body && target ? [...model.targets.get(body.color) ?? []].filter(point => body.mask.has(constellationMinus(point, target))) : undefined;
    const delta = target ? constellationMinus(target, cursor) : undefined;
    return markerChoiceRationale({ mode: step.mode, command: step.action.action_ref, active, cursor,
      knownSelector: measured.selector === step.action.action_ref, complete: measured.complete,
      acquisitionProjection: step.acquisition_focus_projection, acquisitionCandidates: step.acquisitionCandidates,
      oppositeUnmeasured: !!step.oppositeUnmeasured, acquiredControls: [...measured.motion],
      unmeasured: keys.filter(key => !measured.motion.has(key) && key !== measured.selector && !measured.tried.has(JSON.stringify([key, cursor]))),
      ...(target && body && markers ? { placement: { pose: target, ink: body.color, markers: markers.length } } : {}),
      from: cursor, next: active === null ? undefined : step.expected_after?.[active],
      ...(delta ? { reducingCommands: [...measured.motion].filter(([key, vector]) => keys.includes(key)
        && distance(constellationMinus(delta, vector)) < distance(delta)).map(([key]) => key) } : {}) },
    [observation.observation_ref, ...measured.refs.values()]);
  };
  if (!measured.complete) {
    const step = nextMarkerProbe(measured, rows, cursor, keys);
    return step ? { step, measured: measured.state(), actor: current, goal: current, rationale: rationale(step) } : null;
  }
  const active = measured.active;
  if (active === null || !constellationAgreement(rows, model, measured.bodies, measured.poses, cursor, active)) return null;
  const quantum = [...measured.motion.values()].flat().reduce((result, value) => gcd(result, Math.abs(value)), 0);
  if (!quantum) return null;
  const options = await constellationMechanicalPoseOptions(observation, rows, measured.bodies, measured.poses, model, quantum);
  const goal = constellationJointGoal(measured.bodies, measured.poses, model, quantum, options);
  if (!goal || measured.poses.every((pose, i) => samePoint(pose, goal[i]!))) return null;
  const target = goal[active]!, targetBox = bounds(constellationBodyPixels(measured.bodies[active]!, target))!;
  const actor = bounds(constellationBodyPixels(measured.bodies[active]!, cursor)) ?? current;
  const delta = constellationMinus(target, cursor);
  if (distance(delta) === 0) {
    const selector = measured.selector;
    if (!selector || !keys.includes(selector)) return null;
    const step: Step = { action: command(selector), cursor, mode: 'cycle', poses: measured.poses, expected_after: null };
    return { step, measured: measured.state(), actor, goal: targetBox, rationale: rationale(step, target) };
  }
  const move = [...measured.motion].find(([key, vector]) => keys.includes(key)
    && distance(constellationMinus(delta, vector)) < distance(delta));
  if (!move) return null;
  const poses = [...measured.poses];
  poses[active] = constellationPlus(cursor, move[1]);
  const hidden = constellationOutside(constellationBodyPixels(measured.bodies[active]!, poses[active]!), model).size;
  const step: Step = { action: command(move[0]), cursor, mode: 'move', poses: measured.poses, expected_after: poses,
    unobserved_support_pixels: hidden };
  return { step, measured: measured.state(), actor, goal: targetBox, rationale: rationale(step, target) };
}

export async function observeMarkerStep(projection: NonNullable<Awaited<ReturnType<typeof projectMarkerStep>>>,
  before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows) {
  const measured = measurements(projection.measured), { step } = projection;
  const packet = { steps: [step] };
  rememberExposedMarkers(after, second, measured, step.expected_after ?? undefined);
  const result = await measured.record(before, after, step.action, first, second, packet, 0);
  measured.events = [];
  return { matched: !measured.retired && (step.mode === 'move' || !!result.measured_vector || !!result.selection_local_occlusion_observed),
    retired: measured.retired, snapshot: measured.state() };
}

export function createSicVerifyMarkerPlacement(): NativeFamily<Proposal> {
  let snapshot: NativeRecord | null = null;
  let count = 0;
  let dismissedContacts: readonly string[] = [];
  let stopMemory: StopMemory | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: verifyMarkerPlacementId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, inputs, remaining, execution) {
      const keys = inputs.filter(input => !Object.keys(input.data ?? {}).length && input.action_ref !== 'ACTION7').map(input => input.action_ref);
      if (remaining < 1 || keys.length < 3) return null;
      const epoch = observation.level_epoch;
      const previous = stopMemory?.epoch !== epoch && snapshot?.complete && snapshot.epoch === epoch - 1
        ? measurements(snapshot) : null;
      const recentStop = stopMemory?.epoch === epoch - 1 && !stopMemory.retired ? stopMemory : null;
      const learned: StopControls | null = recentStop
        ? { motion: recentStop.motion, selector: recentStop.selector, refs: recentStop.refs }
        : previous?.selector ? { motion: [...previous.motion], selector: previous.selector, refs: [...previous.refs.values()] } : null;
      const stop = await proposeStopPlacement(observation, rows, keys, remaining, stopMemory, learned, decide, execution);
      if (stop) return stop;
      const prior = snapshot?.epoch === observation.level_epoch ? snapshot : null;
      const issued = prior ? count : 0;
      const dismissed = prior ? dismissedContacts : [];
      const measured = measureMarkerSelection(observation, rows, prior);
      const model = measured.model;
      if (!model || measured.retired || !model.movingColors?.length && issued >= 64) return null;
      const cursor = bindMarkerSelection(measured, model, rows);
      if (!cursor) return null;

      let step: Step | null = null;
      const route: Step[] = [];
      const comparisons: (ReturnType<typeof describeMarkerRouteStarts> | null)[] = [];
      const choiceComparisons: Pick<MarkerChoiceFacts, 'routeCommands' | 'routeStarts' | 'reducingCommands'>[] = [];
      let destination: NativeBox | null = null;
      let finalPlacement: NativeBox | null = null;
      let colorSource: NativeBox | undefined;
      let placement: PlacementExplanation | undefined;
      const active = measured.active;
      const palette = observation.palette ?? [];
      const explainPlacement = (pose: Point, color: number, owner: number): PlacementExplanation | undefined => {
        const targets = model.targets.get(color);
        if (!targets) return;
        const body = measured.bodies[owner]!;
        const sites = [...targets].filter(point => body.mask.has(constellationMinus(point, pose)));
        return sites.length ? { pose, markers: sites.length, color: colorName(color, palette), assignment: { ink: color, sites } } : undefined;
      };
      if (!measured.complete) step = nextMarkerProbe(measured, rows, cursor, keys, true);
      else if (active !== null && constellationAgreement(rows, model, measured.bodies, measured.poses, cursor, active)) {
        if (model.materialRegions) {
          const next = nextMarkerMaterialMove(measured, keys, dismissed);
          if (next?.kind === 'cycle' && measured.selector && keys.includes(measured.selector)) {
            // The material planner cycles only after this piece fits its assigned color and pose.
            placement = explainPlacement(measured.poses[active]!, measured.bodies[active]!.color, active);
            step = { action: command(measured.selector), cursor, mode: 'cycle', poses: measured.poses, expected_after: null };
          } else if (next?.kind === 'move') {
            const poses = [...measured.poses];
            poses[active] = next.next;
            finalPlacement = bounds(constellationBodyPixels(measured.bodies[active]!, next.goal));
            colorSource = next.source;
            destination = next.contact?.region.box ?? colorSource ?? finalPlacement;
            const material = colorSource && model.materialRegions.find(region => region.box.every((value, i) => value === colorSource?.[i]));
            placement = explainPlacement(next.goal, material?.color ?? measured.bodies[active]!.color, active);
            step = { action: command(next.key), cursor, mode: 'move', poses: measured.poses,
              expected_after: poses, ...(next.contact ? { materialContact: next.contact } : {}) };
            comparisons.push(describeMarkerRouteStarts(next.routeStarts, next.key, next.commands));
            choiceComparisons.push({ routeCommands: next.commands, routeStarts: next.routeStarts });
          }
        } else {
          const quantum = [...measured.motion.values()].flat().reduce((result, value) => gcd(result, Math.abs(value)), 0);
          if (!quantum) return null;
          const options = await constellationMechanicalPoseOptions(observation, rows, measured.bodies, measured.poses, model, quantum);
          const goal = constellationJointGoal(measured.bodies, measured.poses, model, quantum, options);
          if (!goal || measured.poses.every((pose, i) => samePoint(pose, goal[i]!))) return null;
          const delta = constellationMinus(goal[active]!, measured.poses[active]!);
          destination = bounds(constellationBodyPixels(measured.bodies[active]!, goal[active]!));
          placement = explainPlacement(goal[active]!, measured.bodies[active]!.color, active);
          if (distance(delta) === 0) {
            if (measured.selector && keys.includes(measured.selector)) step = { action: command(measured.selector), cursor, mode: 'cycle',
              poses: measured.poses, expected_after: null };
          } else {
            let poses = measured.poses;
            let at = cursor;
            for (let i = 0; i < Math.min(remaining, 64 - issued, 16); i++) {
              const offset = constellationMinus(goal[active]!, at);
              const moves = [...measured.motion].filter(([key, vector]) => keys.includes(key)
                && distance(constellationMinus(offset, vector)) < distance(offset));
              const move = moves[0];
              if (!move) break;
              const next = [...poses];
              next[active] = constellationPlus(at, move[1]);
              const hidden = constellationOutside(constellationBodyPixels(measured.bodies[active]!, next[active]!), model).size;
              if (hidden && route.length) break;
              route.push({ action: command(move[0]), cursor: at, mode: 'move', poses, expected_after: next, unobserved_support_pixels: hidden });
              choiceComparisons.push({ reducingCommands: moves.map(([key]) => key) });
              const direction = addressedCommandLabel(move[0]) ?? move[0];
              comparisons.push(moves.length > 1 ? {
                why: `${direction} is the first measured command that moves this piece closer to its assigned placement.`,
                alternatives: moves.slice(1).map(([input]) => ({
                  id: `Move with ${addressedCommandLabel(input) ?? input}`, applicability: 'applicable', result: 'lower_priority',
                  reason: `This command also reduces the distance to the placement. SIC checks the measured directions in their acquired order and ${direction} comes first.`,
                })),
              } : null);
              if (hidden) break;
              poses = next;
              at = next[active]!;
            }
            step = route[0] ?? null;
          }
        }
      }
      if (!step) return null;
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...new Set([...measured.refs.values()].filter(value => value !== ref))];
      const mode = execution?.reasoningMode ?? (step.mode === 'move' ? 'solving' : measured.complete ? 'assimilation' : 'exploration');
      const routeSupported = step.mode === 'move';
      const knownInteraction = step.mode === 'cycle' && measured.selector === step.action.action_ref;
      const facts = { routeSupported, knownInteraction, eligibleProbe: !routeSupported && !knownInteraction, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = routeSupported ? 'P07' : knownInteraction ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const label = step.materialContact ? 'Check whether contact changes the piece to the marker color'
        : colorSource ? 'Approach a candidate source of the marker color' : phaseLabels[step.mode];
      const parent = 'G_official_completion';
      const objective = { kind: 'place_independently_controlled_supports', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['selected_piece', 'other_pieces', 'compatible_markers'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_observed_marker_coverage' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'marker-coverage:' + need.id, steps = route.length ? route : [step];
      const actions = steps.map(leg => leg.action);
      const focusColor = colorName(model.focus_color, observation.palette ?? []);
      return { status: 'proposed', kind: verifyMarkerPlacementId, actions,
        steps: steps.map((leg, index) => {
          const before = leg.poses, projected = leg.expected_after;
          const otherProjections = active !== null && leg.mode === 'move' && placement && !colorSource
            && !leg.materialContact && choiceComparisons[index]?.routeCommands !== undefined
            && before && projected && before.length === projected.length && before.length === measured.bodies.length
            ? before.flatMap((point, i) => i === active ? [] : [{ before: point, projected: projected[i]! }])
            : undefined;
          const explanation = { ...explainMarkerStep(leg, active, placement, colorSource, measured.selector === leg.action.action_ref, focusColor, evidence),
            boardFocus: markerBoardFocus(rows),
            choice: markerPlacementChoice({ mode: leg.mode, command: leg.action.action_ref, active, cursor: leg.cursor,
              knownSelector: measured.selector === leg.action.action_ref, complete: measured.complete, acquisitionProjection: leg.acquisition_focus_projection,
              oppositeUnmeasured: !!leg.oppositeUnmeasured, contact: leg.materialContact ? { expected: leg.materialContact.expected, color: leg.materialContact.region.color, box: leg.materialContact.region.box } : undefined,
              source: colorSource, placement: placement ? { pose: placement.pose, markers: placement.markers, ink: placement.assignment.ink } : undefined,
              from: active === null ? undefined : leg.poses?.[active] ?? leg.cursor, next: active === null ? undefined : leg.expected_after?.[active],
              acquiredControls: [...measured.motion], unmeasured: keys.filter(key => !measured.motion.has(key) && key !== measured.selector
                && !measured.tried.has(JSON.stringify([key, leg.cursor]))), assignment: placement?.assignment, acquisitionCandidates: leg.acquisitionCandidates,
              ...choiceComparisons[index] }, { highlightInk: model.focus_color,
              pieceInk: active === null ? null : measured.bodies[active]!.color,
              ...(leg.unobserved_support_pixels === undefined ? {} : { unobservedSupportPixels: leg.unobserved_support_pixels }),
              ...(otherProjections?.length ? { otherProjections } : {}),
              ...(leg.excludedProbes?.length ? { excludedProbes: leg.excludedProbes } : {}),
              ...(leg.acquisition_focus_projection ? { backgroundInk: model.background,
                acquisitionOffsets: measured.samples.map(sample => constellationMinus(sample.focus, measured.samples[0]!.focus)) } : {}) }, evidence) };
          const compared = comparisons[index];
          return { ...leg, ...(placement ? { markerAssignment: placement.assignment } : {}), resolutionExplanation: compared ? { ...explanation, why: `${explanation.why} ${compared.why}`,
            ...(compared.alternatives.length ? { alternatives: compared.alternatives } : {}) } : explanation };
        }),
        measured: measured.state(), count: issued, needId: need.id,
        dismissedContacts: dismissed,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch, levels_completed: observation.levels_completed },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Bring movable pieces onto compatible markers when their controls are known', mode,
          situation: measured.complete ? label : label + '. Some pixels may belong to overlapping pieces.',
          agenda: [], evidence, triggerCard: decision.receipt.workflow,
          actor: active === null ? bounds([cursor]) : bounds(constellationBodyPixels(measured.bodies[active]!, cursor)),
          otherSupports: measured.bodies.flatMap((body, i) => i === active ? [] : [bounds(constellationBodyPixels(body, measured.poses[i]!))]),
          targets: destination ? [destination, ...(finalPlacement && finalPlacement !== destination ? [finalPlacement] : [])] : [...model.targets.values()].map(bounds) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (isStopProposal(proposal)) {
        const admitted = proposal.stopMemory.epoch === observation.level_epoch && (index === 0
          ? proposal.binding?.observation_ref === observation.observation_ref
          : stopProjectionMatches(proposal, index - 1, packet.frame_rows));
        return { admitted, reason: admitted ? 'visible_contact_route_bound' : 'visible_contact_route_changed' };
      }
      const result = measurements(proposal.measured).before(proposal, index, packet, observation);
      return { admitted: result.admitted, reason: result.reason };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isStopProposal(proposal)) {
        const matched = before.level_epoch === after.level_epoch && before.state === after.state
          && stopProjectionMatches(proposal, index, second);
        return { matched, seal_prefix: !matched || index + 1 === proposal.stopSteps.length,
          reason: matched ? 'observed_shape_and_marker_pose' : 'shape_or_marker_pose_changed',
          observed: describeStopReturn(proposal, index, matched, after.palette ?? []) };
      }
      const measured = measurements(proposal.measured), step = proposal.steps[index]!;
      rememberExposedMarkers(after, second, measured, step.expected_after ?? undefined);
      if (contactObserved(measured, step, second)) return { matched: true, seal_prefix: true, reason: 'observed_material_change_with_preserved_supports',
        observed: 'The selected piece took on the color at the source. The visible arrangement confirms the other pieces kept their positions.' };
      const result = measured.after(proposal, index, before, after, first, second);
      if (step.materialContact?.expected && result.matched) return { matched: false, seal_prefix: true, reason: 'material_contact_without_color_change',
        observed: 'The piece reached the projected position and kept its old visible color. SIC sets this contact aside.' };
      return { matched: result.matched, seal_prefix: result.seal_prefix, reason: result.reason,
        observed: describeMarkerReturn(measured, step, second, result.matched, after.palette ?? []) };
    },
    async record(before, after, command, first, second, proposal, index, frames = []) {
      const proof = after.levels_completed > before.levels_completed
        ? isStopProposal(proposal) ? observeStopCompletion(proposal, index, frames)
          : observeMarkerCompletion(measurements(proposal.measured), proposal.steps[index]!, frames)
        : undefined;
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...proof };
      if (isStopProposal(proposal)) {
        const local = index > 0 && stopMemory?.epoch === before.level_epoch ? stopMemory : proposal.stopMemory;
        const step = proposal.stopSteps[index]!;
        stopMemory = observeStopPlacement(local, step, second, after.observation_ref);
        const comparison = (stopMemory.scene === step.expected
          ? observeStopSelection(local.scene, step.expected, second, frames) ?? observeStopShapeContact(local.scene, step, second, frames)
          : undefined) ?? markerReturnComparison(first, second, frames);
        return { events: [], ...(stopMemory.layout.contactReturns !== local.layout.contactReturns
          ? { reviewEvidence: 'The return identifies which source supplied the color, while the contour matches the projection.' } : {}),
          ...(comparison ? { resolutionAnimation: comparison } : {}), ...proof };
      }
      const retained = index > 0 && count === proposal.count + index && snapshot?.epoch === before.level_epoch;
      const measured = measurements(retained ? snapshot : proposal.measured);
      const step = proposal.steps[index]!, contact = step.materialContact;
      rememberExposedMarkers(after, second, measured, step.expected_after ?? undefined);
      const fit = !proof ? observeMarkerFit(measured, step, second, frames) : undefined;
      dismissedContacts = proposal.dismissedContacts ?? [];
      if (contact && measured.active !== null) {
        if (contactObserved(measured, step, second)) {
          measured.bodies[measured.active]!.color = contact.region.color;
          measured.refs.set('material:' + contact.region.box.join(','), after.observation_ref);
        } else if (contact.expected) {
          dismissedContacts = [...dismissedContacts, markerContactKey(contact.region, step.expected_after![measured.active]!)];
        }
      }
      await measured.record(before, after, command, first, second, proposal, index);
      measured.events = [];
      snapshot = measured.state();
      count = proposal.count + index + 1;
      const comparison = fit ?? markerReturnComparison(first, second, frames);
      return { events: [], ...(comparison ? { resolutionAnimation: comparison } : {}), ...proof };
    },
    state: () => ({ snapshot, count, dismissedContacts, ...(stopMemory ? { stopMemory } : {}) }),
    restore(value) {
      snapshot = structuredClone(value.snapshot as NativeRecord | null ?? null);
      count = typeof value.count === 'number' ? value.count : 0;
      dismissedContacts = Array.isArray(value.dismissedContacts) ? value.dismissedContacts as string[] : [];
      stopMemory = structuredClone(value.stopMemory as StopMemory | undefined) ?? null;
    },
  };
}
