/** Compile explicitly written native reviews; never infer editorial scores.
 * node scripts/sic-explainability-native-update.mjs CORPUS_GZ REVIEW_JSON OUT_UPDATE
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { compileQualityRatings } from './sic-explainability-rating.mjs';

const [corpusPath, reviewPath, outputPath] = process.argv.slice(2);
if (!corpusPath || !reviewPath || !outputPath) throw new Error('Expected CORPUS_GZ REVIEW_JSON OUT_UPDATE');
const corpus = JSON.parse(gunzipSync(readFileSync(corpusPath))), review = JSON.parse(readFileSync(reviewPath, 'utf8'));
const ratings = compileQualityRatings(corpus, review), nativeReceipts = [];
for (const [code, row] of Object.entries(ratings.perGame)) {
  row.channelReview = review.games[code].channelReview;
  assert.ok(row.channelReview && ['reason', 'expectation', 'result'].every(name => row.channelReview[name]?.finding));
  const path = `docs/diagnostics/sic-choice-rationale-109/candidate-e-${code.toLowerCase()}-native-quality-receipt.json`;
  const bytes = readFileSync(path), receipt = JSON.parse(bytes);
  assert.equal(receipt.sourceSha, corpus.sourceSha); assert.equal(receipt.sourceDirty, false);
  assert.equal(receipt.code, code); assert.equal(receipt.actions, row.reviewCoverage.totalOperations);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  assert.equal(sha256, corpus.nativeProofs.find(proof => proof.game === code)?.receiptSha256);
  nativeReceipts.push({ path, sha256, sourceSha: corpus.sourceSha, sourceDirty: false, games: [code], kind: 'clean_local_native_replay' });
}
ratings.noteQualityScope = 'Editorial review of all composed candidate wording on two clean local native E trajectories; 18 absent expectations are retained. This is not semantic admission, remote-campaign aggregation or migration completion.';
const update = { schema: 'sic.explainability-candidate-update.v1', candidate: 'E', sourceSha: corpus.sourceSha, nativeReceipts, ratings,
  note: 'Deux notes E sont maintenant liées à leurs reçus natifs locaux propres : FT09 75/75 opérations, SPOR 121/121. Les 107 autres jeux restent sans note E et conservent leur note C explicitement historique. Les sept Why FT09 insuffisants (5/12/13/26/27/28/29), les six résultats FT09 de fin de niveau appauvris, les 18 attentes SPOR manquantes et ses résultats génériques restent des lacunes. Aucune moyenne ne permet leur admission. Ces reçus locaux ne sont pas rebaptisés résultats de la campagne distante E.' };
writeFileSync(outputPath, JSON.stringify(update, null, 2) + '\n');
console.log(JSON.stringify({ sourceSha: corpus.sourceSha, scores: Object.fromEntries(Object.entries(ratings.perGame).map(([code, row]) => [code, row.score])) }));
