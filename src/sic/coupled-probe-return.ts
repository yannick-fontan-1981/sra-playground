import { measureCoupledPairs } from '../logos-engine/v6-coupled-pair-observation.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { CoupledClarityFacts } from './choice-coupled-clarity.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, noun, pair, sentences, site } from './reasoning-english.ts';

// A translation outside the pair does not establish either member's
// displacement. Re-identify the two squares on both boards independently.
export function coupledProbeReturn(q: CapturedChoiceRationale, r: DirectionalReturn,
  { before, after, frames }: { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] }) {
  const f = q.facts as unknown as CoupledClarityFacts, shift = r.translation;
  if (q.criterion !== 'coupled_clarity.measure_direction' || f.kind !== 'probe' || !shift
    || f.input !== 'ACTION' + r.command || !q.evidence.includes(q.capturedAt.observationRef)
    || !f.sites?.matchingAppearance || f.sites.unit !== 'pixel' || f.sites.pieces?.length !== 2
    || r.nativeCheck?.reason !== 'compare_both_piece_returns' || r.nativeCheck.matched != null
    || r.frameCount !== 1 || frames?.length !== 1 || JSON.stringify(frames[0]) !== JSON.stringify(after)
    || !before[0]?.length || before.length !== after.length || before.some((row, y) =>
      row.length !== before[0]!.length || row.length !== after[y]?.length)) return;
  const initial = measureCoupledPairs(before).find(p => JSON.stringify(p.boxes) === JSON.stringify(f.previous));
  if (!initial || !measureCoupledPairs(after).some(p => p.value === initial.value
    && JSON.stringify(p.boxes) === JSON.stringify(initial.boxes))) return;
  const { from, to, sprite, targetBefore } = shift;
  const matches = (board: NativeRows, box: NativeBox, crop: NativeRows) =>
    crop.length > 0 && crop.length === box[3] - box[1] + 1 && crop.every((row, y) =>
      row.length > 0 && row.length === box[2] - box[0] + 1 && row.every((v, x) => v === board[box[1] + y]?.[box[0] + x]));
  if (!matches(before, from, sprite) || !matches(after, to, sprite) || matches(after, from, sprite)
    || !matches(before, to, targetBefore) || !matches(after, from, targetBefore)
    || initial.boxes.some(([t, l, b, h], i) => f.sites.pieces[i]?.[0] !== l || f.sites.pieces[i]?.[1] !== t
      || [from, to].some(box => box[0] <= h && box[2] >= l && box[1] <= b && box[3] >= t))) return;
  const piece = (i: number) => noun('piece', { location: site(initial.boxes[i]![1] + 1, initial.boxes[i]![0] + 1, 'pixel') });
  return sentences(action('stay', { subject: pair(piece(0), piece(1)), manner: 'in place', tense: 'past' }),
    action('move', { subject: noun('pattern', { article: 'a', modifier: 'separate' }), tense: 'past',
      origin: site(from[0] + 1, from[1] + 1, 'pixel'), destination: { preposition: 'to', term: site(to[0] + 1, to[1] + 1, 'pixel') } }));
}
