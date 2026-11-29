import assert from 'node:assert/strict';
import test from 'node:test';
import { activeGoalChallenges, activeKnowledgeWithoutReturn, compareActiveCase, firstActiveAcquisition,
  predictActiveGoalTransfer } from '../scripts/sic-active-campaign.mjs';
import { createActiveWorld, generateActiveCases, publicSpec } from '../scripts/sic-active-lab.mjs';
import { runActiveEpisode } from '../scripts/sic-active-agent.mjs';

test('a rejected complete placement revises the goal, then predicts accepted and rejected new arrangements before CHECK', () => {
  const spec = generateActiveCases({ perFamily: 1 }).cases.find(spec => spec.family === 'F7');
  const { row, evidence } = compareActiveCase(spec);
  assert.equal(row.active.valid, true);
  assert.equal(row.fixedOrder.valid, true);
  assert.equal(evidence.arms.active.trace.receipts[0].action.kind, 'check');
  assert.equal(evidence.arms.active.trace.receipts[0].after.materialPlacement, true);
  assert.equal(evidence.arms.active.trace.receipts[0].after.officialVerdict, 'rejected');
  assert.ok(evidence.arms.active.trace.goalRevisions[0].eliminated.length);
  assert.ok(row.goalTransfer.acceptedPredictions > 0);
  assert.ok(row.goalTransfer.rejectedPredictions > 0);
  assert.equal(row.goalTransfer.incorrect, 0);
  for (const challenge of evidence.goalTransfers) {
    assert.equal(challenge.receipt.before.ref, challenge.prediction.beforeRef);
    assert.equal(challenge.receipt.action.kind, 'check');
    assert.ok(challenge.predictionDigest);
  }
});

test('new-state prediction abstains when source-accessible states could not identify the remote goal condition', () => {
  const spec = generateActiveCases({ perFamily: 1 }).cases.find(spec => spec.family === 'F8');
  const world = createActiveWorld(spec), trace = runActiveEpisode(publicSpec(spec), action => world.step(action));
  const outcomes = activeGoalChallenges(spec).map(challenge => predictActiveGoalTransfer(challenge, trace));
  assert.ok(outcomes.some(outcome => outcome.abstained));
  assert.ok(outcomes.some(outcome => outcome.correct && outcome.prediction.verdict === 'accepted'));
  assert.ok(outcomes.every(outcome => outcome.valid));
});

test('single-node withdrawal removes every dependent command endpoint from the first acquisition capsule', () => {
  const spec = generateActiveCases({ perFamily: 1 }).cases[0];
  const world = createActiveWorld(spec), trace = runActiveEpisode(publicSpec(spec), action => world.step(action));
  const capsule = firstActiveAcquisition(publicSpec(spec), trace);
  const selected = capsule.trace.claims.find(claim => claim.compatible.length === 1);
  assert.ok(selected);
  const without = activeKnowledgeWithoutReturn(publicSpec(spec), capsule.trace, selected.afterRef);
  assert.ok(Object.values(without.evidenceByCommand).every(refs => !refs.includes(selected.afterRef)));
  assert.ok(without.modelsByCommand[selected.command].length >= capsule.learned.modelsByCommand[selected.command].length);
  assert.ok(capsule.trace.claims.length < trace.claims.length, 'later plan uses must not silently replace the withdrawn early proof');
});
