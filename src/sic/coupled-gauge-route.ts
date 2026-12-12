import { extensionObservation } from './extension-return.ts';
import { gaugeChoiceRationale, type GaugeChoiceFacts } from './choice-gauge-rationale.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBoardFocus, NativeBox, NativeCommand, NativeEntity, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseInteraction, interactionModule } from './observed-interaction-card.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { chooseClearanceRoute, clearanceEdge, clearanceMoved, clearanceObserved, clearancePressAlternatives, clearanceProject, clearanceProjectionProblem, extensionButtonMask,
  readClearanceLayout, type ClearanceLayout, type ClearanceMove, type ClearanceProjection, type ExtensionWitness } from './extension-clearance.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { chooseTurningRoute, initialTurningPose, moveTurningPose, projectTurningPose, readTurningLayout, turningEdge, turningObserved, turningPressAlternatives, turningProjectionProblem,
  type TurningLayout, type TurningMove, type TurningPose, type TurnSign } from './turning-extensions.ts';

export const coupledGaugeRouteId = 'sic_route_by_measured_extensions';

type Part = Pick<NativeEntity, 'palette_value' | 'bbox' | 'area' | 'rectangular'>;
type Button = { readonly box: NativeBox; readonly point: NativePoint };
type Control = { readonly color: number; readonly buttons: readonly [Button, Button] };
type Layout = { readonly marker: NativePoint; readonly bodies: readonly NativeBox[] };
type Scene = {
  readonly controls: readonly Control[];
  readonly base: Layout;
  readonly target: NativePoint;
  readonly marks: readonly NativePoint[];
  readonly markerColor: number;
  readonly divider: NativeBox;
  readonly field: NativeBox;
};
type Move = { readonly index: number; readonly delta: 1 | -1 };
type Effect = {
  readonly expand: 0 | 1;
  readonly shift: NativePoint;
  readonly side: 0 | 1 | 2 | 3;
  readonly carried: readonly number[];
  readonly evidence: readonly string[];
};
type Memory = {
  readonly epoch: number;
  readonly scene: Scene;
  readonly measured: readonly Effect[];
  readonly pending: Effect | null;
  readonly ineffective: 0 | 1 | null;
  readonly lengths: readonly number[];
  readonly route: readonly Move[];
  readonly blocked: readonly string[];
  readonly lastRef: string;
  readonly stopped: boolean;
};
type Step = {
  readonly kind: 'measure' | 'reverse' | 'route';
  readonly button: 0 | 1;
  readonly index: number;
  readonly move?: Move;
  readonly expected: Layout | null;
};
type Proposal = NativeProposal & { readonly memory: Memory; readonly step: Step; readonly needId: string };
type ClearanceMemory = { epoch: number; layout: ClearanceLayout; lengths: number[]; route: ClearanceMove[];
  blocked: string[]; refs: string[]; lastRef: string; stopped: boolean };
type ClearanceProposal = NativeProposal & { clearance: ClearanceMemory; expected: ClearanceProjection; move: ClearanceMove; needId: string };
type TurningMemory = { epoch: number; directionProof?: string; lastRef: string; layout: TurningLayout; pose: TurningPose; direction: TurnSign | null;
  hypothesis: TurnSign; route: TurningMove[]; blocked: string[]; refs: string[]; stopped: boolean };
type TurningStep = { move: TurningMove; before: TurningPose; after: TurningPose };
type TurningProposal = NativeProposal & { turning: TurningMemory; turns: TurningStep[]; probe: boolean; needId: string };
type GaugeProposal = Proposal | ClearanceProposal | TurningProposal;
const isClearance = (proposal: GaugeProposal): proposal is ClearanceProposal => 'clearance' in proposal;
const isTurning = (proposal: GaugeProposal): proposal is TurningProposal => 'turning' in proposal;

const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((value, i) => value === b[i]);
const sameLayout = (a: Layout, b: Layout) => same(a.marker, b.marker) && a.bodies.length === b.bodies.length &&
  a.bodies.every((box, i) => same(box, b.bodies[i]!));
const center = ([l, t, r, b]: NativeBox): NativePoint => [(l + r) / 2, (t + b) / 2];
const dot = ([x, y]: NativePoint): NativeBox => [x, y, x, y];
const translate = ([l, t, r, b]: NativeBox, [dx, dy]: NativePoint): NativeBox => [l + dx, t + dy, r + dx, b + dy];
const inside = (a: NativeBox, b: NativeBox) => a[0] >= b[0] && a[1] >= b[1] && a[2] <= b[2] && a[3] <= b[3];
const boxContains = ([l, t, r, b]: NativeBox, x: number, y: number) => x >= l && x <= r && y >= t && y <= b;
const overlaps = (a: NativeBox, b: NativeBox) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
const otherButton = (button: 0 | 1): 0 | 1 => button === 0 ? 1 : 0;
const movedBy = (lengths: readonly number[], { index, delta }: Move) => lengths.map((length, i) => i === index ? length + delta : length);
const edgeKey = (lengths: readonly number[], { index, delta }: Move) => `${lengths.join(',')}|${index}|${delta}`;

const position = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;
const routeLength = (count: number) => `${count} ${count === 1 ? 'press remains' : 'presses remain'} on the route to alignment.`;
const barText = (count: number) => `${count} ${count === 1 ? 'bar' : 'bars'}`;
const barCorner = ([left, top]: NativeBox) => `row ${top + 1}, column ${left + 1}`;
const barDimensions = ([l, t, r, b]: NativeBox) => [r - l + 1, b - t + 1] as const;

function markerChanges(start: readonly (NativePoint | null)[], end: readonly (NativePoint | null)[], targets: readonly NativePoint[]) {
  return end.flatMap((marker, index) => {
    const previous = start[index];
    if (!marker || !previous || same(marker, previous)) return [];
    const destination = same(marker, targets[index]!) ? `its target at ${position(marker)}` : position(marker);
    return [`The marker at ${position(previous)} moves to ${destination}.`];
  });
}

function clearanceMarkers(layout: ClearanceLayout, projection: ClearanceProjection) {
  return layout.targets.map(({ body }) => projection.markers[body] ?? null);
}

function describeBarChange(before: NativeBox, after: NativeBox) {
  const [w0, h0] = barDimensions(before), [w1, h1] = barDimensions(after);
  const from = Math.max(w0, h0), to = Math.max(w1, h1);
  const axis = (width: number, height: number) => width === height ? '' : width > height ? 'horizontal' : 'vertical';
  const axisBefore = axis(w0, h0), axisAfter = axis(w1, h1);
  const start = `The bar starting at ${barCorner(before)}`;
  if (axisBefore && axisAfter && axisBefore !== axisAfter) return `${start} turns from ${axisBefore} to ${axisAfter}.`;
  if (from !== to) return `${start} ${to > from ? 'lengthens' : 'shortens'} from ${from} to ${to} pixels.`;
  if (before[0] !== after[0] || before[1] !== after[1]) return `${start} shifts to ${barCorner(after)}.`;
  return `${start} changes from ${w0} × ${h0} to ${w1} × ${h1} pixels.`;
}

function describeBarChanges(start: readonly NativeBox[], end: readonly NativeBox[], markers: readonly string[]) {
  const bars = end.flatMap((box, i) => same(start[i]!, box) ? [] : [describeBarChange(start[i]!, box)]);
  const examples = bars.slice(0, 2);
  if (bars.length > examples.length) examples.push(`${barText(bars.length - examples.length)} also ${bars.length - examples.length === 1 ? 'changes' : 'change'}.`);
  if (!bars.length) examples.push('The bars remain in the same arrangement.');
  return [...examples, ...(markers.length ? markers : ['The markers stay in place.'])].join(' ');
}

function turningTargets(layout: TurningLayout) {
  return layout.alignments?.map(({ target }) => target) ?? [layout.target];
}

