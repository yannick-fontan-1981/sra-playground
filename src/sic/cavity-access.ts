import { controlSample, openingSample } from './slide-control-return.ts';
import { explainSlide, measureSlide } from './slide-projection-clarity.ts';
import { cavityAccessChoice, jointSlideChoice } from './choice-motion-rationales.ts';
import { inputChoiceRationale } from './choice-input-rationale.ts';
import { measureOpenCavityStopGeometry, rectangularOpenComplements } from '../logos-engine/v6-cavity-measurements.ts';
import { supportParts, supportResidualCorrespondences } from '../logos-engine/v6-support-measurements.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { describeMeasuredPatch, encloseReturnRegions, measureChangedRegions, previewChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { firstSceneChange, observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';
import { sicNeedId } from './need-identity.ts';
import { acquireTemporalOpening, intersectsBox, movingOpeningMask, planTemporalCavity } from './temporal-cavity.ts';
import { explainInputChoice, observeInputMovement } from './observed-command-explanation.ts';
import { observedCommandFrontier, rememberCommandReturn, type ObservedCommandChoice, type ObservedCommandGraph } from './observed-command-frontier.ts';
import { addressedCommandLabel, boardPixelLocation } from './public-command-label.ts';
import { pairedOpenings } from './paired-opening.ts';
import { visibleCommandPanel } from './visible-command-panel.ts';
import { chooseJointSlide, observeJointSlide, occupiedSlideOpenings, readJointSlide, readSingleSlide, slideBox, type JointSlide, type JointSlideStep } from './joint-slide.ts';
import { measureSlideBoundary, measureSlideBoundarySample, rectangularSlideInteriors, type SlideBoundary } from './slide-boundary.ts';

export const cavityAccessId = 'sic_cavity_access';
const objective = 'G_official_completion';
const slotComparisonsPerDirection = 8;
export const cavityStrategies = {
  follow_timed_slide: 'Time a slide around a moving obstacle',
  follow_measured_slide: 'Follow a measured slide',
  learn_slide_control: 'Measure a direction',
  compare_direction_after_motion: 'Compare a direction at another phase',
  compare_access_to_slot: 'Explore access to a slot between matching sides',
} as const;
const graph = compileStrategyGraph({ id: 'understand_access_to_open_cavity', version: 3, order: 'FALLBACK',
  priorities: ['follow_timed_slide', 'follow_measured_slide', 'learn_slide_control', 'compare_direction_after_motion', 'compare_access_to_slot'] as const,
  strategies: {
    follow_timed_slide: [{ fact: 'timedRoute', expected: true, label: 'Both observed-motion hypotheses support the same route' }],
    follow_measured_slide: [{ fact: 'conditionalRoute', expected: true, label: 'The measured stop and open face support a route' }],
    learn_slide_control: [{ fact: 'untestedDirection', expected: true, label: 'An available direction remains unmeasured' }],
    compare_direction_after_motion: [{ fact: 'reachableContrast', expected: true, label: 'A reachable board offers a new timing comparison' }],
    compare_access_to_slot: [{ fact: 'reachableSlotContrast', expected: true, label: 'Matching sides mark a candidate slot and a new return can be compared' }],
  },
}, ['timedRoute', 'conditionalRoute', 'untestedDirection', 'reachableContrast', 'reachableSlotContrast']);
// Directions and animation offsets use row/column order.
type Displacement = { action: string; delta: NativePoint; ref: string };
type Stop = { claim_ref: string; local_row_pitch: number; local_column_pitch: number; revisable_floor_value: number; stop_surface_values: number[] };
type State = { epoch: number; body: readonly [number, number, number] | null; floor: number | null;
  directions: Record<string, Displacement>; recent: Displacement | null; tried: string[]; packet: readonly NativeRows[]; stop: Stop | null;
  motion: ReturnType<typeof acquireTemporalOpening>; motionEvidence: readonly string[]; transitions: ObservedCommandGraph;
  interiors?: NativeBox[]; seams?: SlideBoundary[]; slotBody?: true; rejectedSlotContact?: true;
  rejectedSlotContactRef?: string;
  slots: readonly NativeBox[]; slotEvidence: string | null; slotChecks?: number;
  lastSlotReturn?: string; lastRepeatedSlotReturn?: string };
type Proposal = NativeProposal & { key: string; needId: string; expectedStop?: NativePoint; expectedFrame?: string; reviewOpenings?: readonly NativeBox[];
  slots?: readonly NativeBox[]; comparesSlot?: true; measuresDirection?: true; checksSlideStop?: true; joint?: { local: JointSlide; step: JointSlideStep } };
const empty: State = { epoch: 0, body: null, floor: null, directions: {}, recent: null, tried: [], packet: [], stop: null,
  motion: null, motionEvidence: [], transitions: {}, slots: [], slotEvidence: null };

function matchingBodies(rows: NativeRows, [color, width, height]: NonNullable<State['body']>) {
  return supportParts(rows).filter(part => part.area === width * height && part.value === color
    && part.bbox.width === width && part.bbox.height === height);
}

function bodyOutsideMask(rows: NativeRows, body: NonNullable<State['body']>, motion: State['motion']) {
  const mask = motion && movingOpeningMask(rows, motion);
  return matchingBodies(rows, body).filter(({ bbox: { left, top, right, bottom } }) =>
    !mask || !intersectsBox([left, top, right, bottom], mask));
}

function reviewMeasuredSlide(first: NativeRows, settled: NativeRows, frames: readonly NativeRows[], state: State,
  openings: readonly NativeBox[]) {
  const { body, motion } = state;
  if (!body) return undefined;
  const before = bodyOutsideMask(first, body, motion), after = bodyOutsideMask(settled, body, motion);
  if (before.length !== 1 || after.length !== 1) return undefined;
  const toBox = ({ bbox: { left, top, right, bottom } }: typeof before[number]): NativeBox => [left, top, right, bottom];
  const start = toBox(before[0]!);
  const stop = toBox(after[0]!);
  const stayed = start[0] === stop[0] && start[1] === stop[1];
  const where = boardPixelLocation(stop[0], stop[1]);
  const reviewEvidence = stayed ? `The tracked piece stayed at ${where}.` : `The tracked piece came to rest at ${where}.`;
  const focus = [{ label: 'Tracked piece before the command', box: start }, { label: 'Observed stopping point', box: stop },
    ...openings.map(box => ({ label: 'Opening on the planned route', box }))];
  return { reviewEvidence, resolutionAnimation: observedTrackedRegions(frames, settled, focus) };
}

function observedRectangleTranslation(first: NativeRows, second: NativeRows, motion: NonNullable<State['motion']>) {
  const beforeMask = movingOpeningMask(first, motion), afterMask = movingOpeningMask(second, motion);
  if (!beforeMask || !afterMask) return [];
  const before = supportParts(first), after = supportParts(second);
  const openings = rectangularOpenComplements(after);
  const bodies = (parts: typeof before, mask: NativeBox) => parts.flatMap(part => {
    const { left, top, right, bottom, width, height } = part.bbox;
    const bbox: NativeBox = [left, top, right, bottom];
    return part.area === width * height && !intersectsBox(bbox, mask)
      && openings.some(([, box]) => box.width === width && box.height === height)
      ? [{ bbox, position: [left, top] as const, palette_value: part.value }] : [];
  });
  const old = bodies(before, beforeMask), next = bodies(after, afterMask);
  const key = (body: (typeof old)[number]) => [body.palette_value, body.bbox[2] - body.bbox[0], body.bbox[3] - body.bbox[1]].join(',');
  return old.flatMap(body => {
    const signature = key(body);
    const matches = next.filter(candidate => key(candidate) === signature);
    if (matches.length !== 1 || old.filter(candidate => key(candidate) === signature).length !== 1) return [];
    const to = matches[0]!;
    return (body.position[0] === to.position[0]) !== (body.position[1] === to.position[1]) ? [{ before: body, after: to }] : [];
  });
}

