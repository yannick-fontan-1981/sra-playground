import test from 'node:test';
import assert from 'node:assert/strict';
import { ActiveEffectLedger, assessPublicPredictions, chooseActiveExperiment, experimentIdentity } from '../src/sic/active-experiment.ts';

test('P04 chooses separation per gesture, then excludes a repeated identical experiment', () => {
  const offer = (id: string, values: number[], cost = 1) => ({ id, action: id, context: 'same public state', cost,
    predictions: values.map((value, i) => ({ hypothesis: String(i), factors: { value } })), evidenceRefs: [] });
  const weak = offer('looks busy', [0, 0, 0, 1]), strong = offer('unfamiliar command', [0, 0, 1, 1]);
  const expensive = offer('long tour', [0, 1, 2, 3], 4);
  const first = chooseActiveExperiment({ offers: [weak, expensive, strong], remainingBudget: 4 });
  assert.equal(first?.offer.id, strong.id);
  assert.equal(first?.guaranteedEliminated, 2);
  const next = chooseActiveExperiment({ offers: [strong, weak], remainingBudget: 4,
    completed: new Set([experimentIdentity(strong)]) });
  assert.equal(next?.offer.id, weak.id);
});

test('missing observations never manufacture a distinguishing outcome', () => {
  const partition = assessPublicPredictions([
    { hypothesis: 'local', factors: { local: 1 } },
    { hypothesis: 'distant', factors: {} },
    { hypothesis: 'both', factors: { local: 1, remote: 1 } },
  ]);
  assert.equal(partition.remaining, 3);
  assert.equal(chooseActiveExperiment({ offers: [{ id: 'hidden return', action: 'ACTION1', cost: 1,
    context: 'masked', evidenceRefs: [], predictions: [{ hypothesis: 'a', factors: {} }, { hypothesis: 'b', factors: {} }] }],
  remainingBudget: 1 }), null);
});

test('an uninformative action needs a witnessed plan, and is charged for that plan', () => {
  const base = { id: 'select', action: { select: 1 }, cost: 2, context: 'receiver-zero',
    evidenceRefs: ['r7'], predictions: [{ hypothesis: 'a', factors: { selected: 1 } }] };
  assert.equal(chooseActiveExperiment({ offers: [base], remainingBudget: 2 }), null);
  const withPlan = { ...base, unlock: { need: 'identify selected receiver', plan: [{ select: 1 }], evidenceRefs: ['r7'] } };
  assert.equal(chooseActiveExperiment({ offers: [withPlan], remainingBudget: 1 }), null);
  assert.equal(chooseActiveExperiment({ offers: [withPlan], remainingBudget: 2 })?.reason, 'unlock_witnessed_plan');
});

const hypotheses = [
  { id: 'local', p0: 1, p1: 0, remote: 0 },
  { id: 'coupled', p0: 1, p1: 1, remote: 1 },
  { id: 'selected', p0: 1, p1: 0, remote: 0 },
];
const learner = () => new ActiveEffectLedger({ commands: ['ACTION1'], hypotheses, fields: ['p0', 'p1', 'remote'],
  predict: (h, before) => ({ p0: Number(before.p0) + (h.id === 'selected' && before.selected === 1 ? 0 : h.p0),
    p1: Number(before.p1) + (h.id === 'selected' && before.selected === 1 ? 1 : h.p1), remote: h.remote }) });

test('P05 retains simultaneous object and remote changes, with the actual return', () => {
  const ledger = learner();
  const acquired = ledger.observe({ id: 'action-1', command: 'ACTION1', beforeRef: 'r0', afterRef: 'r1',
    before: { p0: 0, p1: 0, remote: 0, selected: 0 }, after: { p0: 1, p1: 1, remote: 1, selected: 0 } });
  assert.deepEqual(acquired.changes.map(item => item.field), ['p0', 'p1', 'remote']);
  assert.deepEqual(acquired.compatible, ['coupled']);
  assert.deepEqual(ledger.predictUse('ACTION1', { p0: 4, p1: 6, remote: 0, selected: 0 }, ['p0', 'p1', 'remote']), {
    status: 'predicted', factors: { p0: 5, p1: 7, remote: 1 }, evidenceRefs: ['r1'],
    conditions: { p0: 4, p1: 6, remote: 0, selected: 0 }, hypothesisIds: ['coupled'],
  });
});

test('the first same return leaves ambiguous receivers until a changed selection', () => {
  const ledger = learner();
  ledger.observe({ id: 'a', command: 'ACTION1', beforeRef: 'r0', afterRef: 'r1',
    before: { p0: 0, p1: 0, remote: 0, selected: 0 }, after: { p0: 1, p1: 0, remote: 0, selected: 0 } });
  assert.deepEqual(ledger.hypotheses('ACTION1').map(item => item.id), ['local', 'selected']);
  assert.equal(ledger.predictUse('ACTION1', { p0: 1, p1: 0, remote: 0, selected: 1 }, ['p0', 'p1']).status, 'unknown');
  ledger.observe({ id: 'b', command: 'ACTION1', beforeRef: 'r2', afterRef: 'r3',
    before: { p0: 1, p1: 0, remote: 0, selected: 1 }, after: { p0: 1, p1: 1, remote: 0, selected: 1 } });
  assert.deepEqual(ledger.hypotheses('ACTION1').map(item => item.id), ['selected']);
});

test('P05 does not claim an unobserved field, an untried command, or an out-of-grammar return', () => {
  const ledger = learner();
  assert.equal(ledger.predictUse('ACTION1', { p0: 0, p1: 0 }, ['p0']).status, 'unknown');
  const partial = ledger.observe({ id: 'a', command: 'ACTION1', beforeRef: 'r0', afterRef: 'r1',
    before: { p0: 0, p1: 0, remote: 0 }, after: { p0: 1 } });
  assert.deepEqual(partial.unobserved, ['p1', 'remote']);
  assert.equal(partial.compatible.length, 3);
  const contradiction = ledger.observe({ id: 'b', command: 'ACTION1', beforeRef: 'r2', afterRef: 'r3',
    before: { p0: 0, p1: 0, remote: 0 }, after: { p0: 99, p1: 99, remote: 1 } });
  assert.equal(contradiction.status, 'model_refuted');
  assert.equal(ledger.predictUse('ACTION1', { p0: 0, p1: 0 }, ['p0']).status, 'unknown');
});
