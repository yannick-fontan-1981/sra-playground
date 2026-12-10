/** Preserve three complete local F reviews and add 106 explicitly sampled remote F reviews.
 * Run after compile-sic-f-sampled-reviews.mjs:
 * node scripts/compile-sic-f-quality-union.mjs
 * Inputs and the exact previous progress report are committed next to the resulting reports.
 * No replay, source wording or channel admission is changed by this diagnostic compiler.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { buildNativeQualityUpdate } from './sic-explainability-native-update.mjs';
import { buildQualityProgress, progressMarkdown } from './sic-explainability-progress.mjs';

const folder = 'docs/diagnostics/sic-choice-rationale-109';
const prefix = join(folder, 'candidate-f-explainability');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = path => JSON.parse(path.endsWith('.gz') ? gunzipSync(readFileSync(path)) : readFileSync(path));
const previousPath = join(folder, 'candidate-f-three-complete-progress.json');
const previous = read(previousPath);
assert.equal(previous.current.candidate, 'F');
assert.equal(previous.current.reviewedGames, 3);
const sampledPath = join(folder, 'candidate-f-sampled-quality-corpus.json.gz');
const sampled = read(sampledPath);
const sampledReviewPath = join(folder, 'candidate-f-sampled-quality-review.json');
const sampledReview = read(sampledReviewPath);
const localPath = join(folder, 'candidate-f-local-three-quality-corpus.json.gz');
const local = read(localPath);
const localReviewPaths = ['ft09-f-native-quality-review.json', 'candidate-f-spor-explainability-review.json',
  'candidate-f-esct-native-quality-review.json'].map(name => join(folder, name));
const preservedOpenQuestions = {
  FT09: ['Which local requirements exclude the remaining colors at A48, A60 and A67?',
    'Which visible motif and actually missing effect explain A65, A73, A74 and A75 without implying a nonexistent neighbor?'],
  SPOR: ['Which prior return changes the hypothesis at a retest, rather than merely repeating the remaining plan?',
    'Where are the temporary response at A5, the main changes at A8/A10 and the still-uncertain transfers at A31/A48?'],
  ESCT: ['Does the rival lead the marked piece at the shared passage, and what measured timing justifies closing it?',
    'When a piece covers an intervention square, is its hold confirmed or still uncertain?',
    'What physical evidence closes the initial and final non-route decisions beyond official completion?'],
};
const games = structuredClone(sampledReview.games), inputs = [sampledPath, sampledReviewPath, localPath, previousPath];
for (const path of localReviewPaths) {
  const source = read(path); assert.equal(source.sourceSha, sampled.sourceSha);
  inputs.push(path);
  for (const [code, review] of Object.entries(source.games)) {
    assert.ok(!games[code]); assert.equal(review.reviewExtent, 'complete');
    assert.equal(review.sampleSha256, previous.perGame[code].candidateF.sampleSha256);
    games[code] = { ...structuredClone(review),
      limitations: Array.isArray(review.limitations) ? review.limitations.join(' ') : review.limitations,
      questionsRemaining: review.questionsRemaining ?? review.unansweredQuestions ?? preservedOpenQuestions[code],
      recoveredReview: { document: path,
      sha256: hash(readFileSync(path)), reviewer: source.reviewer, reviewDate: source.reviewDate } };
  }
}
assert.equal(sampled.games.length, 106);
assert.equal(local.games.length, 3);
assert.equal(sampled.sourceSha, local.sourceSha);
assert.equal(sampled.sourceSha, '4f9d2632957dfafcb9752a870435ca91d6ac4bc4');
assert.equal(sampled.runId, 48395000648);
assert.equal(Object.keys(games).length, 109);
const localProofs = structuredClone(local.nativeProofs);
for (const proof of localProofs) {
  proof.kind = 'clean_local_native_replay';
  proof.receiptPath = join(folder, basename(proof.receiptPath));
  proof.proofPath = join(folder, basename(proof.proofPath));
}
const localGames = structuredClone(local.games);
for (const game of localGames) game.index.path = join(folder, basename(game.index.path));
const corpus = { schema: 'sic.explainability-quality-corpus.v1', candidate: 'F', sourceSha: sampled.sourceSha,
  runId: null, associatedCampaignRunId: sampled.runId,
  sourceScope: 'Mixed native origins at one frozen source: 106 sampled GitHub Actions F trajectories from run 48395000648 and three completely read clean local F trajectories. Per-game proof and receipt retain their origin. This is not a complete editorial review of 109 games.',
  rubric: sampled.rubric, inputs: inputs.map(path => ({ path, sha256: hash(readFileSync(path)) })),
  nativeProofs: [...sampled.nativeProofs, ...localProofs].sort((a,b) => a.game.localeCompare(b.game)),
  games: [...sampled.games, ...localGames].sort((a,b) => a.code.localeCompare(b.code)) };
const review = { schema: 'sic.explainability-quality-review.v1', candidate: 'F', sourceSha: corpus.sourceSha,
  runId: null, associatedCampaignRunId: sampled.runId, reviewer: 'Named per-game reviewers and preserved complete local F reviews',
  reviewDate: '2026-12-09',
  reviewMethod: 'Read exact old/composed Why, Check and Observed separately. Preserve three complete local reviews and nine earlier sampled F reviews with their hashes. Add only explicitly named sampled operations from three independent reading lots and the initial twenty-game lot. All five recoveries are included. No scores are inferred from victory and no channel is admitted.',
  noteQualityScope: '109 games have source-bound F editorial ratings: three complete local trajectories (314 operations) and 106 remote sampled trajectories (320 operations, including 5 recoveries). Total 634 operations read. The sampled games do not have a complete level-by-level narrative review; whole-replay decisive coverage is a separate mechanical axis.',
  progressNote: 'Les 109 jeux ont désormais une vraie revue native F : FT09, SPOR et ESCT gardent leurs trois revues intégrales locales (75, 121 et 118 opérations), et les 106 autres ont une revue par échantillons (320 opérations, dont les cinq récupérations). Cela représente 634 opérations effectivement relues, dont 629 actions et cinq récupérations. Les 106 notes par échantillons restent provisoires et ne valident pas l’enchaînement intégral de leurs niveaux. Les scores des trois revues intégrales restent FT09 4,4/5, SPOR 3,8/5 et ESCT 3,3/5. Leurs reçus locaux ne deviennent pas des reçus du run distant 48395000648.',
  inputs: inputs.map(path => ({ path, sha256: hash(readFileSync(path)) })), games };
const receiptDocuments = corpus.nativeProofs.map(proof => ({ code: proof.game, path: proof.receiptPath,
  bytes: readFileSync(proof.receiptPath) }));
const update = buildNativeQualityUpdate(corpus, review, { candidate: 'F', previous, receiptDocuments });
for (const code of ['FT09', 'SPOR', 'ESCT']) {
  const old = previous.perGame[code].candidateF, current = update.ratings.perGame[code];
  for (const key of ['score', 'dimensions', 'calculation', 'reviewCoverage', 'limitations', 'channelReview', 'sampleSha256', 'reviewedSamples'])
    assert.deepEqual(current[key], old[key], `${code}: preserve the acquired complete review exactly (${key})`);
}
const historical = read('public/sic-explainability-ratings-summary.json');
const progress = buildQualityProgress(historical, update, previous);
assert.deepEqual(progress.current.reviewScope, { completeGames: 3, sampledGames: 106, reviewedOperations: 634 });
for (const [code, row] of Object.entries(progress.perGame)) {
  assert.deepEqual(row.historicalC, previous.perGame[code].historicalC);
  assert.deepEqual(row.candidateE, previous.perGame[code].candidateE);
  assert.equal(row.candidateF.runId, ['FT09', 'SPOR', 'ESCT'].includes(code) ? null : 48395000648);
}
const sampledRecoveries = Object.values(games).flatMap(game => game.reviewedSamples).filter(id => !id.includes(':action:'));
assert.equal(sampledRecoveries.length, 5);
writeFileSync(prefix + '-corpus.json.gz', gzipSync(JSON.stringify(corpus, null, 2) + '\n', { level: 9 }));
writeFileSync(prefix + '-review.json', JSON.stringify(review, null, 2) + '\n');
writeFileSync(prefix + '-update.json', JSON.stringify(update, null, 2) + '\n');
writeFileSync('public/sic-explainability-progress.json', JSON.stringify(progress, null, 2) + '\n');
const report = progressMarkdown(progress).replace('## Reprise et provenance',
  '## Comparaisons exactes et limites communes\n\n'
  + 'Les [320 comparaisons avant/après échantillonnées](candidate-f-sampled-quality-review.md) publient l’ancien et le nouveau texte anglais des trois champs sur les mêmes opérations, leurs ancrages et leurs questions ouvertes. Les trois revues intégrales conservent leurs propres preuves et comparaisons liées dans leurs sections.\n\n'
  + 'Les lacunes communes restent les attentes absentes, les résultats réduits aux pixels ou au score officiel, les repères visuels perdus et la répétition d’un plan complet pendant ses étapes préparatoires. Les réinitialisations sont relues séparément et conservent leurs limites de recherche, la restauration observée et les connaissances gardées. Cette lecture n’accorde aucun champ blanc.\n\n'
  + 'Les corrections postérieures de FT09, SPOR et ESCT et leurs nouveaux rejeux sont des preuves séparées, sur leur propre SHA. Elles ne changent pas rétroactivement ces notes F.\n\n## Reprise et provenance');
writeFileSync(prefix + '.md', report);
console.log(JSON.stringify({ sourceSha: corpus.sourceSha, meanScore: progress.current.meanScore,
  ...progress.current.reviewScope, recoveriesRead: sampledRecoveries, fullScores: Object.fromEntries(['FT09','SPOR','ESCT']
    .map(code => [code, progress.perGame[code].candidateF.score])), sourceKinds: { local: 3, remote: 106 } }));
