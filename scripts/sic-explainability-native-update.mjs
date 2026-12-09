/** Compile explicit native quality judgments; no score or candidate is inferred.
 * node scripts/sic-explainability-native-update.mjs CORPUS_GZ REVIEW_JSON OUT_UPDATE
 *   --candidate F --previous PREVIOUS_PROGRESS.json [--receipts RECEIPT_MANIFEST.json]
 * A receipt manifest is { receipts: [{ code, path }] }; new corpora retain paths.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { compileQualityRatings } from './sic-explainability-rating.mjs';
const hash = value => createHash('sha256').update(Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');

export function buildNativeQualityUpdate(corpus, review, { candidate, previous, receiptDocuments }) {
  assert.match(candidate, /^[A-Z][A-Z0-9-]*$/); assert.notEqual(candidate, 'C', 'C is the historical baseline');
  if (candidate !== 'E') assert.ok(previous, 'A later candidate requires the explicit previous progress report');
  if (corpus.candidate) assert.equal(corpus.candidate, candidate, 'Corpus candidate must remain exact');
  if (previous) {
    assert.equal(previous.schema, 'sic.explainability-progress.v1');
    assert.notEqual(corpus.sourceSha, previous.historical.sourceSha, 'Historical C cannot be relabelled');
    for (const summary of [previous.current, ...(previous.reviewHistory ?? []).map(entry => entry.metadata.current)])
      if (summary.candidate !== candidate) assert.notEqual(corpus.sourceSha, summary.sourceSha,
        `Historical ${summary.candidate} cannot be relabelled as ${candidate}`);
  }
  const ratings = compileQualityRatings(corpus, review), nativeReceipts = [];
  assert.ok(Array.isArray(corpus.nativeProofs) && corpus.nativeProofs.length > 0, 'Native source proofs are required');
  for (const [code, row] of Object.entries(ratings.perGame)) {
    row.channelReview = structuredClone(review.games[code].channelReview);
    row.reviewExtent = review.games[code].reviewExtent;
    row.questionsRemaining = structuredClone(review.games[code].questionsRemaining ?? review.games[code].unansweredQuestions ?? []);
    assert.ok(row.channelReview && ['reason', 'expectation', 'result'].every(name => row.channelReview[name]?.finding),
      `${code}: three separately written channel findings are required`);
    const proof = corpus.nativeProofs.find(proof => proof.game === code);
    assert.ok(proof, `${code}: missing native proof`);
    assert.equal(proof.sourceSha, corpus.sourceSha);
    const document = receiptDocuments.find(document => document.code === code);
    assert.ok(document?.path && Buffer.isBuffer(document.bytes), `${code}: exact native receipt bytes and path are required`);
    const receipt = JSON.parse(document.bytes), sha256 = hash(document.bytes);
    assert.equal(receipt.sourceSha, corpus.sourceSha, `${code}: receipt must match the reviewed source`);
    assert.equal(receipt.sourceDirty, false, `${code}: a frozen native receipt is required`);
    assert.equal(receipt.code, code); assert.equal(receipt.actions + (receipt.rationaleAudit?.recoveryEvents ?? 0), row.reviewCoverage.totalOperations);
    assert.equal(sha256, proof.receiptSha256, `${code}: native receipt differs from the reviewed corpus`);
    if (proof.sourceTreeFingerprint) assert.equal(receipt.sourceTreeFingerprint, proof.sourceTreeFingerprint,
      `${code}: frozen native source fingerprint changed`);
    const kind = proof.kind ?? 'clean_local_native_replay';
    assert.ok(['clean_local_native_replay', 'github_actions_native_replay'].includes(kind), `${code}: explicit native receipt origin`);
    if (kind === 'github_actions_native_replay') {
      assert.ok(Number.isSafeInteger(proof.runId) && proof.runId > 0, `${code}: remote native run is required`);
      assert.equal(proof.runId, corpus.runId ?? corpus.associatedCampaignRunId, `${code}: native run must match the corpus`);
      assert.ok(Number.isSafeInteger(proof.artifact?.id) && proof.artifact.id > 0
        && typeof proof.artifact.name === 'string' && proof.artifact.name.length > 0
        && /^[0-9a-f]{64}$/.test(proof.artifact.sha256 ?? '')
        && typeof proof.receiptMember === 'string' && proof.receiptMember.length > 0,
      `${code}: verified remote archive and receipt member are required`);
    }
    row.nativeOrigin = { kind, runId: kind === 'github_actions_native_replay' ? proof.runId : null,
      receiptPath: document.path, receiptSha256: sha256 };
    nativeReceipts.push({ path: document.path, sha256, sourceSha: corpus.sourceSha, sourceDirty: false,
      games: [code], kind, ...(kind === 'github_actions_native_replay'
        ? { runId: proof.runId, artifact: structuredClone(proof.artifact), receiptMember: proof.receiptMember } : {}) });
  }
  ratings.noteQualityScope = review.noteQualityScope ?? `Editorial review of composed candidate ${candidate} wording on ${ratings.gameCount} source-bound native trajectories. Each receipt retains its local or GitHub Actions origin. Missing fields remain gaps. This does not certify admission or migration completion.`;
  return { schema: 'sic.explainability-candidate-update.v1', candidate, sourceSha: corpus.sourceSha,
    previousProgressSha256: hash(previous ?? null), nativeReceipts, nativeProofs: structuredClone(corpus.nativeProofs), ratings,
    note: review.progressNote ?? `Revues natives ${candidate} liées à leur source : ` + Object.entries(ratings.perGame)
      .map(([code, row]) => `${code} ${row.reviewCoverage.reviewedSamples}/${row.reviewCoverage.totalOperations} opérations`).join(', ')
      + '. Les autres jeux conservent leur dernière note native historique, sinon C. Les cinq axes, les limites, les reçus et les empreintes restent séparés du nombre de phrases admises.' };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [corpusPath, reviewPath, outputPath, ...arguments_] = process.argv.slice(2);
  assert.ok(corpusPath && reviewPath && outputPath, 'Expected CORPUS_GZ REVIEW_JSON OUT_UPDATE --candidate CANDIDATE --previous PREVIOUS_OR_NONE');
  const options = {};
  for (let index = 0; index < arguments_.length; index += 2) {
    const key = arguments_[index], value = arguments_[index + 1];
    assert.ok(['--candidate', '--previous', '--receipts'].includes(key) && value, 'Unknown or incomplete option: ' + key);
    options[key.slice(2)] = value;
  }
  assert.ok(options.candidate && options.previous, 'Candidate and previous report must be explicit');
  const corpus = JSON.parse(corpusPath.endsWith('.gz') ? gunzipSync(readFileSync(corpusPath)) : readFileSync(corpusPath));
  const review = JSON.parse(readFileSync(reviewPath, 'utf8'));
  const previous = options.previous === 'none' ? null : JSON.parse(readFileSync(options.previous, 'utf8'));
  const locations = options.receipts ? JSON.parse(readFileSync(options.receipts, 'utf8')).receipts
    : corpus.nativeProofs.map(proof => ({ code: proof.game, path: proof.receiptPath }));
  assert.ok(locations.every(location => location.path), 'Legacy corpora require an explicit --receipts manifest; no candidate path is guessed');
  const receiptDocuments = locations.map(location => ({ ...location, bytes: readFileSync(location.path) }));
  const update = buildNativeQualityUpdate(corpus, review, { candidate: options.candidate, previous, receiptDocuments });
  writeFileSync(outputPath, JSON.stringify(update, null, 2) + '\n');
  console.log(JSON.stringify({ candidate: update.candidate, sourceSha: corpus.sourceSha,
    scores: Object.fromEntries(Object.entries(update.ratings.perGame).map(([code, row]) => [code, row.score])) }));
}
