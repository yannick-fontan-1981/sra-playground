import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { CueChoiceFacts } from './choice-cue-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { LinkedCue, LinkedCueStep } from './linked-cue-route.ts';
import { aimPoseMatches, overlaps, readGauge, remoteFlightObserved } from './remote-effect-route.ts';
import { action, color, count, noun, pair, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const at = (b: NativeBox) => pixel(center(b));
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const contains = (b: NativeBox, x: number, y: number) => x >= b[0] && y >= b[1] && x <= b[2] && y <= b[3];
const ink = (rows: NativeRows, [x, y]: NativePoint) => rows[y]?.[x];
const size = ([l, t, r, b]: NativeBox) => r - l === b - t ? r - l + 1 : 0;

export function linkedCueObservation(start: LinkedCue, step: LinkedCueStep, outcome: { run: LinkedCue; reason: string },
    beforeObservationRef: string, observationRef: string) {
  const { scene } = start, { run, reason } = outcome;
  const recipe = step.work && scene.recipes[step.work];
  return { schema: 'sic.linked-cue-return.v1', beforeObservationRef, observationRef, reason,
    input: step.action.action_ref, before: start.pose, after: run.pose, from: scene[start.size], to: scene[run.size],
    ...(step.kind === 'recover' ? { fill: scene.fill } : {}),
    ...(step.kind === 'select' && recipe ? { marks: run.activation?.pending.map(c => c.point) ?? [],
      rest: scene.cells.filter((_, i) => !recipe.cells.includes(i)).map(c => c.point) } : {}),
    ...(step.kind === 'apply' && recipe ? { pattern: { points: recipe.cells.map(i => scene.cells[i]!.point), ink: recipe.ink } } : {}),
    ...(step.kind === 'copy' && step.activation?.pending[0] && recipe ? {
      cell: step.activation.pending[0],
      previous: recipe.cells.map(i => scene.cells[i]!.point).filter(p =>
        !step.activation!.pending.some(c => same(c.point, p))),
    } : {}),
    ...(step.kind === 'apply' && step.work === 'launch' ? { opening: { route: scene.routes[step.target]!,
      fill: scene.fill, supply: scene.supply ? null : run.recovery?.box ?? null } } : {}),
  };
}

type Observation = ReturnType<typeof linkedCueObservation>;
function openingFrame(f: Observation, first: NativeRows, after: NativeRows, frames: readonly NativeRows[]) {
  if (!f.opening) return;
  const { route, supply, fill } = f.opening;
  const opened = (rows: NativeRows) => [route.barrier, route.target].every(b => {
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const expected = supply && contains(supply, x, y) && b === route.target ? fill : route.floor;
      if (rows[y]?.[x] !== expected) return false;
    }
    return true;
  });
  if (opened(first) || !opened(after)
      || !remoteFlightObserved(first, frames, f.before, { ...route, witness: f.from }, supply ? opened : undefined)) return;
  const index = frames.findIndex(opened);
  if (index >= 0) return index;
}

/** All box coordinates refer to the piece's center, including transfers.
 * The public frame, never a later move, must exhibit the reported change. */
