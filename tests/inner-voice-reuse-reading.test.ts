import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readReusePlan, readReuseOutcome } from '../src/sic/inner-voice-reuse-reading.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
const plan = {
  source: 's1',
  movements: [{ piece: 0, from: 3, to: 67 }],
  test: { expected: 12, avoid: 12, uses: 1 },
};
const receipt = { before: 's1', after: 's2', result: 'match', level: 2 };
const dependency = { source: 's0', observation: 's1', piece: 0, peer: 1, from: 4, to: 3 };
test('the test is priced from the proposal without disclosing a later observation', () => {
  const before = readReusePlan(plan);
  assert.equal(before.length, 2);
  assert.ok(before.every((b) => b.sources.join() === 's1' && resolutionSentence(b.clause)));
  assert.equal(readReusePlan({ ...plan, test: { ...plan.test, uses: 0 } }).length, 1);
  assert.equal(readReusePlan({ ...plan, test: { ...plan.test, avoid: 10 } }).length, 1);
  assert.deepEqual(readReusePlan({ ...plan, source: '' }), []);
});
test('a previously observed pull needs two distinct observations with an exact link', () => {
  const p = { ...plan, test: undefined, dependency };
  assert.deepEqual(readReusePlan(p)[1]?.sources, ['s0', 's1']);
  for (const d of [{ source: '' }, { observation: 'another' }, { source: 's1' }, { peer: 0 }, { from: 3 }])
    assert.equal(readReusePlan({ ...p, dependency: { ...dependency, ...d } }).length, 1);
});
test('only a paired measurement can narrate an effect and the boundary attests only the credit', () => {
  assert.equal(readReuseOutcome(plan), undefined);
  for (const change of [
    { before: 's0' },
    { after: 's1' },
    { after: '' },
    { result: 'alternative' },
    { result: 'unreadable' },
  ])
    assert.equal(readReuseOutcome(plan, { ...receipt, ...change }), undefined);
  assert.match(resolutionSentence(readReuseOutcome(plan, receipt)?.clause)!, /row 2, column 4/);
  assert.equal(
    resolutionSentence(readReuseOutcome(plan, { ...receipt, result: 'credit' })?.clause),
    'Level 2 was complete.',
  );
  assert.throws(() => readReusePlan({ ...plan, movements: [{ piece: null, from: -1, to: 42 }] }));
});
