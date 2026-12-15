import test from 'node:test';
import assert from 'node:assert/strict';
import { observedPeriod, phaseContinuation } from '../src/sic/phase-continuation.ts';

test('The complete track must agree, including a partial repeat and its last sample', () => {
  assert.equal(observedPeriod([1, 2, 3, 1, 2], 2), 3);
  assert.equal(observedPeriod([1, 2, 3, 1, 2], 3), 0);
  assert.equal(observedPeriod([1, 2, 3, 1, 4], 2), 0);
  assert.equal(observedPeriod([1, 1, 1, 1, 1], 1), 0);
  assert.equal(observedPeriod([...'00000000001000000000'], 9), 11);
  assert.equal(observedPeriod(['r', 'l', 'r', 'l', 'r', 'l'], 2), 2);
  assert.equal(observedPeriod(['r', 'l', 'r'], 0), 0);
});

test('A single observed successor can support a compatible cycle without proving recurrence', () => {
  const observed = phaseContinuation('now', ['a', 'b', 'a']);
  assert.equal(observed?.next, 'b');
  assert.deepEqual(observed?.witnesses, [1]);
  assert.equal(observed?.question, undefined);
  const repeated = phaseContinuation('later', ['a', 'b', 'a', 'b', 'a']);
  assert.deepEqual(repeated?.witnesses, [1, 3]);
  assert.equal(repeated?.question?.status, 'possible');
  assert.equal(repeated?.question?.id, 'C12');
  assert.equal(repeated?.question?.source, 'later');
  assert.equal(phaseContinuation('now', ['a', 'a', 'a'])?.question, undefined);
});

for (const [a, b, c] of [
  ['left', 'open', 'right'],
  ['x,y', 'x', 'y'],
] as const) {
  test('A fork in ' + a + ' needs its preceding phase even with unequal frequencies', () => {
    const initial = [a, b, a, b, a];
    const forecast = phaseContinuation('old', initial)!;
    assert.equal(forecast.next, b);
    assert.equal(phaseContinuation('contradiction', [...initial, c]), null);
    const updated = phaseContinuation('new', [...initial, c, a, b, a, c, a])!;
    assert.equal(updated.next, b);
    assert.ok(updated.depth > 1);
    assert.equal(updated.question, undefined);
    assert.equal(phaseContinuation('other', [a, b, a, c, a, b, a])?.next, c);
    const observed = phaseContinuation('other', [a, b, a, c, a, b, a, c, a])!;
    assert.equal(observed.next, b);
    assert.equal(observed.question, undefined);
    const repeated = phaseContinuation('again', [a, b, a, c, a, b, a, c, a, b, a, c, a])!;
    assert.deepEqual(repeated.witnesses, [5, 9]);
    assert.equal(repeated.question?.probe[1], 'phase/2,0');
  });
}
test('Refuse to complete an unknown suffix or invent a source', () => {
  for (const h of [[], ['x'], ['a', 'b', 'c'], ['a', 'b', 'a', 'c', 'a'], ['a', '', 'a']])
    assert.equal(phaseContinuation('now', h), null);
  assert.equal(phaseContinuation('', ['a', 'b', 'a']), null);
});
