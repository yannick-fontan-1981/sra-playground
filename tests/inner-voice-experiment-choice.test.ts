import assert from 'node:assert/strict';
import test from 'node:test';
import { compareExperiments, reviseModels, designTests } from '../src/sic/inner-voice-experiment-choice.ts';
const domain = ['A', 'B', 'C'];
const cheap = { at: 5, yes: ['A'], no: ['B', 'C'] };
const early = { ...cheap, at: 2 };
const options = [
  { id: 'late', cost: 6, tests: [cheap] },
  { id: 'early', cost: 8, tests: [early] },
];
test('a longer trajectory can reveal a broken premise earlier', () => {
  const v = compareExperiments(domain, options);
  assert.equal(v.selected, 'early');
  assert.deepEqual(
    v.scored.map((x) => x.exposure),
    [16, 12],
  );
  assert.equal(compareExperiments(domain, options, false).selected, 'late');
  assert.equal(compareExperiments(domain, options, true, false).selected, 'late');
  assert.equal(compareExperiments(domain, [options[0]!, { ...options[1]!, cost: 20 }]).selected, 'late');
});
test('a model only pays up to its first refutation', () => {
  const v = compareExperiments(domain, [{ id: 'path', cost: 7, tests: [early, cheap] }]);
  assert.deepEqual(v.scored[0]?.prices, [7, 2, 2]);
  assert.equal(v.scored[0]?.identified, 2);
});
test('preserve alternatives on failed binding and undecidable returns', () => {
  for (const r of [
    reviseModels(domain, cheap, 'obs', 'obs', true),
    reviseModels(domain, cheap, 'obs', 'next', null),
    reviseModels(domain, cheap, 'obs', 'next', false, false),
  ]) {
    assert.equal(r.measured, false);
    assert.deepEqual(r.remaining, domain);
  }
  assert.deepEqual(reviseModels(domain, cheap, 'obs', 'next', false).remaining, ['B', 'C']);
  assert.deepEqual(reviseModels(domain, cheap, 'obs', 'next', true).remaining, ['A']);
});
test('distinguish an impossible route from insufficient information', () => {
  const v = compareExperiments(domain, [
    { id: 'absent', cost: 8, tests: [cheap, { at: 7, yes: ['B'], no: ['A', 'C'] }] },
  ]);
  assert.equal(v.selected, undefined);
  assert.throws(() => compareExperiments(domain, [{ id: 'bad', cost: 3, tests: [cheap] }]));
  assert.throws(() => reviseModels(domain, { ...cheap, no: ['A', 'C'] }, 'before', 'after', true));
  assert.equal(designTests(domain, [cheap]).index, -1);
});
test('a restored test uses the future cost of both branches', () => {
  const x = designTests(domain, [early, { at: 1, yes: ['C'], no: ['A', 'B'] }]);
  assert.deepEqual(x, { index: 1, cost: 7 });
});
