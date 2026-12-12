import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { FacetGrowthFacts } from './choice-facet-growth-rationale.ts';
import { action, check, count, noun, pair, reference, relate, sentences, site, type Clause } from './reasoning-english.ts';

type Command = { id: number; data?: { x?: number; y?: number } };
type Reading = { reason?: Clause; expectation?: Clause; result?: Clause };
type Pixel = readonly [number, number, number];
type Face = { bbox: NativeBox; area: number; palette_value: number; mask: NativePoint[] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const key = (x: number, y: number) => x + ',' + y;
const pixel = (x: number, y: number) => site(x + 1, y + 1, 'pixel');
const inside = (x: number, y: number, b: NativeBox) => x > b[0] && x < b[2] && y > b[1] && y < b[3];
const origin = (points: readonly Pixel[]) => [Math.min(...points.map(p => p[0])), Math.min(...points.map(p => p[1]))] as const;

function sample(rows: NativeRows, box: NativeBox, inks: Set<number>) {
  const result: Pixel[] = [];
  for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) {
    const c = rows[y]![x]!;
    if (inks.has(c)) result.push([x, y, c]);
  }
  return result;
}

// Distinguish the *additional* piece from the projected assembly. The
// planner's logical offsets are not pixel coordinates. Require a complete
// translated copy of the example and of the selected face, including color.
function locate(choice: CapturedChoiceRationale, command: Command, before: NativeRows) {
  const f = choice.facts as unknown as FacetGrowthFacts;
  const { click, faceBox: box, faceColor: ink, expectedColoredPixels: mask, worldBox: world,
    referenceBox: ref, exampleBox, placements, prefix, remainingUnits: left } = f;
  const shape = f.support as Face;
  if (!f.compound || f.covered || choice.continuation || !click || !box || !world || !ref || !exampleBox
    || !mask?.length || ink === undefined || command.id !== 6 || !same(click, [command.data?.x, command.data?.y])
    || !Array.isArray(placements) || !Number.isSafeInteger(prefix) || prefix < 0 || !Number.isSafeInteger(left) || left < 1
    || placements.length !== prefix + left || !f.destination || !same(f.destination, placements[prefix])
    || !same(shape.bbox, box) || shape.palette_value !== ink || shape.area < 2 || shape.mask.length !== shape.area
    || !choice.evidence.includes(choice.capturedAt.observationRef)
    || f.priorFaceRef && !choice.evidence.includes(f.priorFaceRef)) return;
  const [x, y] = click;
  if (!shape.mask.every(([u,v]) => before[box[1]+v]?.[box[0]+u] === ink)
    || !shape.mask.some(([u,v]) => box[0]+u === x && box[1]+v === y)) return;
  const strategy = f.empty ? 'test_matching_surface' : !f.side ? 'repeat_verified_extension'
    : f.knownSide ? 'repeat_verified_side_extension' : 'extend_visible_side_toward_reference';
  const criterion = f.empty ? 'matching_seed_space' : !f.side ? 'reuse_extension'
    : f.knownSide ? 'reuse_side_effect' : 'test_exposed_branch';
  if (choice.criterion !== 'facets.' + criterion || f.strategy !== strategy || f.empty !== (prefix === 0)
    || (f.empty && f.side) || f.knownSide !== (f.side && !!f.priorFaceRef)) return;
  for (const b of [box, world, ref, exampleBox]) {
    if (b.length !== 4 || !b.every(Number.isSafeInteger) || b[0] > b[2] || b[1] > b[3]
      || before[b[1]]?.[b[0]] === undefined || before[b[3]]?.[b[2]] === undefined) return;
  }
  const plan = new Map(mask.map(([u,v,c]) => [key(u,v), c]));
  const inks = new Set(mask.map(p => p[2]));
  if (inks.size < 2 || plan.size !== mask.length || !mask.every(([u,v,c]) =>
    inside(u,v,world) && before[v]?.[u] !== undefined && Number.isSafeInteger(c))) return;
  const example = sample(before, exampleBox, inks);
  const target = sample(before, ref, inks)[0];
  const added = mask.filter(([u,v,c]) => before[v]![u] !== c);
  if (!target || !added.length || example.length !== added.length) return;
  const [l,t] = origin(added), [a,b] = origin(example);
  const changes = new Map(added.map(([u,v,c]) => [key(u,v), c]));
  if (!example.every(([u,v,c]) => changes.get(key(u-a+l,v-b+t)) === c)) return;
  const shade = f.empty ? changes.get(key(x,y)) : ink;
  const face = added.filter(p => p[2] === shade);
  if (shade === undefined || face.length !== shape.area) return;
  const [i,j] = origin(face), dx = i - box[0], dy = j - box[1];
  if (!shape.mask.every(([u,v]) => changes.get(key(i+u,j+v)) === shade)
    || (f.empty ? dx !== 0 || dy !== 0 : f.side ? dx === 0 : dx !== 0 || dy >= 0)) return;
  return { f, x, y, dx, dy, shade, left, world, inks, plan, target, example: example[0]! };
}

