import test from 'node:test';
import assert from 'node:assert/strict';
import { observeIntervention, testPersistence, assessPersistence } from '../src/sic/selective-dependence.ts';
import { reconsiderSpan, type SpanLayout } from '../src/sic/supported-span.ts';

test('a selective effect is a local trial with two mutually exclusive predictions', () => {
  const source = [1, 2],
    to = [1, 3];
  const f = observeIntervention('a', 'b', 'raise', source, to)!;
  source[0] = 9;
  assert.equal(f.axis, 1);
  assert.equal(f.from[0], 1);
  for (const next of [[1, 2], [2, 3], [1], [NaN, 2]])
    assert.equal(observeIntervention('a', 'b', 'raise', [1, 2], next), undefined);
  assert.equal(testPersistence(f, 'later', to, 'move', 1), undefined);
  assert.equal(testPersistence(f, 'b', [0, 3], 'move', 1), undefined);
  assert.equal(testPersistence({ ...f, axis: 0 }, 'b', to, 'move', 1), undefined);
  const t = testPersistence(f, 'b', to, 'move', 1)!;
  assert.deepEqual(
    t.predictions.map((p) => p.outcome),
    ['stable', 'changed'],
  );
  assert.deepEqual(assessPersistence(t, [2, 3], true), { selective: 'confirmed', coupled: 'contradicted' });
  assert.deepEqual(assessPersistence(t, [2, 4], true), { selective: 'contradicted', coupled: 'confirmed' });
  assert.equal(assessPersistence(t, [1, 3], false).selective, 'suspended');
  assert.equal(assessPersistence(t, undefined, true).coupled, 'suspended');
});

test('reuse the observed setting only when changing the support order saves work and respects gravity and stock', () => {
  const beam = (x: number, y: number, w = 3) => ({ x, y, w, h: 2 });
  const layout: SpanLayout = {
    pitch: 4,
    h: 2,
    width: 12,
    bases: [beam(0, 8), beam(9, 8)],
    fixture: beam(5, 4, 2),
    goal: beam(3, 0),
    bars: [],
    slots: [3, 8].map((width) => ({ width, backing: 0, box: [0, 0, 1, 1] })),
    stock: [4, 1],
    validPaint: 1,
  };
  const plan = [beam(0, 6), beam(9, 6), beam(0, 4), beam(9, 4), beam(2, 2, 8)];
  const pose = { x: 0, y: 4, w: 3, valid: true, box: [0, 16, 11, 23] as const };
  const fact = observeIntervention('p', 'q', 'place', [0, 3, 5], [0, 3, 4])!;
  const order = (l: SpanLayout, ref = 'q') =>
    reconsiderSpan(l, { ...pose, box: [...pose.box] }, plan, 1, fact, ref, 4);
  const revised = order(layout)!;
  assert.deepEqual(revised.plan, [plan[0], plan[2], plan[1], plan[3], plan[4]]);
  assert.ok(revised.trial.best < revised.trial.baseline);
  assert.equal(revised.trial.action, 'ACTION5');
  assert.equal(order(layout, 'stale'), undefined);
  assert.equal(order({ ...layout, stock: [2, 1] }), undefined);
  assert.equal(order({ ...layout, bars: [beam(0, 4)] }), undefined);
  assert.equal(
    reconsiderSpan(layout, { ...pose, box: [...pose.box] }, revised.plan, 1, fact, 'q', 4),
    undefined,
  );
});