function predictTurning(layout: TurningLayout, step: TurningStep, presses: number, opposite?: TurningPose) {
  const a = projectTurningPose(layout, step.before), b = projectTurningPose(layout, step.after);
  const targets = turningTargets(layout);
  const markers = markerChanges(a.markers, b.markers, targets);
  const pivot = position(a.parts[step.move.body]!.pivot);
  const group = step.move.receivers?.length ?? 1;
  const why = opposite ? `The route requires a turn at the pivot at ${pivot}. Its direction is still unknown.`
    : step.move.operation === 'turn'
      ? `Turning at ${pivot} puts the linked bars into the orientation needed for the route around the obstacle. ${routeLength(presses)}`
      : `This control ${step.move.operation === 'extend' ? 'lengthens' : 'shortens'} ${barText(group)} at the current alignment and keeps the remaining route clear. ${routeLength(presses)}`;
  if (opposite) {
    const c = projectTurningPose(layout, opposite);
    const marker = b.markers.findIndex((point, index) => !same(point, c.markers[index]!));
    const bar = b.parts.findIndex((part, index) => !same(part.box, c.parts[index]!.box));
    const shapeAt = (box: NativeBox) => `${barDimensions(box).join(' × ')} pixels starting at ${barCorner(box)}`;
    const distinction = marker >= 0
      ? `The moving marker would finish at ${position(b.markers[marker]!)} in one direction or at ${position(c.markers[marker]!)} in the reverse direction.`
      : bar >= 0 ? `The same bar would occupy ${shapeAt(b.parts[bar]!.box)} in one direction or ${shapeAt(c.parts[bar]!.box)} in the reverse direction.`
        : 'Both directions project the same final arrangement. The intermediate sweep may distinguish them.';
    const boardFocus = marker >= 0 ? [
      { label: 'Marker before the turn', box: dot(a.markers[marker]!) },
      { label: 'Projected marker in one direction', box: dot(b.markers[marker]!) },
      { label: 'Projected marker in the other direction', box: dot(c.markers[marker]!) },
    ] : bar >= 0 ? [
      { label: 'Bar before the turn', box: a.parts[bar]!.box },
      { label: 'Projected bar in one direction', box: b.parts[bar]!.box },
      { label: 'Projected bar in the other direction', box: c.parts[bar]!.box },
    ] : [];
    return { why, expected: `Compare the bars around the pivot at ${pivot}. ${distinction}`,
      ...(boardFocus.length ? { boardFocus, retainDecisionBoard: true } : {}) };
  }
  return { why, expected: describeBarChanges(a.parts.map(part => part.box), b.parts.map(part => part.box), markers) };
}

function explainTurningAlternatives(layout: TurningLayout, pose: TurningPose, direction: TurnSign | null,
  blocked: readonly string[], chosen: TurningMove) {
  const prior = projectTurningPose(layout, pose);
  const targets = turningTargets(layout);
  const reasons = {
    recorded: 'An earlier return contradicted this press from the same arrangement.',
    unmeasured: 'The direction of this turn still needs an observation before SIC can predict its effect.',
    length: 'This press would retract a bar below its minimum length.',
    folded: 'This turn would leave a linked bar folded into its parent.',
    marker_outside_bar: 'The model would leave a marker outside the bar carrying it.',
    outside_field: 'A bar would move beyond the mapped play area.',
    obstacle: 'A projected bar would run into a mapped obstacle.',
    overlap: 'Two projected bars would occupy the same space.',
  };
  return turningPressAlternatives(layout, pose, direction, blocked, chosen).map(option => {
    const id = `Press the button at ${position(option.button)}`;
    if ('reason' in option) return { id, applicability: option.reason === 'unmeasured' ? 'applicable' : 'inapplicable',
      result: option.reason === 'unmeasured' ? 'lower_priority' : 'no_plan', reason: reasons[option.reason] };
    const next = option.projection;
    const movement = describeBarChanges(prior.parts.map(part => part.box), next.parts.map(part => part.box),
      markerChanges(prior.markers, next.markers, targets));
    const route = option.reachesTarget ? 'This press is also projected to align all markers immediately.'
      : 'This press fits the immediate arrangement. The route to the targets found by the search starts with the selected press.';
    return { id, applicability: 'applicable', result: 'lower_priority', reason: `${movement} ${route}` };
  });
}

function matchesAlignedMarker(scene: Scene, start: Layout, end: Layout, first: NativeRows, rows: NativeRows) {
  const markers = [...scene.marks, end.marker];
  if (!markers.every(([x, y]) => rows[y]?.[x] === scene.markerColor)) return false;
  const bodyColors = scene.controls.map(({ color }) => color);
  const [left, top, right, bottom] = scene.field;
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    const ink = rows[y]?.[x];
    if (ink === undefined) return false;
    if (markers.some(([u, v]) => x === u && y === v)) continue;
    const body = end.bodies.findIndex(box => boxContains(box, x, y));
    if (body >= 0) {
      if (ink !== bodyColors[body]) return false;
    } else if (start.bodies.some(box => boxContains(box, x, y))) {
      if (bodyColors.includes(ink) || ink === scene.markerColor) return false;
    } else if (ink !== first[y]?.[x]) return false;
  }
  return true;
}

function observeExtensionCompletion(proposal: GaugeProposal, index: number, first: NativeRows, frames: readonly NativeRows[]) {
  if (isTurning(proposal)) {
    const step = proposal.turns[index];
    if (!step || proposal.probe) return undefined;
    const { layout } = proposal.turning;
    const targets = turningTargets(layout), start = projectTurningPose(layout, step.before).markers;
    const end = projectTurningPose(layout, step.after).markers;
    const aligned = (points: readonly NativePoint[]) => targets.every((target, i) => same(points[i]!, target));
    if (aligned(start) || !aligned(end)) return undefined;
    const bounds = encloseReturnRegions(dot(targets[0]!), [...layout.marks, ...start, ...end].map(dot));
    const proof = observedCompletionFrame(frames, bounds, rows => turningObserved(rows, layout, step.after));
    return proof ? { resolutionCompletion: proof, reviewEvidence: 'The winning animation shows the linked bars in the projected arrangement with every moving marker aligned to its target.' } : undefined;
  }
  if (isClearance(proposal)) {
    const { layout, lengths } = proposal.clearance;
    const start = clearanceMarkers(layout, clearanceProject(layout, lengths));
    const end = clearanceMarkers(layout, proposal.expected);
    const aligned = (points: readonly (NativePoint | null)[]) => layout.targets.every(({ at }, i) => points[i] && same(points[i]!, at));
    if (aligned(start) || !aligned(end)) return undefined;
    const marks = layout.targets.flatMap(({ marks }) => marks);
    const bounds = encloseReturnRegions(dot(layout.targets[0]!.at), [...marks.map(dot), ...proposal.expected.boxes]);
    const proof = observedCompletionFrame(frames, bounds, rows => marks.every(([x, y]) => rows[y]?.[x] === first[y]?.[x])
      && clearanceObserved(rows, layout, proposal.expected));
    return proof ? { resolutionCompletion: proof, reviewEvidence: 'The winning animation shows every marked bar reaching its target with the other bars in their predicted positions.' } : undefined;
  }
  const { step, memory } = proposal, { scene } = memory;
  if (!step.move || !step.expected || !same(step.expected.marker, scene.target)) return undefined;
  const start = project(scene.base, memory.measured, memory.lengths);
  if (same(start.marker, scene.target)) return undefined;
  const bounds = encloseReturnRegions(dot(scene.target), [scene.divider, dot(start.marker), ...scene.marks.map(dot)]);
  const proof = observedCompletionFrame(frames, bounds, rows => matchesAlignedMarker(scene, start, step.expected!, first, rows));
  return proof ? { resolutionCompletion: proof, reviewEvidence: 'The winning animation shows the moving marker between the four target marks and the linked bars in their predicted positions.' } : undefined;
}

