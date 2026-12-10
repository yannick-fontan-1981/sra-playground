import { reflectedPlacementChoice, type ReflectedSubject, type ReflectionDisplayFacts, type ReflectionReturnFacts } from './choice-reflected-placement-rationale.ts';
import { reflectionChoiceRationale, type ReflectionChoiceFacts } from './choice-route-rationales.ts';
import { compareUnicode } from '../logos-engine/canonical.ts';
import {
  decodeReflectedWorld, encodeReflectedWorld, initializeReflectedWorld, matchesReflectedWorld,
  measureReflectedLattice, reflectCoverPoints, reflectedFocus, shiftReflectionPoints, solveReflectedPlacement,
} from '../logos-engine/v6-reflected-cover.ts';
import { sortedPoints, supportKey, supportPoint } from '../logos-engine/v6-support-measurements.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBoardFocus, NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { sicNeedId } from './need-identity.ts';
import type { DirectionalMotion } from './observed-translation.ts';
import { checkObservedMotion, chooseObservedMotion, observedMotionModule } from './reflected-motion-card.ts';
import { compileStrategyGraph, observedMechanicsGroup, resolveStrategyGraph } from './strategy-agenda.ts';
import { observedCompletionFrame, observedTrackedRegions, observedSettledRegions } from './completion-evidence.ts';
import { observeScopedWinningReaction } from './observed-role-completion.ts';
import {
  countProjectedOrthogonalCoverage, coversOrthogonalTargets, measureOrthogonalReflection, moveOrthogonalContributor,
  orthogonalBox, orthogonalFocusKey, orthogonalReflectionBoxes,
  planOrthogonalReflection, reconcileOrthogonalReflection, selectOrthogonalContributor,
  type OrthogonalFocusKey, type OrthogonalWorld,
} from './orthogonal-reflection.ts';

export const reflectedPlacementId = 'sic_reflected_placement';
export const coordinateObservedMotionId = 'sic_coordinate_observed_motion';
export const reflectedPlacementStrategies = {
  test_reflected_displacement: 'Test a direction and compare the piece with its reflection',
  select_reflected_contributor: 'Select the piece or axis that still needs to move',
  place_reflected_contributor: 'Move the selected piece or axis toward the cover',
} as const;

const graph = compileStrategyGraph({
  id: 'cover_targets_with_correlated_reflections', version: 1, order: 'FALLBACK',
  priorities: ['place_reflected_contributor', 'select_reflected_contributor', 'test_reflected_displacement'],
  strategies: {
    place_reflected_contributor: [{ fact: 'move', expected: true, label: 'The reflected layout predicts how a measured displacement reduces the remaining gap' }],
    select_reflected_contributor: [{ fact: 'select', expected: true, label: 'A different piece or axis must move to reach the candidate cover' }],
    test_reflected_displacement: [{ fact: 'test', expected: true, label: 'A direction can be tested on the current selection to measure movement and reflected changes' }],
  },
}, ['move', 'select', 'test']);

type Owner = number | 'axis' | null;
type World = {
  pitch: number; phase: NativePoint; nx: number; ny: number; axis: number; dim: 0 | 1; axis_color: number;
  direct: number; image: number; target: number; marker_value: number; focus: Owner; bodies: Set<string>[]; targets: Set<string>;
  markerOffset?: NativePoint;
};
type Scene = { axis: number; cells: Map<string, number>; families: Map<number, Set<string>>; mark_values: Map<string, number> };
type Control = { action: string; role: 'axis' | 'piece'; delta: NativePoint };
type Strategy = keyof typeof reflectedPlacementStrategies;
type State = { epoch: number; world: NativeRecord; controls: Control[]; tested: string[]; evidence: string[]; stopped: boolean; recalled?: boolean };
type Transfer = { epoch: number; direct: number; image: number; marker: number; pitch: number; controls: Control[]; evidence: string[] };
type Plan = { action: NativeCommand; after: NativeRecord | null; attempt: string; selection?: Exclude<Owner, null>;
  route?: readonly NativeRecord[]; choice?: { desired: number | 'axis'; axis: number; deltas: NativePoint[]; eligibleControls?: Control[] } };
type SingleProposal = NativeProposal & { local: State; plan: Plan; needId: string };
type OrthogonalState = {
  epoch: number; world: OrthogonalWorld; controls: Control[]; evidence: string[]; stopped: boolean;
  confirmed: string[]; selections: OrthogonalFocusKey[];
  explanationReturn?: ReflectionReturnFacts;
};
type OrthogonalProposal = NativeProposal & {
  orthogonal: OrthogonalState; predictions: OrthogonalWorld[]; needId: string;
  requestedContributor?: OrthogonalFocusKey;
};
type Proposal = SingleProposal | OrthogonalProposal;
const isOrthogonal = (proposal: Proposal): proposal is OrthogonalProposal => !!proposal.orthogonal;
const plain = (action_ref: string): NativeCommand => ({ action_ref, data: {} });
const role = (owner: Owner) => owner === 'axis' ? 'axis' : 'piece';
const at = (world: World, [x, y]: NativePoint): NativePoint => [
  world.phase[0] + x * world.pitch + Math.floor(world.pitch / 2),
  world.phase[1] + y * world.pitch + Math.floor(world.pitch / 2),
];
const point = (p: readonly number[]): NativePoint => [p[0]!, p[1]!];
const gridMovement = ([dx, dy]: NativePoint) => [dx ? `${Math.abs(dx)} ${Math.abs(dx) === 1 ? 'cell' : 'cells'} ${dx < 0 ? 'left' : 'right'}` : '',
  dy ? `${Math.abs(dy)} ${Math.abs(dy) === 1 ? 'cell' : 'cells'} ${dy < 0 ? 'up' : 'down'}` : ''].filter(Boolean).join(' and ');

function visibleMarkerOffset(world: World, scene: Scene, rows: NativeRows): NativePoint | null {
  const focus = reflectedFocus(world, scene) as Owner;
  if (focus === null) return null;
  const offsets = new Map<string, NativePoint>();
  for (const [key, value] of scene.mark_values) {
    const [x, y] = supportPoint(key);
    const selected = focus === 'axis' ? [x, y][world.dim] === world.axis && scene.cells.get(key) === world.axis_color
      : world.bodies[focus]!.has(key) && scene.cells.get(key) === world.direct;
    if (!selected || value !== world.marker_value) continue;
    const left = world.phase[0] + x! * world.pitch, top = world.phase[1] + y! * world.pitch;
    for (let dy = 0; dy < world.pitch; dy++) for (let dx = 0; dx < world.pitch; dx++) {
      if (rows[top + dy]![left + dx] !== value) continue;
      const offset: NativePoint = [dx, dy];
      offsets.set(supportKey(offset), offset);
    }
  }
  return offsets.size === 1 ? offsets.values().next().value! : null;
}

