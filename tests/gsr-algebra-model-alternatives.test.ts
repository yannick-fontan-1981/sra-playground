import assert from 'node:assert/strict';
import test from 'node:test';
import { forecastAlternatives, reviewAlternatives } from '../src/sic/algebra/alternatives.ts';

const trial = { source: 't0', subject: 'position', input: 'press' };
const receipt = { ...trial, after: 't1', value: 'advance' };
const models = ['clock', 'pressed', 'inert'];
test('M02 — a partial split keeps model identity and localizes the contradiction', () => {
  const plan = forecastAlternatives(trial, models, (m) => (m === 'inert' ? 'still' : 'advance'))!;
  assert.equal(plan.worstRemaining, 2);
  assert.equal(plan.contrast, true);
  assert.ok(Object.isFrozen(plan.predictions));
  assert.deepEqual(reviewAlternatives(plan, receipt), {
    compatible: ['clock', 'pressed'],
    unknown: [],
    refuted: ['inert'],
    identified: null,
    outside: false,
  });
  assert.equal(reviewAlternatives(plan, { ...receipt, value: 'still' })?.identified, 'inert');
  assert.equal(reviewAlternatives(plan, { ...receipt, value: 'other' })?.outside, true);
  for (const edit of [{ source: 'old' }, { input: 'other' }, { subject: 'other' }, { after: 't0' }]) {
    assert.equal(reviewAlternatives(plan, { ...receipt, ...edit }), undefined);
  }
});
test('M02 — missing forecasts and measurements cannot justify a split, a refutation or a unique law', () => {
  const plan = forecastAlternatives(trial, models, (m) =>
    m === 'clock' ? null : m === 'inert' ? 'still' : 'advance',
  )!;
  assert.equal(plan.contrast, false);
  assert.equal(plan.worstRemaining, 3);
  assert.equal(reviewAlternatives(plan, receipt)?.identified, null);
  assert.equal(reviewAlternatives(plan, { ...receipt, value: 'other' })?.outside, false);
  assert.equal(reviewAlternatives(plan, { ...receipt, value: null })?.unknown.length, 3);
  const empty = forecastAlternatives(trial, models, () => null)!;
  assert.deepEqual(reviewAlternatives(empty, receipt)?.unknown, models);
  assert.equal(reviewAlternatives(empty, { ...receipt, subject: 'stale' }), undefined);
  assert.equal(
    forecastAlternatives(trial, ['a', 'a'], () => null),
    undefined,
  );
  assert.equal(
    forecastAlternatives(
      trial,
      Array.from({ length: 129 }, (_, i) => String(i)),
      () => null,
    ),
    undefined,
  );
});