function readLayout(parts: readonly Part[], scene: Omit<Scene, 'base'>): Layout | null {
  if (!parts.some(part => same(part.bbox, scene.divider))) return null;
  const field = parts.filter(part => inside(part.bbox, scene.field));
  const dots = field.filter(part => part.palette_value === scene.markerColor && part.area === 1).map(part => center(part.bbox));
  if (dots.length !== scene.marks.length + 1 || !scene.marks.every(mark => dots.some(point => same(point, mark)))) return null;
  const marker = dots.find(point => !scene.marks.some(mark => same(point, mark)))!;
  const bodies = [];
  for (const control of scene.controls) {
    const matching = field.filter(part => part.palette_value === control.color);
    if (matching.length !== 1) return null;
    bodies.push(matching[0]!.bbox);
  }
  return { marker, bodies };
}

function readScene(parts: readonly Part[], width: number, height: number): Scene | null {
  const maxSize = Math.floor(Math.min(width, height) / 8);
  const rowsOfControls = new Map<string, Part[]>();
  for (const part of parts) {
    const [left, top, right, bottom] = part.bbox, width = right - left + 1, height = bottom - top + 1;
    if (width < 2 || height < 2 || Math.max(width, height) > maxSize) continue;
    const key = [top, width, height, part.area].join(',');
    const group = rowsOfControls.get(key) ?? [];
    group.push(part);
    rowsOfControls.set(key, group);
  }
  const candidates = [...rowsOfControls.values()].flatMap(keycaps => {
    if (keycaps.length < 4 || keycaps.length > 8 || keycaps.length % 2) return [];
    return scenesForControls(width, parts, keycaps);
  });
  return candidates.length === 1 ? candidates[0]! : null;
}

function scenesForControls(width: number, parts: readonly Part[], keycaps: readonly Part[]): Scene[] {
  const controls: Control[] = [];
  for (const color of new Set(keycaps.map(part => part.palette_value))) {
    const pair = keycaps.filter(part => part.palette_value === color).map(part => ({ box: part.bbox, point: center(part.bbox) }));
    if (pair.length !== 2) return [];
    controls.push({ color, buttons: [pair[0]!, pair[1]!] });
  }
  const field: NativeBox = [0, 0, width - 1, keycaps[0]!.bbox[1] - 1];
  const fieldParts = parts.filter(part => inside(part.bbox, field) && controls.every(control => part.palette_value !== control.color));
  const dividers = fieldParts.filter(({ rectangular, bbox: [l, t, r, b] }) => rectangular &&
    Math.min(r - l, b - t) >= 1 && Math.max(r - l, b - t) >= 5 * Math.min(r - l, b - t));
  const dots = fieldParts.filter(part => part.area === 1);
  const candidates: Scene[] = [];
  for (const moving of dots) {
    const marks = dots.filter(part => part.palette_value === moving.palette_value && part !== moving).map(part => center(part.bbox));
    if (marks.length !== 4) continue;
    const [left, , , right] = marks.map(([x]) => x).sort((a, b) => a - b);
    const [top, , , bottom] = marks.map(([, y]) => y).sort((a, b) => a - b);
    const target: NativePoint = [(left! + right!) / 2, (top! + bottom!) / 2];
    const [x, y] = target;
    if (left === right || top === bottom || !target.every(Number.isInteger) ||
      ![[left!, y], [right!, y], [x, top!], [x, bottom!]].every(arm => marks.some(mark => same(mark, arm)))) continue;
    const marker = center(moving.bbox);
    const divider = dividers.filter(({ bbox }) => {
      const axis = bbox[2] - bbox[0] < bbox[3] - bbox[1] ? 0 : 1;
      const [first, last] = [marker[axis], target[axis]].sort((a, b) => a - b);
      return first! < bbox[axis] && last! > bbox[axis + 2]!;
    });
    if (divider.length !== 1) continue;
    const scene = { controls, target, marks, markerColor: moving.palette_value, divider: divider[0]!.bbox, field };
    const base = readLayout(parts, scene);
    if (base && base.bodies.some(box => inside(dot(base.marker), box))) candidates.push({ ...scene, base });
  }
  return candidates;
}

function learnExtension(base: Layout, reported: Layout, index: number, expand: 0 | 1, ref: string): Effect | null {
  const shift: NativePoint = [reported.marker[0] - base.marker[0], reported.marker[1] - base.marker[1]];
  const [dx, dy] = shift;
  if ((dx === 0) === (dy === 0)) return null;
  const side = dx ? (dx > 0 ? 2 : 0) : (dy > 0 ? 3 : 1);
  const expected: [number, number, number, number] = [...base.bodies[index]!];
  expected[side] += dx + dy;
  if (!same(expected, reported.bodies[index]!)) return null;
  const carried: number[] = [];
  for (const [i, box] of base.bodies.entries()) {
    if (i === index || same(box, reported.bodies[i]!)) continue;
    if (!same(translate(box, shift), reported.bodies[i]!)) return null;
    carried.push(i);
  }
  return { expand, shift, side, carried, evidence: [ref] };
}

function project(base: Layout, effects: readonly Effect[], lengths: readonly number[]): Layout {
  const bodies = base.bodies.map(box => [...box] as [number, number, number, number]);
  let [x, y] = base.marker;
  for (const [index, effect] of effects.entries()) {
    const length = lengths[index] ?? 0, dx = length * effect.shift[0], dy = length * effect.shift[1];
    if (!length) continue;
    bodies[index]![effect.side] += dx + dy;
    for (const i of effect.carried) bodies[i] = [...translate(bodies[i]!, [dx, dy])];
    x += dx;
    y += dy;
  }
  return { bodies, marker: [x, y] };
}

function routeObstruction(scene: Pick<Scene, 'field' | 'divider'>, layout: Layout): 'field' | 'divider' | undefined {
  const pieces = [...layout.bodies, dot(layout.marker)];
  if (pieces.some(box => !inside(box, scene.field))) return 'field';
  if (pieces.some(box => overlaps(box, scene.divider))) return 'divider';
}

/** A counter-projection of the retained suffix using the selector's measured
 * extension model. It does not add a search, an alternative or a command. */
export function gaugeMarkerDependency(memory: {
  scene: Pick<Scene, 'base' | 'target' | 'field' | 'divider'>;
  measured: readonly Effect[]; lengths: readonly number[]; route: readonly Move[];
}): GaugeChoiceFacts['markerDependency'] {
  const { scene, measured, route } = memory;
  if (!route.length) return;
  let selected = memory.lengths;
  for (const move of route) {
    selected = movedBy(selected, move);
    if (selected[move.index]! < 0 || routeObstruction(scene, project(scene.base, measured, selected))) return;
  }
  if (!same(project(scene.base, measured, selected).marker, scene.target)) return;
  const before = project(scene.base, measured, memory.lengths).marker;
  const after = project(scene.base, measured, movedBy(memory.lengths, route[0]!)).marker;
  let without = memory.lengths;
  let omission: NonNullable<GaugeChoiceFacts['markerDependency']>['omission'] = 'misaligned';
  let blockedAfter: number | undefined;
  for (let later = 1; later < route.length; later++) {
    const move = route[later]!;
    without = movedBy(without, move);
    const obstruction = without[move.index]! < 0 ? 'length' : routeObstruction(scene, project(scene.base, measured, without));
    if (obstruction) { omission = obstruction; blockedAfter = later; break; }
  }
  const projected = project(scene.base, measured, without).marker;
  if (omission === 'misaligned' && same(projected, scene.target)) return;
  return { before, after, target: scene.target, without: projected,
    requiredShift: [scene.target[0] - before[0], scene.target[1] - before[1]],
    suppliedShift: [after[0] - before[0], after[1] - before[1]], omission, ...(blockedAfter === undefined ? {} : { blockedAfter }) };
}