type SlidePosition = { point: NativePoint; packetIndex: number };

function measureAnimationSlide(positions: readonly (SlidePosition | null)[], width: number, height: number) {
  let sample: { direction: NativePoint; previous: SlidePosition; position: SlidePosition } | null = null;
  for (const [i, position] of positions.slice(1).entries()) {
    const previous = positions[i];
    if (!position || !previous) continue;
    const dr = position.point[0] - previous.point[0], dc = position.point[1] - previous.point[1];
    if ((dr === 0) === (dc === 0) || Math.abs(dr) > height || Math.abs(dc) > width) continue;
    const direction = [Math.sign(dr), Math.sign(dc)] as const;
    if (sample && (sample.direction[0] !== direction[0] || sample.direction[1] !== direction[1])) return null;
    sample ??= { direction, previous, position };
  }
  return sample;
}

export function animationSlideDirection(positions: readonly (NativePoint | null)[], width: number, height: number): NativePoint | null {
  return measureAnimationSlide(positions.map((point, packetIndex) => point && { point, packetIndex }), width, height)?.direction ?? null;
}

function explainSlideSample(sample: NonNullable<ReturnType<typeof measureAnimationSlide>>, width: number, height: number) {
  const { previous, position } = sample;
  const box = ({ point: [row, column] }: SlidePosition): NativeBox => [column, row, column + width - 1, row + height - 1];
  const start = box(previous), end = box(position);
  return {
    ...(previous.packetIndex > 0 ? { beforeFrameIndex: previous.packetIndex - 1 } : {}),
    frameIndex: position.packetIndex - 1,
    bounds: encloseReturnRegions(start, [end]),
    comparison: 'tracked_sites' as const,
    focus: [{ label: 'Matching shape at the earlier position', box: start }, { label: 'Matching shape at the later position', box: end }],
  };
}

function measureAccess(state: State, observation: NativeObservation, rows: NativeRows, bbox: NativeRecord) {
  const options = observation.available_action_refs.filter(action => /^ACTION[1-4]$/.test(action));
  return measureOpenCavityStopGeometry({
    frame: { rows }, components: { components: supportParts(rows) }, available_action_refs: observation.available_action_refs,
    current_observed_frame: { rows }, current_observation_frame_ref: observation.observation_ref,
    input_aligned_entity_bboxes: [bbox], current_input_aligned_underlay_values: [state.floor],
    interface_action_translation_deltas: Object.values(state.directions).map(d => [d.action, ...d.delta]),
    known_action_translation_deltas: state.recent ? [[state.recent.action, ...state.recent.delta]] : [],
    last_action_ref: state.recent?.action, canonical_surface_stop_facts: state.stop ? [state.stop] : [],
    canonical_screen_wrap_facts: state.seams ?? [], latest_ordered_action_frames: state.packet.map(frame => ({ rows: frame })),
    route_generation_policy: { open_cavity_action_order: options, open_cavity_search_state_bound: 256 },
  });
}

function projectedSlideChange(local: JointSlide, step: JointSlideStep) {
  const moved = local.world.pieces.filter(({ at }, index) => {
    const next = step.next.pieces[index]?.at;
    return next && (next[0] !== at[0] || next[1] !== at[1]);
  }).length;
  const phaseChanges = local.world.patrols.some((patrol, index) => {
    const next = step.next.patrols[index];
    return next && (next.at[0] !== patrol.at[0] || next.at[1] !== patrol.at[1]
      || next.direction[0] !== patrol.direction[0] || next.direction[1] !== patrol.direction[1]);
  });
  return { moved, phaseChanges };
}

function slideLocation([column, row]: NativePoint): string {
  return boardPixelLocation(column, row);
}

function slideReturnPositions(local: JointSlide, step: JointSlideStep): string {
  const stops = step.next.pieces.map(({ at }, index) => {
    const previous = local.world.pieces[index]!.at;
    return previous[0] === at[0] && previous[1] === at[1]
      ? `the piece at ${slideLocation(previous)} stays there`
      : `the piece at ${slideLocation(previous)} stops at ${slideLocation(at)}`;
  });
  const obstacles = step.next.patrols.map(({ at, direction: [dx, dy] }) => {
    const heading = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
    return `the obstacle is centered at ${slideLocation(at)}, heading ${heading}`;
  });
  return [...stops, ...obstacles].join(' and ');
}

function explainJointSlide(local: JointSlide, step: JointSlideStep, observedSeam?: string, rejectedContact?: string) {
  const multiple = !!local.board.open, { moved, phaseChanges } = projectedSlideChange(local, step);
  const distance = step.distance + (step.distance === 1 ? ' command' : ' commands');
  const basis = local.refs.length > 1 ? 'Using the measured slide' : 'Using a provisional slide model';
  const matching = slideLocation(local.board.colored.at);
  const other = local.board.open;
  const openings = other ? `${matching} and ${slideLocation(other)}` : matching;
  const beforeCount = other ? occupiedSlideOpenings(local.world, local.board).length : 0;
  const nextCount = other ? occupiedSlideOpenings(step.next, local.board).length : 0;
  const milestone = step.nextPlacement;
  const placement = milestone && `The next projected placement is at ${milestone.openings.map(slideLocation).join(' and ')} in ${
    milestone.moves} ${milestone.moves === 1 ? 'command' : 'commands'}, counting this one.`;
  const jointProgress = placement ?? (beforeCount === nextCount
    ? `The two openings are projected to keep the same occupancy after this command (${nextCount} of 2).`
    : `This command is projected to change the number of occupied openings from ${beforeCount} to ${nextCount}.`);
  const aim = multiple ? `bring both pieces to their openings at ${openings} together` : `approach the matching opening at ${matching}`;
  const why = step.temporarilyVacatesSeat
    ? `One piece is already in its opening. The route moves it aside so the other piece can approach, then puts both in place within ${distance}.${
      placement ? ' ' + placement : ''}`
    : step.crossedSeam ? (observedSeam
      ? `An earlier animation shows this slide continuing across opposite edges. SIC can use that crossing to ${aim}.`
      : `The projected route crosses between opposite edges to ${aim}. The next animation can test that crossing.`)
    : !moved && phaseChanges
      ? `This command keeps ${multiple ? 'both pieces' : 'the piece'} in place while the obstacle advances or turns. The projected route reaches the ${multiple ? 'two openings' : 'opening'} at ${openings} in ${distance}, including this one.`
    : step.goal === 'contact'
      ? `${basis}, SIC found a way to contact the opening at ${matching} in ${distance}. The route tests whether contact during a slide is sufficient to advance.`
    : multiple ? `The route aims to stop both pieces in their openings at ${openings} on the same return in ${distance}. ${jointProgress}${
      local.world.patrols.length ? ' The projection accounts for the obstacle advancing before the pieces slide.' : ''}`
    : `${basis}${local.world.patrols.length ? ' and the projected obstacle positions' : ''}, SIC found a route of ${distance} to stop in the matching opening at ${matching}.`;
  const returnCheck = `On this command, check whether ${slideReturnPositions(local, step)}.`;
  const expected = step.goal === 'contact' && step.reachedSlot
    ? `${returnCheck} The animation can also show contact with the opening at ${matching}.`
    : returnCheck;
  const revision = rejectedContact && step.goal === 'settle' ? { observationRef: rejectedContact,
    explanation: 'The earlier contact trial did not advance the level. SIC is testing a route that brings the piece to rest in the opening.' } : undefined;
  const boardFocus = other ? [
    { label: 'Opening for the matching piece', box: slideBox(local, local.board.colored.at) },
    { label: 'Other opening', box: slideBox(local, other) },
    ...step.next.pieces.map(({ at }, i) => ({ label: `Projected stop for piece ${i + 1}`, box: slideBox(local, at) })),
  ] : undefined;
  return { why, expected, ...(boardFocus ? { boardFocus, retainDecisionBoard: true } : {}),
    ...(observedSeam ? { primaryEvidence: observedSeam } : {}), ...(revision ? { revision } : {}) };
}

