/** Keep source-bound quality histories while a new candidate is reviewed.
 * node scripts/sic-explainability-progress.mjs HISTORICAL UPDATE OUT_JSON OUT_MD --previous PREVIOUS_OR_NONE
 * PREVIOUS is explicit: later candidates never silently drop native E reviews.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { qualityAxes } from './sic-explainability-rating.mjs';
import { selectExplanationQuality } from '../src/sic/explanation-quality.ts';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const round = value => Math.round(value * 10) / 10;
const sourcePattern = /^[0-9a-f]{40}$/;
const digestPattern = /^[0-9a-f]{64}$/;
const candidatePattern = /^[A-Z][A-Z0-9-]*$/;
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const reportUrlFor = candidate => 'https://github.com/yannick-fontan-1981/sra-playground/blob/codex/sic-choice-rationale-109/docs/diagnostics/sic-choice-rationale-109/candidate-'
  + candidate.toLowerCase() + '-explainability.md';

function retainPrevious(historical, previous) {
  if (!previous) return [];
  assert.equal(previous.schema, 'sic.explainability-progress.v1');
  assert.equal(previous.historical.summarySha256, hash(historical), 'Previous report must retain this exact historical C summary');
  assert.equal(previous.historical.sourceSha, historical.sourceSha);
  assert.deepEqual(Object.keys(previous.perGame).sort(), Object.keys(historical.perGame).sort(), 'Previous report must retain the fixed cohort');
  for (const [code, old] of Object.entries(historical.perGame)) assert.deepEqual(previous.perGame[code].historicalC,
    { ...old, sourceSha: historical.sourceSha, runId: historical.runId }, `${code}: historical C judgment must remain exact`);
  assert.match(previous.current.candidate, candidatePattern);
  const history = structuredClone(previous.reviewHistory ?? []);
  for (const entry of history) assert.equal(entry.sha256, hash({ metadata: entry.metadata, perGame: entry.perGame }),
    'An archived quality report must retain its exact metadata and judgments');
  if (previous.current.reviewedGames > 0) {
    const { perGame, reviewHistory, ...metadata } = previous;
    const key = 'candidate' + previous.current.candidate;
    const reviewed = Object.fromEntries(Object.entries(perGame).filter(([, row]) => row[key]?.status === 'reviewed_native_wording' && Number.isFinite(row[key]?.score))
      .map(([code, row]) => [code, structuredClone(row[key])]));
    assert.equal(Object.keys(reviewed).length, previous.current.reviewedGames, 'Archived report coverage must match its actual reviewed games');
    const entry = { metadata: structuredClone(metadata), perGame: reviewed };
    const sha256 = hash(entry);
    if (!history.some(existing => existing.sha256 === sha256)) history.push({ ...entry, sha256 });
  }
  return history;
}

export function buildQualityProgress(historical, update, previous = null) {
  assert.equal(historical.schema, 'sic.explainability-ratings-summary.v1');
  assert.equal(update.schema, 'sic.explainability-candidate-update.v1');
  assert.match(update.candidate, candidatePattern); assert.notEqual(update.candidate, 'C', 'C remains the immutable baseline');
  assert.match(historical.sourceSha, sourcePattern);
  assert.equal(Object.keys(historical.perGame).length, historical.gameCount);
  if (update.candidate !== 'E') assert.ok(previous, 'A later candidate requires the explicit previous progress report');
  if (update.previousProgressSha256) assert.equal(update.previousProgressSha256, hash(previous), 'The update must use its exact explicit previous report');
  const history = retainPrevious(historical, previous), candidate = update.candidate;
  const ratings = update.ratings ?? null, receipts = update.nativeReceipts ?? [];
  if (ratings) {
    assert.equal(ratings.schema, 'sic.explainability-ratings.v1');
    assert.match(ratings.sourceSha, sourcePattern);
    assert.notEqual(ratings.sourceSha, historical.sourceSha, `Historical C cannot be relabelled as ${candidate}`);
    for (const entry of history) if (entry.metadata.current.candidate !== candidate)
      assert.notEqual(ratings.sourceSha, entry.metadata.current.sourceSha,
        `Historical ${entry.metadata.current.candidate} cannot be relabelled as ${candidate}`);
    assert.equal(update.sourceSha, ratings.sourceSha, 'Rating and replay sources must agree');
    assert.match(ratings.corpusSha256, digestPattern); assert.match(ratings.reviewSha256, digestPattern);
    assert.ok(receipts.length > 0, 'Current scores need native replay receipts');
    for (const receipt of receipts) {
      assert.equal(receipt.sourceSha, ratings.sourceSha, 'Every native receipt must match the reviewed source');
      assert.equal(receipt.sourceDirty, false, 'Current quality scores require a frozen native source');
      assert.match(receipt.sha256, digestPattern);
      assert.ok(nonempty(receipt.path) && Array.isArray(receipt.games) && receipt.games.length > 0);
    }
    const receivedGames = new Set(receipts.flatMap(receipt => receipt.games));
    for (const [code, row] of Object.entries(ratings.perGame)) {
      assert.ok(historical.perGame[code], `${code}: outside the fixed cohort`);
      assert.ok(receivedGames.has(code), `${code}: no native replay receipt`);
      assert.ok(row.reviewCoverage?.reviewedSamples > 0, `${code}: no editorial review`);
      assert.ok(nonempty(row.limitations), `${code}: review limitations must be explicit`);
      assert.match(row.sampleSha256, digestPattern);
      for (const axis of qualityAxes) {
        const dimension = row.dimensions?.[axis];
        assert.ok(dimension && Number.isFinite(dimension.score) && dimension.score >= 0 && dimension.score <= 5
          && nonempty(dimension.reason), `${code}: missing ${axis} judgment`);
      }
      const mean = round(qualityAxes.reduce((sum, axis) => sum + row.dimensions[axis].score, 0) / qualityAxes.length);
      assert.equal(row.score, mean, `${code}: score must retain the five-axis equal-weight calculation`);
      if (row.reviewCoverage.reviewedSamples < row.reviewCoverage.totalOperations)
        assert.equal(row.provisional, true, `${code}: a partial review stays provisional`);
    }
    assert.equal(ratings.gameCount, Object.keys(ratings.perGame).length);
    assert.ok(ratings.gameCount > 0, 'Empty ratings must remain null');
  } else {
    assert.equal(update.sourceSha, null, `A pending scorecard does not claim a tested ${candidate} source`);
    assert.equal(receipts.length, 0, 'Unreviewed receipts belong in replay reports, not in a score claim');
  }
  const reviewedGames = ratings ? Object.keys(ratings.perGame).length : 0, reportUrl = update.reportUrl ?? reportUrlFor(candidate);
  const key = 'candidate' + candidate;
  const progress = {
    schema: 'sic.explainability-progress.v1',
    historical: { candidate: 'C', sourceSha: historical.sourceSha, runId: historical.runId,
      gameCount: historical.gameCount, meanScore: historical.meanScore, summarySha256: hash(historical), reportUrl: historical.reportUrl },
    current: { candidate, sourceSha: ratings?.sourceSha ?? null, runId: ratings?.runId ?? null,
      reviewedGames, totalGames: historical.gameCount,
      meanScore: reviewedGames ? round(Object.values(ratings.perGame).reduce((sum, row) => sum + row.score, 0) / reviewedGames) : null,
      meanScoreScope: `Only games with an explicit native ${candidate} wording review. Not comparable to the historical ${historical.gameCount}-game mean while coverage differs.`,
      corpusSha256: ratings?.corpusSha256 ?? null, reviewSha256: ratings?.reviewSha256 ?? null,
      nativeReceipts: structuredClone(receipts), nativeProofs: structuredClone(update.nativeProofs ?? []),
      reviewScope: ratings ? {
        completeGames: Object.values(ratings.perGame).filter(row => row.reviewExtent === 'complete').length,
        sampledGames: Object.values(ratings.perGame).filter(row => row.reviewExtent !== 'complete').length,
        reviewedOperations: Object.values(ratings.perGame).reduce((sum, row) => sum + row.reviewCoverage.reviewedSamples, 0),
      } : null,
      reportUrl, reviewDate: ratings?.reviewDate ?? null, sourceScope: ratings?.noteQualityScope ?? null },
    calculation: historical.calculation,
    clarityPriority: 'Clarity is the primary editorial question: can a nontechnical reader follow why, how, where and when? A numerical mean does not override a material clarity limitation or admit a phrase.',
    migrationScope: `Quality of composed wording is separate from migration and semantic admission. Historical migration counts are not current ${candidate} counts. Source-only proposals are not native reviews.`,
    updateNote: update.note,
    ...(previous ? { previousProgress: { candidate: previous.current.candidate, sourceSha: previous.current.sourceSha, sha256: hash(previous) } } : {}),
    reviewHistory: history,
    perGame: Object.fromEntries(Object.entries(historical.perGame).map(([code, old]) => {
      const current = ratings?.perGame[code];
      return [code, { ...(previous ? structuredClone(previous.perGame[code]) : {}),
        historicalC: { ...structuredClone(old), sourceSha: historical.sourceSha, runId: historical.runId },
        [key]: current ? {
          status: 'reviewed_native_wording', score: current.score, maxScore: 5, provisional: current.provisional,
          sourceSha: ratings.sourceSha, runId: current.nativeOrigin ? current.nativeOrigin.runId : ratings.runId ?? null,
          dimensions: structuredClone(current.dimensions), calculation: current.calculation,
          reviewCoverage: structuredClone(current.reviewCoverage), limitations: current.limitations,
          channelReview: structuredClone(current.channelReview ?? null), sampleSha256: current.sampleSha256,
          ...(current.nativeOrigin ? { nativeOrigin: structuredClone(current.nativeOrigin) } : {}),
          ...(current.reviewExtent ? { reviewExtent: current.reviewExtent } : {}),
          questionsRemaining: structuredClone(current.questionsRemaining ?? []),
          reviewedSamples: structuredClone(current.reviewedSamples), evidenceDocuments: structuredClone(current.additionalReviewEvidence ?? []),
          detailUrl: `${reportUrl}#${code.toLowerCase()}`,
        } : { status: 'awaiting_native_review', score: null, maxScore: 5, provisional: true,
          sourceSha: null, runId: null, dimensions: null, calculation: null, reviewCoverage: null,
          limitations: `No native ${candidate} wording quality review for this game has been recorded. Earlier scores retain their own source and scope.`, detailUrl: null },
      }];
    })),
  };
  return progress;
}

export function progressMarkdown(progress) {
  const current = progress.current, candidate = current.candidate, slug = candidate.toLowerCase();
  const lines = [`# Candidate ${candidate} — suivi des notes d’explicabilité, ${current.totalGames} jeux`, '',
    `**Une case ${candidate} vide signifie « non encore relu ». Le jeu conserve sa dernière vraie revue native, sinon sa note C historique, avec son SHA et son périmètre d’origine.**`, '',
    `Source C : \`${progress.historical.sourceSha}\`, [run ${progress.historical.runId}](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/${progress.historical.runId}). Moyenne historique : ${progress.historical.meanScore.toFixed(1)}/5.`, '',
    `Revue native ${candidate} enregistrée : **${current.reviewedGames}/${current.totalGames} jeux**.${current.sourceSha ? ' Source évaluée : `' + current.sourceSha + '`.' : ` Aucun SHA ${candidate} n’est attribué à une note pour le moment.`}`, '',
    progress.updateNote ?? '', '',
    'Le [barème à cinq axes](explainability-rubric.md) reste pondéré à égalité : **(clarté + fidélité + enchaînement + preuves + couverture décisive) / 5**. La clarté est la question éditoriale principale. Une bonne moyenne ne neutralise pas une limite majeure de compréhension.', '',
    'La note évalue les phrases effectivement relues. La couverture du rejeu, les champs blancs/orange/absents et leur admission restent séparés. Les textes recomposés sur un ancien parcours ne constituent pas un nouveau reçu natif. Les revues historiques, leurs cinq axes, leurs limites et leurs empreintes restent dans les données et leurs rapports d’origine.', '',
    `| Jeu | Dernière revue réelle | SHA | Note /5 | Clarté | Fidélité | Enchaînement | Preuves | Moments | Revue / opérations | Note ${candidate} /5 |`,
    '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'];
  for (const [code, row] of Object.entries(progress.perGame)) {
    const latest = selectExplanationQuality(progress, code), rating = latest.rating, d = rating.dimensions;
    const own = row['candidate' + candidate];
    const scope = latest.kind === 'current_native'
      ? (rating.nativeOrigin?.kind === 'clean_local_native_replay' ? 'locale' : rating.nativeOrigin?.kind === 'github_actions_native_replay' ? 'Actions' : 'native actuelle')
        + (rating.reviewExtent === 'complete' ? ' · intégrale' : rating.reviewExtent ? ' · échantillons' : '')
      : latest.kind === 'earlier_native' ? 'native historique' : 'historique';
    lines.push(`| ${code} | ${latest.candidate} · ${scope} | \`${rating.sourceSha.slice(0, 8)}\` | ${rating.score.toFixed(1)}${rating.provisional ? ' P' : ''} | ${d.clarity.score} | ${d.fidelity.score} | ${d.continuity.score} | ${d.evidence.score} | ${d.decisiveCoverage.score} | ${rating.reviewCoverage.reviewedSamples}/${rating.reviewCoverage.totalOperations} | ${own.score === null ? '—' : own.score.toFixed(1) + (own.provisional ? ' P' : '')} |`);
  }
  lines.push('', `P = provisoire. — = aucune note sur le reçu natif ${candidate} courant.`, '',
    'Les anciennes notes ne changent pas de candidate quand une nouvelle revue manque. [Données de progression et archives des revues](../../../public/sic-explainability-progress.json) ; [rapport C](candidate-c-explainability.md). Ces notes ne rendent aucune phrase blanche.', '');
  if (progress.reviewHistory?.length) lines.push('## Sources natives conservées', '',
    ...progress.reviewHistory.map(entry => `- Candidate ${entry.metadata.current.candidate}, \`${entry.metadata.current.sourceSha}\` : ${entry.metadata.current.reviewedGames} jeux. [Rapport d’origine](${entry.metadata.current.reportUrl}). Corpus \`${entry.metadata.current.corpusSha256}\`, revue \`${entry.metadata.current.reviewSha256}\`.`), '');
  if (current.reviewedGames) {
    lines.push(`## Revues natives ${candidate}`, '', `Moyenne sur les **${current.reviewedGames} jeux relus seulement** : ${current.meanScore.toFixed(1)}/5. Elle ne se compare pas directement à la moyenne C des ${current.totalGames} jeux tant que les périmètres diffèrent.`, '');
    for (const [code, row] of Object.entries(progress.perGame).filter(([, row]) => row['candidate' + candidate].score !== null)) {
      const rating = row['candidate' + candidate];
      lines.push(`### ${code}`, '', `**${rating.score.toFixed(1)}/5${rating.provisional ? ', provisoire' : ''}.** Calcul : ${rating.calculation}.`, '',
        `Source native : \`${rating.sourceSha}\`. Revue : ${rating.reviewCoverage.reviewedSamples}/${rating.reviewCoverage.totalOperations} opérations ; ${rating.reviewCoverage.sampledVariants}/${rating.reviewCoverage.observedVariants} variantes.`, '');
      if (rating.nativeOrigin) lines.push(`Origine : ${rating.nativeOrigin.kind === 'clean_local_native_replay' ? 'rejeu local propre' : `GitHub Actions, run ${rating.nativeOrigin.runId}`}. Périmètre éditorial : ${rating.reviewExtent === 'complete' ? 'trajectoire locale intégrale' : 'échantillons explicitement listés, sans revue intégrale des niveaux'}.`, '');
      lines.push(`Empreinte des échantillons : \`${rating.sampleSha256}\`.`, '');
      if (rating.reviewExtent !== 'complete') lines.push(`Actions relues : ${rating.reviewedSamples.map(id => '\x60' + id + '\x60').join(', ')}.`, '');
      for (const axis of qualityAxes) lines.push(`- **${axis} — ${rating.dimensions[axis].score}/5** : ${rating.dimensions[axis].reason}`);
      lines.push('', `Limites : ${rating.limitations}`, '');
      if (rating.channelReview) {
        lines.push('**Lecture séparée des trois canaux**', '');
        for (const channel of ['reason', 'expectation', 'result']) {
          const review = rating.channelReview[channel];
          const composed = review.composedInReviewedSamples ?? review.composed;
          const reviewed = review.reviewed ?? rating.reviewCoverage.reviewedSamples;
          lines.push(`- **${channel}** : ${composed === undefined ? '' : `${composed}/${reviewed} champs composés parmi les opérations relues. `}${review.finding}`);
        }
        lines.push('');
      }
      if (rating.questionsRemaining?.length) lines.push('**Questions encore ouvertes**', '', ...rating.questionsRemaining.map(question => '- ' + question), '');
      if (rating.evidenceDocuments?.length) lines.push('Reçus et preuve native : ' + rating.evidenceDocuments
        .map(path => `[${path.split('/').at(-1)}](../../../${path})`).join(', ') + '.', '');
    }
  }
  lines.push('## Reprise et provenance', '',
    'Fournir le rapport précédent explicitement. Une nouvelle revue exige son corpus, son jugement à cinq axes et ses reçus natifs propres. Le compilateur conserve les anciennes lignes et refuse de rebaptiser un ancien SHA avec une autre candidate. Une revue partielle reste provisoire.', '',
    '```bash',
    `node scripts/sic-explainability-native-corpus.mjs FROZEN_ROOT NATIVE_MANIFEST.json docs/diagnostics/sic-choice-rationale-109/candidate-${slug}-explainability-corpus.json.gz`,
    `node scripts/sic-explainability-native-update.mjs CORPUS_GZ REVIEW_JSON OUT_UPDATE --candidate ${candidate} --previous PREVIOUS_PROGRESS.json`,
    `node scripts/sic-explainability-progress.mjs public/sic-explainability-ratings-summary.json OUT_UPDATE public/sic-explainability-progress.json docs/diagnostics/sic-choice-rationale-109/candidate-${slug}-explainability.md --previous PREVIOUS_PROGRESS.json`,
    'node --test tests/sic-explainability-progress.test.mjs tests/sic-explanation-quality.test.ts', '```', '');
  return lines.join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arguments_ = process.argv.slice(2), previousFlag = arguments_.indexOf('--previous');
  assert.ok((previousFlag === 3 || previousFlag === 4) && previousFlag + 2 === arguments_.length,
    'Expected HISTORICAL UPDATE OUT_JSON [OUT_MD] --previous PREVIOUS_OR_NONE');
  const [historicalPath, updatePath, outJson, outMd] = arguments_.slice(0, previousFlag), previousPath = arguments_[previousFlag + 1];
  const previous = previousPath === 'none' ? null : JSON.parse(readFileSync(previousPath, 'utf8'));
  const progress = buildQualityProgress(JSON.parse(readFileSync(historicalPath, 'utf8')), JSON.parse(readFileSync(updatePath, 'utf8')), previous);
  writeFileSync(outJson, JSON.stringify(progress, null, 2) + '\n');
  if (outMd) writeFileSync(outMd, progressMarkdown(progress));
  console.log(JSON.stringify({ games: progress.current.totalGames, candidate: progress.current.candidate,
    reviewedCurrent: progress.current.reviewedGames, sourceSha: progress.current.sourceSha, historicalNativeReports: progress.reviewHistory.length }));
}