function box(world: World, cells: Set<string>): NativeBox | null {
  if (!cells.size) return null;
  const points = sortedPoints(cells).map(p => at(world, point(p)));
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]), half = Math.floor(world.pitch / 2);
  return [Math.min(...xs) - half, Math.min(...ys) - half, Math.max(...xs) - half + world.pitch - 1, Math.max(...ys) - half + world.pitch - 1];
}

function latticeStripe(origin: NativePoint, pitch: number, size: NativePoint, axis: number, dimension: 0 | 1): NativeBox {
  const [left, top] = origin;
  const edge = axis * pitch;
  return dimension === 0 ? [left + edge, top, left + edge + pitch - 1, top + size[1] * pitch - 1]
    : [left, top + edge, left + size[0] * pitch - 1, top + edge + pitch - 1];
}

function reflectedReactionAreas(before: World, after: World): NativeBox[] {
  const figures = [before, after].flatMap(world => world.bodies.flatMap(body =>
    [box(world, body), box(world, reflectCoverPoints(body, world.axis, world.dim))].filter((bounds): bounds is NativeBox => !!bounds)));
  if (before.axis === after.axis) return figures;
  return [...figures, ...[before, after].map(world => latticeStripe(world.phase, world.pitch, [world.nx, world.ny], world.axis, world.dim))];
}

function orthogonalReactionAreas(before: OrthogonalWorld, after: OrthogonalWorld): NativeBox[] {
  const figures = [before, after].flatMap(world => [
    ...(world.body.length ? [orthogonalBox(world, world.body)] : []), ...orthogonalReflectionBoxes(world),
  ]);
  return [...figures, ...([0, 1] as const).flatMap(dim => before.axes[dim] === after.axes[dim] ? []
    : [before, after].map(world => latticeStripe(world.phase, world.pitch, world.size, world.axes[dim], dim)))];
}

function reflectedMovementProof(before: NativeRows, after: NativeRows, frames: readonly NativeRows[], regions: NativeBoardFocus[]) {
  // Reflections may extend off-board. Keep their visible support without requiring
  // pixels that the public return cannot contain.
  const width = Math.min(before[0]?.length ?? 0, after[0]?.length ?? 0), height = Math.min(before.length, after.length);
  const focus = regions.flatMap(({ label, box: [left, top, right, bottom] }) => {
    const clipped: NativeBox = [Math.max(0, left), Math.max(0, top), Math.min(width - 1, right), Math.min(height - 1, bottom)];
    return clipped[0] <= clipped[2] && clipped[1] <= clipped[3] ? [{ label, box: clipped }] : [];
  });
  return observedTrackedRegions(frames, after, focus) ?? observedSettledRegions(before, after, focus);
}

function describeTargetReaction(before: NativeRows, frame: NativeRows, targets: readonly NativeBox[]) {
  const matches = targets.map(box => ({ box, changed: measureChangedRegions(before, frame, [], box).totalPixels > 0 }));
  const changed = matches.filter(match => match.changed);
  const stable = matches.find(match => !match.changed);
  return {
    observation: changed.length ? `In this image, ${changed.length} of the ${targets.length} marked locations changed appearance.`
      : 'The marked locations keep their appearance in this image.',
    focus: [
      ...(changed[0] ? [{ label: 'Example of a changed marked location', box: changed[0].box }] : []),
      ...(stable ? [{ label: 'Example of an unchanged marked location', box: stable.box }] : []),
    ],
  };
}

function moveWorld(world: World, owner: Owner, delta: NativePoint): World {
  const next = { ...world, bodies: [...world.bodies] };
  if (owner === 'axis') next.axis += delta[world.dim];
  else if (owner !== null) next.bodies[owner] = shiftReflectionPoints(world.bodies[owner]!, [...delta]);
  return next;
}

function measureChange(world: World, scene: Scene): { world: World; delta: NativePoint } | null {
  const owner = world.focus;
  const offsets = new Map<string, NativePoint>([[supportKey([0, 0]), [0, 0]]]);
  if (owner === 'axis') {
    const amount = scene.axis - world.axis;
    const d: NativePoint = world.dim === 0 ? [amount, 0] : [0, amount];
    offsets.set(supportKey(d), d);
  } else if (owner !== null) {
    const observed = sortedPoints(scene.families.get(world.direct) ?? new Set()).map(point);
    const body = sortedPoints(world.bodies[owner]!).map(point);
    for (const [x, y] of observed) for (const [px, py] of body) {
      const delta: NativePoint = [x - px, y - py];
      offsets.set(supportKey(delta), delta);
    }
  }
  const fits = [...offsets.values()].flatMap(delta => {
    const next = moveWorld(world, owner, delta);
    return matchesReflectedWorld(next, scene) ? [{ world: next, delta }] : [];
  });
  if (fits.length !== 1) return null;
  const result = fits[0]!;
  result.world.focus = reflectedFocus(result.world, scene, result.delta.some(Boolean)) as Owner;
  return result;
}

function reconcileOccludedMotion(world: World, rows: NativeRows, controls: readonly Control[]) {
  if (typeof world.focus !== 'number') return null;
  const measured = new Map<string, NativePoint>();
  for (const { role, delta } of controls) {
    if (role !== 'piece') continue;
    measured.set(supportKey(delta), delta);
    const opposite: NativePoint = [-delta[0], -delta[1]];
    measured.set(supportKey(opposite), opposite);
  }
  const matches = [];
  for (const delta of measured.values()) {
    const next = moveWorld(world, world.focus, delta);
    const scene = measureReflectedLattice(rows, next, true) as Scene | null;
    if (!scene || !matchesReflectedWorld(next, scene) || reflectedFocus(next, scene, true) !== world.focus) continue;
    matches.push({ world: next, delta });
  }
  return matches.length === 1 ? matches[0]! : null;
}

function acquireControl(world: World, motion: DirectionalMotion | null): Control | null {
  if (!motion || typeof world.focus !== 'number') return null;
  const body = world.bodies[world.focus]!;
  const piece = box(world, body);
  const reflection = box(world, reflectCoverPoints(body, world.axis, world.dim));
  if (!piece || !reflection) return null;
  const within = (inner: NativeBox, outer: NativeBox) =>
    inner[0] >= outer[0] && inner[1] >= outer[1] && inner[2] <= outer[2] && inner[3] <= outer[3];
  const direct = motion.translations.filter(part => part.color === world.direct && within(part.to, piece));
  const images = motion.translations.filter(part => part.color === world.image && within(part.to, reflection));
  if (direct.length !== 1 || images.length !== 1) return null;
  const displacement = direct[0]!.displacement;
  if (!displacement.some(Boolean) || displacement.some(value => value % world.pitch !== 0) ||
    !images[0]!.displacement.every((value, axis) => value === displacement[axis]! * (axis === world.dim ? -1 : 1))) return null;
  return { action: motion.command, role: 'piece', delta: [displacement[0] / world.pitch, displacement[1] / world.pitch] };
}

