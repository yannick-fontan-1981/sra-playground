import test from 'node:test';
import assert from 'node:assert/strict';
import { cyclesAsChanges, nearestUnmet, possibleEdits } from '../src/sic/relation-transitions.ts';

test('one witnessed change modifies just one role and retains the other roles', () => {
  const changes = cyclesAsChanges([
    [9, 11],
    [5, 4, 3],
    [6, 8],
  ]);
  assert.deepEqual(
    possibleEdits([11, 5, 6], changes).map((x) => x.next),
    [
      [9, 5, 6],
      [11, 4, 6],
      [11, 5, 8],
    ],
  );
  const q = nearestUnmet(
    [11, 5, 6],
    changes,
    [
      [11, 3, 6],
      [9, 4, 6],
    ],
    (x) => x,
  );
  assert.deepEqual(q, {
    axis: 0,
    expected: [9, 5, 6],
    target: [9, 4, 6],
    distance: 2,
    nearest: 2,
    distances: [1, 1, 0],
  });
});
test('a directed branching relation can skip a dead end and an unreachable goal', () => {
  const changes = [
    new Map([
      [0, [1, 2]],
      [2, [3]],
    ]),
    new Map([[4, [5]]]),
  ];
  const targets = [
    { name: 'missing', state: [8, 4] },
    { name: 'reachable', state: [3, 5] },
  ];
  const result = nearestUnmet([0, 4], changes, targets, (t) => t.state);
  assert.equal(result?.target.name, 'reachable');
  assert.deepEqual(result?.expected, [2, 4]);
  assert.equal(result?.distance, 3);
  assert.equal(
    nearestUnmet(
      [0, 4],
      changes,
      [
        [8, 4],
        [0, 4],
      ],
      (x) => x,
    ),
    null,
  );
});
test('an independent projection need not enumerate the complete product', () => {
  const values = Array(30).fill(0),
    changes = cyclesAsChanges(values.map(() => [0, 1, 2, 3]));
  assert.equal(nearestUnmet(values, changes, [values.map(() => 3)], (v) => v)?.distance, 90);
});