export function linkedCueFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale,
    boards: { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] }): Clause | undefined {
  const check = receipt.nativeCheck, q = choice.facts as unknown as CueChoiceFacts;
  const f = check?.observationFacts as Observation | undefined;
  const { before, after, frames } = boards;
  if (!f || f.schema !== 'sic.linked-cue-return.v1' || !check?.observationRef || check.matched === false
      || f.beforeObservationRef !== choice.capturedAt.observationRef || f.observationRef !== check.observationRef
      || choice.criterion !== 'reproduce-cue.pattern-evidence-and-route-prerequisites.v2' || q.variant !== 'linked'
      || f.input !== 'ACTION' + receipt.command || receipt.fromLevel !== receipt.toLevel
      || !same(q.landmarks.piece, f.before.box) || q.landmarks.heading !== f.before.heading
      || q.oldSize !== f.from.side || size(f.before.box) !== f.from.side || size(f.after.box) !== f.to.side
      || !aimPoseMatches(before, f.from, f.before) || !aimPoseMatches(after, f.to, f.after)) return;
  const place = q.landmarks, piece = noun('piece'), stationary = same(f.before.box, f.after.box) && f.before.heading === f.after.heading;
  const start = at(f.before.box), end = at(f.after.box);
  const direction = noun('heading', { article: 'a', modifier: f.after.heading === 'ACTION1' ? 'upward' : f.after.heading === 'ACTION2'
    ? 'downward' : f.after.heading === 'ACTION3' ? 'leftward' : 'rightward' });
  if (receipt.command === 6 && (!place.cell || !same(receipt.clickPosition, place.cell))) return;
  if (q.kind === 'select' && f.reason === 'visible_recipe_selected' && stationary && f.marks?.length && f.rest?.length) {
    const picked = ink(after, f.marks[0]!), spare = ink(after, f.rest[0]!);
    if (picked === undefined || spare === undefined || picked === spare || q.requiredMarks !== f.marks.length
        || f.marks.some(p => ink(after, p) !== picked) || f.rest.some(p => ink(after, p) !== spare)) return;
    return sentences(action('show', { subject: noun('panel', { location: at(place.panel) }), object: { ...count('square', f.marks.length), ink: picked },
      destination: { preposition: 'for', term: noun('example', { modifier: 'selected' }) }, tense: 'past' }),
      action('stay', { subject: noun('piece', { location: start }), manner: 'in place', tense: 'past' }));
  }
  if (q.kind === 'copy' && f.reason === 'visible_recipe_cell_changed' && stationary && f.cell) {
    const old = ink(before, f.cell.point), now = ink(after, f.cell.point);
    if (old === undefined || now === undefined || !same(f.cell.point, place.cell) || old !== f.cell.initial || old === now) return;
    if (!f.previous || f.previous.length !== q.requiredMarks - q.remainingMarks
        || f.previous.some(p => ink(before, p) !== now || ink(after, p) !== now)) return;
    return sentences(action('change', { subject: noun('square', { location: pixel(f.cell.point) }), origin: color(old),
      destination: { preposition: 'to', term: color(now) }, tense: 'past' }),
      ...(f.previous.length ? [action('keep', { subject: f.previous.length === 1
        ? noun('square', { modifier: 'earlier', location: pixel(f.previous[0]!) })
        : count('square', f.previous.length, undefined, 'earlier'),
        object: such('the same color'), tense: 'past' })] : []),
      action('stay', { subject: noun('piece', { location: start }), manner: 'in place', tense: 'past' }));
  }
  if (q.kind === 'apply') {
    if (q.remainingMarks !== 1 || f.before.heading !== f.after.heading || !f.pattern || !place.cell || !frames?.[0]
        || f.pattern.points.length !== q.requiredMarks || !f.pattern.points.some(p => same(p, place.cell))
        || ink(before, place.cell) === f.pattern.ink || f.pattern.points.some(p => ink(frames[0]!, p) !== f.pattern!.ink)) return;
    const complete = action('show', { subject: reference('frame', 1), tense: 'past',
      object: noun('pattern', { with: { ...count('square', q.requiredMarks, q.requiredMarks), ink: f.pattern.ink } }) });
    if (q.work === 'launch' && f.reason === 'visible_effect_reached_inset_and_removed_its_barrier' && f.opening && stationary) {
      const { route } = f.opening;
      if (!frames || !same(route.target, place.inset) || !same(route.barrier, place.barrier)
          || ink(before, center(route.barrier)) === route.floor) return;
      const index = openingFrame(f, before, after, frames);
      if (index === undefined) return;
      return sentences(complete, action('reach', { subject: noun('effect', { modifier: 'remote' }),
        object: noun('inset', { location: at(route.target) }), tense: 'past' }),
      action('show', { subject: reference('frame', index + 1), object: noun('passage', { modifier: 'open', location: at(route.barrier) }), tense: 'past' }));
    }
    if (q.work === 'resize' && f.reason === 'recipe_changed_footprint_at_same_site' && f.from.side !== f.to.side
        && q.nextSize === f.to.side && overlaps(f.before.box, f.after.box)) {
      return sentences(complete, action('change', { subject: pair(noun('width'), noun('height', { of: noun('piece', { location: start }) })),
        origin: count('pixel', f.from.side), destination: { preposition: 'to', term: count('pixel', f.to.side) }, tense: 'past' }),
        action('be', { subject: noun('center', { article: 'its' }), location: end, tense: 'past' }),
        action('keep', { subject: piece, object: direction, tense: 'past' }));
    }
    if (q.work === 'transfer' && f.reason === 'recipe_landed_on_linked_platform' && f.from.side === f.to.side
        && !overlaps(f.before.box, f.after.box) && !aimPoseMatches(after, f.from, f.before)) {
      return sentences(complete, action('move', { subject: noun('center', { of: piece }), origin: start,
        destination: { preposition: 'to', term: noun('region', { modifier: 'linked', location: end }) }, tense: 'past' }),
        action('keep', { subject: piece, object: direction, tense: 'past' }));
    }
    return;
  }
  if (!['aim', 'recover', 'exit'].includes(q.kind) || !same(place.projected, f.after.box) || place.nextHeading !== f.after.heading
      || !['linked_route_landing_confirmed', 'contact_restored_reserve'].includes(f.reason)) return;
  const target = q.kind === 'aim' ? place.inset : q.kind === 'recover' ? place.recovery : place.goal;
  if (!target) return;
  const result: Clause[] = [
    action('move', { subject: noun('center', { of: piece }), origin: start, destination: { preposition: 'to', term: end }, tense: 'past' }),
    action('have', { subject: such('it'), object: direction, tense: 'past' }),
  ];
  const goal = noun(q.kind === 'aim' ? 'inset' : q.kind === 'recover' ? 'supply' : 'exit', { location: at(target) });
  const contact = f.reason === 'contact_restored_reserve';
  if (contact && (q.kind !== 'recover' || !overlaps(f.after.box, target))) return;
  if (q.kind === 'aim' && place.alignment) {
    const aligned = same(f.after.box, place.alignment.box) && place.alignment.heading === f.after.heading;
    result.push(action(aligned ? 'complete' : 'prepare', { subject: noun('move', { article: 'this' }),
      object: noun('alignment'), destination: { preposition: 'with', term: goal }, tense: 'past' }));
  } else {
    result.push(contact ? action('reach', { subject: piece, object: goal, tense: 'past' })
      : action('follow', { subject: piece, object: noun('route', { modifier: 'planned' }),
        destination: { preposition: 'toward', term: goal }, tense: 'past' }));
  }
  if (q.kind === 'recover') {
    if (!place.gauge || f.fill === undefined) return;
    const a = readGauge(before, place.gauge, f.fill), b = readGauge(after, place.gauge, f.fill);
    if (contact !== (b > a)) return;
    const gauge = noun('height', { modifier: 'filled', of: noun('gauge', { location: at(place.gauge) }) });
    result.push(a === b ? action('stay', { subject: gauge, state: 'unchanged', tense: 'past' })
      : action(b > a ? 'increase' : 'change', { subject: gauge, origin: count('pixel', a),
        destination: { preposition: 'to', term: count('pixel', b) }, tense: 'past' }));
  }
  return sentences(...result);
}
