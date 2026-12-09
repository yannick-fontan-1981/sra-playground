import test from 'node:test';
import assert from 'node:assert/strict';
import { addActionAudit, baselineLotSource, compareTrajectories, countKeys, selectReceiptDirectory, simultaneousLots } from './sic-choice-rationale-campaign-report.mjs';

test('a missing receipt cannot become a zero-gap result, and attempts are selected before reading their verdicts', () => {
  assert.throws(() => selectReceiptDirectory([], 'lot-', 1), /Missing receipt/);
  assert.equal(selectReceiptDirectory(['lot-1', 'lot-2', 'lot-3', 'lot-junk'], 'lot-', 2), 'lot-2');
});

test('a repaired baseline uses declared instrumentation per lot without falling back to a successful older attempt', () => {
  const original = { sourceSha: 'old-audit' };
  const repaired = { sourceSha: 'streaming-audit', replayLots: ['04', '06', '12', '21'],
    retainedBaseline: { campaignSha: original.sourceSha, attempt: 1 } };
  assert.equal(baselineLotSource(repaired, original, '04'), repaired);
  assert.equal(baselineLotSource(repaired, original, '07'), original);
  assert.throws(() => baselineLotSource(repaired, null, '07'), /missing declared/);
  assert.throws(() => baselineLotSource(repaired, { sourceSha: 'different-audit' }, '07'), /retained instrumentation/);
  assert.throws(() => baselineLotSource(repaired, { ...original, replayLots: ['04'] }, '07'), /did not execute/);
  assert.throws(() => selectReceiptDirectory(['lot-04-old-audit-attempt-1'], 'lot-04-streaming-audit-attempt-', 1), /Missing receipt/);
});

test('an action with a listed gap cannot be counted as qualified', () => {
  const counts = Object.fromEntries(countKeys.map(key => [key, 0]));
  assert.throws(() => addActionAudit(counts, { kind: 'action', audit: { qualified: true, status: 'qualified',
    reasons: ['source_choice_not_retained'] } }), /listed gap/);
  assert.throws(() => addActionAudit(counts, { kind: 'action' }), /explicit audit verdict/);
  addActionAudit(counts, { kind: 'action', audit: { qualified: false, status: 'gap', reasons: ['missing_why'], missingWhy: true } });
  assert.equal(counts.actions, 1); assert.equal(counts.missingWhy, 1); assert.equal(counts.gaps, 1); assert.equal(counts.qualified, 0);
});

const trajectory = actions => ({ run: { levels: 1, reason: 'target_levels_completed', levelStats: [] },
  details: { actions, recoveries: [] } });
const action = (sequence, commandHash, returnHash) => ({ sequence, level: 1, command: { id: Number(commandHash) }, commandHash, returnHash });

test('same victory with a changed command is reported as a trajectory change', () => {
  const comparison = compareTrajectories(trajectory([action(1, '1', 'a')]), trajectory([action(1, '2', 'a')]));
  assert.equal(comparison.comparable, true); assert.equal(comparison.officialResultChanged, false);
  assert.equal(comparison.commandsChanged, true); assert.equal(comparison.returnsChanged, false);
  assert.equal(comparison.firstCommandDifference.index, 1); assert.equal(comparison.trajectoryUnchanged, false);
});

test('same commands with a changed public return remain a behavior difference', () => {
  const comparison = compareTrajectories(trajectory([action(1, '1', 'a')]), trajectory([action(1, '1', 'b')]));
  assert.equal(comparison.commandsChanged, false); assert.equal(comparison.returnsChanged, true);
  assert.equal(comparison.trajectoryUnchanged, false);
});

test('an absent public return cannot prove unchanged behavior', () => {
  const comparison = compareTrajectories(trajectory([action(1, '1', null)]), trajectory([action(1, '1', null)]));
  assert.equal(comparison.comparable, false); assert.equal(comparison.trajectoryUnchanged, false);
  assert.equal(compareTrajectories(null, trajectory([])).comparable, false);
});

test('peak concurrency counts overlap and treats touching boundaries as serial', () => {
  assert.equal(simultaneousLots([{ start: 0, end: 10 }, { start: 10, end: 20 }]), 1);
  assert.equal(simultaneousLots([{ start: 0, end: 10 }, { start: 4, end: 20 }]), 2);
});
