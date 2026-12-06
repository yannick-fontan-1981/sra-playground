import assert from 'node:assert/strict';
import test from 'node:test';
import { measureLabeledSequenceProgress } from '../src/sic/labeled-sequence-explanation.ts';

const query = [1, 1, 4, 3] as const;
const labels = [8, 12] as const;
const board = () => Array.from({ length: 12 }, () => Array<number>(14).fill(0));

function draw(rows: number[][], x: number, y: number, ink: number) {
  rows[y]!.fill(ink, x, x + 2);
  rows[y + 1]!.fill(ink, x, x + 2);
}

test('measures the next mark with the submitted color while allowing the query to change', () => {
  const before = board();
  for (const [i, ink] of [8, 12, 2, 2].entries()) draw(before, 2 + 3 * i, 8, ink);
  const after = structuredClone(before);
  draw(after, 1, 1, 6);
  draw(after, 8, 8, 12);
  assert.deepEqual(measureLabeledSequenceProgress(before, after, query, labels, 12),
    { bounds: [2, 8, 12, 9], marks: 4, filled: 3 });

  assert.equal(measureLabeledSequenceProgress(before, after, query, labels, 8), undefined);
  draw(after, 8, 8, 2);
  assert.equal(measureLabeledSequenceProgress(before, after, query, labels, 12), undefined);
  draw(after, 11, 8, 12);
  assert.equal(measureLabeledSequenceProgress(before, after, query, labels, 12), undefined);
});

test('recognizes a vertical counter filled from the opposite end and rejects unrelated changes', () => {
  const before = board();
  for (const [i, ink] of [3, 3, 8].entries()) draw(before, 9, 2 + 3 * i, ink);
  const after = structuredClone(before);
  draw(after, 9, 5, 8);
  assert.deepEqual(measureLabeledSequenceProgress(before, after, query, labels, 8),
    { bounds: [9, 2, 10, 9], marks: 3, filled: 2 });
  draw(after, 4, 8, 7);
  assert.equal(measureLabeledSequenceProgress(before, after, query, labels, 8), undefined);
});