function observedJointStop(local: JointSlide, step: JointSlideStep) {
  return `The settled board confirms that ${slideReturnPositions(local, step)}.`;
}

function filledBox(rows: NativeRows, [left, top, right, bottom]: NativeBox, ink: number) {
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    if (rows[y]?.[x] !== ink) return false;
  }
  return true;
}

function reviewJointBoundary(local: JointSlide, step: JointSlideStep, first: NativeRows, settled: NativeRows, frames: readonly NativeRows[]) {
  const { board, world } = local;
  const axis = step.direction[0] ? 0 : 1, cross = 1 - axis;
  const bounds = encloseReturnRegions(slideBox(local, [0, 0]), [slideBox(local, [board.width - 1, board.height - 1])]);
  for (const piece of world.pieces) {
    if (world.pieces.filter(peer => peer.ink === piece.ink && peer.at[cross] === piece.at[cross]).length !== 1) continue;
    const start = slideBox(local, piece.at);
    if (!filledBox(first, start, piece.ink)) continue;
    const along = Array.from({ length: axis === 0 ? board.width : board.height }, (_, index) =>
      slideBox(local, axis === 0 ? [index, piece.at[1]] : [piece.at[0], index]));
    const unpainted = along.filter(box => !filledBox(first, box, piece.ink) || box[0] === start[0] && box[1] === start[1]);
    const trace: (NativePoint | null)[] = [[start[0], start[1]], ...frames.map(frame => {
      const hits = unpainted.filter(box => filledBox(frame, box, piece.ink));
      return hits.length === 1 ? [hits[0]![0], hits[0]![1]] as NativePoint : null;
    })];
    const crossing = measureSlideBoundarySample(trace, bounds, board.pitch, board.pitch, step.direction);
    if (!crossing) continue;
    const boxAt = ([x, y]: NativePoint): NativeBox => [x, y, x + board.pitch - 1, y + board.pitch - 1];
    const cellAt = ([x, y]: NativePoint): NativePoint => [(x - board.origin[0]) / board.pitch, (y - board.origin[1]) / board.pitch];
    const departure = boxAt(crossing.departure), arrival = boxAt(crossing.arrival);
    const observed = `The animation shows the piece at one edge (${slideLocation(cellAt(crossing.departure))}) and then at the opposite edge (${slideLocation(cellAt(crossing.arrival))}). ${observedJointStop(local, step)}`;
    return { reviewEvidence: observed, resolutionFinding: { verdict: 'supported' as const, observed },
      resolutionAnimation: { frameIndex: crossing.afterIndex - 1, ...(crossing.beforeIndex > 0 ? { beforeFrameIndex: crossing.beforeIndex - 1 } : {}),
        bounds: encloseReturnRegions(departure, [arrival]), comparison: 'tracked_sites' as const,
        focus: [{ label: 'Edge before the crossing', box: departure }, { label: 'Opposite edge after the crossing', box: arrival }] } };
  }
  const focus = [...world.pieces.map(piece => ({ label: 'Piece before the slide', box: slideBox(local, piece.at) })),
    ...step.next.pieces.map(piece => ({ label: 'Observed stop', box: slideBox(local, piece.at) }))];
  const animation = observedTrackedRegions(frames, settled, focus);
  return { reviewEvidence: `${observedJointStop(local, step)} The crossing itself remains unverified in the returned frames.`,
    ...(animation ? { resolutionAnimation: animation } : {}) };
}

function inkInBox(rows: NativeRows, [left, top, right, bottom]: NativeBox, ink: number) {
  let count = 0;
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    if (rows[y]?.[x] === ink) count++;
  }
  return count;
}

function paintedOpeningContact(before: NativeRows, active: readonly NativeRows[], ink: number, origin: NativeBox,
  target: NativeBox, edge: NativeBox, preceding: NativeBox) {
  const startedInLane = origin.every((coordinate, index) => coordinate === preceding[index]);
  const area = (edge[2] - edge[0] + 1) * (edge[3] - edge[1] + 1);
  if (inkInBox(before, edge, ink) * 4 > area || !startedInLane && filledBox(before, preceding, ink)) return undefined;
  // A marking inside the opening may also obscure part of the contacting piece.
  const frameIndex = active.findIndex((frame, index) => filledBox(frame, target, ink)
    && inkInBox(frame, edge, ink) * 4 >= area * 3 && filledBox(active[index - 1] ?? before, preceding, ink)
    && inkInBox(frame, preceding, ink) * 4 <= area);
  return frameIndex < 0 ? undefined : { frameIndex, bounds: encloseReturnRegions(target, [origin, edge, preceding]) };
}

export function observeSlideOpenings(local: JointSlide, step: JointSlideStep, before: NativeRows, frames: readonly NativeRows[]) {
  const { board, world } = local;
  const colored = slideBox(local, board.colored.at), open = board.open && slideBox(local, board.open);
  const origins = world.pieces.map(piece => ({ box: slideBox(local, piece.at), ink: piece.ink }));
  const inks = new Set([...world.pieces, ...step.next.pieces].map(piece => piece.ink));
  const compatible = (rows: NativeRows) => filledBox(rows, colored, board.colored.ink)
    && (!open || [...inks].some(ink => filledBox(rows, open, ink)));
  const vacated = (rows: NativeRows) => origins.some(({ box, ink }) => filledBox(before, box, ink) && !filledBox(rows, box, ink));
  const bounds = encloseReturnRegions(colored, [...origins.map(origin => origin.box), ...(open ? [open] : [])]);
  const boundary = firstSceneChange(before, frames);
  const active = boundary < 0 ? frames : frames.slice(0, boundary);
  if (!compatible(before)) {
    const proof = observedCompletionFrame(active, bounds, frame => compatible(frame) && vacated(frame));
    return proof ? { proof, contactOnly: false } : undefined;
  }
  if (open || step.goal !== 'contact' || origins.length !== 1) return undefined;
  const [x, y] = board.colored.at, [dx, dy] = step.direction;
  const wrap = (value: number, size: number) => (value + size) % size;
  const edge = slideBox(local, [wrap(x - dx, board.width), wrap(y - dy, board.height)]);
  const preceding = slideBox(local, [wrap(x - 2 * dx, board.width), wrap(y - 2 * dy, board.height)]);
  const proof = paintedOpeningContact(before, active, board.colored.ink, origins[0]!.box, colored, edge, preceding);
  return proof ? { proof, contactOnly: true } : undefined;
}

