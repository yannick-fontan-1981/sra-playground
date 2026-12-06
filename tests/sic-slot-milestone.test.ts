import assert from 'node:assert/strict';
import test from 'node:test';
import { nextSlotMatch } from '../src/sic/slot-permutation.ts';

test('backtracks the next marked color through the actual order of the route', () => {
  const values = [3, 8, 2, 8];
  const targets = new Map([[3, 3], [1, 8]]);
  const first = [1, 0, 2, 3];
  const second = [0, 2, 1, 3];
  const third = [0, 1, 3, 2];

  assert.deepEqual(nextSlotMatch(values, targets, [first, second, third]),
    { target: 3, ink: 3, from: 0, to: 1, clicks: 3 });
  assert.deepEqual(nextSlotMatch([8, 3, 2, 8], targets, [second, third]),
    { target: 3, ink: 3, from: 1, to: 2, clicks: 2 });
  assert.equal(nextSlotMatch(values, new Map([[3, 3]]), [third, second, first]), undefined);
});

test('prefers the next new match and does not confuse positions with equal colors', () => {
  const values = [7, 4, 7, 6];
  const targets = new Map([[0, 7], [1, 6], [3, 4]]);
  const swapMarks = [0, 3, 2, 1];
  assert.deepEqual(nextSlotMatch(values, targets, [swapMarks]),
    { target: 1, ink: 6, from: 3, to: 1, clicks: 1 });
  assert.equal(nextSlotMatch(values, targets, [[2, 1, 0, 3]]), undefined);
});