function coveragePlan(world: World, scene: Scene, local: State, keys: readonly string[], available: readonly string[],
  attempt: (action: string) => string, remaining: number): { move: Plan | null; select: Plan | null } {
  const { controls, recalled, tested } = local;
  const solution = solveReflectedPlacement(world, controls.some(control => control.role === 'axis') || !!recalled && world.focus === 'axis');
  if (!solution) return { move: null, select: null };
  const [, axis, deltas] = solution as [unknown, number, NativePoint[]];
  const unfinished = deltas.flatMap((delta, i) => delta.some(Boolean) ? [i] : []);
  const desired = axis !== world.axis ? 'axis' : typeof world.focus === 'number' && unfinished.includes(world.focus) ? world.focus : unfinished[0];
  if (desired === undefined) return { move: null, select: null };
  const choice: NonNullable<Plan['choice']> = { desired, axis, deltas };
  if (world.focus !== desired) {
    const pulse = JSON.stringify([world.focus, desired, 'ACTION5']);
    if (recalled && available.includes('ACTION5') && !tested.includes(pulse)) {
      return { move: null, select: { action: plain('ACTION5'), after: null, attempt: pulse, selection: desired, choice } };
    }
    const cells = desired === 'axis'
      ? new Set([...scene.cells].flatMap(([key, value]) => value === world.axis_color && supportPoint(key)[world.dim] === world.axis ? [key] : []))
      : new Set([...world.bodies[desired]!].filter(key => scene.cells.get(key) === world.direct));
    const locus = sortedPoints(cells)[0];
    if (!available.includes('ACTION6') || !locus) return { move: null, select: null };
    const [x, y] = at(world, point(locus));
    return { move: null, select: { action: { action_ref: 'ACTION6', data: { x, y } }, after: null, attempt: JSON.stringify([world.focus, x, y]), choice } };
  }
  const delta = desired === 'axis' ? (world.dim === 0 ? [axis - world.axis, 0] : [0, axis - world.axis]) : deltas[desired]!;
  const dim = delta[0] ? 0 : 1, kind = role(desired), amount = delta[dim]!;
  const eligibleControls = controls.filter(c => keys.includes(c.action) && (c.role === kind || c.role === 'piece')
    && (!recalled || !tested.includes(attempt(c.action)))
    && c.delta[1 - dim] === 0 && c.delta[dim]! * amount > 0 && Math.abs(c.delta[dim]!) <= Math.abs(amount))
    .sort((a, b) => Number(a.role !== kind) - Number(b.role !== kind) || compareUnicode(a.action, b.action));
  const control = eligibleControls[0];
  if (!control) return { select: null, move: null };
  const first = moveWorld(world, desired, control.delta);
  const route = [encodeReflectedWorld(first)];
  if (typeof desired === 'number' && control.role === kind) {
    let next = first;
    const count = Math.min(remaining, maximumCommittedActions, Math.floor(Math.abs(amount / control.delta[dim])));
    for (let i = 1; i < count; i++) {
      next = moveWorld(next, desired, control.delta);
      const body = next.bodies[desired]!;
      const footprints = [box(next, body), box(next, reflectCoverPoints(body, next.axis, next.dim))];
      if (footprints.some(footprint => !footprint || footprint[0] < 0 || footprint[1] < 0 || footprint[2] > 63 || footprint[3] > 63)) break;
      route.push(encodeReflectedWorld(next));
    }
  }
  return { select: null, move: { action: plain(control.action), after: route[0]!, ...(route.length > 1 ? { route } : {}),
    attempt: recalled ? attempt(control.action) : JSON.stringify([world.focus, control.action]), choice: { ...choice, eligibleControls } } };
}

function orthogonalReturn(proposal: OrthogonalProposal, index: number, rows: NativeRows) {
  const expected = proposal.predictions[index];
  const previous = proposal.predictions[index - 1] ?? proposal.orthogonal.world;
  return expected ? reconcileOrthogonalReflection(expected, rows, previous) : selectOrthogonalContributor(previous, rows);
}

function selectedOrthogonalBox(world: OrthogonalWorld): NativeBox {
  if (world.focus === 'piece') return orthogonalBox(world, world.pieces?.masks[world.pieces.active ?? -1] ?? world.body);
  const line: NativePoint[] = world.focus === 0 ? [[world.axes[0], 0], [world.axes[0], world.size[1] - 1]]
    : [[0, world.axes[1]], [world.size[0] - 1, world.axes[1]]];
  return orthogonalBox(world, line.map(supportKey));
}

function requestedOrthogonalBox(world: OrthogonalWorld, owner: OrthogonalFocusKey): NativeBox {
  if (typeof owner === 'number') return selectedOrthogonalBox({ ...world, focus: owner });
  const index = owner === 'piece' ? world.pieces?.active : Number(owner.slice(6));
  return orthogonalBox(world, world.pieces?.masks[index ?? -1] ?? world.body);
}

function countProjectedCoverage(world: World) {
  const body = new Set(world.bodies.flatMap(piece => [...piece]));
  const reflection = reflectCoverPoints(body, world.axis, world.dim);
  return [...world.targets].filter(cell => body.has(cell) || reflection.has(cell)).length;
}


function reflectionFamilyChoice(family: string, facts: ReflectionChoiceFacts, display: () => ReflectionDisplayFacts, evidence: readonly string[]) {
  return family === reflectedPlacementId ? reflectedPlacementChoice(facts, display(), evidence)
    : reflectionChoiceRationale(facts, evidence);
}

function singleReflectedSubject(world: World, owner: Owner): ReflectedSubject | null {
  if (owner === null) return null;
  if (owner === 'axis') return { kind: world.dim === 0 ? 'vertical_axis' : 'horizontal_axis',
    color: world.axis_color, point: at(world, world.dim === 0 ? [world.axis, 0] : [0, world.axis]) };
  const first = sortedPoints(world.bodies[owner] ?? new Set())[0];
  return first ? { kind: 'piece', color: world.direct, point: at(world, point(first)) } : null;
}

function coveredSingleCells(world: World): Set<string> {
  const bodies = new Set(world.bodies.flatMap(body => [...body]));
  const reflected = reflectCoverPoints(bodies, world.axis, world.dim);
  return new Set([...world.targets].filter(cell => bodies.has(cell) || reflected.has(cell)));
}