export function reviewSettledOpenings(before: NativeRows, settled: NativeRows, frames: readonly NativeRows[],
  openings: readonly NativeBox[], sameBoard: boolean) {
  if (!openings.length) return undefined;
  const changed: NativeBox[] = [], unchanged: NativeBox[] = [];
  for (const opening of openings) {
    const [left, top, right, bottom] = opening;
    const changedInside = !sameBoard && before.slice(top, bottom + 1).some((row, y) =>
      row.slice(left, right + 1).some((pixel, x) => pixel !== settled[top + y]?.[left + x]));
    (changedInside ? changed : unchanged).push(opening);
  }
  const changedText = changed.length === 1 ? 'One candidate opening changed appearance'
    : `${changed.length} candidate openings changed appearance`;
  const unchangedText = unchanged.length === 1 ? 'one candidate opening kept its appearance'
    : `${unchanged.length} candidate openings kept their appearance`;
  const result = changed.length && unchanged.length ? `${changedText} and ${unchangedText}`
    : changed.length ? changedText : `${unchangedText[0]!.toUpperCase()}${unchangedText.slice(1)}`;
  const focus = [
    ...changed.slice(0, 1).map(box => ({ label: 'Candidate opening with a visible change', box })),
    ...unchanged.slice(0, 1).map(box => ({ label: 'Candidate opening with the same appearance', box })),
  ];
  const animation = observedTrackedRegions(frames, settled, focus);
  return { reviewEvidence: `${result} on the settled board.`,
    ...(animation ? { resolutionAnimation: animation } : {}) };
}

function observeMeasuredOpening(before: NativeRows, frames: readonly NativeRows[], local: State, openings: readonly NativeBox[]) {
  const boundary = firstSceneChange(before, frames);
  const active = boundary < 0 ? frames : frames.slice(0, boundary), parts = supportParts(before);
  const arrivals = openings.flatMap(target => {
    const width = target[2] - target[0] + 1, height = target[3] - target[1] + 1;
    const possible = local.body ? bodyOutsideMask(before, local.body, local.motion)
      : parts.filter(part => part.bbox.width === width && part.bbox.height === height && part.area === width * height);
    if (local.body && possible.length !== 1) return [];
    return possible.flatMap(({ bbox, value: ink }) => {
      const origin: NativeBox = [bbox.left, bbox.top, bbox.right, bbox.bottom];
      if (bbox.width !== width || bbox.height !== height || intersectsBox(origin, target)) return [];
      if (filledBox(before, target, ink)) {
        const shift = ([left, top, right, bottom]: NativeBox, dx: number, dy: number): NativeBox =>
          [left + dx, top + dy, right + dx, bottom + dy];
        return ([[width, 0], [-width, 0], [0, height], [0, -height]] as const).flatMap(([dx, dy]) => {
          const proof = paintedOpeningContact(before, active, ink, origin, target, shift(target, dx, dy), shift(target, 2 * dx, 2 * dy));
          return proof ? [{ proof, origin, target, contactOnly: true }] : [];
        });
      }
      const bounds = encloseReturnRegions(origin, [target]), visibleTarget = inkInBox(before, target, ink) === 0;
      const proof = observedCompletionFrame(active, bounds, frame => {
        if (filledBox(frame, origin, ink)) return false;
        const visible = bodyOutsideMask(frame, [ink, width, height], local.motion);
        if (visible.length === 1) {
          const { left, top, right, bottom } = visible[0]!.bbox;
          return intersectsBox([left, top, right, bottom], target);
        }
        // The piece can partly disappear behind a marking drawn inside the opening.
        return visible.length === 0 && visibleTarget && inkInBox(frame, target, ink) * 4 >= width * height * 3;
      });
      return proof ? [{ proof, origin, target, contactOnly: false }] : [];
    });
  });
  return arrivals.length === 1 ? arrivals[0] : undefined;
}

