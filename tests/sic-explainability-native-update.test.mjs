import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { buildNativeQualityUpdate } from '../scripts/sic-explainability-native-update.mjs';
import { buildQualityProgress } from '../scripts/sic-explainability-progress.mjs';

const path = name => new URL('../docs/diagnostics/sic-choice-rationale-109/' + name, import.meta.url);
const corpus = JSON.parse(gunzipSync(readFileSync(path('candidate-e-explainability-corpus.json.gz'))));
const review = JSON.parse(readFileSync(path('candidate-e-explainability-review.json'), 'utf8'));
const existing = JSON.parse(readFileSync(path('candidate-e-explainability-update.json'), 'utf8'));
const previous = JSON.parse(readFileSync(path('candidate-e-explainability-progress.json'), 'utf8'));
const historical = JSON.parse(readFileSync(new URL('../public/sic-explainability-ratings-summary.json', import.meta.url), 'utf8'));
const receipts = () => ['FT09', 'SPOR'].map(code => ({ code,
  path: 'docs/diagnostics/sic-choice-rationale-109/candidate-e-' + code.toLowerCase() + '-native-quality-receipt.json',
  bytes: readFileSync(path('candidate-e-' + code.toLowerCase() + '-native-quality-receipt.json')) }));

test('compiling the retained E evidence keeps its exact five-axis ratings, samples and native receipts', () => {
  const original = structuredClone(corpus);
  const update = buildNativeQualityUpdate(corpus, review, { candidate: 'E', previous, receiptDocuments: receipts() });
  assert.deepEqual(corpus, original);
  assert.equal(update.sourceSha, existing.sourceSha);
  assert.deepEqual(update.nativeReceipts, existing.nativeReceipts);
  assert.deepEqual(update.nativeProofs, corpus.nativeProofs);
  for (const code of ['FT09', 'SPOR']) for (const key of ['score', 'dimensions', 'sampleSha256', 'reviewCoverage', 'channelReview'])
    assert.deepEqual(update.ratings.perGame[code][key], existing.ratings.perGame[code][key], code + ':' + key);
  const progress = buildQualityProgress(historical, update, previous);
  assert.equal(progress.current.reviewedGames, 2);
  const alteredPrior = structuredClone(previous); alteredPrior.updateNote += ' Modified.';
  assert.throws(() => buildQualityProgress(historical, update, alteredPrior), /exact explicit previous report/);
});

test('native update refuses E relabelled as F, dirty receipts, altered receipt bytes and missing channel judgments', () => {
  assert.throws(() => buildNativeQualityUpdate(corpus, review, { candidate: 'F', previous, receiptDocuments: receipts() }), /E cannot be relabelled as F/);
  const dirty = receipts(), receipt = JSON.parse(dirty[0].bytes); receipt.sourceDirty = true;
  dirty[0].bytes = Buffer.from(JSON.stringify(receipt));
  assert.throws(() => buildNativeQualityUpdate(corpus, review, { candidate: 'E', previous, receiptDocuments: dirty }), /frozen native receipt/);
  const changed = receipts(); changed[0].bytes = Buffer.concat([changed[0].bytes, Buffer.from('\n')]);
  assert.throws(() => buildNativeQualityUpdate(corpus, review, { candidate: 'E', previous, receiptDocuments: changed }), /receipt differs from the reviewed corpus/);
  const noChannel = structuredClone(review); delete noChannel.games.FT09.channelReview.expectation;
  assert.throws(() => buildNativeQualityUpdate(corpus, noChannel, { candidate: 'E', previous, receiptDocuments: receipts() }), /three separately written channel findings/);
});

test('mixed native origins remain explicit and a remote receipt requires its matching run and archive', () => {
  const mixed = structuredClone(corpus);
  mixed.runId = null; mixed.associatedCampaignRunId = 42;
  Object.assign(mixed.nativeProofs[0], { kind: 'github_actions_native_replay', runId: 42,
    artifact: { id: 7, name: 'test-fixture-archive', sha256: 'a'.repeat(64) }, receiptMember: 'candidate.jsonl' });
  const update = buildNativeQualityUpdate(mixed, review, { candidate: 'E', previous, receiptDocuments: receipts() });
  assert.equal(update.nativeReceipts[0].kind, 'github_actions_native_replay');
  assert.equal(update.nativeReceipts[0].runId, 42);
  assert.equal(update.nativeReceipts[1].kind, 'clean_local_native_replay');
  assert.equal(update.nativeReceipts[1].runId, undefined);
  const progress = buildQualityProgress(historical, update, previous);
  assert.equal(progress.perGame.FT09.candidateE.runId, 42, 'remote origin belongs to this game');
  assert.equal(progress.perGame.SPOR.candidateE.runId, null, 'the associated campaign must not relabel a local replay');
  mixed.nativeProofs[0].runId = 43;
  assert.throws(() => buildNativeQualityUpdate(mixed, review, { candidate: 'E', previous, receiptDocuments: receipts() }), /run must match/);
  mixed.nativeProofs[0].runId = 42; delete mixed.nativeProofs[0].artifact.sha256;
  assert.throws(() => buildNativeQualityUpdate(mixed, review, { candidate: 'E', previous, receiptDocuments: receipts() }), /verified remote archive/);
});
