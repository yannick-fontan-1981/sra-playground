import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { clearanceMoved, clearanceObserved, clearanceProject, type ClearanceLayout, type ClearanceMove } from './extension-clearance.ts';
import { moveTurningPose, projectTurningPose, turningObserved, type TurningLayout, type TurningMove, type TurningPose } from './turning-extensions.ts';
import { action, count, noun, pair, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };
type Pose = { boxes: NativeBox[]; markers: NativePoint[] };
const pixel = ([x, y]: NativePoint | NativeBox) => site(x + 1, y + 1, 'pixel');
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const width = (b: NativeBox) => b[2] - b[0] + 1;
const height = (b: NativeBox) => b[3] - b[1] + 1;
const topLeft = (b: NativeBox): NativePoint => [b[0], b[1]];
const clip = (b: NativeBox, field: NativeBox): NativeBox => [Math.max(b[0], field[0]), Math.max(b[1], field[1]),
  Math.min(b[2], field[2]), Math.min(b[3], field[3])];

export function extensionObservation(beforeObservationRef: string, observationRef: string, kind: 'turning' | 'clearance' | 'fixed',
    observed: unknown, frameIndex?: number) {
  return { schema: 'sic.extension-return.v1', beforeObservationRef, observationRef, kind, observed,
    ...(frameIndex === undefined ? {} : { frameIndex }) };
}

// Some early presses leave every tracked object unchanged. A single pixel
// outside the field still prevents a claim that the whole board is unchanged.
function fixedBars(value: unknown, before: NativeRows, after: NativeRows) {
  const v = value as { field: NativeBox; marker: NativePoint; bodies: NativeBox[] };
  if (!v?.field || !v.marker || !v.bodies?.length || before.length !== after.length) return;
  const changes: NativePoint[] = [];
  for (const [y, row] of before.entries()) {
    if (row.length !== after[y]?.length) return;
    for (const [x, ink] of row.entries()) if (after[y]![x] !== ink) changes.push([x, y]);
  }
  const p = changes[0];
  if (changes.length !== 1 || !p || p[1] <= v.field[3] || v.marker[1] > v.field[3]
      || v.bodies.some(box => box[3] > v.field[3])) return;
  return sentences(
    action('stay', { subject: noun('bar', { plural: true }), manner: 'in place', tense: 'past' }),
    action('stay', { subject: noun('marker', { location: pixel(v.marker) }), manner: 'in place', tense: 'past' }),
    action('change', { subject: count('pixel', 1), location: pixel(p), tense: 'past',
      destination: { preposition: 'outside', term: noun('field') } }));
}

