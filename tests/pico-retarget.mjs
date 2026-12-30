import test from 'node:test';
import assert from 'node:assert/strict';
import { retargetTrial } from '../src/gsa/retarget.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
const model = {
  key: String,
  terminal: (n) => Math.abs(n) >= 4,
  moves: (n) => [
    [1, n + 1],
    [-1, n - 1],
  ],
  measure: (target) => (n) => ({ remaining: Number(n !== target), distance: Math.abs(target - n) }),
};
test('Retargeting the open frontier keeps complete paths, including previously closed targets', () => {
  const search = retargetTrial(model, { period: 1 });
  const run = (start, to, n) => finish(search(start, to, n, { bytes: 12000, mail: [] }));
  assert.equal(run(0, 4, 2).status, 'budget');
  assert.deepEqual(run(0, -3, 2), { status: 'solved', actions: [-1, -1, -1], expanded: 2 });
  assert.deepEqual(run(0, 1, 1), { status: 'solved', actions: [1], expanded: 0 });
  assert.deepEqual(run(0, 4, 2), { status: 'solved', actions: [1, 1, 1, 1], expanded: 2 });
  assert.equal(run(3, -3, 1).status, 'budget');
});
test('A partially stored expansion cannot prove exhaustion on a later target', () => {
  const search = retargetTrial(model);
  assert.equal(finish(search(0, 3, 10, { bytes: 1600, mail: [] })).status, 'budget');
  assert.equal(finish(search(0, -4, 10, { bytes: 12000, mail: [] })).status, 'solved');
  assert.equal(finish(search(0, 5, 12, { bytes: 12000, mail: [] })).status, 'exhausted');
});