function retainedMarkerDependency<State, Operation>(start: State, route: readonly Operation[],
  targets: readonly NativePoint[], projectState: (state: State, operation: Operation) => State,
  markers: (state: State) => readonly (NativePoint | null)[],
  problem: (state: State) => Exclude<NonNullable<GaugeChoiceFacts['markerDependency']>['omission'], 'misaligned'> | undefined,
  conditional: boolean): GaugeChoiceFacts['markerDependency'] {
  if (!route.length) return;
  let selected = start;
  for (const operation of route) {
    selected = projectState(selected, operation);
    if (problem(selected)) return;
  }
  const selectedMarkers = markers(selected);
  if (!targets.every((target, i) => selectedMarkers[i] && same(selectedMarkers[i]!, target))) return;
  let omitted = start;
  let omission: NonNullable<GaugeChoiceFacts['markerDependency']>['omission'] = 'misaligned';
  let blockedAfter: number | undefined;
  for (let later = 1; later < route.length; later++) {
    omitted = projectState(omitted, route[later]!);
    const obstruction = problem(omitted);
    if (obstruction) { omission = obstruction; blockedAfter = later; break; }
  }
  const without = markers(omitted), before = markers(start), after = markers(projectState(start, route[0]!));
  const index = targets.findIndex((target, i) => without[i] && !same(without[i]!, target));
  if (index < 0 && omission === 'misaligned') return;
  const focus = index >= 0 ? index : targets.findIndex((_, i) => before[i] && after[i] && !same(before[i]!, after[i]!));
  if (focus < 0 || !before[focus] || !after[focus] || !without[focus]) return;
  return { before: before[focus]!, after: after[focus]!, target: targets[focus]!, without: without[focus]!,
    requiredShift: [targets[focus]![0] - before[focus]![0], targets[focus]![1] - before[focus]![1]],
    suppliedShift: [after[focus]![0] - before[focus]![0], after[focus]![1] - before[focus]![1]],
    omission, conditional, ...(blockedAfter === undefined ? {} : { blockedAfter }) };
}

export function clearanceChoiceDependency(layout: ClearanceLayout, lengths: readonly number[], route: readonly ClearanceMove[]) {
  return retainedMarkerDependency(lengths, route, layout.targets.map(target => target.at), clearanceMoved,
    state => { const projection = clearanceProject(layout, state); return layout.targets.map(({ body }) => projection.markers[body] ?? null); },
    state => clearanceProjectionProblem(layout, clearanceProject(layout, state)), false);
}

export function turningChoiceDependency(layout: TurningLayout, pose: TurningPose, route: readonly TurningMove[],
  hypothesis: TurnSign, directionKnown: boolean) {
  const dependency = retainedMarkerDependency(pose, route, turningTargets(layout), (state, move) => moveTurningPose(state, move, hypothesis),
    state => projectTurningPose(layout, state).markers,
    state => {
      const reason = turningProjectionProblem(layout, state);
      return reason === 'outside_field' ? 'field' : reason === 'marker_outside_bar' ? 'marker_support' : reason;
    }, !directionKnown && route.some(move => move.operation === 'turn'));
  return dependency ? { ...dependency, operation: route[0]!.operation } : undefined;
}

function findRoute(memory: Memory): readonly Move[] {
  const { scene, measured, lengths } = memory;
  if (!measured.some(effect => effect.carried.length)) return [];
  const blocked = new Set(memory.blocked);
  const seen = new Set([lengths.join(',')]);
  type Node = { readonly lengths: readonly number[]; readonly parent: number; readonly move?: Move };
  const queue: Node[] = [{ lengths, parent: -1 }];
  for (let i = 0; i < queue.length && i < 30_000; i++) {
    const node = queue[i]!;
    if (same(project(scene.base, measured, node.lengths).marker, scene.target)) {
      const route: Move[] = [];
      for (let at = node; at.move; at = queue[at.parent]!) route.push(at.move);
      return route.reverse();
    }
    for (const index of measured.keys()) for (const delta of [1, -1] as const) {
      const move = { index, delta };
      if (blocked.has(edgeKey(node.lengths, move))) continue;
      const next = movedBy(node.lengths, move), key = next.join(',');
      if (next[index]! < 0 || seen.has(key)) continue;
      seen.add(key);
      if (routeObstruction(scene, project(scene.base, measured, next))) continue;
      queue.push({ lengths: next, parent: i, move });
    }
  }
  return [];
}

function routeAlternatives(memory: Memory, selected: Move) {
  const { scene, measured, lengths, blocked } = memory;
  return measured.flatMap(({ expand }, index) => ([1, -1] as const).flatMap(delta => {
    if (index === selected.index && delta === selected.delta) return [];
    const move = { index, delta };
    const button = scene.controls[index]!.buttons[delta === 1 ? expand : otherButton(expand)];
    const id = `Press the button at ${position(button.point)}`;
    const next = movedBy(lengths, move);
    const layout = project(scene.base, measured, next);
    const obstruction = routeObstruction(scene, layout);
    const reason = blocked.includes(edgeKey(lengths, move)) ? 'An earlier return contradicted the predicted movement in this arrangement.'
      : next[index]! < 0 ? 'This would shorten the bar past the length observed before its first extension.'
        : obstruction === 'field' ? 'The projected movement would carry part of the assembly outside the mapped field.'
          : obstruction === 'divider' ? 'The projected movement would put part of the assembly into the divider.'
            : undefined;
    if (reason) return [{ id, applicability: 'inapplicable', result: 'no_plan', reason }];
    return [{ id, applicability: 'applicable', result: 'lower_priority',
      reason: `This press keeps the assembly clear for one step and would move the marker to ${position(layout.marker)}. The selected press continues a shortest route found to the target.` }];
  }));
}

function planStep(memory: Memory): Step | null {
  const index = memory.measured.length;
  if (memory.pending) return { kind: 'reverse', index, button: otherButton(memory.pending.expand), expected: memory.scene.base };
  if (index < memory.scene.controls.length) {
    return { kind: 'measure', index, button: memory.ineffective === 0 ? 1 : 0, expected: null };
  }
  const move = memory.route[0];
  if (!move) return null;
  const { expand } = memory.measured[move.index]!;
  return { kind: 'route', index: move.index, move, button: move.delta === 1 ? expand : otherButton(expand),
    expected: project(memory.scene.base, memory.measured, movedBy(memory.lengths, move)) };
}

function buttonTrialComparison(memory: Memory, step: Step, result: Layout, settled: NativeRows, frames: readonly NativeRows[]) {
  const { base, controls } = memory.scene;
  const pair = controls[step.index]!.buttons;
  const focus: NativeBoardFocus[] = [
    { label: 'Tested button', box: pair[step.button].box },
    { label: 'Other button of the same color', box: pair[otherButton(step.button)].box },
    { label: 'Bar before the press', box: base.bodies[step.index]! },
    { label: 'Marker before the press', box: dot(base.marker) },
  ];
  const extended = result.bodies[step.index]!;
  if (!same(base.bodies[step.index]!, extended)) focus.push({ label: 'Bar after the press', box: extended });
  if (!same(base.marker, result.marker)) focus.push({ label: 'Marker after the press', box: dot(result.marker) });
  return observedTrackedRegions(frames, settled, focus);
}