function reflectedDisplay(before: World, expected: World | null, original: World, plan: Plan): ReflectionDisplayFacts {
  const desired = plan.choice?.desired ?? before.focus;
  const required = !plan.choice ? null : desired === 'axis'
    ? { ...original, axis: plan.choice.axis }
    : typeof desired === 'number' ? moveWorld(original, desired, plan.choice.deltas[desired]!) : null;
  const prior = coveredSingleCells(before), after = expected ? coveredSingleCells(expected) : new Set<string>();
  const added = [...after].filter(cell => !prior.has(cell)), kept = [...after].filter(cell => prior.has(cell));
  return { selected: singleReflectedSubject(before, before.focus), requested: singleReflectedSubject(before, desired),
    projected: expected ? singleReflectedSubject(expected, before.focus) : null,
    required: required ? singleReflectedSubject(required, desired) : null,
    newlyCoveredTarget: added[0] ? at(before, point(supportPoint(added[0]))) : null,
    retainedTarget: kept[0] ? at(before, point(supportPoint(kept[0]))) : null,
    newTargetCount: added.length, lostTargetCount: expected ? [...prior].filter(cell => !after.has(cell)).length : 0 };
}

function orthogonalSubject(world: OrthogonalWorld, owner: OrthogonalFocusKey): ReflectedSubject | null {
  const pixel = ([x, y]: NativePoint): NativePoint => [
    world.phase[0] + x * world.pitch + Math.floor(world.pitch / 2),
    world.phase[1] + y * world.pitch + Math.floor(world.pitch / 2),
  ];
  if (typeof owner === 'number') return { kind: owner === 0 ? 'vertical_axis' : 'horizontal_axis',
    color: world.axisInk, point: pixel(owner === 0 ? [world.axes[0], 0] : [0, world.axes[1]]) };
  const index = owner === 'piece' ? world.pieces?.active : Number(owner.slice(6));
  const cells = index !== null && index !== undefined ? world.pieces?.masks[index] : world.body;
  const first = cells?.length ? sortedPoints(new Set(cells))[0] : undefined;
  return first ? { kind: 'piece', color: world.direct, point: pixel(point(first)) } : null;
}

function coveredOrthogonalCells(world: OrthogonalWorld): Set<string> {
  const body = new Set(world.body);
  const vertical = reflectCoverPoints(body, world.axes[0], 0);
  const horizontal = reflectCoverPoints(body, world.axes[1], 1);
  const diagonal = reflectCoverPoints(vertical, world.axes[1], 1);
  return new Set(world.targets.filter(cell => body.has(cell) || vertical.has(cell) || horizontal.has(cell) || diagonal.has(cell)));
}

function orthogonalDisplay(before: OrthogonalWorld, expected: OrthogonalWorld | undefined, original: OrthogonalWorld,
  desired: OrthogonalFocusKey, layout: { axes: NativePoint; translation: NativePoint; piece?: number }): ReflectionDisplayFacts {
  const selected = orthogonalSubject(before, orthogonalFocusKey(before));
  const requested = orthogonalSubject(before, desired);
  let required = orthogonalSubject({ ...original, axes: layout.axes }, desired);
  if (required && typeof desired !== 'number') required = { ...required,
    point: [required.point[0] + layout.translation[0] * original.pitch,
      required.point[1] + layout.translation[1] * original.pitch] };
  const prior = coveredOrthogonalCells(before), after = expected ? coveredOrthogonalCells(expected) : new Set<string>();
  const added = [...after].filter(cell => !prior.has(cell)), kept = [...after].filter(cell => prior.has(cell));
  const pixel = (cell: string): NativePoint => {
    const [x, y] = supportPoint(cell);
    return [before.phase[0] + x! * before.pitch + Math.floor(before.pitch / 2),
      before.phase[1] + y! * before.pitch + Math.floor(before.pitch / 2)];
  };
  return { selected, requested, projected: expected ? orthogonalSubject(expected, orthogonalFocusKey(before)) : null,
    required, newlyCoveredTarget: added[0] ? pixel(added[0]) : null, retainedTarget: kept[0] ? pixel(kept[0]) : null,
    newTargetCount: added.length, lostTargetCount: expected ? [...prior].filter(cell => !after.has(cell)).length : 0 };
}

function explainSingleReflection(before: World, expected: World | null, strategy: Strategy) {
  if (strategy === 'select_reflected_contributor') return {
    why: 'The cover plan needs another piece or the line of reflection to move. This command tests which one becomes selected.',
    expected: 'Compare the selection marker and check that the other positions stay fixed.',
  };
  if (!expected) return {
    why: 'SIC needs to measure this direction in the current layout before using it to predict which marked cells the reflection can cover.',
    expected: 'Compare the position of the selected contributor and its reflection after the command.',
  };
  const covered = countProjectedCoverage(expected), total = expected.targets.size;
  const setup = expected.axis !== before.axis
    ? `The cover plan moves the line of reflection from ${before.dim === 0 ? 'column' : 'row'} ${before.axis + 1} to ${expected.axis + 1} on this step.`
    : 'The cover plan moves this piece so its reflected copy can reach marked cells.';
  const previous = countProjectedCoverage(before);
  return {
    why: setup + (covered === previous ? ' This step keeps the current coverage while setting up the remaining moves.'
      : covered < previous ? ` Coverage temporarily goes from ${previous} to ${covered} of ${total} marked cells while the piece and its reflection approach the planned alignment.`
        : ` The projected coverage changes from ${previous} to ${covered} of ${total} marked cells.`),
    expected: `Compare the returned piece and reflection positions. This step projects coverage of ${covered} of ${total} marked cells.`,
  };
}

