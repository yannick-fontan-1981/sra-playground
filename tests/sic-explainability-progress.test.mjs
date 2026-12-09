import assert from 'node:assert/strict';
import test from 'node:test';
import { buildQualityProgress, progressMarkdown } from '../scripts/sic-explainability-progress.mjs';

const axis = score => ({ score, reason: 'An explicit editorial judgment on retained wording.' });
const dimensions = { clarity: axis(3), fidelity: axis(4), continuity: axis(4), evidence: axis(4), decisiveCoverage: axis(5) };
const oldRating = () => ({ score: 2, maxScore: 5, provisional: true, dimensions,
  calculation: 'Historical calculation.', reviewCoverage: { reviewedSamples: 3, totalOperations: 12, sampledVariants: 2, observedVariants: 5 },
  limitations: 'Historical partial review.', detailUrl: 'https://example.test/c' });
const historical = () => ({ schema: 'sic.explainability-ratings-summary.v1', sourceSha: 'a'.repeat(40), runId: 7,
  gameCount: 2, meanScore: 2, calculation: 'Equal-weight five-axis mean.', reportUrl: 'https://example.test/c',
  perGame: { ALPHA: oldRating(), BETA: oldRating() } });
const pending = () => ({ schema: 'sic.explainability-candidate-update.v1', candidate: 'E', sourceSha: null,
  nativeReceipts: [], ratings: null, note: 'Waiting for a native replay.' });
const reviewed = () => ({ ...pending(), sourceSha: 'e'.repeat(40),
  nativeReceipts: [{ path: 'native.jsonl', sha256: 'b'.repeat(64), sourceSha: 'e'.repeat(40), sourceDirty: false, games: ['ALPHA'] }],
  ratings: { schema: 'sic.explainability-ratings.v1', sourceSha: 'e'.repeat(40), runId: null, gameCount: 1,
    corpusSha256: 'c'.repeat(64), reviewSha256: 'd'.repeat(64), reviewDate: '2026-12-09',
    perGame: { ALPHA: { score: 4, maxScore: 5, provisional: true, dimensions: structuredClone(dimensions),
      calculation: '(3 + 4 + 4 + 4 + 5) / 5 = 4', sampleSha256: 'f'.repeat(64), reviewedSamples: ['ALPHA:L1:action:1'],
      reviewCoverage: { reviewedSamples: 1, totalOperations: 12, sampledVariants: 1, observedVariants: 5 },
      limitations: 'Only one exact native operation has been reviewed.', historicalMigration: { allThreeQualifiedPercent: 0 } } } } });

test('all unreviewed E scores stay null; C quality is preserved as historical', () => {
  const original = historical(), before = structuredClone(original);
  const progress = buildQualityProgress(original, pending());
  assert.deepEqual(original, before);
  assert.equal(progress.current.reviewedGames, 0);
  assert.equal(progress.current.meanScore, null);
  assert.equal(progress.current.sourceSha, null);
  for (const [code, row] of Object.entries(progress.perGame)) {
    assert.deepEqual(row.historicalC, { ...original.perGame[code], sourceSha: original.sourceSha, runId: original.runId });
    assert.equal(row.candidateE.score, null);
    assert.equal(row.candidateE.sourceSha, null);
    assert.equal(row.candidateE.status, 'awaiting_native_review');
  }
  assert.match(progressMarkdown(progress), /non encore relu/);
});

test('a partial E rollout does not rebrand untouched games or compare unequal cohort means', () => {
  const progress = buildQualityProgress(historical(), reviewed());
  assert.equal(progress.current.reviewedGames, 1);
  assert.equal(progress.current.totalGames, 2);
  assert.equal(progress.current.meanScore, 4);
  assert.equal(progress.perGame.ALPHA.candidateE.score, 4);
  assert.equal(progress.perGame.BETA.candidateE.score, null);
  assert.equal(progress.perGame.ALPHA.historicalC.score, 2);
  assert.match(progress.current.meanScoreScope, /Not comparable/);
  assert.match(progressMarkdown(progress), /1 jeux relus seulement/);
});

test('source substitution, dirty replays and invented game coverage are refused', () => {
  let update = reviewed(); update.ratings.sourceSha = historical().sourceSha;
  assert.throws(() => buildQualityProgress(historical(), update), /cannot be relabelled/);
  update = reviewed(); update.nativeReceipts[0].sourceDirty = true;
  assert.throws(() => buildQualityProgress(historical(), update), /frozen native source/);
  update = reviewed(); update.nativeReceipts[0].sourceSha = 'f'.repeat(40);
  assert.throws(() => buildQualityProgress(historical(), update), /match the reviewed source/);
  update = reviewed(); update.nativeReceipts[0].games = ['BETA'];
  assert.throws(() => buildQualityProgress(historical(), update), /no native replay receipt/);
  update = reviewed(); update.nativeReceipts = [];
  assert.throws(() => buildQualityProgress(historical(), update), /need native replay receipts/);
});

test('migration cannot change the quality score, and incomplete reviews remain provisional', () => {
  const update = reviewed(), first = buildQualityProgress(historical(), update);
  update.ratings.perGame.ALPHA.historicalMigration.allThreeQualifiedPercent = 100;
  const second = buildQualityProgress(historical(), update);
  assert.equal(first.perGame.ALPHA.candidateE.score, second.perGame.ALPHA.candidateE.score);
  update.ratings.perGame.ALPHA.score = 5;
  assert.throws(() => buildQualityProgress(historical(), update), /equal-weight calculation/);
  update.ratings.perGame.ALPHA.score = 4;
  update.ratings.perGame.ALPHA.provisional = false;
  assert.throws(() => buildQualityProgress(historical(), update), /partial review stays provisional/);
});
