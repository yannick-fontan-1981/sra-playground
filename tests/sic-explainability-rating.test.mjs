import assert from 'node:assert/strict';
import test from 'node:test';
import { compileQualityRatings, selectDecisiveMoments } from '../scripts/sic-explainability-rating.mjs';

const sample = { id: 'DEMO:L1:action:1', level: 1, sequence: 1, kind: 'action',
  texts: { reason: 'The bridge is absent, so the carrier must approach the support first.', expectation: 'Check whether the support can be reached.', result: 'The carrier reached the support.' }, locations: {} };
const corpus = () => ({ sourceSha: 'a'.repeat(40), runId: 7, rubric: 'rubric.md', games: [{ code: 'DEMO', sampleSha256: 'b'.repeat(64),
  operations: 3, actions: 3, recoveries: 0, samples: [sample], sampledVariants: 1, observedVariants: 2,
  targetLevels: 1, completedLevels: 1, historicalMigration: { allThreeQualified: 0, denominator: 3, allThreeQualifiedPercent: 0 },
  dynamicDecisiveCoverage: { numerator: 2, denominator: 3, score: 3.3 } }] });
const review = () => ({ schema: 'sic.explainability-quality-review.v1', sourceSha: 'a'.repeat(40), reviewer: 'test', reviewDate: '2026-12-09',
  games: { DEMO: { sampleSha256: 'b'.repeat(64), reviewExtent: 'sample', reviewedSamples: [sample.id], limitations: 'Partial sample.',
    dimensions: { clarity: { score: 4, reason: 'The prerequisite and next action are understandable.' }, fidelity: { score: 3, reason: 'The sampled premise is retained; other branches remain unreviewed.' },
      continuity: { score: 3, reason: 'The observed preparation and next step are linked.' }, evidence: { score: 2, reason: 'Evidence is retained but channel review is incomplete.' } } } } });

test('quality is not multiplied by migration, and an unchanged sentence does not acquire full-review status', () => {
  const c = corpus(), r = review(), zeroMigration = compileQualityRatings(c, r);
  c.games[0].historicalMigration = { allThreeQualified: 3, denominator: 3, allThreeQualifiedPercent: 100 };
  const fullMigration = compileQualityRatings(c, r);
  assert.equal(zeroMigration.perGame.DEMO.score, 3.1);
  assert.equal(fullMigration.perGame.DEMO.score, 3.1);
  assert.equal(fullMigration.perGame.DEMO.provisional, true);
});

test('a review cannot be silently transferred to a different source or changed wording', () => {
  const c = corpus(), r = review();
  r.sourceSha = 'c'.repeat(40);
  assert.throws(() => compileQualityRatings(c, r), /exact campaign source/);
  r.sourceSha = c.sourceSha;
  r.games.DEMO.sampleSha256 = 'd'.repeat(64);
  assert.throws(() => compileQualityRatings(c, r), /reviewed wording changed/);
});

test('missing dimensions, invented anchors and unsupported complete reviews fail closed', () => {
  let r = review(); delete r.games.DEMO.dimensions.evidence;
  assert.throws(() => compileQualityRatings(corpus(), r), /missing evidence/);
  r = review(); r.games.DEMO.reviewedSamples = ['DEMO:L8:action:999'];
  assert.throws(() => compileQualityRatings(corpus(), r), /unknown review anchor/);
  r = review(); r.games.DEMO.reviewExtent = 'complete';
  assert.throws(() => compileQualityRatings(corpus(), r), /partial samples/);
});

test('an unobserved level and recovery remain decisive gaps despite repeated ordinary actions', () => {
  const field = { structured: 'A composed clause.', category: 'prewritten' };
  const action = sequence => ({ game: 'DEMO', level: 1, sequence, kind: 'action', criterion: 'approach', clauseShapeSha256: 'same',
    fields: { reason: field, expectation: field, result: field }, choice: { facts: { support: true }, clause: {} }, knownCitedEvidence: ['before'] });
  const recovery = { ...action(3), kind: 'recovery', operation: 'reset', fields: { reason: field, expectation: { ...field, structured: null }, result: field } };
  const moments = selectDecisiveMoments([action(1), action(2), action(3), recovery], [{ level: 1, status: 'won' }, { level: 2, status: 'not_reached' }]);
  assert.equal(moments.length, 5);
  assert.equal(moments.filter(row => row.kind === 'unobserved').length, 2);
  assert.equal(moments.find(row => row.kind === 'recovery').hasDynamicTriplet, false);
  assert.ok(moments.every(row => !row.allChannelsQualified));
});