function describeBars(before: Pose, after: Pose, field: NativeBox, colors: readonly number[], targets: readonly NativePoint[],
    markerInk: number, frame: number | undefined, level: number, turn?: { pivot: NativePoint; sign: number; half: boolean }) {
  const result: Clause[] = [];
  if (turn) result.push(action('rotate', { subject: noun('bar', { modifier: 'linked', ...(before.boxes.filter((box, i) => !same(box, after.boxes[i])).length > 1 ? { plural: true } : {}) }),
    object: noun('turn', { article: 'a', modifier: turn.half ? 'half' : 'quarter' }), tense: 'past',
    destination: { preposition: 'around', term: pixel(turn.pivot) } }));
  if (turn && !turn.half) result.push(action('match', { subject: noun('rotation', { modifier: turn.sign === 1 ? 'counterclockwise' : 'clockwise' }),
    object: noun('return'), tense: 'past' }));
  const differences = before.boxes.flatMap((b, i) => same(b, after.boxes[i]) ? [] : [i]);
  for (const i of differences.slice(0, 2)) {
    const box = before.boxes[i]!;
    const now = after.boxes[i]!;
    const start = clip(box, field), end = clip(now, field);
    if ([width(start), height(start), width(end), height(end)].some(n => n <= 0)) return;
    const clipped = !same(start, box) || !same(end, now);
    const changedAxis = width(box) === height(now) && height(box) === width(now) && width(box) !== height(box);
    const axisSwitch = (width(start) - height(start)) * (width(end) - height(end)) < 0;
    const bar = noun('bar', { ink: colors[i], location: pixel(start),
      ...(changedAxis || axisSwitch ? { modifier: width(box) > height(box) ? 'horizontal' as const : 'vertical' as const } : {}) });
    if (clipped && !changedAxis && (width(box) !== width(now) || height(box) !== height(now))) {
      const horizontal = width(box) !== width(now), length = horizontal ? width : height;
      result.push(action('change', { subject: noun(horizontal ? 'width' : 'height', { modifier: 'modeled', of: bar }),
        origin: count('pixel', length(box)), destination: { preposition: 'to', term: count('pixel', length(now)) }, tense: 'past' }));
    }
    if (!clipped && changedAxis) {
      result.push(action('become', { subject: bar, state: width(now) > height(now) ? 'horizontal' : 'vertical',
        location: pixel(end), tense: 'past' }));
    } else if (clipped) {
      result.push(action('have', { subject: clipped ? noun('region', { modifier: 'visible', of: bar }) : bar,
        object: pair(noun('width', { article: 'a', of: count('pixel', width(end)) }), noun('height', { article: 'a', of: count('pixel', height(end)) })),
        location: pixel(end), tense: 'past' }));
    } else if (width(box) === width(now) && height(box) === height(now)) {
      result.push(action('move', { subject: bar, destination: { preposition: 'to', term: pixel(end) }, tense: 'past' }));
    } else {
      const horizontal = width(box) !== width(now);
      if (horizontal && height(box) !== height(now)) return;
      const measure = horizontal ? width : height;
      result.push(action('change', { subject: noun(horizontal ? 'width' : 'height', { of: bar }),
        origin: count('pixel', measure(start)), destination: { preposition: 'to', term: count('pixel', measure(end)) },
        ...(!same(topLeft(start), topLeft(end)) ? { location: pixel(end) } : {}), tense: 'past' }));
      if (axisSwitch) result.push(action('become', { subject: noun('outline', { article: 'its' }), tense: 'past',
        state: width(end) > height(end) ? 'horizontal' : 'vertical' }));
    }
  }
  if (differences.length > 2) {
    const additional = differences.slice(2);
    result.push(action('change', { subject: count('bar', additional.length, undefined, 'other'), tense: 'past' }));
  }
  if (!result.length || !targets.length || targets.length !== before.markers.length || targets.length !== after.markers.length) return;
  const allFixed = before.markers.length > 1 && same(before.markers, after.markers);
  if (allFixed) result.push(action('stay', { subject: count('marker', targets.length, targets.length), manner: 'in place', tense: 'past' }));
  let reached = 0;
  for (const [i, from] of before.markers.entries()) {
    const to = after.markers[i], target = targets[i];
    if (!from || !to || !target) return;
    const onTarget = same(to, target);
    if (onTarget) reached++;
    if (allFixed) continue;
    const mark = noun('marker', { ink: markerInk, location: pixel(from) });
    result.push(same(from, to) ? action('stay', { subject: mark, manner: 'in place', tense: 'past' })
      : action('move', { subject: mark, tense: 'past', destination: { preposition: 'to', term: onTarget
          ? noun('target', { article: 'its', location: pixel(to) }) : pixel(to) } }));
  }
  if (frame === undefined) return sentences(...result);
  if (reached !== targets.length) return;
  return sentences(...result, action('show', { subject: reference('frame', frame + 1),
    object: noun('arrangement', { modifier: 'predicted', of: noun('bar', { plural: true }) }), tense: 'past' }),
    action('reach', { subject: noun('marker', { article: 'each' }), object: noun('target', { article: 'its' }), tense: 'past' }),
    action('complete', { subject: such('SIC'), object: reference('level', level), tense: 'past' }));
}

