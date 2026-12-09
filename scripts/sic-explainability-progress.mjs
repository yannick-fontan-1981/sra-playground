/** Preserve historical quality scores while reviews of a new candidate arrive.
 * node scripts/sic-explainability-progress.mjs HISTORICAL_SUMMARY UPDATE OUT_JSON OUT_MD
 * UPDATE binds any current ratings to a clean native replay; no historical score
 * is copied into the current candidate's column.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { qualityAxes } from './sic-explainability-rating.mjs';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const round = value => Math.round(value * 10) / 10;
const sourcePattern = /^[0-9a-f]{40}$/;
const digestPattern = /^[0-9a-f]{64}$/;
const nonempty = value => typeof value === 'string' && value.trim().length > 0;

export function buildQualityProgress(historical, update) {
  assert.equal(historical.schema, 'sic.explainability-ratings-summary.v1');
  assert.equal(update.schema, 'sic.explainability-candidate-update.v1');
  assert.equal(update.candidate, 'E');
  assert.match(historical.sourceSha, sourcePattern);
  assert.equal(Object.keys(historical.perGame).length, historical.gameCount);
  const ratings = update.ratings ?? null;
  const receipts = update.nativeReceipts ?? [];
  if (ratings) {
    assert.equal(ratings.schema, 'sic.explainability-ratings.v1');
    assert.match(ratings.sourceSha, sourcePattern);
    assert.notEqual(ratings.sourceSha, historical.sourceSha, 'Historical C cannot be relabelled as E');
    assert.equal(update.sourceSha, ratings.sourceSha, 'Rating and replay sources must agree');
    assert.match(ratings.corpusSha256, digestPattern);
    assert.match(ratings.reviewSha256, digestPattern);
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
      if (row.reviewCoverage.reviewedSamples < row.reviewCoverage.totalOperations) {
        assert.equal(row.provisional, true, `${code}: a partial review stays provisional`);
      }
    }
    assert.equal(ratings.gameCount, Object.keys(ratings.perGame).length);
    assert.ok(ratings.gameCount > 0, 'Empty ratings must remain null');
  } else {
    assert.equal(update.sourceSha, null, 'A pending scorecard does not claim a tested E source');
    assert.equal(receipts.length, 0, 'Unreviewed receipts belong in replay reports, not in a score claim');
  }

  const reviewedGames = ratings ? Object.keys(ratings.perGame).length : 0;
  const reportUrl = 'https://github.com/yannick-fontan-1981/sra-playground/blob/codex/sic-choice-rationale-109/docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability.md';
  return {
    schema: 'sic.explainability-progress.v1',
    historical: { candidate: 'C', sourceSha: historical.sourceSha, runId: historical.runId,
      gameCount: historical.gameCount, meanScore: historical.meanScore, summarySha256: hash(historical),
      reportUrl: historical.reportUrl },
    current: { candidate: 'E', sourceSha: ratings?.sourceSha ?? null, runId: ratings?.runId ?? null,
      reviewedGames, totalGames: historical.gameCount,
      meanScore: reviewedGames ? round(Object.values(ratings.perGame).reduce((sum, row) => sum + row.score, 0) / reviewedGames) : null,
      meanScoreScope: 'Only games with an explicit native E wording review. Not comparable to the historical 109-game mean while coverage differs.',
      corpusSha256: ratings?.corpusSha256 ?? null, reviewSha256: ratings?.reviewSha256 ?? null,
      nativeReceipts: receipts, reportUrl, reviewDate: ratings?.reviewDate ?? null },
    calculation: historical.calculation,
    clarityPriority: 'Clarity is the primary editorial question: can a nontechnical reader follow why, how, where and when? A numerical mean does not override a material clarity limitation or admit a phrase.',
    migrationScope: 'Quality of composed wording is separate from migration and semantic admission. Historical migration counts are not current E counts. Source-only proposals are not native E reviews.',
    updateNote: update.note,
    perGame: Object.fromEntries(Object.entries(historical.perGame).map(([code, old]) => {
      const current = ratings?.perGame[code];
      return [code, {
        historicalC: { ...structuredClone(old), sourceSha: historical.sourceSha, runId: historical.runId },
        candidateE: current ? {
          status: 'reviewed_native_wording', score: current.score, maxScore: 5, provisional: current.provisional,
          sourceSha: ratings.sourceSha, runId: ratings.runId ?? null,
          dimensions: current.dimensions, calculation: current.calculation,
          reviewCoverage: current.reviewCoverage, limitations: current.limitations,
          channelReview: current.channelReview ?? null,
          sampleSha256: current.sampleSha256, reviewedSamples: current.reviewedSamples,
          evidenceDocuments: current.additionalReviewEvidence ?? [],
          detailUrl: `${reportUrl}#${code.toLowerCase()}`,
        } : {
          status: 'awaiting_native_review', score: null, maxScore: 5, provisional: true,
          sourceSha: null, runId: null, dimensions: null, calculation: null, reviewCoverage: null,
          limitations: 'No native E wording quality review for this game has been recorded. The C score remains historical and is not carried forward.',
          detailUrl: null,
        },
      }];
    })),
  };
}

export function progressMarkdown(progress) {
  const current = progress.current;
  const lines = ['# Candidate E — suivi des notes d’explicabilité, 109 jeux', '',
    '**Les notes C restent historiques ; une case E vide signifie « non encore relu », jamais zéro ni reprise de la note C.**', '',
    `Source C : \`${progress.historical.sourceSha}\`, [run ${progress.historical.runId}](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/${progress.historical.runId}). Les 109 notes C sont provisoires ; leur moyenne historique est ${progress.historical.meanScore.toFixed(1)}/5.`, '',
    `Revue native E enregistrée : **${current.reviewedGames}/${current.totalGames} jeux**.${current.sourceSha ? ' Source évaluée : `' + current.sourceSha + '`.' : ' Aucun SHA E n’est attribué à une note pour le moment.'}`, '',
    progress.updateNote, '',
    'Le [barème à cinq axes](explainability-rubric.md) reste pondéré à égalité : **(clarté + fidélité + enchaînement + preuves + couverture décisive) / 5**. La clarté est la question éditoriale principale : un lecteur non technique doit pouvoir poursuivre le raisonnement sans deviner le pourquoi, le comment, le lieu ni le moment. Une bonne moyenne ne neutralise pas une limite majeure de clarté.', '',
    'La note évalue les phrases composées effectivement relues, y compris leurs limites. Elle ne certifie ni leur admission, ni le taux de migration, ni un parcours de jeu. Les patches source et les phrases recomposées sur un ancien parcours ne deviennent pas, à eux seuls, un reçu natif E. Les cinq composantes historiques C restent consultables même quand la prochaine note manque.', '',
    '| Jeu | Note C historique /5 | Clarté C | Fidélité C | Enchaînement C | Preuves C | Moments C | Revue C / opérations | Note native E /5 | Revue E / opérations |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'];
  for (const [code, row] of Object.entries(progress.perGame)) {
    const c = row.historicalC, e = row.candidateE, d = c.dimensions;
    lines.push(`| ${code} | ${c.score.toFixed(1)} P | ${d.clarity.score} | ${d.fidelity.score} | ${d.continuity.score} | ${d.evidence.score} | ${d.decisiveCoverage.score} | ${c.reviewCoverage.reviewedSamples}/${c.reviewCoverage.totalOperations} | ${e.score === null ? '—' : e.score.toFixed(1) + (e.provisional ? ' P' : '')} | ${e.reviewCoverage ? e.reviewCoverage.reviewedSamples + '/' + e.reviewCoverage.totalOperations : '—'} |`);
  }
  lines.push('', 'P = provisoire. — = aucune note E : la qualité n’a pas encore été évaluée sur un reçu natif E.', '',
    'Le calcul détaillé, les raisons par axe et les limites C sont conservés dans [le rapport historique](candidate-c-explainability.md) et [ses données](../../../public/sic-explainability-ratings.json). Les données de transition sont dans [sic-explainability-progress.json](../../../public/sic-explainability-progress.json). Aucun de ces tableaux ne transforme les phrases orange en phrases qualifiées.', '');
  if (current.reviewedGames) {
    lines.push('## Revues natives E', '', `Moyenne sur les **${current.reviewedGames} jeux relus seulement** : ${current.meanScore.toFixed(1)}/5. Elle ne se compare pas directement à la moyenne C des 109 jeux tant que les périmètres diffèrent.`, '');
    for (const [code, row] of Object.entries(progress.perGame).filter(([, row]) => row.candidateE.score !== null)) {
      const e = row.candidateE;
      lines.push(`### ${code}`, '', `**${e.score.toFixed(1)}/5${e.provisional ? ', provisoire' : ''}.** Calcul : ${e.calculation}.`, '',
        `Source native : \`${e.sourceSha}\`. Revue : ${e.reviewCoverage.reviewedSamples}/${e.reviewCoverage.totalOperations} opérations ; ${e.reviewCoverage.sampledVariants}/${e.reviewCoverage.observedVariants} variantes.`, '');
      for (const axis of qualityAxes) lines.push(`- **${axis} — ${e.dimensions[axis].score}/5** : ${e.dimensions[axis].reason}`);
      lines.push('', `Limites : ${e.limitations}`, '');
      if (e.channelReview) {
        lines.push('**Lecture séparée des trois canaux**', '');
        for (const channel of ['reason', 'expectation', 'result']) {
          const review = e.channelReview[channel];
          lines.push(`- **${channel}** : ${review.composed}/${e.reviewCoverage.totalOperations} textes composés présents. ${review.finding}`);
        }
        lines.push('');
      }
      if (e.evidenceDocuments?.length) lines.push('Reçus et preuve native : ' + e.evidenceDocuments
        .map(path => `[${path.split('/').at(-1)}](../../../${path})`).join(', ') + '.', '');
    }
  }
  lines.push('## Reprise et garde de provenance', '',
    'Pour ajouter une note E : extraire les trois phrases du reçu natif figé, lier la revue aux empreintes du corpus et des textes, relire séparément les cinq axes, conserver les ancrages exacts et les limites, puis reconstruire ce tableau. Le compilateur refuse une source C renommée E, un reçu sale ou de source différente, un jeu sans reçu, une note calculée autrement que par la moyenne des cinq axes et une revue partielle déclarée définitive.', '',
    '```bash',
    'node scripts/sic-explainability-native-corpus.mjs FROZEN_ROOT NATIVE_ROOT docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability-corpus.json.gz',
    'node scripts/sic-explainability-native-update.mjs docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability-corpus.json.gz docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability-review.json docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability-update.json',
    'node scripts/sic-explainability-progress.mjs public/sic-explainability-ratings-summary.json docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability-update.json public/sic-explainability-progress.json docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability.md',
    'node --test tests/sic-explainability-progress.test.mjs',
    '```', '');
  return lines.join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [historicalPath, updatePath, outJson, outMd] = process.argv.slice(2);
  const progress = buildQualityProgress(JSON.parse(readFileSync(historicalPath, 'utf8')), JSON.parse(readFileSync(updatePath, 'utf8')));
  writeFileSync(outJson, JSON.stringify(progress, null, 2) + '\n');
  if (outMd) writeFileSync(outMd, progressMarkdown(progress));
  console.log(JSON.stringify({ games: progress.current.totalGames, reviewedE: progress.current.reviewedGames, sourceSha: progress.current.sourceSha }));
}
