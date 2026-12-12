import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { RepeatedLinearChoiceFacts } from './choice-repeated-linear-rationale.ts';
import { action, color, count, noun, pair, sentences, site } from './reasoning-english.ts';

const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const midpoint = ([x, y, r, b]: NativeBox): NativePoint => [Math.floor((x+r)/2), Math.floor((y+b)/2)];

/** Bound the comparison to the selected line and the original footprints
 * of its peers. Do not interpret the remote change as a goal or a move. */
export function measureLineReturn(first: NativeRows, second: NativeRows, target: RepeatedLinearChoiceFacts,
  beforeRef: string, afterRef: string) {
  const { point, box, length, comparableSites } = target;
  if (!first[0]?.length || second.length !== first.length || !first.every((row, y) =>
    row.length === first[0]!.length && second[y]?.length === row.length)) return;
  const boxes = [box, ...comparableSites];
  if (!comparableSites.length || new Set(boxes.map(b => b.join(','))).size !== boxes.length
    || !boxes.every(([x,y,r,b]) => x >= 0 && y >= 0 && r < first[0]!.length && b < first.length
      && Math.min(r-x,b-y) === 0 && Math.max(r-x,b-y) + 1 === length)
    || midpoint(box).join() !== point.join()) return;
  const [x,y] = point, from = first[y]![x]!, to = second[y]![x]!;
  if (from === to || comparableSites.some(b => measureChangedRegions(first, second, [], b).totalPixels)) return;
  const { regions } = measureChangedRegions(first, second, boxes);
  const patch = regions[0];
  if (!patch || patch.pixels === regions[1]?.pixels) return;
  return { schema: 'sic.repeated-line-return.v1', beforeRef, afterRef, point, from, to,
    unchanged: comparableSites.length, length, patch, others: regions.length - 1 };
}

export function composeLineReturn(f: NonNullable<ReturnType<typeof measureLineReturn>>) {
  const [x,y,r,b] = f.patch.box;
  const center = (r-x)%2 === 0 && (b-y)%2 === 0 && (r-x+1)*(b-y+1) === f.patch.pixels;
  return sentences(
    action('change', { subject: noun('site', { modifier: 'selected', location: at(f.point) }),
      origin: color(f.from), destination: { preposition: 'to', term: color(f.to) }, tense: 'past' }),
    action('remain', { subject: count('line', f.unchanged, undefined, 'matching'), state: 'unchanged', tense: 'past',
      destination: { preposition: 'at', term: noun('position', { article: 'their', modifier: 'initial', plural: true }) } }),
    action('change', { subject: count('pixel', f.patch.pixels, undefined, 'connected'), tense: 'past',
      destination: { preposition: 'between', term: pair(at([x,y]), at([r,b])) } }),
    ...(center ? [action('be', { subject: noun('center', { of: noun('region', { article: 'this' }) }),
      location: at(midpoint(f.patch.box)) })] : []),
    ...(f.others ? [action('change', { subject: count('region', f.others, undefined, 'other'), tense: 'past' })] : []));
}