export function extensionFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean, boards: Boards) {
  const check = receipt.nativeCheck, q = choice.facts;
  const f = check?.observationFacts as ReturnType<typeof extensionObservation> | undefined;
  if (!f || f.schema !== 'sic.extension-return.v1' || check?.matched === false || !check?.observationRef
      || f.beforeObservationRef !== choice.capturedAt.observationRef || f.observationRef !== check.observationRef
      || !choice.criterion.startsWith('gauges.') || receipt.command !== 6 || !same(receipt.clickPosition, q.selectedControl)
      || !Array.isArray(q.colors) || !q.colors.every(Number.isSafeInteger) || typeof q.markerInk !== 'number') return;
  const frame = f.frameIndex;
  if (won ? frame === undefined || !Number.isSafeInteger(frame) || frame < 0 : frame !== undefined) return;
  const after = frame === undefined ? boards.after : boards.frames?.[frame];
  if (!after) return;
  if (f.kind === 'fixed') {
    const v = f.observed as { marker: NativePoint; bodies: NativeBox[] };
    if (won || q.kind !== 'measure' || !same(q.before, { marker: v.marker, bodies: v.bodies })) return;
    return fixedBars(v, boards.before, after);
  }
  if (f.kind !== q.kind || !same(q.expected, f.observed)) return;
  if (f.kind === 'clearance') {
    const model = q.projectionModel as ClearanceLayout, lengths = q.projectionState as number[], move = q.move as ClearanceMove;
    if (!same(q.colors, model.bodies.map(b => b.ink)) || model.markerInk !== q.markerInk || move.body !== q.selectedBody
        || !same(model.bodies[move.body]?.buttons?.[move.delta === 1 ? 0 : 1]?.point, q.selectedControl)
        || model.bodies.some(b => {
          const seen = new Set<number>();
          for (let p = b.parent; p !== null; p = model.bodies[p]!.parent) {
            if (!Number.isSafeInteger(p) || !model.bodies[p] || seen.has(p)) return true;
            seen.add(p);
          }
          return false;
        })) return;
    const a = clearanceProject(model, lengths), b = clearanceProject(model, clearanceMoved(lengths, move));
    if (!same(q.before, a) || !same(b, f.observed) || !clearanceObserved(boards.before, model, a) || !clearanceObserved(after, model, b)) return;
    const view = (pose: typeof a) => ({ boxes: pose.boxes, markers: model.targets.map(t => pose.markers[t.body]!) });
    return describeBars(view(a), view(b), model.field, q.colors, model.targets.map(t => t.at), q.markerInk, frame, receipt.fromLevel);
  }
  if (f.kind !== 'turning' || (q.hypothesis !== 1 && q.hypothesis !== -1)) return;
  const model = q.projectionModel as TurningLayout, pose = q.projectionState as TurningPose, move = q.move as TurningMove;
  if (!same(q.colors, model.segments.map(s => s.ink)) || model.markerInk !== q.markerInk || move.body !== q.selectedBody
      || !same(model.segments[move.body]?.buttons[move.operation]?.at, q.selectedControl)) return;
  const next = moveTurningPose(pose, move, q.hypothesis);
  const a = projectTurningPose(model, pose), b = projectTurningPose(model, next);
  if (!same(a, q.before) || !same(b, f.observed) || !turningObserved(boards.before, model, pose) || !turningObserved(after, model, next)) return;
  const view = (pose: typeof a) => ({ boxes: pose.parts.map(p => p.box), markers: pose.markers });
  const quarter = move.operation === 'turn' && (move.quarterTurns ?? 1) === 1;
  if (quarter) {
    const alternate = moveTurningPose(pose, move, q.hypothesis === 1 ? -1 : 1);
    if (turningObserved(after, model, alternate) || (!q.directionKnown && !same(projectTurningPose(model, alternate), q.opposite))) return;
  }
  const targets = model.alignments?.map(x => x.target) ?? [model.target];
  return describeBars(view(a), view(b), model.field, q.colors, targets, q.markerInk, frame, receipt.fromLevel,
    move.operation === 'turn' ? { pivot: a.parts[move.body]!.pivot, sign: q.hypothesis, half: !quarter } : undefined);
}