type Step = NonNullable<ReturnType<typeof locate>>;
function intent(choice: CapturedChoiceRationale, step: Step): Reading {
  const { f, x, y, dx, dy, shade, left, target, example } = step;
  const model = noun('example', { location: pixel(example[0],example[1]) });
  const goal = noun('reference', { location: pixel(target[0],target[1]) });
  const selected = noun('face', { ink: shade, modifier: f.side ? 'exposed' : 'top', location: pixel(x,y) });
  const earlier = f.priorFaceRef === choice.capturedAt.observationRef && choice.capturedAt.sequence > 0
    ? reference('action', choice.capturedAt.sequence) : noun('click', { article: 'a', modifier: 'similar' });
  const direction = dx < 0 ? 'leftward' : 'rightward';
  let reason: Clause;
  if (f.empty) {
    reason = sentences(
      action('fit', { subject: model, destination: { preposition: 'in', term: noun('space', { modifier: 'empty', location: pixel(x,y) }) } }),
      action('use', { object: noun('space', { article: 'this' }),
        purpose: relate('and', action('fit', { object: count('piece',left,left) }), action('match', { object: goal })) }));
  } else if (f.side && !f.knownSide) {
    reason = sentences(
      action('require', { subject: goal, object: noun('branch', { article: 'a', modifier: direction }) }),
      action('use', { object: selected, purpose: action('test', { object: noun('placement', {
        of: noun('piece', { numberLabel: f.prefix + 1 }) }) }) }));
  } else {
    reason = sentences(
      action('produce', { subject: earlier, tense: 'past', object: noun('extension', { article: 'a', modifier: f.side ? 'lateral' : 'upward' }) }),
      action('need', { subject: noun('plan'), object: count('piece',left,undefined,'more'), purpose: action('match', { object: goal }) }),
      action('use', { object: selected, purpose: action('extend', { object: f.side ? noun('branch', { modifier: direction }) : noun('stack') }) }));
  }
  const face = noun('face', { article: 'a', ink: shade, ...(f.empty ? { modifier: 'top' as const } : {}) });
  const expectation = sentences(
    check(action('appear', { subject: face, location: pixel(x+dx,y+dy) })),
    action('compare', { object: pair(noun('outline'), noun('color', { plural: true, of: noun('piece', { modifier: 'new' }) })),
      destination: { preposition: 'with', term: model } }));
  return { reason, expectation };
}

// Color agreement at the click is insufficient. Require every predicted
// pixel, reject stray colored faces and preserve everything outside the work area.
function observation(step: Step, before: NativeRows, after: NativeRows): Reading | undefined {
  const { x, y, dx, dy, shade, world, inks, plan, left } = step;
  if (left < 2 || before.length !== after.length || after.some((r,j) => r.length !== before[j]?.length)) return;
  const delta: Pixel[] = [];
  for (const [v,row] of after.entries()) for (const [u,c] of row.entries()) {
    const changed = c !== before[v]![u];
    if (!inside(u,v,world)) {
      if (changed) return;
      continue;
    }
    const expected = plan.get(key(u,v));
    if (expected === undefined ? inks.has(c) : c !== expected) return;
    if (changed) delta.push([u,v,c]);
  }
  if (!delta.length) return;
  const [l,t] = origin(delta);
  const end = pixel(Math.max(...delta.map(p => p[0])), Math.max(...delta.map(p => p[1])));
  return { result: sentences(
    action('appear', { subject: noun('face', { ink: shade, article: 'a' }), location: pixel(x+dx,y+dy), tense: 'past' }),
    action('change', { subject: count('pixel',delta.length), tense: 'past', destination: { preposition: 'between', term: pair(pixel(l,t),end) } }),
    action('match', { subject: pair(noun('outline'), noun('color', { plural: true })), object: noun('prediction') }),
    action('complete', { subject: count('piece',left-1,undefined,'more'), tense: 'would', object: noun('plan') })) };
}

export function facetGrowthReading(choice: CapturedChoiceRationale, command: Command,
  before: NativeRows, after?: NativeRows): Reading | undefined {
  if (!choice.criterion.startsWith('facets.')) return;
  try {
    const step = locate(choice, command, before);
    return step && (after ? observation(step, before, after) : intent(choice, step));
  } catch (error) {
    if (!(error instanceof TypeError || error instanceof RangeError)) throw error;
  }
}
