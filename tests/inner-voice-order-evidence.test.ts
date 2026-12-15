import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preferredOrder } from '../src/sic/inner-voice-order-evidence.ts';
test('a local double failure cannot forbid the next pair', () => {
  const m = preferredOrder();
  m.observe({
    level: 1,
    scope: 'a',
    counts: [
      [0, 0],
      [0, 0],
    ],
    refs: ['x', 'y'],
  });
  assert.equal(m.choose('a', 2).choice, 'small');
  m.observe({
    level: 2,
    scope: 'a',
    counts: [
      [1, 0],
      [3, 0],
    ],
    refs: ['p', 'q'],
  });
  assert.equal(m.choose('a', 3).choice, 'large');
  assert.equal(m.choose('b', 3).choice, 'small');
});
test('incomparable outcomes leave the previous witness intact and contradictory dominance withdraws it', () => {
  const m = preferredOrder();
  const sample = (level: number, counts: [number[], number[]]) =>
    m.observe({ scope: 'choice', level, counts, refs: [level + 'a', level + 'b'] });
  sample(1, [
    [3, 4],
    [4, 4],
  ]);
  sample(2, [
    [3, 4],
    [4, 3],
  ]);
  assert.deepEqual(m.choose('choice', 3).witness?.refs, ['1a', '1b']);
  assert.equal(
    sample(3, [
      [3, 4],
      [2, 4],
    ]).kind,
    'withdraw',
  );
  assert.equal(m.choose('choice', 4).witness, undefined);
  assert.throws(() =>
    sample(3, [
      [3, 4],
      [4, 4],
    ]),
  );
});
test('invalid observations cannot authorize a preference', () => {
  const m = preferredOrder();
  for (const counts of [
    [[], []],
    [[1], [1, 2]],
    [[1], [-2]],
  ] as [number[], number[]][])
    assert.throws(() => m.observe({ level: 1, scope: 'a', counts, refs: ['x', 'y'] }));
  assert.throws(() => m.observe({ level: 1, scope: 'a', counts: [[1], [2]], refs: ['x', 'x'] }));
  assert.equal(m.choose('a', 1).witness, undefined);
});