export function createSicCavityAccess(): NativeFamily<Proposal> {
  let state: State = structuredClone(empty);
  let joint: JointSlide | null = null, rejectedJointEpoch: number | null = null;
  const learn = (before: NativeObservation, after: NativeObservation, command: NativeCommand, first: NativeRows, second: NativeRows,
    frames: readonly NativeRows[] = [], proposal?: Proposal) => {
    if (after.level_epoch !== before.level_epoch || after.state !== before.state) return;
    if (!proposal && (state.epoch !== before.level_epoch || !state.slotBody)) return;
    if (state.epoch !== before.level_epoch) state = { ...structuredClone(empty), epoch: before.level_epoch };
    state.interiors ??= rectangularSlideInteriors(first, supportParts(first));
    if (proposal?.slots?.length) {
      state.slots = proposal.slots;
      state.slotEvidence = before.observation_ref;
    }
    if (proposal?.comparesSlot) {
      state.slotChecks = (state.slotChecks ?? 0) + 1;
      state.lastSlotReturn = after.observation_ref;
      if (after.frame_hash === before.frame_hash || Object.hasOwn(state.transitions, after.frame_hash)) state.lastRepeatedSlotReturn = after.observation_ref;
    }
    const key = `${before.frame_hash}:${command.action_ref}`;
    if (!state.tried.includes(key)) state.tried.push(key);
    rememberCommandReturn(state.transitions, before.frame_hash, after.frame_hash, command.action_ref, after.observation_ref);
    state.motion = acquireTemporalOpening(first, second, command.action_ref, after.observation_ref, state.motion);
    if (state.motion?.otherEvidence && !state.motionEvidence.length) state.motionEvidence = [state.motion.otherEvidence, state.motion.evidence];
    const openings = rectangularOpenComplements(supportParts(second));
    const correspondences = state.motion ? observedRectangleTranslation(first, second, state.motion)
      : supportResidualCorrespondences(before, after, first, second).candidates;
    const moved = correspondences.filter((pair: { after: { bbox: number[]; palette_value: number } }) => {
      const [l, t, r, b] = pair.after.bbox, width = r! - l! + 1, height = b! - t! + 1;
      return openings.some(([, box]) => width === box.width && height === box.height)
        && (!state.body || state.body[0] === pair.after.palette_value && state.body[1] === width && state.body[2] === height);
    });
    if (!state.body && state.slots.length === 1 && state.interiors.length) {
      const local = readSingleSlide(first, before, supportParts(first), [], [], state.interiors);
      if (local) {
        const piece = local.world.pieces[0]!;
        state.body = [piece.ink, local.board.pitch, local.board.pitch];
        state.slotBody = true;
      }
    }
    if (!state.slotBody && moved.length !== 1) return;
    const pair = moved.length === 1 ? moved[0] : undefined;
    if (pair) {
      const { before: from, after: to } = pair;
      const delta = [to.position[1] - from.position[1], to.position[0] - from.position[0]] as const;
      if ((delta[0] === 0) !== (delta[1] === 0)) {
        state.body = [to.palette_value, to.bbox[2] - to.bbox[0] + 1, to.bbox[3] - to.bbox[1] + 1];
        const [l, t, r, b] = from.bbox, floor = new Set<number>();
        for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) floor.add(second[y]![x]!);
        if (floor.size === 1 && !floor.has(to.palette_value)) state.floor = [...floor][0]!;
        state.recent = { action: command.action_ref, delta, ref: after.observation_ref };
      } else if (!state.slotBody) return;
    }
    const body = state.body;
    if (!body) return;
    state.packet = [first, ...(frames.length ? frames : [second])];
    const [, width, height] = body;
    const positions = state.packet.map((frame): NativePoint | null => {
      const bodies = bodyOutsideMask(frame, body, state.motion);
      return bodies.length === 1 ? [bodies[0]!.bbox.left, bodies[0]!.bbox.top] : null;
    });
    const visiblePositions = positions.flatMap<SlidePosition | null>((p, packetIndex) =>
      p ? [{ point: [p[1], p[0]], packetIndex }] : state.slotBody ? [null] : []);
    const sample = measureAnimationSlide(visiblePositions, width, height);
    const direction = sample?.direction ?? null;
    if (direction) {
      state.directions[command.action_ref] = { action: command.action_ref, delta: direction, ref: after.observation_ref };
      const known = state.seams ??= [];
      for (const bounds of state.interiors) {
        const fact = measureSlideBoundary(positions, bounds, width, height, [direction[1], direction[0]], after.observation_ref);
        if (fact && !known.some(prior => prior.directed_edge_pair_ref === fact.directed_edge_pair_ref
          && prior.playable_origin_column === fact.playable_origin_column && prior.playable_origin_row === fact.playable_origin_row)) known.push(fact);
      }
    }
    const matches = bodyOutsideMask(second, body, state.motion);
    const checked = matches.length === 1 && state.floor !== null ? measureAccess(state, after, second, matches[0]!.bbox) : null;
    if (checked?.open_cavity_observed_first_stop_matches && state.floor !== null && !state.stop) {
      state.stop = { claim_ref: after.observation_ref, local_row_pitch: height, local_column_pitch: width,
        revisable_floor_value: state.floor, stop_surface_values: checked.open_cavity_stop_surface_values ?? [] };
    }
    const event = pair && state.recent ? { kind: 'sic_observed_slide', command: command.action_ref,
      delta: state.recent.delta, direction, observation: after.observation_ref } : undefined;
    return { event, sample: frames.length ? sample : null };
  };
  return {
    id: cavityAccessId,
    propose(observation, rows, inputs, remaining) {
      const options = inputs.filter(command => /^ACTION[1-4]$/.test(command.action_ref));
      if (remaining < 1 || options.length < 2) return null;
      const ref = observation.observation_ref;
      const components = supportParts(rows);
      const local = state.epoch === observation.level_epoch ? state : empty;
      const directions = Object.values(local.directions);
      const shared = joint?.epoch === observation.level_epoch ? joint
        : (rejectedJointEpoch !== observation.level_epoch ? readJointSlide(rows, observation, components) : null)
          ?? (directions.length >= 2 && local.interiors?.length ? readSingleSlide(rows, observation, components,
            directions.map(d => [d.action, [d.delta[1], d.delta[0]]]), local.seams ?? [], local.interiors) : null);
      const jointStep = shared && chooseJointSlide(shared, remaining, !local.rejectedSlotContact);
      const jointAction = jointStep && options.find(command => command.action_ref === jointStep.input
        && (shared?.board.open || !local.tried.includes(`${observation.frame_hash}:${command.action_ref}`)));
      if (shared && jointStep && jointAction) {
        const proof: [string, ...string[]] = [ref, ...shared.refs.filter(value => value !== ref)];
        const multiple = !!shared.board.open;
        const situation = jointStep.temporarilyVacatesSeat ? 'Leave the first seat temporarily so both pieces can finish together'
          : multiple ? 'Check where both pieces stop and how the moving obstacle changes' : 'Check the predicted slide toward the matching slot';
        const goal = { kind: 'occupy_compatible_openings_simultaneously', scope: ref.split(':revision:', 1)[0]!,
          subjects: multiple ? ['controlled_pieces', 'colored_seat', 'generic_seat', 'moving_obstacle'] : ['controlled_piece', 'colored_seat'],
          parentObjective: objective, satisfactionContract: 'observe_official_progress_after_compatible_slots_are_occupied' };
        const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence: proof }, id = `cavity:${need.id}`;
        const strategy = 'follow_timed_slide', actions = [jointAction];
        const observedSeam = jointStep.crossedSeam ? local.seams?.find(fact => {
          const direction = local.directions[jointAction.action_ref]?.delta;
          return direction && fact.directed_edge_pair_ref === `edge_pair:${direction[0]}:${direction[1]}` && shared.refs.includes(fact.claim_ref);
        })?.claim_ref : undefined;
        return { status: 'proposed', kind: cavityAccessId, actions,
          steps: [{ action: jointAction, expected_after: jointStep.next,
            resolutionExplanation: { ...explainJointSlide(shared, jointStep, observedSeam, local.rejectedSlotContactRef),
              choice: explainSlide(jointSlideChoice({ goal: jointStep.goal, multiple, vacates: !!jointStep.temporarilyVacatesSeat,
                crossesSeam: !!jointStep.crossedSeam, seamEvidence: observedSeam ?? null,
                ...projectedSlideChange(shared, jointStep), distance: jointStep.distance,
                beforeOccupied: occupiedSlideOpenings(shared.world, shared.board).length,
                afterOccupied: occupiedSlideOpenings(jointStep.next, shared.board).length,
                obstacleCount: shared.world.patrols.length, rejectedContact: local.rejectedSlotContactRef ?? null,
                nextPlacement: jointStep.nextPlacement ?? null, before: shared.world, projected: jointStep.next,
                model: { board: shared.board, rules: shared.rules, inputs: shared.inputs } }, proof), shared, jointStep, rows) } }], joint: { local: shared, step: jointStep },
          key: observation.frame_hash + ':' + jointAction.action_ref, needId: need.id,
          binding: { observation_ref: ref, level_epoch: observation.level_epoch },
          sicSituationCard: { strategy, need: multiple ? 'Bring both pieces to their compatible seats on the same return' : 'Bring the piece to its matching slot',
            situation, mode: shared.refs.length === 1 ? 'exploration' : 'solving', agenda: [], evidence: proof,
            ...(jointStep.crossedSeam ? { boundaryTraversal: observedSeam ? 'observed' : 'hypothesis' } : {}),
            controlledPieces: shared.world.pieces.map(piece => slideBox(shared, piece.at)),
            slots: [slideBox(shared, shared.board.colored.at), ...(shared.board.open ? [slideBox(shared, shared.board.open)] : [])],
            movingObstacles: shared.world.patrols.map(p => slideBox(shared, p.at)), remainingCommands: jointStep.distance },
          compositions: [{ id, observed: false, open_question: situation, relations: [`contributes_to:${objective}`] }],
          question: { reason: situation, hypothesis_refs: proof }, route_refs: proof,
          sicLocalDecision: { strategy, objective: { id, label: situation, parent: objective }, need },
          bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective, purpose: situation,
            evidence: proof, preconditions: {}, preserve_refs: [], actions, outcome_guard: { path: ['value'], contains: id } } };
      }
      const openings = rectangularOpenComplements(components).map(([, box]) => box);
      const visibleFit = openings.some(box => box.width > 1 && box.height > 1 && components.some(part => part.area === box.width * box.height
        && part.bbox.width === box.width && part.bbox.height === box.height));
      const testedEveryDirection = options.every(({ action_ref }) => local.tried.some(attempt => attempt.endsWith(`:${action_ref}`)));
      const shouldLookForSlots = !visibleFit || (!local.body && testedEveryDirection);
      const slots = local.slotEvidence ? local.slots : shouldLookForSlots ? pairedOpenings(rows, components) : [];
      if (!visibleFit && !slots.length) return null;
      const body = local.body && bodyOutsideMask(rows, local.body, local.motion);
      const measured = body?.length === 1 && local.floor !== null ? measureAccess(local, observation, rows, body[0]!.bbox) : null;
      const path: string[] = measured?.open_cavity_conditional_route_action_refs?.length ? measured.open_cavity_conditional_route_action_refs
        : measured?.open_cavity_next_stop_equals_core ? measured.open_cavity_nonreturn_first_action_refs ?? [] : [];
      const key = (action: string) => `${observation.frame_hash}:${action}`;
      const box = body?.length === 1 ? body[0]!.bbox : null;
      const temporal = box && local.motion && local.floor !== null ? planTemporalCavity(rows, [box.left, box.top, box.right, box.bottom],
        local.floor, local.motion, directions, remaining, ref) : null;
      const timed = options.find(command => command.action_ref === temporal?.action && !local.tried.includes(key(command.action_ref)));
      const known = options.find(command => command.action_ref === path[0] && !local.tried.includes(key(command.action_ref)));
      const unmeasured = visibleFit && !slots.length ? options.filter(command => !Object.hasOwn(local.directions, command.action_ref)) : [];
      const attemptsFor = (action: string) => local.tried.filter(attempt => attempt.endsWith(`:${action}`)).length;
      const firstTests = unmeasured.filter(command => attemptsFor(command.action_ref) === 0);
      const untested = firstTests[0]
        ?? (body?.length === 1 && local.floor !== null
          ? unmeasured.filter(command => !local.tried.includes(key(command.action_ref)))
            .sort((a, b) => attemptsFor(a.action_ref) - attemptsFor(b.action_ref))[0]
          : undefined);
      // A slot inferred from a visual arrangement may have no mechanical role. Hand off after
      // a bounded comparison when there is still no measured route or timed slide to follow.
      const otherInput = observation.available_action_refs.some(action => /^ACTION[56]$/.test(action));
      if (!timed && !known && testedEveryDirection && observation.available_action_refs.includes('ACTION6')
        && visibleCommandPanel(rows)) return null;
      const shareExploration = !!slots.length && testedEveryDirection && otherInput && local.lastSlotReturn === ref
        && local.lastRepeatedSlotReturn === ref;
      const canCompare = slots.length ? (local.slotChecks ?? 0) < slotComparisonsPerDirection * options.length
        : box && local.motionEvidence.length;
      let contrastChoice: ObservedCommandChoice | undefined;
      const frontier = !timed && !known && !untested && canCompare && !shareExploration
        ? observedCommandFrontier(local.transitions, observation.frame_hash, options.map(command => command.action_ref), remaining,
          undefined, undefined, choice => { contrastChoice = choice; }) : null;
      const contrast = options.find(command => command.action_ref === frontier?.action);
      const proof: [string, ...string[]] = [ref, ...new Set([...directions.map(direction => direction.ref), ...(local.stop ? [local.stop.claim_ref] : []),
        ...local.motionEvidence, ...(local.slotEvidence ? [local.slotEvidence] : []), ...(frontier?.first ? [frontier.first.evidence] : [])])];
      const { selected, entries } = resolveStrategyGraph({ graph, mode: 'active', facts: {
        timedRoute: { value: !!timed, evidence: proof }, reachableContrast: { value: !!contrast && !slots.length, evidence: proof },
        reachableSlotContrast: { value: !!contrast && !!slots.length, evidence: proof },
        conditionalRoute: { value: !!known, evidence: proof }, untestedDirection: { value: !!untested, evidence: [ref] },
      }, planners: { follow_timed_slide: () => timed ?? null, follow_measured_slide: () => known ?? null,
        learn_slide_control: () => untested ?? null, compare_direction_after_motion: () => contrast ?? null,
        compare_access_to_slot: () => contrast ?? null } });
      if (!selected) return null;
      const { id: strategy, plan: command } = selected;
      const labels = {
        follow_timed_slide: 'Test a slide timed against the moving obstacle',
        follow_measured_slide: 'Test a measured slide toward the open cavity',
        learn_slide_control: 'Measure a direction while looking for a movable piece that fits the opening',
        compare_direction_after_motion: frontier?.depth ? 'Follow an observed return to compare a direction at a new phase'
          : 'Compare an untried direction at the current obstacle phase',
        compare_access_to_slot: frontier?.depth ? 'Replay a witnessed transition to reach an untested board near a candidate slot'
          : 'Compare an untried direction while the purpose of the slot is still unknown',
      };
      const label = labels[strategy];
      let reviewOpenings: readonly NativeBox[] | undefined;
      if (strategy === 'follow_timed_slide' && temporal) reviewOpenings = [temporal.target];
      if (strategy === 'compare_access_to_slot') reviewOpenings = slots;
      if (strategy === 'follow_measured_slide' && measured?.open_cavity_core_bbox) {
        const [top, left, bottom, right] = measured.open_cavity_core_bbox;
        reviewOpenings = [[left, top, right, bottom]];
      }
      const positions = slots.slice(0, 3).map(([left, top, right, bottom]) =>
        boardPixelLocation(Math.floor((left + right) / 2), Math.floor((top + bottom) / 2)));
      const opening = slots.length === 1 ? `Two matching edges mark a possible opening near ${positions[0]}.`
        : `Matching edges mark ${slots.length} possible openings near ${positions.map(position => `(${position})`).join(', ')}${slots.length > positions.length ? ', and elsewhere' : ''}.`;
      const testedDirection = contrastChoice && addressedCommandLabel(contrastChoice.probe);
      const ranked = contrastChoice && frontier ? explainInputChoice(contrastChoice, frontier.depth, null, undefined, []) : undefined;
      const revisited = strategy === 'compare_access_to_slot' && local.lastRepeatedSlotReturn === ref;
      const earlierArrival = revisited ? Object.values(local.transitions).flat().find(transition =>
        transition.destination === observation.frame_hash && transition.evidence !== ref)?.evidence : undefined;
      const direction = strategy === 'learn_slide_control' ? addressedCommandLabel(command.action_ref) : undefined;
      const otherFirstTests = direction ? firstTests.filter(other => other !== command).flatMap(other => {
        const id = addressedCommandLabel(other.action_ref);
        return id ? [{ id, applicability: 'applicable', result: 'lower_priority',
          reason: `This direction is also untried. The test order puts ${direction} first.` }] : [];
      }) : [];
      const explanation = strategy === 'follow_timed_slide' && temporal ? {
        why: `Two possible reactions of the obstacle were consistent with earlier observations. Both project the same stop for this command on a route of ${temporal.distance} ${temporal.distance === 1 ? 'command' : 'commands'}.`,
        expected: 'Check both the obstacle’s next position and whether the piece stops at the predicted square.',
      } : strategy === 'follow_measured_slide' ? {
        why: path.length === 1 ? 'The measured slide predicts a stop in the opening that fits this piece.'
          : `The measured directions and stopping surfaces give a route of ${path.length} commands to the matching opening${
            reviewOpenings?.[0] ? ` at ${boardPixelLocation(reviewOpenings[0][0], reviewOpenings[0][1])}` : ''}, including this command.`,
        expected: 'Check where the piece stops and whether that matches the route to the opening.',
        ...(local.stop ? { primaryEvidence: local.stop.claim_ref } : {}),
        ...(box && reviewOpenings?.length ? { boardFocus: [
          { label: 'Tracked piece', box: [box.left, box.top, box.right, box.bottom] as NativeBox },
          ...reviewOpenings.map(box => ({ label: 'Opening on the planned route', box })),
        ], retainDecisionBoard: true } : {}),
      } : strategy === 'learn_slide_control' ? {
        why: local.tried.some(attempt => attempt.endsWith(`:${command.action_ref}`))
          ? 'Earlier tests did not establish a slide for this direction. The pieces are in a different arrangement, so SIC can try it again.'
          : `${otherFirstTests.length ? `The test order puts ${direction} first among the untried directions.`
            : 'This available direction has not been tried.'} SIC tests which matching piece, if any, moves and where it comes to rest.`,
        expected: 'Compare the matching pieces before and after the command to identify the one that moved and its stopping point.',
        mode: 'measurement',
        ...(otherFirstTests.length ? { alternatives: otherFirstTests } : {}),
      } : {
        why: [slots.length ? opening : 'The obstacle can reach different positions, so earlier tests may give a different stopping point.',
          ranked?.why].filter(Boolean).join(' '),
        expected: frontier?.depth ? 'Check that this command reproduces the known board before continuing to the test.'
          : slots.length ? 'Check whether a piece passes through an opening, stops in it, or stays outside.'
            : 'Compare the piece’s stopping point with the obstacle’s position in this return.',
        ...(revisited ? { revision: { observationRef: ref,
          explanation: 'The last comparison ended on a known board. SIC uses prior returns from that board to find the next untried test.',
          openQuestion: 'Which visible opening can receive a moving piece?' },
        ...(earlierArrival ? { primaryEvidence: earlierArrival } : {}) } : {}),
        ...(ranked?.alternatives ? { alternatives: ranked.alternatives } : {}),
        ...(ranked && 'plannedTest' in ranked ? { plannedTest: { ...ranked.plannedTest, question: slots.length
          ? `Does ${testedDirection} send a piece into or through an opening?`
          : `Where does the piece stop after ${testedDirection} at that obstacle position?` } }
          : { mode: 'measurement' }),
      };
      const motionMask = local.motion ? movingOpeningMask(rows, local.motion) : null;
      const goal = { kind: slots.length ? 'explore_access_to_slot' : 'access_open_cavity',
        scope: ref.split(':revision:', 1)[0]!, subjects: [slots.length ? 'paired_sides' : 'measured_cavity'],
        parentObjective: objective, satisfactionContract: 'observe_official_progress_after_access' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence: proof };
      const id = `cavity:${need.id}`;
      const actions = [command];
      return { status: 'proposed', kind: cavityAccessId, actions,
        steps: [{ action: command, expected_after: null, resolutionExplanation: { ...explanation,
          choice: cavityAccessChoice({ strategy, distance: strategy === 'follow_timed_slide' ? temporal?.distance ?? null : path.length || null,
            priorTests: attemptsFor(command.action_ref), firstTests: firstTests.length, unmeasured: unmeasured.length,
            slots: slots.length, revised: revisited, openingEvidence: local.slotEvidence, stoppingEvidence: local.stop?.claim_ref ?? null,
            candidates: unmeasured.map(candidate => ({ input: candidate.action_ref, attempts: attemptsFor(candidate.action_ref) })),
            command: command.action_ref, tracked: box && body?.length === 1 ? {
              box: [box.left, box.top, box.right, box.bottom], ink: body[0]!.value } : null,
            openings: reviewOpenings ?? [], replayFrame: frontier?.first?.destination ?? null,
            temporal: temporal ?? null, geometry: measured ?? null }, proof,
            contrastChoice && frontier ? inputChoiceRationale(contrastChoice, frontier.depth, null, undefined, proof) : undefined) } }],
        ...(reviewOpenings?.length ? { reviewOpenings } : {}),
        ...(local.motionEvidence.length || slots.length ? { sicSituationCard: {
          strategy, need: slots.length ? 'Find what the slot does and whether a piece can reach it' : 'Reach the opening with the controlled piece',
          mode: strategy === 'follow_timed_slide' || strategy === 'follow_measured_slide' ? 'solving' : 'exploration',
          situation: label, agenda: entries, evidence: proof,
          ...(motionMask ? { movingObstacle: motionMask } : {}),
          ...(box ? { controlledPiece: [box.left, box.top, box.right, box.bottom] } : {}),
          ...(slots.length ? { slots } : {}),
        } } : {}),
        ...(strategy === 'follow_timed_slide' && temporal ? { expectedStop: temporal.stop } : {}),
        ...(frontier?.first?.destination ? { expectedFrame: frontier.first.destination } : {}),
        ...(slots.length && !local.slotEvidence ? { slots } : {}),
        ...(strategy === 'compare_access_to_slot' ? { comparesSlot: true } : {}),
        ...(strategy === 'learn_slide_control' ? { measuresDirection: true } : {}),
        ...(strategy === 'follow_measured_slide' ? { checksSlideStop: true } : {}),
        key: key(command.action_ref), needId: need.id, binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${objective}`] }],
        question: { reason: label, hypothesis_refs: proof }, route_refs: proof,
        sicLocalDecision: { strategy, objective: { id, label, parent: objective }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective, purpose: label,
          evidence: proof, preconditions: {}, preserve_refs: [], actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_cavity_scope_bound' : 'cavity_scope_changed' };
    },
    after(proposal, _index, before, after, first, second, frames) {
      const scored = after.levels_completed > before.levels_completed;
      if (proposal.joint) {
        const { local, step } = proposal.joint;
        const matched = scored || before.level_epoch === after.level_epoch && !!observeJointSlide(second, local, step, after);
        return { matched, seal_prefix: true, reason: scored ? 'official_boundary'
          : matched ? 'slide_projection_confirmed' : 'slide_projection_refuted',
          ...(!scored ? { resolutionObservation: measureSlide(local, step, before.observation_ref, after.observation_ref, first, second, frames),
            observed: matched ? observedJointStop(local, step)
            : 'The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board.' } : {}),
          ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
      }
      const overlap = (scored || proposal.comparesSlot && !proposal.expectedFrame && before.level_epoch === after.level_epoch
        && before.state === after.state) && proposal.reviewOpenings && observeMeasuredOpening(first,frames ?? [],state,proposal.reviewOpenings);
      const sample = overlap && (scored || overlap.contactOnly) ? { family:cavityAccessId,
        schema:overlap.contactOnly ? 'sic.slide-contact.v1' : 'sic.slide-overlap.v1',
        input:proposal.actions[_index]!.action_ref, beforeRef:before.observation_ref, afterRef:after.observation_ref,
        frameIndex:overlap.proof.frameIndex, target:overlap.target }
        : !scored && proposal.measuresDirection && before.level_epoch === after.level_epoch
        ? controlSample(proposal.actions[_index]!.action_ref, before.observation_ref, after.observation_ref, { before:first, after:second, frames })
        : !scored && proposal.comparesSlot && !proposal.expectedFrame && before.level_epoch === after.level_epoch
          && before.state === after.state && proposal.reviewOpenings && !overlap
          ? openingSample(proposal.actions[_index]!.action_ref, before.observation_ref, after.observation_ref,
            { before:first, after:second, frames }, proposal.reviewOpenings) : undefined;
      const boxes = proposal.expectedStop && state.body ? bodyOutsideMask(second, state.body, state.motion) : [];
      const matched = scored ? null : proposal.expectedFrame ? after.frame_hash === proposal.expectedFrame
        : proposal.expectedStop && boxes.length === 1
          ? boxes[0]!.bbox.left === proposal.expectedStop[0] && boxes[0]!.bbox.top === proposal.expectedStop[1] : null;
      return { matched, seal_prefix: true, reason: scored ? 'official_boundary'
        : matched === false ? proposal.expectedFrame ? 'observed_board_differs_from_replayed_transition'
          : 'observed_return_contradicts_timing_forecast' : 'observe_slide_and_stop',
        ...(sample ? { resolutionObservation: sample.schema === 'sic.settled-openings.v1'
          ? { ...sample, revisited:Object.hasOwn(state.transitions, after.frame_hash) } : sample } : {}),
        ...(!scored && matched === true ? { observed: proposal.expectedFrame ? 'The board returned to the observed arrangement selected for the next comparison.'
          : 'The moving piece stopped at the projected square.' } : {}),
        ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
    },
    record(before, after, command, first, second, proposal, _index, frames) {
      if (proposal.joint) {
        const local = proposal.joint.local, step = proposal.joint.step;
        const scored = after.levels_completed > before.levels_completed;
        const arrival = scored || step.reachedSlot ? observeSlideOpenings(local, step, first, frames) : undefined;
        const proof = arrival?.proof;
        const completion = scored && proof ? { events: [], resolutionCompletion: proof, reviewEvidence: local.board.open
          ? 'Both pieces are visible in their compatible openings in the same animation frame.'
          : arrival?.contactOnly ? 'The animation tracks the piece to the opening. They share a color and appear as one shape at contact.'
          : 'The animation shows the piece enter the matching opening during the slide.' } : undefined;
        if (after.level_epoch !== before.level_epoch || after.state !== before.state) return completion ?? { events: [] };
        joint = observeJointSlide(second, local, step, after);
        if (!joint) rejectedJointEpoch = before.level_epoch;
        if (!local.board.open) {
          learn(before, after, command, first, second, frames, proposal);
          if (joint && step.reachedSlot && !state.rejectedSlotContact) {
            state.rejectedSlotContact = true;
            state.rejectedSlotContactRef = after.observation_ref;
          }
        }
        if (completion) return completion;
        if (joint && proof?.frameIndex != null) return { events: [],
          resolutionAnimation: { frameIndex: proof.frameIndex, bounds: proof.bounds },
          reviewEvidence: 'The animation shows contact with the opening. The game did not advance on this command.' };
        if (joint && step.crossedSeam) return { events: [], ...reviewJointBoundary(local, step, first, second, frames) };
        return { events: [], ...(joint && step.temporarilyVacatesSeat
          ? { reviewEvidence: 'The piece left its opening during the planned move. Both placements remain in the plan.' } : {}) };
      }
      const scored = after.levels_completed > before.levels_completed;
      const withinScene = before.level_epoch === after.level_epoch && before.state === after.state;
      const checksSlot = withinScene && proposal.comparesSlot && !proposal.expectedFrame;
      const arrival = proposal.reviewOpenings && (scored || checksSlot)
        ? observeMeasuredOpening(first, frames, state, proposal.reviewOpenings) : undefined;
      const stop = withinScene && proposal.checksSlideStop
        ? reviewMeasuredSlide(first, second, frames, state, proposal.reviewOpenings ?? []) : undefined;
      const learned = learn(before, after, command, first, second, frames, proposal);
      const events = learned?.event ? [learned.event] : [];
      const repeated = proposal.comparesSlot && state.lastRepeatedSlotReturn === after.observation_ref;
      if (arrival) {
        const contact = arrival.contactOnly
          ? 'The animation tracks a moving piece to one of the openings. At contact, the same-colored shapes appear joined.'
          : 'The animation shows a moving piece overlap the opening during the slide.';
        if (scored) return { events, resolutionCompletion: arrival.proof, reviewEvidence: contact };
        const observed = `${contact} The level stays open. The purpose of the opening remains unconfirmed.`;
        return { events, reviewEvidence: observed, resolutionFinding: { verdict: 'supported', observed },
          resolutionAnimation: { ...arrival.proof, comparison: 'tracked_sites', focus: [
            { label: 'Moving piece before the command', box: arrival.origin },
            { label: 'Opening reached during the slide', box: arrival.target },
          ] } };
      }
      if (withinScene && proposal.checksSlideStop) {
        return { events, ...(stop ?? { reviewEvidence: 'This return leaves the tracked piece’s stopping point unverified.' }) };
      }
      const sameBoard = before.frame_hash === after.frame_hash;
      const movement = withinScene && !scored && !proposal.expectedFrame && (checksSlot || proposal.measuresDirection)
        ? observeInputMovement(first, second, frames, before.palette ?? []) : undefined;
      const repeatEvidence = repeated
        ? sameBoard
          ? 'The settled board matches the arrangement immediately before the test.'
          : 'The settled board matches an arrangement SIC had already observed.'
        : '';
      if (checksSlot) {
        const openings = reviewSettledOpenings(first, second, frames, proposal.reviewOpenings ?? [], sameBoard);
        const limitation = 'The animation leaves it unclear whether a piece entered an opening.';
        const observed = [movement?.reviewEvidence, openings?.reviewEvidence, repeatEvidence, limitation].filter(Boolean).join(' ');
        const animation = movement?.resolutionAnimation ?? openings?.resolutionAnimation;
        return { events, ...(animation ? { resolutionAnimation: animation } : {}),
          ...(!movement && openings ? { resolutionObservation: { schema: 'sic.opening-comparison.v1',
            beforeRef: before.observation_ref, afterRef: after.observation_ref, command: command.action_ref, repeated, sameBoard } } : {}),
          reviewEvidence: observed, resolutionFinding: { verdict: 'undecided', observed } };
      }
      if (withinScene && proposal.measuresDirection) {
        const measured = state.directions[command.action_ref];
        if (measured?.ref === after.observation_ref) {
          const [row, column] = measured.delta;
          const direction = row ? (row < 0 ? 'up' : 'down') : (column < 0 ? 'left' : 'right');
          const sample = learned?.sample;
          const body = state.body;
          const observedSlide = sample && body
            ? `The rectangle SIC is tracking moves ${direction} between the two highlighted positions.`
            : `The ordered animation frames show the matching piece moving ${direction} during the slide.`;
          const observed = [movement?.reviewEvidence, observedSlide].filter(Boolean).join(' ');
          return { events, ...movement, reviewEvidence: observed,
            ...(!movement && sample && body ? { resolutionFinding: { verdict: 'supported' as const, observed } } : {}),
            ...(sample && body ? { resolutionAnimation: explainSlideSample(sample, body[1], body[2]) } : {}) };
        }
        if (movement) return { events, ...movement, ...(repeatEvidence ? { reviewEvidence: repeatEvidence } : {}) };
        if (sameBoard) {
          const label = addressedCommandLabel(command.action_ref) ?? 'this command';
          const unchanged = frames.length > 0 && frames.every(frame => frame.length === first.length && frame.every((row, y) =>
            row.length === first[y]!.length && row.every((value, x) => value === first[y]![x])));
          const observation = unchanged
            ? `After ${label}, every returned image matches the starting board.`
            : `After ${label}, the final board matches the starting board.`;
          return { events, reviewEvidence: `${observation} Whether this input can slide a piece in another arrangement remains open.` };
        }
        const matchingBounds = first.length === second.length && first.every((row, y) => row.length === second[y]?.length);
        const change = matchingBounds && first[0]?.length
          ? describeMeasuredPatch(previewChangedRegions(first, second, measureChangedRegions(first, second))) : undefined;
        return { events, reviewEvidence: `${change ?? 'The board changed.'} SIC could not identify a matching piece and establish its direction from this return.` };
      }
      return { events, ...movement, ...(repeatEvidence ? { reviewEvidence: repeatEvidence } : {}) };
    },
    observePublicOutcome(before, after, command, first, second, frames) {
      learn(before, after, command, first, second, frames);
    },
    state: () => ({ ...state, ...(joint ? { joint } : {}), ...(rejectedJointEpoch === null ? {} : { rejectedJointEpoch }) }),
    restore(value: NativeRecord) {
      const { joint: savedJoint, rejectedJointEpoch: rejected, ...legacy } = value;
      state = structuredClone(legacy as State);
      const saved = savedJoint as JointSlide | undefined;
      joint = saved && Array.isArray(saved.world?.patrols) ? structuredClone(saved) : null;
      rejectedJointEpoch = typeof rejected === 'number' ? rejected : null;
    },
  };
}
