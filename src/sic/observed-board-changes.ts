import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { action, count, noun, pair, relate, sentences, site, such, tint, type Clause } from './reasoning-english.ts';

type Region = { box: NativeBox; pixels: number };
const pixel = (x: number, y: number) => site(x + 1, y + 1, 'pixel');

// A change within a tile can be mistaken for a move or a change of
// selection. Report only the observed exchange unless the role is known.
export function localExchange(before: NativeRows, after: NativeRows, within?: NativeBox) {
  const { regions, totalPixels } = measureChangedRegions(before, after);
  if (totalPixels !== 2 || regions.length !== 2) return;
  const [[x, y], [u, v]] = [regions[0]!.box, regions[1]!.box] as const;
  if (within && [regions[0]!.box, regions[1]!.box].some(([l, t]) =>
    l < within[0] || l > within[2] || t < within[1] || t > within[3])) return;
  if (before[y]![x] !== after[v]![u] || after[y]![x] !== before[v]![u]) return;
  return action('exchange', { subject: pair(pixel(x, y), pixel(u, v)), object: noun('color', {
    article: 'their', plural: true }), tense: 'past' });
}

// Verify the full colored footprint, including the accent, in both poses.
// Matching two bounding rectangles alone would also accept a new pattern.
function shiftedPattern(before: NativeRows, after: NativeRows, { box: [l, t, r, b], pixels }: Region) {
  type Point = [number, number, number];
  const changes: [number, number, number, number][] = [];
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++)
    if (before[y]![x] !== after[y]![x]) changes.push([x, y, before[y]![x]!, after[y]![x]!]);
  if (changes.length !== pixels || pixels < 6) return;
  const floors = changes[0]!.slice(2).filter(color => changes.every(([, , old, now]) => old === color || now === color));
  if (floors.length !== 1) return;
  const from: Point[] = [], to: Point[] = [];
  for (const [x, y, old, now] of changes) {
    if (old === floors[0]) to.push([x, y, now]);
    else from.push([x, y, old]);
  }
  if (from.length !== to.length) return;
  const center = (points: Point[], dim: 0 | 1) => {
    const values = points.map(p => p[dim]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  };
  const x = center(from, 0), y = center(from, 1), u = center(to, 0), v = center(to, 1);
  if ((x === u) === (y === v)) return;
  const end = new Set(to.map(([i, j, ink]) => [i - u, j - v, ink].join()));
  let start: Point[] = from.map(([i, j, ink]) => [i - x, j - y, ink]);
  for (let turn = 0; turn < 4; turn++) {
    if (start.every(p => end.has(p.join()))) {
      const modifier = x === u ? v > y ? 'downward' : 'upward' : u > x ? 'rightward' : 'leftward';
      return sentences(action('move', { subject: noun('center', { of: noun('pattern') }), origin: pixel(x, y),
        destination: { preposition: 'to', term: pixel(u, v) }, tense: 'past' }),
        action('cover', { subject: noun('movement', { modifier }), object: count('pixel', Math.abs(u - x || v - y)), tense: 'past' }));
    }
    start = start.map(([i, j, ink]) => [-j, i, ink]);
  }
}

function recoloredLine(before: NativeRows, after: NativeRows, { box: [l, t, r, b], pixels }: Region) {
  if ((l === r) === (t === b) || pixels !== r - l + b - t + 1) return;
  const ink = before[t]![l]!, now = after[t]![l]!;
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++)
    if (before[y]![x] !== ink || after[y]![x] !== now) return;
  return action('become', { subject: noun('line', { ink, distinguishTint: true,
    modifier: l === r ? 'vertical' : 'horizontal' }), object: tint(now), tense: 'past',
    destination: { preposition: 'between', term: pair(pixel(l, t), pixel(r, b)) } });
}

export function observedInputChange(before: NativeRows, after: NativeRows, regions: Region[]) {
  if (regions.length === 1) return shiftedPattern(before, after, regions[0]!);
  if (regions.length !== 2) return;
  const swap = localExchange(before, after);
  if (swap) return sentences(swap, action('stay', { subject: noun('rest', { of: noun('board') }),
    state: 'unchanged', tense: 'past' }));
  const lines = regions.map(region => recoloredLine(before, after, region));
  if (lines[0] && lines[1]) return sentences(lines[0], lines[1]);
}

// Arrival and permission to continue are independent. Locate the change
// independently of the walking receipt, excluding both occupied squares.
export function interruptedWalk(reached: Clause, before: NativeRows, after: NativeRows, from: NativeBox, to: NativeBox, next?: 'push' | 'transfer') {
  const { regions } = measureChangedRegions(before, after, [from, to]);
  if (!regions.length) return;
  const [x, y, u, v] = regions[0]!.box;
  const change = action('change', { subject: noun('board'), tense: 'past',
    destination: { preposition: 'outside', term: noun('cell', { modifier: 'both', plural: true }) } });
  const where = action('appear', { subject: noun('change', { modifier: regions.length > 1 ? 'largest' : 'observed' }),
    tense: 'past', ...(x === u && y === v ? { location: pixel(x, y) }
      : { destination: { preposition: 'between' as const, term: pair(pixel(x, y), pixel(u, v)) } }) });
  return sentences(reached, relate('so', change, action('stop', { subject: such('SIC'), tense: 'past',
    purpose: action('verify', { object: noun('route'), ...(next ? { destination: { preposition: 'before' as const, term: noun(next) } } : {}) }) }), 'comma'), where);
}
