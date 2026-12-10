import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addActionAudit, assessCampaignQualification, baselineLotSource, compareTrajectories, countKeys, readExplanationChannelsReview, selectReceiptDirectory, simultaneousLots } from './sic-choice-rationale-campaign-report.mjs';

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

const trajectory = actions => ({ run: { levels: 1, target: 1, status: 'stopped', reason: 'target_levels_completed',
  levelStats: [{ level: 1, won: true, actions: actions.length, prefixHash: 'same-prefix' }] },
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

test('unchanged commands do not hide a changed official result or route prefix at one level', () => {
  const before = trajectory([action(1, '1', 'a')]);
  const after = structuredClone(before);
  after.run.levelStats[0].won = false;
  let comparison = compareTrajectories(before, after);
  assert.equal(comparison.officialResultChanged, true);
  assert.equal(comparison.levelResultsChanged, true);
  assert.equal(comparison.firstLevelDifference.after.level, 1);
  assert.equal(comparison.trajectoryUnchanged, false);
  after.run.levelStats[0].won = true;
  after.run.levelStats[0].prefixHash = 'different-prefix';
  comparison = compareTrajectories(before, after);
  assert.equal(comparison.officialResultChanged, false);
  assert.equal(comparison.levelPrefixesChanged, true);
  assert.equal(comparison.trajectoryUnchanged, false);
  after.run.levelStats[0].prefixHash = null;
  assert.equal(compareTrajectories(before, after).comparable, false);
  after.run.levelStats = [];
  assert.equal(compareTrajectories(before, after).missingLevelPrefix, true);
});

test('a reset at the same action must retain the same public state before and after recovery', () => {
  const before = trajectory([action(1, '1', 'a')]);
  before.details.recoveries.push({ operation: 'reset', sequence: 1, level: 1, beforeHash: 'blocked', returnHash: 'initial' });
  const after = structuredClone(before);
  assert.equal(compareTrajectories(before, after).trajectoryUnchanged, true);
  after.details.recoveries[0].returnHash = 'different-initial';
  let comparison = compareTrajectories(before, after);
  assert.equal(comparison.recoveryChanged, true);
  assert.equal(comparison.firstRecoveryDifference.after.sequence, 1);
  assert.equal(comparison.trajectoryUnchanged, false);
  after.details.recoveries[0].returnHash = null;
  comparison = compareTrajectories(before, after);
  assert.equal(comparison.missingRecoveryReturn, true);
  assert.equal(comparison.comparable, false);
});

test('an action with the same command and return is still attached to its chronological level and sequence', () => {
  const before = trajectory([action(1, '1', 'a'), action(2, '2', 'b')]);
  const after = structuredClone(before);
  after.details.actions[0].level = 2;
  after.details.actions[1].sequence = 3;
  const comparison = compareTrajectories(before, after);
  assert.equal(comparison.commandsChanged, false);
  assert.equal(comparison.returnsChanged, false);
  assert.equal(comparison.firstActionPositionDifference.index, 1);
  assert.equal(comparison.trajectoryUnchanged, false);
});

function completeCampaign() {
  const games = Array.from({ length: 109 }, (_, index) => {
    const target = index < 54 ? 7 : 6;
    const result = { observed: true, officialLevelsCompleted: target,
      levels: Array.from({ length: target }, (_, level) => ({ level: level + 1, status: 'won' })) };
    return { code: `FIXTURE-${index}`, target, baseline: structuredClone(result), candidate: structuredClone(result),
      comparison: { comparable: true, trajectoryUnchanged: true } };
  });
  const observed = { ...Object.fromEntries(countKeys.map(key => [key, 0])), actions: 708, qualified: 708 };
  const total = { coverageComplete: true, verifiedGames: 109, missingGames: 0, officialCompletedLevels: 708,
    reachedLevels: 708, unreachedLevels: 0, fullTimelineMissingGames: [], projectionErrors: 0,
    observed, recoveryEvents: 5, recoveryGaps: 0, qualifiedRecoveries: 5 };
  const sourceSha = 'a'.repeat(40), proofIndexSha256 = 'b'.repeat(64), registrySha256 = 'c'.repeat(64);
  return { sourceSha, expectedGames: 109, expectedLevels: 708, games, integrity: [],
    validation: { continuity: 'success', explanationChannels: { verified: true, proofIndexSha256, registrySha256 } },
    explanationChannels: { schema: 'sic.explanation-channels-review.v1', sourceSha, actions: 708, recoveries: 5, operations: 713,
      proofIndexSha256, registrySha256, channels: Object.fromEntries(['reason', 'expectation', 'result'].map(channel =>
        [channel, { composed_qualified: 713, prewritten: 0, absent: 0 }])) },
    totals: { baseline: { ...structuredClone(total), observed: { ...observed, qualified: 0, gaps: 708, unreviewed: 708 } },
      candidate: structuredClone(total) } };
}

test('complete candidate qualification permits an unqualified historical baseline, never missing proof of its route', () => {
  const report = completeCampaign();
  assert.deepEqual(assessCampaignQualification(report), { qualified: true, gaps: [] });
  report.totals.baseline.coverageComplete = false;
  report.totals.baseline.verifiedGames = 108;
  const result = assessCampaignQualification(report);
  assert.equal(result.qualified, false);
  assert.ok(result.gaps.some(gap => gap.gate === 'baseline_receipt_coverage'));
});

test('zero explanation gaps never waive incomplete levels, trajectory differences, continuity, projection or receipt failures', () => {
  const cases = [
    ['candidate_level_results', report => { report.games[0].candidate.levels[6].status = 'not_reached'; }],
    ['baseline_level_results', report => { report.totals.baseline.officialCompletedLevels = 707; }],
    ['trajectory_changed', report => { report.games[0].comparison.trajectoryUnchanged = false; }],
    ['trajectory_incomparable', report => { report.games[0].comparison.comparable = false; }],
    ['continuity_not_verified', report => { report.validation.continuity = 'failure'; }],
    ['continuity_not_verified', report => { report.validation.continuity = 'not_in_this_aggregation'; }],
    ['candidate_projection_errors', report => { report.totals.candidate.projectionErrors = 1; }],
    ['baseline_projection_errors', report => { report.totals.baseline.projectionErrors = 1; }],
    ['receipt_integrity', report => { report.integrity.push({ lot: '26', side: 'baseline', problem: 'digest mismatch' }); }],
    ['candidate_timeline_incomplete', report => { report.totals.candidate.fullTimelineMissingGames.push('FIXTURE-0'); }],
    ['candidate_recovery_qualification', report => { report.totals.candidate.qualifiedRecoveries = 4; }],
    ['candidate_action_qualification', report => { report.totals.candidate.observed.unreviewed = 1; }],
    ['frozen_cohort_incomplete', report => { report.games[1].code = report.games[0].code; }],
    ['channel_qualification_not_verified', report => { delete report.explanationChannels; }],
    ['channel_qualification_not_verified', report => { report.validation.explanationChannels.verified = false; }],
    ['channel_qualification_provenance', report => { report.explanationChannels.sourceSha = 'd'.repeat(40); }],
    ['channel_qualification_provenance', report => { report.explanationChannels.registrySha256 = 'e'.repeat(64); }],
    ['channel_qualification_coverage', report => { report.explanationChannels.recoveries = 0; }],
    ['channel_expectation_coverage', report => { report.explanationChannels.channels.expectation.composed_qualified = 708; }],
    ['channel_result_qualification', report => { report.explanationChannels.channels.result = { composed_qualified: 708, prewritten: 0, absent: 5 }; }],
    ['channel_reason_qualification', report => { report.explanationChannels.channels.reason = { composed_qualified: 712, prewritten: 1, absent: 0 }; }],
    ['channel_expectation_qualification', report => { report.explanationChannels.channels.expectation.structured_qualification_pending = 1; }],
  ];
  for (const [gate, change] of cases) {
    const report = completeCampaign(); change(report);
    const result = assessCampaignQualification(report);
    assert.equal(result.qualified, false, gate);
    assert.ok(result.gaps.some(gap => gap.gate === gate), gate);
  }
});

test('independent channel declarations cannot survive missing, changed or foreign proof and registry files', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'sic-channel-review-'));
  try {
    assert.equal((await readExplanationChannelsReview(directory)).validation.verified, false);
    const sourceSha = 'a'.repeat(40), digest = text => createHash('sha256').update(text).digest('hex');
    const channels = Object.fromEntries(['reason', 'expectation', 'result'].map(channel =>
      [channel, { composed_qualified: 0, prewritten: 0, absent: 0 }]));
    const proof = JSON.stringify({ sourceSha, counts: { actions: 0, recoveries: 0 }, channels });
    const registry = JSON.stringify({ schema: 'sic.choice-reviewed-registry.v1', criteria: {} });
    const review = { schema: 'sic.explanation-channels-review.v1', sourceSha, actions: 0, recoveries: 0, operations: 0, channels,
      proofIndexSha256: digest(proof), registrySha256: digest(registry) };
    writeFileSync(join(directory, 'explanation-channels-review.json'), JSON.stringify(review));
    assert.equal((await readExplanationChannelsReview(directory)).validation.verified, false);
    writeFileSync(join(directory, 'explanation-channels-proof-index.json'), proof);
    writeFileSync(join(directory, 'explanation-channels-registry.json'), registry);
    assert.equal((await readExplanationChannelsReview(directory)).validation.verified, true);
    writeFileSync(join(directory, 'explanation-channels-review.json'), JSON.stringify({ ...review, actions: 1, operations: 1 }));
    assert.equal((await readExplanationChannelsReview(directory)).validation.verified, false);
    writeFileSync(join(directory, 'explanation-channels-review.json'), JSON.stringify(review));
    writeFileSync(join(directory, 'explanation-channels-registry.json'), registry + '\n');
    assert.equal((await readExplanationChannelsReview(directory)).validation.verified, false);
    writeFileSync(join(directory, 'explanation-channels-registry.json'), registry);
    const foreign = JSON.stringify({ sourceSha: 'f'.repeat(40), operations: [] });
    writeFileSync(join(directory, 'explanation-channels-proof-index.json'), foreign);
    writeFileSync(join(directory, 'explanation-channels-review.json'), JSON.stringify({ ...review, proofIndexSha256: digest(foreign) }));
    assert.equal((await readExplanationChannelsReview(directory)).validation.verified, false);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('peak concurrency counts overlap and treats touching boundaries as serial', () => {
  assert.equal(simultaneousLots([{ start: 0, end: 10 }, { start: 10, end: 20 }]), 1);
  assert.equal(simultaneousLots([{ start: 0, end: 10 }, { start: 4, end: 20 }]), 2);
});
