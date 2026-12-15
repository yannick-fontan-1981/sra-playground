import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compensation,
  queueQuestions,
  resourceQuestions,
  stackQuestions,
  tokenQuestions,
} from '../src/sic/resource-questions.ts';

test('Conservation requires a measured object with an offered transformation', () => {
  const a = stackQuestions('view', [[12, 4], [9], [7]]);
  assert.deepEqual(
    a.filter((q) => q.id === 'C04').map((q) => q.forecasts[0]![3]),
    ['4', '7'],
  );
  assert.equal(a.find((q) => q.id === 'C04')?.status, 'possible');
  assert.deepEqual(stackQuestions('', [[12, 4], [9], [7]]), []);
  assert.deepEqual(tokenQuestions('view', [4], [4], [false], [null]), []);
});

test('A second candidate can fit one contact without sharing the whole support', () => {
  const a = stackQuestions('v', [[10, 6], [5], []]);
  const replacement = a.find((q) => q.id === 'C19' && q.probe[3] === 'support/0/1');
  assert.deepEqual(replacement?.probe, ['remplacer', 'piece/0/1', 'piece/1/0', 'support/0/1']);
  assert.deepEqual(
    replacement?.forecasts.map((x) => x[0]),
    ['fonctionMaintenue', 'fonctionPerdue'],
  );
  assert.equal(
    a.some((q) => q.id === 'C06' && q.probe[2] === 'support/2/0'),
    true,
  );
  assert.equal(
    stackQuestions('v', [[10, 6], [11], []]).some((q) => q.id === 'C19' && q.probe[3] === 'support/0/1'),
    false,
  );
});
test('Equivalent marks compete over an empty place and suggest substitution for a filled one', () => {
  const ids = (contents: (number | null)[]) =>
    new Set(tokenQuestions('v', [5], [5, 5], [true, true], contents).map((q) => q.id));
  assert.deepEqual(ids([null]), new Set(['C04', 'C06', 'C18']));
  assert.deepEqual(ids([5]), new Set(['C19']));
  assert.equal(resourceQuestions('v', { places: [{ site: 's', candidates: ['a', 'a'] }] }).length, 0);
});
test('Only the last quota unit suggests exclusivity, compensation remains a separate question', () => {
  for (const [quota, ids] of [
    [1, ['C06', 'C18']],
    [2, ['C18']],
    [null, []],
    [0, []],
  ] as const)
    assert.deepEqual([...new Set(queueQuestions('v', quota, ['a', 'b']).map((q) => q.id))], ids);
  assert.equal(compensation([2, 3], [1, 4]), true);
  assert.equal(compensation([2, 3], [1, 3]), false);
  assert.equal(compensation([2, 3], [null, 4]), null);
  assert.equal(compensation([2, 3], [2, 3]), null);
  assert.equal(compensation([2, 3], null), null);
});
test('A fixed contribution and an unavailable repeated object do not establish a probe', () => {
  assert.deepEqual(
    resourceQuestions('v', { balances: [{ pool: 'p', stock: 'a', used: 'b', variable: false }] }),
    [],
  );
  assert.deepEqual(
    resourceQuestions('v', { balances: [{ pool: 'p', stock: 'a', used: 'a', variable: true }] }),
    [],
  );
  assert.deepEqual(resourceQuestions('v', { places: [{ site: 's', occupant: 'a', candidates: ['a'] }] }), []);
});
