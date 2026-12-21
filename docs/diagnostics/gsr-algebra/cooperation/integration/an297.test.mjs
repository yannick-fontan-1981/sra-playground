import test from 'node:test';
import assert from 'node:assert/strict';
import { contrast, revisePair } from '../../../../../src/gsa/motion-inquiry.mjs';
import { sensors, prepareReading, readMeasurement } from '../../../../../src/gsa/world-sensors.mjs';
import { scenes } from '../../../../../src/gsa/world-families.mjs';
import { recallMotion, learnException, proposal } from '../../../../../src/gsa/motion-memory.mjs';
import { WorldEvidence } from '../../../../../src/gsa/world-contrast.mjs';
// Independently supplied endpoint readings, including a ledger and a clock.
const cases = [
  ['identity', 1, 0, 1, 0, 'tag'],
  ['assembly', 2, 4, 6, 8, 'cm'],
  ['container', 6, 3, 10, 7, 'cm'],
  ['clock', 10, 12, 13, 15, 's'],
  ['actor', 0, 1, 0, 1],
  ['need', 0, 1, 1, 0],
  ['passage', 0, 1, 0, 1],
  ['tool', 1, 0, 1, 0],
  ['resource', 1, 4, 11, 8, 'dose'],
  ['conversion', 11, 8, 2, 5, 'L'],
  ['balance', 2, 4, 5, 3, 'kg'],
  ['cause', 0, 1, 0, 1],
  ['pair', 0, 1, 0, 1],
  ['condition', 0, 1, 0, 1],
];
assert.deepEqual(
  Object.keys(scenes),
  cases.map((x) => x[0]),
);
for (const [id, x, y, start, end, unit = 'bit'] of cases)
  test(id + ' paired record and suspended controls', () => {
    const [measure] = sensors[id],
      binding = { context: 'isolated pair', subject: 'α', object: 'β', unit };
    const before = { ...binding, input: x, [measure]: start, tick: 3 };
    const change = { ...binding, input: y, tick: 7, isolated: true, delay: 2 };
    const q = prepareReading(id, before, change);
    const seen = { object: 'β', visible: true, tick: 9, unit, [measure]: end };
    assert(q.ready);
    assert.equal(readMeasurement(q, seen).model, scenes[id].expected);
    assert.equal(readMeasurement(q, { ...seen, [measure]: start }).model, scenes[id].rival);
    for (const broken of [
      { object: 'other' },
      { visible: false },
      { unit: '??' },
      { tick: 8 },
      { confounded: true },
      { [measure]: null },
    ])
      assert.equal(readMeasurement(q, { ...seen, ...broken }).answer, 'unknown');
    for (const broken of [{ context: 'other' }, { isolated: false }, { ambiguous: true }, { tick: 3 }])
      assert(!prepareReading(id, before, { ...change, ...broken }).ready);
  });
test('separation has to occur and the same displacement must remain available', () => {
  const base = { state: 'visible', follow: true, separate: false, da: [1, 0], db: [1, 0], travel: true };
  const other = { ...base, follow: false, separate: true, db: [0, 0], left: true };
  assert.equal(contrast(base, other), 'exit and loss');
  assert.equal(contrast(base, { ...other, da: [0, 0] }), 'unmatched driver');
  assert.equal(contrast(base, { ...other, state: 'lost' }), 'unreadable');
  assert.equal(revisePair(base, other).unconditional, 'refuted');
  assert.equal(revisePair(base, { ...other, da: [0, 0] }).unconditional, 'open');
  assert.equal(revisePair(base, { ...base, separate: true }).unconditional, 'compatible');
});
test('revision preserves independent evidence across restarts', () => {
  const question = {
    ready: true,
    scope: 'pair',
    follow: { always: 'keep', exception: 'revise' },
    unit: 'bit',
    due: 1,
    predictions: { always: 1, exception: 0 },
  };
  const item = {
    source: 'control',
    question,
    id: 'a',
    observation: { tick: 1, unit: 'bit', visible: true, value: 1 },
  };
  const evidence = new WorldEvidence();
  evidence.record(item);
  evidence.record({ ...item, id: 'b', source: 'projection', depends: ['a'] });
  evidence.record({ ...item, id: 'c', source: 'new', observation: { ...item.observation, value: 0 } });
  const memory = new WorldEvidence(JSON.parse(JSON.stringify(evidence.export())));
  assert.equal(memory.status('pair').always.state, 'conflict');
  memory.revoke('control', 2);
  assert.deepEqual(memory.status('pair').always.against, ['c']);
  assert.deepEqual(memory.status('pair').always.support, []);
});
test('the same external format rejects targeting, contradictions and executable payloads', () => {
  for (const source of ['human', 'llm', 'induction']) {
    const p = { source, when: ['unseen', 'anchored'], predict: 'follow' };
    assert(proposal(p).pending);
    for (const x of [
      { code: 'x' },
      { when: ['unseen', '!unseen'] },
      { when: ['level'] },
      { predict: 'ACTION1' },
    ])
      assert.throws(() => proposal({ ...p, ...x }));
  }
});
test('family exclusion, conflicting branches and duplicated receipts', () => {
  const sample = (fold, hit) => ({
    id: String(fold),
    fold,
    facts: { unseen: true },
    positions: { individual: [0, 0], stay: [0, 0], coast: [0, 0], follow: [1, 0] },
    actual: [Number(hit), 0],
  });
  const train = [sample(1, true), sample(2, true)],
    held = sample(3, false);
  const recall = recallMotion(train, 3);
  const facts = { unseen: true };
  assert.equal(recall(facts).predict, 'follow');
  assert.deepEqual(recallMotion([...train, ...train, held], 3)(facts), recall(facts));
  assert.deepEqual(learnException([...train, held], 3), learnException(train, 3));
  assert.throws(() => recallMotion([...train, sample(1, false)], 3));
  assert.equal(recallMotion([train[0], train[0]], 3)(facts).predict, 'individual');
});
