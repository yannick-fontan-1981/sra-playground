import { measureQueuedField } from '../logos-engine/v6-queued-field-observation.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { queuedGroupChoice, type QueuedGroupFacts, type QueuedGroupDisplay } from './choice-queued-group-rationale.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, color, count, noun, reference, sentences, termList, type Clause } from './reasoning-english.ts';

const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };

// A named permutation in the active envelope. Re-measure the geometry and
// both groups independently, including every cell outside the envelope.
export function observedReorder(choice: CapturedChoiceRationale, receipt: DirectionalReturn,
  boards: Boards): Clause | undefined {
  const guard = receipt.nativeCheck;
  if (choice.criterion !== 'queued_detail.prepare_named_order' || choice.invalid
    || guard?.matched !== true || guard.reason !== 'queued_preparation_confirmed'
    || receipt.fromLevel !== receipt.toLevel || receipt.frameCount !== 1 || boards.frames?.length !== 1
    || !same(boards.frames[0], boards.after)) return;
  const f = choice.facts as unknown as QueuedGroupFacts & { display: QueuedGroupDisplay };
  const { display: d, beforeValues: a, afterValues: b, currentColumn: column } = f;
  if (f.control !== 'reorder' || !f.measured || f.ambiguity !== 1 || f.phase !== 'prepare'
    || d?.input !== 'ACTION' + receipt.command || column !== f.nextColumn || !Number.isSafeInteger(column) || column < 0
    || !Array.isArray(d.rows) || !Array.isArray(a) || !Array.isArray(b) || a.length !== b.length
    || a.length !== d.rows.length || a.length < 2 || new Set(a).size !== a.length || same(a, b)
    || new Set(b).size !== b.length || !b.every(v => a.includes(v))) return;
  const before = measureQueuedField(boards.before, null, a.length);
  const after = measureQueuedField(boards.after, null, b.length);
  if (!before?.mark || !after?.mark || !same(before.geometry, after.geometry)
    || before.mark.column !== column || after.mark.column !== column
    || !same(before.mark.rows, d.rows) || !same(after.mark.rows, d.rows)
    || !same(before.mark.values, a) || !same(after.mark.values, b)
    || !same(before.mark.bbox, after.mark.bbox) || before.mark.palette !== after.mark.palette) return;
  const grid: number[][] = before.grid;
  if (!grid.every((row, y) => row.every((value, x) =>
    x === column && d.rows.includes(y) || value === after.grid[y][x]))) return;
  try {
    const source = queuedGroupChoice(f, d, choice.evidence);
    if (!same(source.expected, choice.expected) || !same(source.clause, choice.clause)) return;
  } catch { return; }
  return sentences(action('change', { subject: noun('order', {
    of: noun('group', { modifier: 'active', location: reference('column', column + 1) }) }),
    tense: 'past', origin: termList(...a.map(color)),
    destination: { preposition: 'to', term: termList(...b.map(color)) } }),
    action('stay', { subject: noun('cell', { modifier: 'settled', plural: true }), tense: 'past', manner: 'in place' }),
    action('fit', { subject: { ...count('rule', f.ambiguity, undefined, 'tested'), quantity: 'exactly' },
      object: noun('change', { modifier: 'observed', plural: true, of: noun('order', { article: undefined }) }) }));
}
