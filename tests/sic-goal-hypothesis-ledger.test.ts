import assert from 'node:assert/strict';
import test from 'node:test';
import { GoalHypothesisLedger, predictGoalHypothesis, type GoalFacts } from '../src/sic/goal-hypothesis-ledger.ts';

const alternatives = [
  { id: 'actors', clauses: [{ key: 'all_destinations_have_actor', equals: true }] },
  { id: 'cargo', clauses: [{ key: 'all_destinations_have_cargo', equals: true }] },
  { id: 'cargo-and-control', clauses: [
    { key: 'all_destinations_have_cargo', equals: true }, { key: 'control_held', equals: true },
  ] },
];
const actorPlacement = { all_destinations_have_actor: true, all_destinations_have_cargo: false, control_held: false };

function trial(ledger: GoalHypothesisLedger, id: string, expectedFacts: GoalFacts, verdict: 'accepted' | 'rejected' | 'unknown') {
  ledger.freezeTrial({ id, beforeRef: id + ':before', expectedFacts });
  return ledger.record({ trialId: id, returnRef: id + ':after', observedFacts: expectedFacts,
    officialVerdict: verdict, materialPlacement: true });
}

test('materially correct placement with negative official verdict revises only goal alternatives', () => {
  const motorKnowledge = { command: 'opaque-7', delta: [2, 0], returnRef: 'measured-motion' };
  const saved = structuredClone(motorKnowledge);
  const ledger = new GoalHypothesisLedger(alternatives);
  const revision = trial(ledger, 'placed', actorPlacement, 'rejected');
  assert.equal(revision.materialPlacement, true);
  assert.deepEqual(revision.eliminated, ['actors']);
  assert.deepEqual(revision.remaining, ['cargo', 'cargo-and-control']);
  assert.equal(revision.beforeRef, 'placed:before');
  assert.equal(revision.returnRef, 'placed:after');
  assert.deepEqual(motorKnowledge, saved);
});

test('a new case receives an explicit unknown while compatible goal hypotheses disagree', () => {
  const ledger = new GoalHypothesisLedger(alternatives);
  trial(ledger, 'placed', actorPlacement, 'rejected');
  const novel = { all_destinations_have_actor: false, all_destinations_have_cargo: true, control_held: false };
  const prediction = ledger.predict(novel);
  assert.equal(prediction.verdict, 'unknown');
  assert.deepEqual(prediction.predictions.map(item => item.verdict), ['accepted', 'rejected']);
  assert.deepEqual(prediction.evidenceRefs, ['placed:after']);
  const resolved = trial(ledger, 'novel', novel, 'accepted');
  assert.deepEqual(resolved.eliminated, ['cargo-and-control']);
  assert.equal(ledger.predict({ ...novel, control_held: true }).verdict, 'accepted');
  assert.equal(ledger.predict(actorPlacement).verdict, 'rejected');
});

test('missing observations remain unknown and do not refute compatible goal hypotheses', () => {
  const ledger = new GoalHypothesisLedger(alternatives);
  const revision = trial(ledger, 'hidden', {}, 'rejected');
  assert.deepEqual(revision.eliminated, []);
  assert.equal(ledger.predict({}).verdict, 'unknown');
  assert.equal(predictGoalHypothesis(alternatives[2]!, { control_held: false }), 'rejected');
  assert.equal(predictGoalHypothesis(alternatives[2]!, { control_held: true }), 'unknown');
});

test('physical realization and official verdict remain separate and unobserved verdicts add no proof', () => {
  const ledger = new GoalHypothesisLedger(alternatives);
  trial(ledger, 'material-only', actorPlacement, 'unknown');
  assert.equal(ledger.remaining().length, 3);
  assert.deepEqual(ledger.predict(actorPlacement).evidenceRefs, []);
  ledger.freezeTrial({ id: 'blocked', beforeRef: 'b0', expectedFacts: actorPlacement });
  const blocked = ledger.record({ trialId: 'blocked', returnRef: 'b1',
    observedFacts: { ...actorPlacement, all_destinations_have_actor: false },
    officialVerdict: 'rejected', materialPlacement: false });
  assert.equal(blocked.forecastRealized, false);
  assert.deepEqual(blocked.eliminated, []);
  assert.equal(ledger.remaining().length, 3);
});

test('pre-action predictions cannot be changed retroactively or overwritten by a second return', () => {
  const ledger = new GoalHypothesisLedger(alternatives);
  const expected = { ...actorPlacement };
  const forecast = ledger.freezeTrial({ id: 'immutable', beforeRef: 'before', expectedFacts: expected });
  expected.all_destinations_have_cargo = true;
  assert.equal(forecast.expectedFacts.all_destinations_have_cargo, false);
  assert.throws(() => { (forecast.predictions as { verdict: string }[])[0]!.verdict = 'rejected'; }, TypeError);
  assert.throws(() => ledger.freezeTrial({ id: 'immutable', beforeRef: 'changed', expectedFacts: {} }));
  const returned = { trialId: 'immutable', returnRef: 'after', observedFacts: actorPlacement,
    officialVerdict: 'rejected' as const, materialPlacement: true };
  assert.deepEqual(ledger.record(returned), ledger.record(returned));
  assert.throws(() => ledger.record({ ...returned, officialVerdict: 'accepted' }));
  ledger.freezeTrial({ id: 'alias', beforeRef: 'another', expectedFacts: actorPlacement });
  assert.throws(() => ledger.record({ ...returned, trialId: 'alias' }));
});

test('all alternatives refuted means model failure and unknown, never vacuous success', () => {
  const ledger = new GoalHypothesisLedger([alternatives[0]!]);
  trial(ledger, 'counterexample', actorPlacement, 'rejected');
  assert.equal(ledger.predict(actorPlacement).verdict, 'unknown');
  assert.equal(ledger.predict(actorPlacement).modelRefuted, true);
});

test('out-of-order frozen trials cannot resurrect hypotheses eliminated by another return', () => {
  const ledger = new GoalHypothesisLedger(alternatives);
  ledger.freezeTrial({ id: 'old', beforeRef: 'old-before', expectedFacts: actorPlacement });
  trial(ledger, 'first', actorPlacement, 'rejected');
  const late = ledger.record({ trialId: 'old', returnRef: 'old-after', observedFacts: actorPlacement,
    officialVerdict: 'rejected', materialPlacement: true });
  assert.deepEqual(late.eliminated, []);
  assert.deepEqual(late.remaining, ['cargo', 'cargo-and-control']);
});

test('invalid alternative languages and nonfinite public facts fail at the boundary', () => {
  assert.throws(() => new GoalHypothesisLedger([]));
  assert.throws(() => new GoalHypothesisLedger([alternatives[0]!, alternatives[0]!]));
  assert.throws(() => new GoalHypothesisLedger([{ id: 'empty', clauses: [] }]));
  const ledger = new GoalHypothesisLedger(alternatives);
  assert.throws(() => ledger.predict({ resource: NaN }));
  assert.throws(() => ledger.record({ trialId: 'not-frozen', returnRef: 'r', observedFacts: {},
    officialVerdict: 'accepted', materialPlacement: true }));
});
