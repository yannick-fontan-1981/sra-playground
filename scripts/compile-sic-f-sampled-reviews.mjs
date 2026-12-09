/** Compile explicitly written sampled F judgments. Does not infer scores or admissions.
 * Usage: node scripts/compile-sic-f-sampled-reviews.mjs AUDIT_DIRECTORY NOTES_JSON [NOTES_JSON ...]
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { compileQualityRatings } from './sic-explainability-rating.mjs';
const [auditRoot, ...notePaths] = process.argv.slice(2);
assert.ok(auditRoot && notePaths.length);
const folder = 'docs/diagnostics/sic-choice-rationale-109';
const prefix = join(folder, 'candidate-f-sampled-quality');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const corpusBytes = readFileSync(join(auditRoot, 'candidate-f-quality-corpus.json.gz'));
const source = JSON.parse(gunzipSync(corpusBytes));
const legacyBytes = readFileSync(join(auditRoot, 'candidate-f-quality-legacy.json.gz'));
const legacy = JSON.parse(gunzipSync(legacyBytes));
assert.equal(source.sourceSha, '4f9d2632957dfafcb9752a870435ca91d6ac4bc4');
const recoveredPath = join(folder, 'candidate-f-recovered-nine-game-review.json');
const recoveredBytes = readFileSync(recoveredPath), recovered = JSON.parse(recoveredBytes);
assert.equal(recovered.sourceSha, source.sourceSha);
const games = structuredClone(recovered.games), notes = {}, inputs = [];
for (const path of notePaths) {
  const bytes = readFileSync(path), values = JSON.parse(bytes);
  inputs.push({ path, sha256: hash(bytes), games: Object.keys(values) });
  for (const [code, note] of Object.entries(values)) {
    assert.ok(!games[code], `${code}: overlapping reviews`);
    const game = source.games.find(row => row.code === code);
    assert.ok(game && Array.isArray(note.reviewedSamples) && note.reviewedSamples.length);
    assert.equal(note.scores.length, 4);
    assert.ok(note.questions?.length);
    const selected = game.samples.filter(row => note.reviewedSamples.includes(row.id));
    assert.equal(selected.length, note.reviewedSamples.length, `${code}: reviewed IDs must exist exactly once`);
    const dimensions = Object.fromEntries(['clarity', 'fidelity', 'continuity', 'evidence'].map((axis, index) =>
      [axis, { score: note.scores[index], reason: note[axis === 'clarity' ? 'reason' : axis] }]));
    games[code] = { sampleSha256: game.sampleSha256, reviewExtent: 'sampled', reviewedSamples: note.reviewedSamples,
      dimensions, reviewer: note.reviewer ?? '/root/f_editorial_reviews', reviewDate: note.reviewDate ?? '2026-12-09',
      limitations: 'Sampled editorial review of exact native F Why, Check and Observed with their legacy wording and retained source facts. Only the explicitly listed operations were read. This is not a full-level narrative audit, source-branch reconstruction, visual proof-panel verification or channel admission. The fifth axis is computed over mechanically identified moments in the whole frozen replay; it does not enlarge the editorial reading scope.',
      channelReview: Object.fromEntries([['reason','why'],['expectation','check'],['result','observed']].map(([channel,key]) => [channel, {
        reviewed: selected.length, composedInReviewedSamples: selected.filter(row => row.texts[channel]).length,
        finding: note[key] }])), questionsRemaining: note.questions,
      additionalReviewEvidence: [prefix + '-review.json', prefix + '-legacy.json.gz', prefix + '-corpus.json.gz', prefix + '-review.md'] };
    notes[code] = note;
  }
}
for (const [code, review] of Object.entries(recovered.games)) {
  const sourceGame = source.games.find(row => row.code === code);
  assert.equal(review.sampleSha256, sourceGame.sampleSha256, `${code}: recovered review wording changed`);
  if (Array.isArray(games[code].limitations)) games[code].limitations = games[code].limitations.join(' ');
  games[code].additionalReviewEvidence = [...new Set([...(games[code].additionalReviewEvidence ?? []),
    prefix + '-review.json', prefix + '-legacy.json.gz', prefix + '-corpus.json.gz', prefix + '-review.md'])];
  games[code].recoveredReview = { document: recoveredPath, sha256: hash(recoveredBytes), reviewer: recovered.reviewer,
    sourceSha: recovered.sourceSha, reviewedSamples: review.reviewedSamples };
}
const codes = Object.keys(games).sort();
const corpus = { ...source, games: source.games.filter(game => games[game.code]), nativeProofs: source.nativeProofs.filter(proof => games[proof.game]),
  sourceCorpusSha256: hash(corpusBytes), sourceScope: 'Explicitly sampled native GitHub Actions F wording. No scores or admissions are inferred from victory or field coverage.' };
const receiptFolder = join(folder, 'candidate-f-native-receipts'); mkdirSync(receiptFolder, { recursive: true });
for (const proof of corpus.nativeProofs) {
  const path = join(receiptFolder, proof.game + '.json'), bytes = readFileSync(join(auditRoot, 'native-receipts', proof.game + '.json'));
  assert.equal(hash(bytes), proof.receiptSha256);
  const receipt = JSON.parse(bytes); assert.equal(receipt.sourceSha, source.sourceSha); assert.equal(receipt.sourceDirty, false);
  writeFileSync(path, bytes); proof.receiptPath = path;
  proof.artifact = structuredClone(proof.archive); proof.receiptMember = proof.member;
  delete proof.localReceiptPath;
}
const review = { schema: 'sic.explainability-quality-review.v1', sourceSha: source.sourceSha, runId: source.runId,
  reviewer: 'Recovered /root/ft09_clarity and explicit current reviewers named by game', reviewDate: '2026-12-09',
  reviewMethod: 'Preserve nine acquired F reviews with exact sample hashes; add only operations explicitly named in current human-written judgments. Read old and composed fields separately, compare retained facts, record unanswered questions. No channel is admitted by this script.',
  recoveredReview: { document: recoveredPath, sha256: hash(recoveredBytes), games: Object.keys(recovered.games) }, inputs, games };
const ratings = compileQualityRatings(corpus, review);
for (const [code, row] of Object.entries(ratings.perGame)) {
  row.channelReview = games[code].channelReview;
  row.questionsRemaining = games[code].questionsRemaining ?? games[code].unansweredQuestions ?? [];
}
const selectedLegacy = { ...legacy, sourceLegacySha256: hash(legacyBytes), samples: Object.fromEntries(Object.entries(legacy.samples).filter(([id]) =>
  Object.values(games).some(game => game.reviewedSamples.includes(id)))) };
writeFileSync(prefix + '-corpus.json.gz', gzipSync(JSON.stringify(corpus, null, 2) + '\n', { level: 9 }));
writeFileSync(prefix + '-legacy.json.gz', gzipSync(JSON.stringify(selectedLegacy, null, 2) + '\n', { level: 9 }));
writeFileSync(prefix + '-review.json', JSON.stringify(review, null, 2) + '\n');
writeFileSync(prefix + '-ratings.json', JSON.stringify(ratings, null, 2) + '\n');
const lines = ['# Candidate F — revues natives échantillonnées supplémentaires', '',
  `Source évaluée : \`${source.sourceSha}\`, [run ${source.runId}](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/${source.runId}).`, '',
  `**${codes.length} jeux, ${Object.values(games).reduce((n,g)=>n+g.reviewedSamples.length,0)} opérations relues.** Ces revues échantillonnées sont distinctes des revues intégrales locales FT09, SPOR et ESCT. Les neuf revues récupérées conservent leur auteur, leurs 43 ancrages et leurs empreintes.`, '',
  'La note évalue les textes composés candidats, y compris ceux retenus en orange. La couverture des rejeux et les couleurs sont mesurées séparément. Aucune phrase ne devient blanche par ce rapport.', '',
  '| Jeu | Note /5 | Clarté | Fidélité | Enchaînement | Preuves | Moments | Revue / opérations |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'];
for (const code of codes) { const row = ratings.perGame[code], d=row.dimensions;
  lines.push(`| ${code} | ${row.score.toFixed(1)} P | ${d.clarity.score} | ${d.fidelity.score} | ${d.continuity.score} | ${d.evidence.score} | ${d.decisiveCoverage.score} | ${row.reviewCoverage.reviewedSamples}/${row.reviewCoverage.totalOperations} |`); }
for (const code of codes) {
  const row=ratings.perGame[code];lines.push('',`## ${code}`,'',`Ancrages relus : ${row.reviewedSamples.map(id=>'`'+id+'`').join(', ')}.`,'',`Empreinte des échantillons : \`${row.sampleSha256}\`.`, '');
  for (const [axis, value] of Object.entries(row.dimensions)) lines.push(`- **${axis} ${value.score}/5** — ${value.reason}`);
  lines.push('', row.limitations, '', '**Lecture indépendante des champs**', '');
  for(const [channel,value] of Object.entries(row.channelReview)) lines.push(`- **${channel}** — ${value.finding}`);
  if(row.questionsRemaining.length)lines.push('','**Questions encore ouvertes**','',...row.questionsRemaining.map(q=>'- '+q));
  lines.push('','**Avant/après sur les mêmes actions**','');
  for (const sample of row.sampledActions) {
    const old=selectedLegacy.samples[sample.id].old;
    lines.push(`### ${sample.id}`, '');
    for(const channel of ['reason','expectation','result'])lines.push(`**${channel} hérité :** ${old[channel]??'Absent.'}`,'',`**${channel} composé F :** ${sample.texts[channel]??'Absent.'}`,'');
  }
}
writeFileSync(prefix+'-review.md',lines.join('\n')+'\n');
console.log(JSON.stringify({ games:codes.length, reviewedOperations:Object.values(games).reduce((n,g)=>n+g.reviewedSamples.length,0), sourceSha:source.sourceSha,
  codes, scores:Object.fromEntries(codes.map(code=>[code,ratings.perGame[code].score])) }));