function orthogonalProposal(family: string, local: OrthogonalState, ref: string, available: readonly string[],
  remaining: number): OrthogonalProposal | null {
  const world = local.world;
  const layout = planOrthogonalReflection(world);
  if (!layout) return null;
  const axes = ([0, 1] as const).filter(dim => layout.axes[dim] !== world.axes[dim]);
  const desired = world.focus !== 'piece' && axes.includes(world.focus) ? world.focus : axes[0]
    ?? (layout.translation.some(Boolean) ? 'piece' : null);
  if (desired === null) return null;
  const contributor = orthogonalFocusKey(world);
  const desiredContributor = desired === 'piece' && layout.piece !== undefined ? `piece:${layout.piece}` : desired;
  const predictions: OrthogonalWorld[] = [];
  let command: string, strategy: Strategy, label: string;
  const activeAxis = world.focus === 'piece' ? null : world.focus;
  if (desiredContributor !== contributor) {
    if (!available.includes('ACTION5') || local.selections.includes(contributor)) return null;
    command = 'ACTION5';
    strategy = 'select_reflected_contributor';
    label = 'Check which contributor receives the selection marker while the layout stays fixed';
  } else {
    const dim = desired === 'piece' ? (layout.translation[0] ? 0 : 1) : desired;
    const distance = desired === 'piece' ? layout.translation[dim] : layout.axes[dim] - world.axes[dim];
    const control = local.controls.find(control => available.includes(control.action) && control.delta[1 - dim] === 0
      && control.delta[dim]! * distance > 0 && Math.abs(distance) % Math.abs(control.delta[dim]!) === 0);
    if (!control) return null;
    command = control.action;
    const confirmed = local.confirmed.includes(JSON.stringify([contributor, command]));
    strategy = confirmed ? 'place_reflected_contributor' : 'test_reflected_displacement';
    label = world.focus === 'piece' ? 'Move the selected piece and compare its three projected copies with the marked cells'
      : 'Move the selected axis and check how its reflection changes while the piece stays in place';
    const count = confirmed ? Math.min(remaining, maximumCommittedActions, Math.abs(distance / control.delta[dim]!)) : 1;
    let predicted = world;
    for (let i = 0; i < count; i++) {
      predicted = moveOrthogonalContributor(predicted, control.delta);
      predictions.push(predicted);
    }
  }
  const evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
  const parent = 'G_official_completion';
  const objective = { kind: 'cover_targets_with_correlated_reflections', scope: ref.split(':revision:', 1)[0]!,
    subjects: ['current_piece', 'reflected_pieces', 'target_cells'], parentObjective: parent,
    satisfactionContract: 'official_progress_after_observed_reflected_coverage' };
  const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
  const id = 'reflected-placement:' + need.id;
  const action = plain(command), actions = Array.from({ length: Math.max(predictions.length, 1) }, () => action);
  const axis = activeAxis === null ? null : selectedOrthogonalBox(world);
  const target = world.targets.length;
  const shifts = layout.translation.flatMap((offset, dim) => offset ? [
    `${Math.abs(offset)} ${Math.abs(offset) === 1 ? 'cell' : 'cells'} ${dim === 0
      ? offset > 0 ? 'right' : 'left' : offset > 0 ? 'down' : 'up'}`,
  ] : []);
  const desiredPosition = desired === 'piece' ? `shift the piece ${shifts.join(' and ')} from its current position`
    : `move the ${desired === 0 ? 'vertical line of reflection to column' : 'horizontal line of reflection to row'} ${layout.axes[desired] + 1}`;
  const steps = actions.map((item, i) => {
    const prediction = predictions[i];
    const covered = prediction ? countProjectedOrthogonalCoverage(prediction) : null;
    return { action: item, expected_after: prediction ?? null,
      resolutionExplanation: {
        choice: reflectionFamilyChoice(family, { strategy, input: command, orthogonal: true, focus: contributor, desired: desiredContributor,
          before: predictions[i - 1] ?? world, expected: prediction, solution: layout, controls: local.controls,
          coveredBefore: countProjectedOrthogonalCoverage(predictions[i - 1] ?? world), coveredAfter: covered, total: target, unknown: [],
          confirmed: local.confirmed.includes(JSON.stringify([contributor, command])) },
          () => ({ ...orthogonalDisplay(predictions[i - 1] ?? world, prediction, world, desiredContributor as OrthogonalFocusKey, layout),
            ...(i === 0 && local.explanationReturn ? { returned: local.explanationReturn } : {}) }), evidence),
        why: `The arrangement that covers all ${target} marked cells needs SIC to ${desiredPosition}.`,
        expected: covered === null ? 'Check which piece or line receives the selection marker and whether the arrangement stays in place.'
          : `Compare the new positions of the reflected copies. The model projects coverage of ${covered} of ${target} marked cells at this step.`,
        ...(covered === null ? { mode: 'measurement' as const } : {}),
      },
    };
  });
  return { status: 'proposed', kind: family, actions, orthogonal: local, predictions, needId: need.id,
    ...(family === reflectedPlacementId ? { requestedContributor: desiredContributor as OrthogonalFocusKey } : {}),
    binding: { observation_ref: ref, level_epoch: local.epoch },
    steps,
    sicSituationCard: { strategy, need: 'Cover the marked cells with the piece and its three reflected copies',
      situation: label, evidence, mode: strategy === 'place_reflected_contributor' ? 'solving' : 'exploration',
      body: orthogonalBox(world, world.pieces?.masks[world.pieces.active ?? layout.piece ?? -1] ?? world.body),
      ...(world.pieces ? { bodies: world.pieces.masks.map(mask => orthogonalBox(world, mask)) } : {}),
      axis, reflections: orthogonalReflectionBoxes(world),
      target: orthogonalBox(world, world.targets) },
    question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
    sicLocalDecision: { strategy, objective: { id, label, parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
      preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
}

export function createSicReflectedPlacement(family = reflectedPlacementId): NativeFamily<Proposal> {
  const declarative = family === coordinateObservedMotionId;
  let state: State | null = null;
  let transfer: Transfer | null = null;
  let orthogonal: OrthogonalState | null = null;
  let choose: NativeProgramHandle | undefined;
  let verify: NativeProgramHandle | undefined;
  async function proposeOrthogonal(local: OrthogonalState, observation: NativeObservation, remaining: number, execution?: NativeExecution) {
    const proposal = orthogonalProposal(family, local, observation.observation_ref, observation.available_action_refs, remaining);
    if (!proposal) return null;
    const card = proposal.sicSituationCard as { strategy: Strategy; evidence: [string, ...string[]] };
    const { strategy, evidence } = card;
    const situation = { move: strategy === 'place_reflected_contributor', select: strategy === 'select_reflected_contributor',
      test: strategy === 'test_reflected_displacement', measuredDirections: local.confirmed.length, mode: execution?.reasoningMode ?? 'exploration' };
    if (choose) {
      const decision = await choose.run({ situation }, { signal: execution?.signal });
      if (decision.result !== strategy) return null;
      return { ...proposal, sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
        instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation } };
    }
    const evaluated = resolveStrategyGraph({
      graph, mode: 'active',
      facts: { move: { value: situation.move, evidence }, select: { value: situation.select, evidence }, test: { value: situation.test, evidence } },
      planners: { place_reflected_contributor: () => proposal, select_reflected_contributor: () => proposal,
        test_reflected_displacement: () => proposal },
    });
    return evaluated.selected?.id === strategy ? { ...proposal, sicSituationCard: { ...card, agenda: evaluated.entries } } : null;
  }
  return {
    id: family,
    async attachPrograms(registry) {
      if (!declarative) return;
      const module = await observedMotionModule();
      choose = await registry.registerProgram(chooseObservedMotion, {}, module);
      verify = await registry.registerProgram(checkObservedMotion, {}, module);
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (!orthogonal?.world.pieces || orthogonal.epoch !== observation.level_epoch || orthogonal.stopped
        || !orthogonal.confirmed.length || remaining < 1 || !reconcileOrthogonalReflection(orthogonal.world, rows)) return null;
      return proposeOrthogonal(orthogonal, observation, remaining, execution);
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      const keys = observation.available_action_refs.filter(action => ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'].includes(action));
      if (remaining < 1 || keys.length < 2 || !rows.length) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      const recalled = transfer?.epoch === observation.level_epoch - 1 ? transfer : null;
      if (declarative && (!choose || (!prior && !recalled && !execution?.readDirectionalMotion))) return null;
      if (prior?.stopped || (prior?.tested.length ?? 0) >= 72) return null;
      const retained = prior ? decodeReflectedWorld(prior.world) as World : null;
      const scene = measureReflectedLattice(rows, retained, true) as Scene | null;
      const retainedPair = orthogonal?.epoch === observation.level_epoch ? orthogonal : null;
      if (retainedPair) {
        if (retainedPair.stopped || !reconcileOrthogonalReflection(retainedPair.world, rows)) return null;
        return proposeOrthogonal(retainedPair, observation, remaining, execution);
      }
      if (!scene && recalled && observation.available_action_refs.includes('ACTION5')) {
        const world = measureOrthogonalReflection(rows, recalled);
        if (world) return proposeOrthogonal({ epoch: observation.level_epoch, world, controls: recalled.controls,
          evidence: recalled.evidence, stopped: false, confirmed: [], selections: [] }, observation, remaining, execution);
      }
      if (!scene) return null;
      const world = retained ?? initializeReflectedWorld(scene, recalled?.direct, recalled?.marker, recalled?.image) as World | null;
      if (!world || world.bodies.length > 5 || world.targets.size > 40 || !matchesReflectedWorld(world, scene)) return null;
      world.focus = reflectedFocus(world, scene, true) as Owner;
      const markerOffset = visibleMarkerOffset(world, scene, rows);
      if (markerOffset) world.markerOffset = markerOffset;
      const revalidated = recalled && world.pitch === recalled.pitch && world.direct === recalled.direct && world.image === recalled.image
        && world.marker_value === recalled.marker && world.focus !== null ? recalled : null;
      const motion = declarative && !prior ? execution?.readDirectionalMotion?.() ?? null : null;
      const acquired = motion?.afterRef === observation.observation_ref && motion.levelEpoch === observation.level_epoch
        ? acquireControl(world, motion) : null;
      if (declarative && !prior && !acquired && !revalidated) return null;
      const local: State = prior ? { ...prior, world: encodeReflectedWorld(world) } : {
        epoch: observation.level_epoch, world: encodeReflectedWorld(world), controls: revalidated?.controls ?? (acquired ? [acquired] : []),
        tested: [], evidence: revalidated?.evidence ?? (acquired && motion ? [motion.beforeRef] : []), stopped: false,
        ...(revalidated ? { recalled: true } : {}),
      };
      const ref = observation.observation_ref;
      const known = local.controls.filter(control => control.role === 'piece');
      const spansAxes = known.some(c => c.delta[0] !== 0) && known.some(c => c.delta[1] !== 0);
      const attempt = (key: string) => JSON.stringify([world.focus, observation.frame_hash, key]);
      const { move, select } = spansAxes ? coveragePlan(world, scene, local, keys, observation.available_action_refs, attempt, remaining)
        : { move: null, select: null };
      const probe = world.focus === null ? null : keys.find(key => !local.tested.includes(attempt(key))
        && !local.controls.some(control => control.role === role(world.focus) && control.action === key));
      const evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
      const eligibleSelection = select && !local.tested.includes(select.attempt) ? select : null;
      const choices: Record<Strategy, Plan | null> = { place_reflected_contributor: move, select_reflected_contributor: eligibleSelection,
        test_reflected_displacement: probe ? { action: plain(probe), after: null, attempt: attempt(probe) } : null };
      const situation = { move: !!move, select: !!eligibleSelection, test: !!probe, measuredDirections: known.length,
        mode: execution?.reasoningMode ?? 'exploration' };
      const decision = declarative ? await choose?.run({ situation }, { signal: execution?.signal }) : null;
      const evaluated = declarative ? null : resolveStrategyGraph({
        graph, mode: 'active',
        facts: { move: { value: situation.move, evidence }, select: { value: situation.select, evidence }, test: { value: situation.test, evidence } },
        planners: { place_reflected_contributor: () => move, select_reflected_contributor: () => eligibleSelection,
          test_reflected_displacement: () => choices.test_reflected_displacement },
      });
      const requested = decision?.result ?? evaluated?.selected?.id;
      if (typeof requested !== 'string' || !Object.hasOwn(choices, requested)) return null;
      const strategy = requested as Strategy, plan = choices[strategy];
      if (!plan) return null;
      const label = plan.selection !== undefined ? 'Test whether the pulse transfers control while the pieces stay in place'
        : plan.after && local.recalled ? world.focus === 'axis'
          ? 'Move the axis and check that the reflected piece approaches the target'
          : 'Move the selected piece while preserving the axis setting'
          : reflectedPlacementStrategies[strategy];
      const parent = 'G_official_completion';
      const objective = { kind: 'cover_targets_with_correlated_reflections', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['current_piece', 'reflected_piece', 'target_cells'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_observed_reflected_coverage' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'reflected-placement:' + need.id, actions = plan.route ? plan.route.map(() => plan.action) : [plan.action];
      const { x, y } = plan.action.data;
      const binding = x !== undefined && y !== undefined ? await ObservedInputDomain.makeLocusWitness(observation, rows, [x, y], { reason: label, evidence }) : null;
      if (plan.action.action_ref === 'ACTION6' && !binding) return null;
      const body = typeof world.focus === 'number' ? world.bodies[world.focus]!
        : local.recalled && world.focus === 'axis' && world.bodies.length === 1 ? world.bodies[0]! : null;
      const activeAxis = local.recalled && world.focus === 'axis'
        ? box(world, new Set([...scene.cells].filter(([, value]) => value === world.axis_color).map(([cell]) => cell))) : null;
      const projected = plan.route ?? [plan.after];
      const worlds = projected.map(value => value ? decodeReflectedWorld(value) as World : null);
      const steps = projected.map((expected_after, index) => ({
        action: plan.action, expected_after, ...(!plan.route && binding ? { point_binding: binding } : {}),
        resolutionExplanation: { ...explainSingleReflection(worlds[index - 1] ?? world, worlds[index] ?? null, strategy),
          choice: reflectionFamilyChoice(family, { strategy, input: plan.action.action_ref, orthogonal: false, focus: world.focus, desired: plan.choice?.desired,
            before: index ? projected[index - 1] : local.world, expected: expected_after, solution: plan.choice, controls: local.controls,
            eligibleControls: plan.choice?.eligibleControls, coveredBefore: countProjectedCoverage(worlds[index - 1] ?? world),
            coveredAfter: worlds[index] ? countProjectedCoverage(worlds[index]!) : null, total: world.targets.size,
            unknown: keys.filter(key => !local.tested.includes(attempt(key)) && !local.controls.some(control => control.role === role(world.focus) && control.action === key)),
            confirmed: !!worlds[index] && local.controls.some(control => control.role === role(world.focus) && control.action === plan.action.action_ref) },
            () => reflectedDisplay(worlds[index - 1] ?? world, worlds[index] ?? null, world, plan), evidence) },
      }));
      return { status: 'proposed', kind: family, actions, local, plan, needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps,
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation } } : {}),
        sicSituationCard: { strategy, need: 'Cover the marked cells with pieces and their reflected copies', situation: label, evidence,
          agenda: evaluated?.entries ?? [],
          mode: plan.after ? 'solving' : 'exploration', body: body ? box(world, body) : null, axis: activeAxis,
          reflection: body ? box(world, reflectCoverPoints(body, world.axis, world.dim)) : null, target: box(world, world.targets) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (isOrthogonal(proposal)) {
        const expected = proposal.predictions[index - 1];
        const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
          : proposal.binding?.level_epoch === observation.level_epoch && !!expected
            && !!reconcileOrthogonalReflection(expected, packet.frame_rows);
        return { admitted, reason: admitted ? 'orthogonal_reflections_bound' : 'orthogonal_reflections_diverged' };
      }
      if (index > 0 && proposal.plan.route) {
        const expected = decodeReflectedWorld(proposal.plan.route[index - 1]!) as World;
        const scene = measureReflectedLattice(packet.frame_rows, expected, true);
        const admitted = proposal.binding?.level_epoch === observation.level_epoch && matchesReflectedWorld(expected, scene)
          && reflectedFocus(expected, scene!, true) === expected.focus;
        return { admitted, reason: admitted ? 'projected_reflected_scene_still_visible' : 'reflected_route_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_pieces_and_mirror_bound' : 'pieces_or_mirror_context_changed' };
    },
    async after(proposal, index, before, after, _first, rows) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isOrthogonal(proposal)) {
        const result = after.level_epoch === before.level_epoch && after.state === before.state
          ? orthogonalReturn(proposal, index, rows) : null;
        const checked = verify ? await verify.run({ outcome: { matched: !!result } }) : null;
        const matched = checked ? typeof checked.result === 'boolean' ? checked.result : null : !!result;
        return { matched, seal_prefix: matched !== true || !result || result.targets.length > proposal.orthogonal.world.targets.length,
          reason: 'compare_orthogonal_contributors_and_newly_visible_cells' };
      }
      const selection = proposal.plan.selection;
      const next = proposal.plan.route?.[index] ?? proposal.plan.after;
      const expected = selection === undefined ? next && decodeReflectedWorld(next) as World | null
        : { ...decodeReflectedWorld(proposal.local.world), focus: selection } as World;
      const scene = expected ? measureReflectedLattice(rows, expected, true) : null;
      const matched = expected ? matchesReflectedWorld(expected, scene) && reflectedFocus(expected, scene!, selection === undefined) === expected.focus : null;
      if (verify) {
        const checked = await verify.run({ outcome: { matched } });
        return { matched: typeof checked.result === 'boolean' ? checked.result : null,
          seal_prefix: checked.result !== true || index + 1 >= proposal.actions.length,
          reason: selection === undefined ? 'compare_reflected_placement_return' : 'compare_focus_without_displacement',
          src_check: { workflow: checked.receipt.workflow, hash: checked.receipt.src_hash, matched } };
      }
      return { matched, seal_prefix: !matched || index + 1 >= proposal.actions.length,
        reason: selection === undefined ? 'compare_reflected_placement_return' : 'compare_focus_without_displacement' };
    },
    record(before, after, command, first, rows, proposal, index, frames) {
      if (isOrthogonal(proposal)) {
        const local = index > 0 && orthogonal?.epoch === proposal.orthogonal.epoch ? orthogonal : proposal.orthogonal;
        if (after.levels_completed > before.levels_completed) {
          const { direct, image, pitch, marker } = local.world;
          transfer = { epoch: before.level_epoch, direct, image, pitch, marker, controls: local.controls,
            evidence: [before.observation_ref, after.observation_ref] };
          const expected = proposal.predictions[index];
          const previous = proposal.predictions[index - 1] ?? local.world;
          const witness = expected?.targets.length ? observedCompletionFrame(frames, orthogonalBox(expected, expected.targets),
            frame => coversOrthogonalTargets(expected, frame, previous)) : undefined;
          if (witness) return { events: [], resolutionCompletion: witness,
            reviewEvidence: 'The winning animation shows a piece or one of its reflections covering every marked cell.' };
          if (!expected?.targets.length) return { events: [] };
          const target = orthogonalBox(expected, expected.targets);
          const reaction = observeScopedWinningReaction(before, after, first, rows, frames, [target, ...orthogonalReactionAreas(previous, expected)]);
          const measured = reaction ? describeTargetReaction(first, frames[reaction.resolutionCompletion.frameIndex]!,
            expected.targets.map(cell => orthogonalBox(expected, [cell]))) : undefined;
          return { events: [], ...(reaction && measured ? { resolutionCompletion: { ...reaction.resolutionCompletion, focus: measured.focus } } : {}),
            reviewEvidence: `SIC projected that this move would cover ${countProjectedOrthogonalCoverage(expected)} of ${expected.targets.length} marked cells with the piece and its reflections.${measured ? ` ${measured.observation}` : ''} The final coverage remains unverified in the return.` };
        }
        const world = after.level_epoch === before.level_epoch && after.state === before.state
          ? orthogonalReturn(proposal, index, rows) : null;
        const displacement = !!proposal.predictions[index];
        const observed = [...new Set([...local.evidence.slice(-5), after.observation_ref])];
        const control = world ? JSON.stringify([orthogonalFocusKey(world), command.action_ref]) : null;
        // These facts explain the next decision; they do not alter the selected route or its guard.
        let explanationReturn: ReflectionReturnFacts | undefined;
        if (family === reflectedPlacementId && world) {
          const selected = orthogonalFocusKey(world);
          const requested = proposal.requestedContributor;
          const actualSubject = orthogonalSubject(world, selected);
          const requestedSubject = requested === undefined ? null : orthogonalSubject(local.world, requested);
          const revealed = world.targets.filter(cell => !local.world.targets.includes(cell));
          if ((!displacement && requested !== undefined && selected !== requested && actualSubject && requestedSubject) || revealed.length) {
            explanationReturn = { observationRef: after.observation_ref,
              ...(!displacement && requested !== undefined && selected !== requested && actualSubject && requestedSubject
                ? { selection: { requested: requestedSubject, observed: actualSubject } } : {}),
              ...(revealed.length ? { targets: { before: local.world.targets.length, after: world.targets.length,
                revealed: revealed.map(cell => {
                  const [x, y] = supportPoint(cell);
                  return [world.phase[0] + x! * world.pitch + Math.floor(world.pitch / 2),
                    world.phase[1] + y! * world.pitch + Math.floor(world.pitch / 2)] as NativePoint;
                }) } } : {}),
            };
          }
        }
        const nextLocal = { ...local };
        delete nextLocal.explanationReturn;
        orthogonal = { ...nextLocal, world: world ?? local.world, stopped: !world, evidence: observed,
          ...(explanationReturn ? { explanationReturn } : {}),
          confirmed: control && displacement ? [...new Set([...local.confirmed, control])] : local.confirmed,
          selections: world && !displacement ? [...local.selections, orthogonalFocusKey(local.world)] : [] };
        if (!world) return { events: [] };
        const focus = world.focus === 'piece' ? 'piece' : world.focus === 0 ? 'vertical line' : 'horizontal line';
        if (displacement) {
          const covered = countProjectedOrthogonalCoverage(world);
          const proof = family === reflectedPlacementId ? reflectedMovementProof(first, rows, frames, [
            { label: 'Selected contributor before this move', box: selectedOrthogonalBox(local.world) },
            { label: 'Selected contributor after this move', box: selectedOrthogonalBox(world) },
            ...orthogonalReactionAreas(local.world, world).map(box => ({ label: 'Piece, reflection or moved axis', box })),
            ...(world.targets.length ? [{ label: 'Measured marked cells', box: orthogonalBox(world, world.targets) }] : []),
          ]) : undefined;
          return { events: [], ...(proof ? { resolutionAnimation: proof } : {}),
            reviewEvidence: `The selected ${focus} reached its predicted position. The measured layout accounts for ${covered} of ${world.targets.length} marked cells under pieces or reflections.` };
        }
        const animation = observedTrackedRegions(frames, rows, [
          { label: 'Previous selection', box: selectedOrthogonalBox(local.world) },
          { label: 'Selection after the command', box: selectedOrthogonalBox(world) },
          ...(family === reflectedPlacementId && proposal.requestedContributor !== undefined ? [
            { label: 'Contributor requested by this plan', box: requestedOrthogonalBox(local.world, proposal.requestedContributor) },
          ] : []),
        ]);
        const animatedWorld = animation && orthogonalReturn(proposal, index, frames[animation.frameIndex]!);
        return { events: [], reviewEvidence: `The selection moved to the ${focus}. The measured pieces and lines kept their positions.`,
          ...(animation && animatedWorld && orthogonalFocusKey(animatedWorld) === orthogonalFocusKey(world) ? { resolutionAnimation: animation } : {}) };
      }
      const local = index > 0 && state?.epoch === proposal.local.epoch ? state : proposal.local;
      const { plan } = proposal, world = decodeReflectedWorld(local.world) as World;
      if (after.levels_completed > before.levels_completed) {
        transfer = { epoch: before.level_epoch, direct: world.direct, image: world.image, marker: world.marker_value,
          pitch: world.pitch, controls: local.controls.filter(control => control.role === 'piece'),
          evidence: [before.observation_ref, after.observation_ref] };
        const prediction = plan.route?.[index] ?? plan.after;
        const expected = prediction ? decodeReflectedWorld(prediction) as World : null;
        const bounds = expected && box(expected, expected.targets);
        const witness = expected && bounds ? observedCompletionFrame(frames, bounds, frame => {
          if (frame.length !== first.length || frame.some((row, y) => row.length !== first[y]?.length)) return false;
          const scene = measureReflectedLattice(frame, expected, true) as Scene | null;
          if (!scene || !matchesReflectedWorld(expected, scene)) return false;
          return [...expected.targets].every(key => scene.cells.get(key) === expected.direct || scene.cells.get(key) === expected.image);
        }) : undefined;
        if (witness) return { events: [], resolutionCompletion: witness,
          reviewEvidence: 'The winning animation shows the pieces and their reflections covering the marked target.' };
        if (!expected?.targets.size || !bounds) return { events: [] };
        const previous = index > 0 && plan.route?.[index - 1] ? decodeReflectedWorld(plan.route[index - 1]!) as World : world;
        const reaction = observeScopedWinningReaction(before, after, first, rows, frames, [bounds, ...reflectedReactionAreas(previous, expected)]);
        const measured = reaction ? describeTargetReaction(first, frames[reaction.resolutionCompletion.frameIndex]!,
          [...expected.targets].map(cell => box(expected, new Set([cell]))!)) : undefined;
        return { events: [], ...(reaction && measured ? { resolutionCompletion: { ...reaction.resolutionCompletion, focus: measured.focus } } : {}),
          reviewEvidence: `SIC projected that this move would cover ${countProjectedCoverage(expected)} of ${expected.targets.size} marked cells with the pieces and their reflections.${measured ? ` ${measured.observation}` : ''} The final coverage remains unverified in the return.` };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const scene = measureReflectedLattice(rows, world, true) as Scene | null;
      const directional = ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'].includes(command.action_ref);
      const change = scene ? measureChange(world, scene)
        : local.recalled && directional ? reconcileOccludedMotion(world, rows, local.controls) : null;
      const controls = [...local.controls];
      if (change && change.delta.some(Boolean)) {
        const owner = role(world.focus);
        const index = controls.findIndex(c => c.action === command.action_ref && c.role === owner);
        controls.splice(index < 0 ? controls.length : index, index < 0 ? 0 : 1, { action: command.action_ref, role: owner, delta: change.delta });
      }
      state = { ...local, world: change ? encodeReflectedWorld(change.world) : local.world, controls,
        evidence: [...new Set([...local.evidence.slice(-4), ...(local.recalled ? transfer?.evidence ?? [] : []), after.observation_ref])],
        tested: [...local.tested, index === 0 ? plan.attempt : local.recalled
          ? JSON.stringify([world.focus, before.frame_hash, command.action_ref]) : JSON.stringify([world.focus, command.action_ref])],
        stopped: !change };
      if (!change) return { events: [] };
      const moved = gridMovement(change.delta);
      const focus = world.focus === 'axis' ? 'line of reflection' : 'selected piece';
      const visible = scene && [...world.targets].filter(key => scene.cells.get(key) === world.direct || scene.cells.get(key) === world.image).length;
      const target = box(change.world, change.world.targets);
      const proof = family === reflectedPlacementId && moved ? reflectedMovementProof(first, rows, frames, [
        ...reflectedReactionAreas(world, change.world).map(box => ({ label: 'Piece, reflection or moved line', box })),
        { label: 'Line of reflection after the move', box: latticeStripe(change.world.phase, change.world.pitch,
          [change.world.nx, change.world.ny], change.world.axis, change.world.dim) },
        ...(target ? [{ label: 'Measured marked cells', box: target }] : []),
      ]) : undefined;
      return { events: [], ...(proof ? { resolutionAnimation: proof } : {}), reviewEvidence: moved ? `The ${focus} moved ${moved}. ${visible === null
        ? 'The return supports this displacement through the measured reflected pattern.'
        : `A piece or a reflection visibly covers ${visible} of ${world.targets.size} marked cells.`}`
        : change.world.focus !== world.focus ? 'The selection mark changed while the measured arrangement stayed in place.'
          : 'The measured piece and reflection positions stayed in place.' };
    },
    state: () => ({ state, transfer, ...(orthogonal ? { orthogonal } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      transfer = structuredClone(value.transfer as Transfer | null) ?? null;
      orthogonal = structuredClone(value.orthogonal as OrthogonalState | null) ?? null;
    },
  };
}