export function createSicCoupledGaugeRoute(): NativeFamily<GaugeProposal> {
  let state: Memory | null = null;
  let clearance: ClearanceMemory | null = null;
  let turning: TurningMemory | null = null;
  let witnessed: ExtensionWitness | null = null;
  let decide: NativeProgramHandle | undefined;
  async function offerTurning(observation: NativeObservation, rows: NativeRows, remaining: number,
    execution?: NativeExecution): Promise<TurningProposal | null> {
    const { level_epoch: epoch, observation_ref: ref, available_action_refs: available } = observation;
    if (!decide || witnessed?.epoch !== epoch || remaining < 1 || available.length !== 1 || available[0] !== 'ACTION6') return null;
    const prior = turning?.epoch === epoch ? turning : null;
    if (prior && (prior.stopped || prior.lastRef !== ref)) return null;
    const layout = prior?.layout ?? readTurningLayout(rows, observation.entities, witnessed);
    if (!layout) return null;
    const current: TurningMemory = prior ?? { epoch, lastRef: ref, layout, pose: initialTurningPose(layout), direction: null,
      hypothesis: 1, route: [], blocked: [], refs: [], stopped: false };
    if (!turningObserved(rows, layout, current.pose)) return null;
    let hypothesis = current.hypothesis;
    let route = current.route.length <= remaining ? current.route : [];
    if (!route.length) {
      route = await chooseTurningRoute(layout, current.pose, hypothesis, current.blocked, remaining, execution);
      if (!route.length && current.direction === null) {
        hypothesis = hypothesis === 1 ? -1 : 1;
        route = await chooseTurningRoute(layout, current.pose, hypothesis, current.blocked, remaining, execution);
      }
    }
    const first = route[0];
    if (!first) return null;
    const unknown = current.direction === null ? route.findIndex(move => move.operation === 'turn') : -1;
    const probe = unknown === 0, strategy = probe ? 'P05' : 'P02', mode = execution?.reasoningMode ?? 'solving';
    const facts = { repeatSupportedInteraction: !probe, probeNeededInteraction: probe, mode };
    const decision = await decide.run({ situation: facts }, { signal: execution?.signal });
    if (decision.result !== strategy) return null;
    const evidence: [string, ...string[]] = [ref, ...new Set([...witnessed.evidence, ...current.refs].filter(value => value !== ref))];
    const situation = probe ? 'Measure which bars rotate around the selected pivot'
      : first.operation === 'turn' ? 'Rotate the linked bars to clear a path around an obstacle'
        : layout.panels ? 'Adjust the shared length control while keeping every linked bar clear'
          : 'Adjust the length of the linked bars and advance the marker';
    const objective = { kind: 'align_linked_marker_by_turning_and_extending', scope: ref.split(':revision:', 1)[0]!,
      subjects: layout.alignments?.map(({ target }) => target.join(',')) ?? [layout.target.join(',')],
      parentObjective: 'G_official_completion', satisfactionContract: 'official_progress_after_marker_alignment' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
    const id = coupledGaugeRouteId + ':' + need.id;
    const actions: NativeCommand[] = [], steps: NativeRecord[] = [], turns: TurningStep[] = [];
    const count = probe ? 1 : Math.min(maximumCommittedActions, remaining, unknown < 0 ? route.length : unknown);
    let pose = current.pose;
    for (const move of route.slice(0, count)) {
      const button = layout.segments[move.body]!.buttons[move.operation]!;
      const point = await ObservedInputDomain.makeLocusWitness(observation, rows, button.at, { reason: situation, evidence });
      if (!point) break;
      const [x, y] = button.at, action = { action_ref: 'ACTION6', data: { x, y } };
      const next = moveTurningPose(pose, move, hypothesis);
      const step = { move, before: pose, after: next };
      // The direction was established by a discriminating press. Do not
      // replace its source with the latest continuation when refs roll over.
      const proof = move.operation === 'turn' && current.direction === hypothesis ? current.directionProof : undefined;
      const alternatives = turns.length === 0
        ? explainTurningAlternatives(layout, pose, current.direction, current.blocked, move) : [];
      actions.push(action);
      steps.push({ action, point_binding: point, expected_after: probe ? null : projectTurningPose(layout, next),
        resolutionExplanation: {
          choice: gaugeChoiceRationale({ kind: 'turning', before: projectTurningPose(layout, pose), expected: projectTurningPose(layout, next),
            selectedBody: move.body, selectedControl: button.at, colors: layout.segments.map(segment => segment.ink), markerInk: layout.markerInk,
            move, operation: move.operation, directionKnown: current.direction !== null, hypothesis,
            opposite: probe ? projectTurningPose(layout, moveTurningPose(pose, move, hypothesis === 1 ? -1 : 1)) : undefined,
            receivers: move.receivers, route, remaining: route.length - turns.length, retained: !!current.route.length, blocked: current.blocked,
            target: layout.target, targets: layout.alignments,
            projectionModel: layout, projectionState: pose,
            markerDependency: !move.receivers?.length && (current.direction !== null || move.operation !== 'turn')
              ? turningChoiceDependency(layout, pose, route.slice(turns.length), hypothesis, current.direction !== null) : undefined },
            proof ? [...evidence, proof] : evidence),
          ...(proof ? { primaryEvidence: [proof] } : {}),
          ...predictTurning(layout, step, route.length - turns.length,
            probe ? moveTurningPose(pose, move, hypothesis === 1 ? -1 : 1) : undefined),
          ...(alternatives.length ? { alternatives } : {}),
        } });
      turns.push(step);
      pose = next;
    }
    if (!actions.length) return null;
    const projected = projectTurningPose(layout, current.pose), next = projectTurningPose(layout, turns[0]!.after);
    const button = layout.segments[first.body]!.buttons[first.operation]!;
    const carries = new Set(first.receivers ?? [first.body]);
    const carried = projected.parts.flatMap((part, index) => {
      if (first.receivers?.includes(index)) return [];
      const parent = layout.segments[index]!.parent;
      if (!carries.has(parent === undefined ? index - 1 : parent ?? -1)) return [];
      carries.add(index);
      return [part.box];
    });
    const sharedReceivers = first.receivers?.filter(index => index !== first.body).map(index => projected.parts[index]!.box);
    const targetIndex = Math.max(0, layout.alignments?.findIndex(({ body }) => carries.has(body)) ?? 0);
    const target = layout.alignments?.[targetIndex]?.target ?? layout.target;
    return { status: 'proposed', kind: coupledGaugeRouteId, turning: { ...current, hypothesis, route }, turns, probe, needId: need.id,
      actions, steps, binding: { observation_ref: ref, level_epoch: epoch },
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
        edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
      sicSituationCard: { strategy, need: 'Bring the marker to the visible target', situation, mode, evidence, agenda: [],
        triggerCard: chooseInteraction, focus: button.box, gauge: projected.parts[first.body]!.box,
        pivot: dot(projected.parts[first.body]!.pivot), carried, operation: first.operation,
        ...(sharedReceivers?.length ? { sharedReceivers } : {}),
        actor: dot(projected.markers[targetIndex]!), target: dot(target),
        ...(probe ? {} : { landing: dot(next.markers[targetIndex]!) }) },
      question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + objective.parentObjective] }],
      sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent: objective.parentObjective }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective.parentObjective, purpose: situation,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  }
  async function offerClearance(observation: NativeObservation, rows: NativeRows, remaining: number,
    execution?: NativeExecution): Promise<ClearanceProposal | null> {
    const { level_epoch: epoch, observation_ref: ref, available_action_refs: actionsAvailable } = observation;
    if (!decide || witnessed?.epoch !== epoch || remaining < 1 || actionsAvailable.length !== 1 || actionsAvailable[0] !== 'ACTION6') return null;
    const prior = clearance?.epoch === epoch ? clearance : null;
    if (prior && (prior.stopped || prior.lastRef !== ref)) return null;
    const layout = prior?.layout ?? readClearanceLayout(rows, observation.entities, witnessed);
    if (!layout) return null;
    const current: ClearanceMemory = prior ?? { epoch, layout, lengths: layout.bodies.map(() => 0), route: [],
      blocked: [], refs: [], lastRef: ref, stopped: false };
    const geometry = clearanceProject(layout, current.lengths);
    if (!clearanceObserved(rows, layout, geometry)) return null;
    const route = current.route.length ? current.route : await chooseClearanceRoute(layout, current.lengths, current.blocked, remaining, execution);
    const move = route[0];
    if (!move) return null;
    const button = layout.bodies[move.body]!.buttons?.[move.delta === 1 ? 0 : 1];
    if (!button) return null;
    const mode = execution?.reasoningMode ?? 'solving', strategy = 'P02';
    const facts = { repeatSupportedInteraction: true, probeNeededInteraction: false, mode };
    const decision = await decide.run({ situation: facts }, { signal: execution?.signal });
    if (decision.result !== strategy) return null;
    const evidence: [string, ...string[]] = [ref, ...new Set([...witnessed.evidence, ...current.refs].filter(value => value !== ref))];
    const expected = clearanceProject(layout, clearanceMoved(current.lengths, move));
    const target = layout.targets.find(({ body }) => layout.coupledTargets
      ? !same(geometry.markers[body]!, expected.markers[body]!) : body === move.body);
    const start = target ? geometry.markers[target.body]! : null;
    const landing = target ? expected.markers[target.body]! : null;
    const reopensTarget = layout.coupledTargets && target && start && same(start, target.at);
    const restoresTarget = layout.coupledTargets && target && landing && same(landing, target.at)
      && same(layout.bodies[target.body]!.marker!, target.at);
    const [widthBefore, heightBefore] = barDimensions(geometry.boxes[move.body]!);
    const [widthAfter, heightAfter] = barDimensions(expected.boxes[move.body]!);
    const changesAxis = (widthBefore - heightBefore) * (widthAfter - heightAfter) < 0;
    const situation = reopensTarget ? 'Move the aligned marker temporarily to give the other assembly room'
      : restoresTarget ? 'Restore the earlier alignment now that the other path is clear'
      : changesAxis ? 'Change the bar’s orientation to continue toward alignment'
      : layout.coupledTargets && target ? 'Move the marked assembly along one axis while accounting for every linked bar'
      : move.receivers ? 'Extend all bars on the shared control after clearing their paths'
      : target ? 'Extend the marked bar along the cleared corridor toward its target'
        : layout.targets.length === 1 ? 'Move the obstructing group out of the paths of the linked bars'
          : 'Move the obstructing group so both marked bars can reach their targets';
    const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, button.point, { reason: situation, evidence });
    if (!witness) return null;
    const markers = markerChanges(clearanceMarkers(layout, geometry), clearanceMarkers(layout, expected), layout.targets.map(({ at }) => at));
    const barPosition = (index: number) => {
      const [left, top] = geometry.boxes[index]!;
      return position([left, top]);
    };
    const otherPresses = clearancePressAlternatives(layout, current.lengths, current.blocked, move);
    const alternatives = otherPresses.map(other => {
      const reason = other.kind === 'fits' ? `${describeBarChanges(geometry.boxes, other.projected.boxes,
        markerChanges(clearanceMarkers(layout, geometry), clearanceMarkers(layout, other.projected), layout.targets.map(({ at }) => at)))} This comparison checks the immediate press. SIC starts with the control on the complete route it found.`
        : other.kind === 'overlap' ? `The model predicts an overlap between the bars currently starting at ${barPosition(other.bars[0])} and ${barPosition(other.bars[1])}.`
          : other.kind === 'contradicted' ? 'The earlier return from this arrangement contradicted the predicted movement.'
            : 'The projected extension would exceed the mapped field or leave a bar with no length.';
      return { id: `Press the button at ${position(other.point)}`, applicability: other.kind === 'fits' ? 'applicable' : 'inapplicable',
        result: other.kind === 'fits' ? 'lower_priority' : 'no_plan', reason };
    });
    const why = reopensTarget ? 'The other assembly needs room. Move this marker off its target temporarily so the other bars can pass.'
      : restoresTarget ? 'The other assembly has cleared the path. Return this marker to the target it reached earlier.'
      : move.receivers ? `This control changes ${barText(move.receivers.length)} together. The projected motion keeps their paths clear.`
        : target ? `This press is on a collision-free route to the target at ${position(target.at)}.`
          : `The marked bars need a clear path. This press first changes the bar starting at ${barPosition(move.body)} to make room along the route.`;
    const clearPresses = otherPresses.filter(other => other.kind === 'fits').length;
    const conflicts = otherPresses.filter(other => other.kind === 'overlap').length;
    const limits = otherPresses.filter(other => other.kind === 'outside_model').length;
    const comparison = [
      clearPresses ? `${clearPresses} of the ${otherPresses.length} other buttons ${clearPresses === 1 ? 'gives' : 'give'} a clear immediate move.` : '',
      conflicts ? `${conflicts} ${conflicts === 1 ? 'would cause an overlap' : 'would cause overlaps'}.` : '',
      limits ? `${limits} would take a bar outside its measured limits.` : '',
    ].filter(Boolean).join(' ');
    const routeReason = current.route.length ? 'This is the next press of the complete route SIC found earlier.'
      : 'SIC searches by number of presses and starts with the first complete route it finds.';
    const parent = 'G_official_completion';
    const objective = { kind: 'clear_corridors_for_marked_extensions', scope: ref.split(':revision:', 1)[0]!,
      subjects: layout.targets.map(goal => goal.at.join(',')), parentObjective: parent, satisfactionContract: 'official_progress_after_all_markers_align' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = coupledGaugeRouteId + ':' + need.id;
    const [x, y] = button.point, action = { action_ref: 'ACTION6', data: { x, y } };
    return { status: 'proposed', kind: coupledGaugeRouteId, clearance: { ...current, route }, expected, move, needId: need.id, actions: [action],
      binding: { observation_ref: ref, level_epoch: epoch },
      steps: [{ action, point_binding: witness, expected_after: expected, resolutionExplanation: {
        choice: gaugeChoiceRationale({ kind: 'clearance', before: geometry, expected, move, route, remaining: route.length,
          selectedBody: move.body, selectedControl: button.point, colors: layout.bodies.map(body => body.ink), markerInk: layout.markerInk,
          retained: !!current.route.length, blocked: current.blocked, lengths: current.lengths, receivers: move.receivers,
          reopensTarget: !!reopensTarget, restoresTarget: !!restoresTarget, target, targets: layout.targets, alternatives: otherPresses,
          projectionModel: layout, projectionState: current.lengths,
          markerDependency: target && !reopensTarget && !restoresTarget && !move.receivers?.length
            ? clearanceChoiceDependency(layout, current.lengths, route) : undefined }, evidence),
        why: [why, routeReason, routeLength(route.length), comparison].filter(Boolean).join(' '),
        expected: describeBarChanges(geometry.boxes, expected.boxes, markers),
        ...(alternatives.length ? { alternatives } : {}),
      } }],
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
        edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
      sicSituationCard: { strategy, need: layout.targets.length === 1 ? 'Make room for every bar driven by the shared control'
        : 'Free the paths to both visible targets', situation, mode, evidence, agenda: [],
        triggerCard: chooseInteraction, focus: button.box, gauge: geometry.boxes[move.body],
        carried: geometry.boxes.filter((box, index) => index !== move.body && !same(box, expected.boxes[index]!)),
        ...(target && start && landing ? { actor: dot(start), target: dot(target.at), landing: dot(landing) } : {}) },
      question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
        preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } } };
  }
  return {
    id: coupledGaugeRouteId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseInteraction, {}, await interactionModule());
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      return group === observedMechanicsGroup ? await offerClearance(observation, rows, remaining, execution)
        ?? await offerTurning(observation, rows, remaining, execution)
        : this.propose(observation, rows, inputs, remaining, execution);
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !decide || observation.available_action_refs.length !== 1 ||
        observation.available_action_refs[0] !== 'ACTION6') return null;
      const clearing = await offerClearance(observation, rows, remaining, execution);
      if (clearing) return clearing;
      const pivoting = await offerTurning(observation, rows, remaining, execution);
      if (pivoting) return pivoting;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior?.stopped) return null;
      const scene = prior?.scene ?? readScene(observation.entities, rows[0]!.length, rows.length);
      if (!scene) return null;
      const ref = observation.observation_ref;
      let memory: Memory = prior ?? { epoch: observation.level_epoch, scene, measured: [], pending: null, ineffective: null,
        lengths: scene.controls.map(() => 0), route: [], blocked: [], lastRef: ref, stopped: false };
      const layout = prior ? readLayout(observation.entities, scene) : scene.base;
      const expected = memory.pending
        ? project(scene.base, [...memory.measured, memory.pending], memory.lengths.map((_, i) => Number(i === memory.measured.length)))
        : project(scene.base, memory.measured, memory.lengths);
      if (!layout || !sameLayout(layout, expected)) return null;
      if (memory.measured.length === scene.controls.length && !memory.route.length) memory = { ...memory, route: findRoute(memory) };
      const step = planStep(memory);
      if (!step) return null;
      const mode = execution?.reasoningMode ?? 'exploration';
      const repeated = step.kind === 'route';
      const facts = { repeatSupportedInteraction: repeated, probeNeededInteraction: !repeated, mode };
      const decision = await decide.run({ situation: facts }, { signal: execution?.signal });
      const strategy = repeated ? 'P02' : 'P05';
      if (decision.result !== strategy) return null;
      const evidence: [string, ...string[]] = [ref, ...new Set([memory.lastRef, ...memory.measured.flatMap(effect => effect.evidence),
        ...(memory.pending?.evidence ?? [])].filter(value => value !== ref))];
      const button = scene.controls[step.index]!.buttons[step.button];
      const situation = step.kind === 'measure' ? 'Test which pieces respond to the color-matched control'
        : step.kind === 'reverse' ? 'Test whether the other button reverses the measured movement'
          : 'Use the measured movement to bring the marker around the obstacle';
      const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, button.point, { reason: situation, evidence });
      if (!witness) return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'route_coupled_marker_to_visible_target', scope: ref.split(':revision:', 1)[0]!,
        subjects: [scene.target.join(',')], parentObjective: parent, satisfactionContract: 'official_progress_after_marker_reaches_target' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = coupledGaugeRouteId + ':' + need.id;
      const [x, y] = button.point;
      const marksX = scene.marks.map(([mx]) => mx), marksY = scene.marks.map(([, my]) => my);
      const targetBox = [Math.min(...marksX), Math.min(...marksY), Math.max(...marksX), Math.max(...marksY)];
      const action = { action_ref: 'ACTION6', data: { x, y } };
      const effect = memory.pending ?? memory.measured[step.index];
      const [barLeft, barTop] = layout.bodies[step.index]!;
      const why = step.kind === 'measure'
        ? memory.ineffective === null
          ? `Two controls match the color of the bar at ${position([barLeft, barTop])}. SIC tries the first detected, at ${position(button.point)}, to see which pieces respond.`
          : `The first control left the bars and marker in place. Test the other matching control at ${position(button.point)} to see whether its effect differs.`
        : step.kind === 'reverse'
          ? 'The previous press extended the bar and moved the marker. Test its companion button before planning to use that motion in reverse.'
          : `A shortest route to the target at ${position(scene.target)} starts by ${step.move?.delta === 1 ? 'extending' : 'shortening'} the bar at ${position([barLeft, barTop])}. The projected movement keeps the bars clear of the divider. ${routeLength(memory.route.length)}`;
      const change = step.expected && describeBarChanges(layout.bodies, step.expected.bodies,
        markerChanges([layout.marker], [step.expected.marker], [scene.target]));
      const companion = scene.controls[step.index]!.buttons[otherButton(step.button)];
      const alternatives = step.kind === 'measure' ? [{ id: `Press the other control at ${position(companion.point)}`,
        applicability: 'applicable', result: 'lower_priority', reason: memory.ineffective === null
          ? 'Both controls match the color of the same bar. Their effects are still open. The order in which SIC detected them breaks the tie.'
          : 'Its recorded press left the bars and marker in place. The other control still has a response to measure.' }]
        : step.move ? routeAlternatives(memory, step.move) : [];
      return {
        status: 'proposed', kind: coupledGaugeRouteId, memory, step, needId: need.id, actions: [action],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: [{ action, point_binding: witness, expected_after: step.expected, resolutionExplanation: {
          choice: gaugeChoiceRationale({ kind: step.kind, ineffective: memory.ineffective, pending: memory.pending, before: layout,
            selectedBody: step.index, selectedControl: button.point, companionControl: companion.point,
            colors: scene.controls.map(control => control.color), markerInk: scene.markerColor,
            expected: step.expected, measured: memory.measured, controls: scene.controls, lengths: memory.lengths, move: step.move,
            route: memory.route, remaining: memory.route.length, blocked: memory.blocked, target: scene.target,
            projectionModel: { base: scene.base, target: scene.target, field: scene.field, divider: scene.divider }, projectionState: memory.lengths,
            markerDependency: step.kind === 'route' ? gaugeMarkerDependency(memory) : undefined }, evidence),
          why, expected: change ?? 'Check whether a bar extends and whether the marker or other bars move with it.',
          ...(alternatives.length ? { alternatives } : {}),
          ...(step.kind === 'measure' && memory.ineffective !== null ? { primaryEvidence: memory.lastRef } : {}),
          ...(step.kind === 'measure' ? {
            boardFocus: [{ label: 'Control selected for this test', box: button.box },
              { label: 'Other control of the same color', box: companion.box },
              { label: 'Bar with the same color', box: layout.bodies[step.index]! }],
            retainDecisionBoard: true,
          } : {}),
        } }],
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
        sicSituationCard: { strategy, need: 'Bring the linked marker to the centre of the four marks', situation,
          mode, evidence, agenda: [], triggerCard: chooseInteraction, focus: button.box, gauge: layout.bodies[step.index],
          actor: dot(layout.marker), target: targetBox, obstacle: scene.divider,
          carried: effect ? effect.carried.map(i => layout.bodies[i]) : [], landing: step.expected && dot(step.expected.marker) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, packet, observation) {
      if (isTurning(proposal) && index > 0) {
        const step = proposal.turns[index];
        const admitted = !!step && observation.level_epoch === proposal.turning.epoch
          && turningObserved(packet.frame_rows, proposal.turning.layout, step.before);
        return { admitted, reason: admitted ? 'linked_pivots_and_marker_still_aligned' : 'linked_extension_context_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'coupled_button_bound' : 'coupled_button_context_changed' };
    },
    after(proposal, index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isClearance(proposal)) {
        const { layout, lengths } = proposal.clearance, previous = clearanceProject(layout, lengths);
        const matched = clearanceObserved(second, layout, proposal.expected);
        const observed = matched ? describeBarChanges(previous.boxes, proposal.expected.boxes,
          markerChanges(clearanceMarkers(layout, previous), clearanceMarkers(layout, proposal.expected), layout.targets.map(({ at }) => at)))
          : clearanceObserved(second, layout, previous)
            ? 'The bars and marks stayed in the previous arrangement. This change is ruled out from this configuration.'
            : 'The resulting shapes differ from the predicted arrangement. The remaining route needs a new check.';
        return { matched, seal_prefix: true, reason: matched ? 'extension_marker_and_attached_bodies_confirmed'
          : 'extension_or_attachment_prediction_contradicted', observed,
          ...(matched ? { resolutionObservation: extensionObservation(before.observation_ref, after.observation_ref,
            'clearance', proposal.expected) } : {}) };
      }
      if (isTurning(proposal)) {
        const step = proposal.turns[index]!;
        const { layout } = proposal.turning;
        const matched = turningObserved(second, layout, step.after);
        const measured = matched ? { resolutionObservation: extensionObservation(before.observation_ref, after.observation_ref,
          'turning', projectTurningPose(layout, step.after)) } : {};
        if (proposal.probe) return { matched: null, seal_prefix: true, reason: 'compare_quarter_turn_and_carried_bars', ...measured };
        const observed = matched ? predictTurning(layout, step, proposal.turning.route.length - index).expected
          : turningObserved(second, layout, step.before)
            ? 'The bars and the moving markers remained at their previous positions. This press did not continue the route.'
            : 'The bars or the markers differ from the projected arrangement. The remaining presses need a new check.';
        return { matched, seal_prefix: !matched || index + 1 >= proposal.turns.length,
          reason: matched ? 'linked_pivots_lengths_and_marker_confirmed' : 'linked_extension_prediction_contradicted', observed, ...measured };
      }
      const { step, memory } = proposal;
      const layout = readLayout(after.entities, memory.scene);
      const matched = step.expected ? !!layout && sameLayout(layout, step.expected) : null;
      const previous = memory.pending ? project(memory.scene.base, [...memory.measured, memory.pending],
        memory.lengths.map((_, i) => Number(i === memory.measured.length)))
        : project(memory.scene.base, memory.measured, memory.lengths);
      const observed = step.kind === 'measure' && layout && !sameLayout(previous, layout) ? undefined
        : step.kind === 'reverse' && matched
        ? 'The companion button restored the original positions of the bars and the marker. This confirms that the measured motion can be reversed.'
        : layout
        ? describeBarChanges(previous.bodies, layout.bodies, markerChanges([previous.marker], [layout.marker], [memory.scene.target]))
        : 'The return does not identify the same marker and bars reliably enough to check their movement.';
      return { matched, seal_prefix: true, reason: 'compare_marker_and_linked_piece_positions', ...(observed ? { observed } : {}),
        ...(step.kind === 'measure' && layout && sameLayout(previous, layout) && !same(_first.flat(), second.flat())
          ? { resolutionObservation: extensionObservation(before.observation_ref, after.observation_ref, 'fixed',
            { marker: layout.marker, bodies: layout.bodies, field: memory.scene.field }) } : {}) };
    },
    record(before, after, _action, first, second, proposal, index, frames) {
      const proof = after.levels_completed > before.levels_completed
        ? observeExtensionCompletion(proposal, index, first, frames) : undefined;
      const completion = proof && (isTurning(proposal) || isClearance(proposal))
        ? { ...proof, resolutionObservation: extensionObservation(before.observation_ref, after.observation_ref,
          isTurning(proposal) ? 'turning' : 'clearance',
          isTurning(proposal) ? projectTurningPose(proposal.turning.layout, proposal.turns[index]!.after) : proposal.expected,
          proof.resolutionCompletion.frameIndex) } : proof;
      if (isClearance(proposal) || isTurning(proposal)) {
        if (after.levels_completed > before.levels_completed && witnessed?.epoch === before.level_epoch) {
          witnessed = { ...witnessed, epoch: after.level_epoch,
            evidence: [...witnessed.evidence.slice(-6), after.observation_ref] };
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion };
        if (isTurning(proposal)) {
          const { turning: run } = proposal, step = proposal.turns[index]!;
          const refs = [...(turning?.epoch === run.epoch ? turning.refs : run.refs).slice(-8), after.observation_ref];
          const next = { ...run, refs, lastRef: after.observation_ref };
          if (turningObserved(second, run.layout, step.after)) {
            const distinguishes = proposal.probe && !turningObserved(second, run.layout,
              moveTurningPose(step.before, step.move, run.hypothesis === 1 ? -1 : 1));
            turning = { ...next, pose: step.after, direction: proposal.probe ? run.hypothesis : run.direction,
              ...(distinguishes ? { directionProof: after.observation_ref } : {}), route: run.route.slice(index + 1) };
            const reviewEvidence = step.move.quarterTurns === 2
              ? 'The pivot passed over the folded orientation and moved the attached bars.'
              : 'The pivot turned by one quarter-turn and moved the attached bars.';
            return { events: [], ...(proposal.probe ? { reviewEvidence } : {}) };
          }
          if (proposal.probe) {
            const hypothesis = run.hypothesis === 1 ? -1 : 1, other = moveTurningPose(step.before, step.move, hypothesis);
            if (turningObserved(second, run.layout, other)) {
              turning = { ...next, pose: other, direction: hypothesis, hypothesis, directionProof: after.observation_ref, route: [] };
              return { events: [], reviewEvidence: 'The linked bars turned in the opposite direction from the first prediction.' };
            }
          }
          const remained = turningObserved(second, run.layout, step.before);
          turning = { ...next, pose: step.before, route: [], stopped: !remained || run.blocked.length >= 48,
            blocked: remained ? [...run.blocked, turningEdge(step.before, step.move)] : run.blocked };
          return { events: [] };
        }
        const { clearance: current, expected, move } = proposal, { layout, lengths } = current;
        const matched = clearanceObserved(second, layout, expected);
        const remained = !matched && clearanceObserved(second, layout, clearanceProject(layout, lengths));
        clearance = { ...current, lastRef: after.observation_ref, stopped: !matched && !remained,
          lengths: matched ? clearanceMoved(lengths, move) : lengths, route: matched ? current.route.slice(1) : [],
          blocked: remained ? [...current.blocked, clearanceEdge(lengths, move)] : current.blocked,
          refs: [...current.refs.slice(-4), after.observation_ref] };
        return { events: [], ...completion };
      }
      if (after.levels_completed > before.levels_completed && proposal.memory.measured.length) {
        const { measured, scene } = proposal.memory;
        const scales = new Set(measured.map(effect => Math.abs(effect.shift[0]) + Math.abs(effect.shift[1])));
        const maskFor = (reverse: boolean) => new Set(measured.map((effect, index) => {
          const control = scene.controls[index]!;
          const button = control.buttons[reverse ? otherButton(effect.expand) : effect.expand];
          return extensionButtonMask(first, button.box, control.color);
        }));
        const extendsMasks = maskFor(false), retractMasks = maskFor(true);
        if (scales.size === 1 && extendsMasks.size === 1 && retractMasks.size === 1) {
          const extend = [...extendsMasks][0]!, retract = [...retractMasks][0]!;
          if (extend !== retract) witnessed = { epoch: after.level_epoch, quantum: [...scales][0]!, extend, retract,
            evidence: [...measured.flatMap(effect => effect.evidence), after.observation_ref] };
        }
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion };
      const { memory, step } = proposal;
      const { scene } = memory;
      const ref = after.observation_ref;
      const layout = readLayout(after.entities, scene);
      state = { ...memory, lastRef: ref, stopped: true };
      if (!layout) return { events: [] };
      if (step.kind === 'measure') {
        const pending = learnExtension(scene.base, layout, step.index, step.button, ref);
        if (pending) {
          state = { ...state, pending, stopped: false };
          const length = Math.abs(pending.shift[0]) + Math.abs(pending.shift[1]);
          const linked = pending.carried.length === 1 ? ' One other bar moved by the same amount.'
            : pending.carried.length > 1 ? ` ${pending.carried.length} other bars moved by the same amount.` : '';
          const comparison = buttonTrialComparison(memory, step, layout, second, frames);
          const observed = `The selected bar extended by ${length} ${length === 1 ? 'pixel' : 'pixels'}. The marker moved with that extension to ${position(layout.marker)}.` + linked;
          return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'supported', observed },
            ...(comparison ? { resolutionAnimation: comparison } : {}) };
        }
        else if (memory.ineffective === null && sameLayout(scene.base, layout)) {
          state = { ...state, ineffective: step.button, stopped: false };
          const comparison = buttonTrialComparison(memory, step, layout, second, frames);
          if (comparison) return { events: [], reviewEvidence: describeBarChanges([], [], []), resolutionAnimation: comparison };
        }
        else if (!sameLayout(scene.base, layout)) return { events: [],
          reviewEvidence: 'The arrangement changed. The bar, marker and other pieces did not follow the same extension pattern, so this return cannot establish a reusable motion.' };
      } else if (step.expected && sameLayout(layout, step.expected)) {
        if (step.move) state = { ...state, lengths: movedBy(memory.lengths, step.move), route: memory.route.slice(1), stopped: false };
        else if (memory.pending) state = { ...state, measured: [...memory.measured, { ...memory.pending,
          evidence: [...memory.pending.evidence, ref] }], pending: null, ineffective: null, stopped: false };
      } else if (step.move && memory.blocked.length < 16 && sameLayout(layout, project(scene.base, memory.measured, memory.lengths))) {
        state = { ...state, route: [], blocked: [...memory.blocked, edgeKey(memory.lengths, step.move)], stopped: false };
      }
      return { events: [], ...completion };
    },
    state: () => ({ state, witnessed, clearance, ...(turning ? { turning } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as Memory | null);
      witnessed = structuredClone((value.witnessed ?? null) as ExtensionWitness | null);
      clearance = structuredClone((value.clearance ?? null) as ClearanceMemory | null);
      turning = structuredClone((value.turning ?? null) as TurningMemory | null);
    },
  };
}

