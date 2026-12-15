import { test } from 'node:test';
import assert from 'node:assert/strict';
import { priceReuse, readReuse } from '../src/sic/inner-voice-reuse-cost.ts';

const q = {
  position: 4,
  uses: [4, 6],
  normal: 8,
  recovery: 6,
  avoid: 9,
  links: ['link'],
  positive: 'paired',
  negative: 'separate',
};
test('a justified future invocation breaks an expected-cost tie', () => {
  assert.equal(priceReuse(q, 'complete').expected, 9);
  assert.equal(priceReuse(q, 'complete').decision, 'investigate');
  assert.equal(priceReuse(q, 'local').decision, 'avoid');
  assert.equal(priceReuse({ ...q, uses: [4] }, 'complete').decision, 'avoid');
  assert.equal(priceReuse({ ...q, links: [] }, 'complete').uses, 0);
});
test('anticipated reuse never silently forgives an expensive recovery', () => {
  assert.equal(priceReuse({ ...q, recovery: 9 }, 'complete').decision, 'avoid');
  assert.equal(priceReuse({ ...q, recovery: null }, 'complete').decision, 'avoid');
  assert.equal(priceReuse({ ...q, recovery: 4 }, 'local').decision, 'investigate');
  assert.equal(priceReuse({ ...q, recovery: 9 }, 'direct').decision, 'investigate');
});
test('future uses must be distinct, chronological and inside a feasible route', () => {
  for (const uses of [[], [3, 6], [4, 4], [4, 6, 5], [4, 9]])
    assert.throws(() => priceReuse({ ...q, uses }, 'complete'));
  assert.throws(() => priceReuse({ ...q, negative: q.positive }, 'complete'));
});
test('a missing, stale or unrelated return cannot prune either prediction', () => {
  for (const [after, reading, source] of [
    ['b', null, true],
    ['a', 'paired', true],
    ['b', 'missing', true],
    ['b', 'paired', false],
  ] as const) {
    const result = readReuse(q, 'a', after, reading, source);
    assert.equal(result.measured, false);
    assert.deepEqual(result.remaining, ['joint', 'alone']);
  }
  assert.deepEqual(readReuse(q, 'a', 'b', 'separate', true).remaining, ['alone']);
  assert.deepEqual(readReuse(q, 'a', 'b', 'paired', true).remaining, ['joint']);
});
