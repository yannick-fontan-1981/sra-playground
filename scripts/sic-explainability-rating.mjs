/** Reproducible quality review of dynamic wording, separate from migration admission.
 * corpus EXTRACTED REPORT OUT_JSON
 * compile CORPUS REVIEW OUT_JSON OUT_MD
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';

export const qualityAxes = ['clarity', 'fidelity', 'continuity', 'evidence', 'decisiveCoverage'];
const qualityAxisLabels = { clarity: 'Clarté', fidelity: 'Fidélité', continuity: 'Enchaînement', evidence: 'Preuves', decisiveCoverage: 'Couverture décisive' };
const hash = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const readJson = path => JSON.parse(path.endsWith('.gz') ? gunzipSync(readFileSync(path)).toString('utf8') : readFileSync(path, 'utf8'));
const writeJson = (path, value) => {
  const text = JSON.stringify(value, null, 2) + '\n';
  writeFileSync(path, path.endsWith('.gz') ? gzipSync(text, { level: 9 }) : text);
};
const round = value => Math.round(value * 10) / 10;
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const operationId = row => `${row.game}:L${row.level}:${row.kind === 'recovery' ? row.operation + ':' : 'action:'}${row.sequence}`;
const variantId = row => `${row.criterion ?? '<missing>'}:${row.clauseShapeSha256 ?? '<missing>'}`;

export function selectDecisiveMoments(rows, levels) {
  const moments = new Map(), seen = new Set();
  const add = (row, reason) => {
    const key = operationId(row);
    if (!moments.has(key)) moments.set(key, { id: key, level: row.level, sequence: row.sequence,
      kind: row.kind, reasons: [], hasDynamicTriplet: ['reason', 'expectation', 'result'].every(name => nonempty(row.fields?.[name]?.structured)),
      sourceChoiceRetained: Boolean(row.choice?.facts && row.choice?.clause),
      priorEvidenceLinked: (row.knownCitedEvidence?.length ?? 0) > 0,
      allChannelsQualified: ['reason', 'expectation', 'result'].every(name => row.fields?.[name]?.category === 'composed_qualified') });
    moments.get(key).reasons.push(reason);
  };
  for (const row of rows) {
    if (row.kind === 'recovery') add(row, 'recovery');
    const key = variantId(row);
    if (!seen.has(key)) { seen.add(key); add(row, 'first_observed_decision_variant'); }
    if (row.summary?.check?.matched === false || row.summary?.check?.status === 'contradicted'
      || /contradict|mismatch|refut|failed/.test(row.summary?.check?.experimentVerdict ?? row.summary?.check?.verdict ?? '')) add(row, 'adverse_return');
  }
  for (const level of levels) {
    const actions = rows.filter(row => row.kind === 'action' && row.level === level.level);
    if (actions.length) { add(actions[0], 'level_entry'); add(actions.at(-1), level.status === 'won' ? 'level_completion' : 'last_observed_before_stop'); }
    else for (const boundary of ['entry', 'completion']) moments.set(`L${level.level}:${boundary}:unobserved`, {
      id: `L${level.level}:${boundary}:unobserved`, level: level.level, sequence: null, kind: 'unobserved',
      reasons: [`level_${boundary}_not_observed`], hasDynamicTriplet: false, sourceChoiceRetained: false,
      priorEvidenceLinked: false, allChannelsQualified: false });
  }
  return [...moments.values()];
}

export function buildGameQualityCorpus(game, rows, indexed) {
  assert.equal(rows.length, indexed.actions + indexed.recoveries, `${game.code}: operations`);
  const picks = new Map();
  const add = (row, reason) => {
    if (!row) return;
    const key = operationId(row);
    if (picks.has(key)) { picks.get(key).selection.push(reason); return; }
    const choice = row.choice ?? row.rawChoice;
    picks.set(key, { id: key, game: row.game, level: row.level, sequence: row.sequence, kind: row.kind,
      operation: row.operation, command: row.command, criterion: row.criterion, variant: variantId(row),
      selection: [reason], texts: Object.fromEntries(['reason', 'expectation', 'result'].map(name => [name, row.fields[name].structured])),
      displayCategories: Object.fromEntries(['reason', 'expectation', 'result'].map(name => [name, row.fields[name].category])),
      decisionRef: row.decisionRef, knownCitedEvidence: row.knownCitedEvidence,
      facts: choice?.facts ?? null, audit: row.audit, locations: row.locations,
      legacyExcludedFromQualityScore: true });
  };
  const actions = rows.filter(row => row.kind === 'action');
  add(actions[0], 'first_action');
  add(actions.find(row => row.level === actions.at(-1)?.level), 'last_reached_level_entry');
  add(actions.at(-1), 'last_action');
  add(actions.find(row => row.criterion && row.criterion !== actions[0]?.criterion), 'first_different_criterion');
  add(actions.find(row => !nonempty(row.fields.reason.structured)), 'first_missing_dynamic_reason');
  add([...actions].sort((a, b) => (b.fields.reason.structured?.length ?? 0) - (a.fields.reason.structured?.length ?? 0))[0], 'longest_reason');
  for (const row of rows.filter(row => row.kind === 'recovery')) add(row, 'recovery');
  // User-selected review anchors belong to the audit only and never select engine behavior.
  if (game.code === 'FT09') for (const sequence of [63, 64]) add(actions.find(row => row.sequence === sequence), 'requested_ft09_anchor');
  // Extra editorial anchors record the independently discovered stale prefix count in C.
  if (game.code === 'FT09') for (const sequence of [46, 47, 48, 61]) add(actions.find(row => row.sequence === sequence), 'known_defect_anchor');
  const samples = [...picks.values()];
  const decisive = selectDecisiveMoments(rows, game.candidate.levels);
  const completeDynamicDecisive = decisive.filter(row => row.hasDynamicTriplet && row.sourceChoiceRetained && row.priorEvidenceLinked).length;
  const variants = new Set(rows.map(variantId));
  const coveredVariants = new Set(samples.map(row => row.variant));
  const count = predicate => rows.filter(predicate).length;
  const corpus = { code: game.code, targetLevels: game.target, completedLevels: game.candidate.officialLevelsCompleted,
    actions: indexed.actions, recoveries: indexed.recoveries, operations: rows.length,
    sampleCount: samples.length, observedVariants: variants.size, sampledVariants: coveredVariants.size,
    decisiveMoments: decisive, dynamicDecisiveCoverage: { numerator: completeDynamicDecisive, denominator: decisive.length,
      score: decisive.length ? round(5 * completeDynamicDecisive / decisive.length) : 0,
      scope: 'Presence of composed reason, expectation and result plus retained source facts and prior evidence at mechanically identified moments; not semantic qualification.' },
    historicalMigration: { fields: indexed.fields, allThreeQualified: count(row => ['reason', 'expectation', 'result'].every(name => row.fields[name].category === 'composed_qualified')),
      denominator: rows.length, allThreeQualifiedPercent: rows.length ? round(100 * count(row => ['reason', 'expectation', 'result'].every(name => row.fields[name].category === 'composed_qualified')) / rows.length) : 0,
      scope: `Frozen native extraction verdicts at ${rows[0]?.sourceSha ?? 'the retained source'}; not a fresh admission under a later registry.` },
    sourceEvidence: { sourceChoiceRetained: count(row => Boolean((row.choice ?? row.rawChoice)?.facts && (row.choice ?? row.rawChoice)?.clause)),
      priorEvidenceLinked: count(row => row.knownCitedEvidence?.length > 0), acquired: count(row => row.acquired),
      campaignQualifiedReasons: indexed.campaignQualifiedReasons },
    samples };
  return { ...corpus, sampleSha256: hash(samples), index: indexed.index };
}

export function buildQualityCorpus(extracted, reportPath) {
  const index = readJson(join(extracted, 'all-games-index.json'));
  const complete = readJson(join(extracted, 'indexes-complete.json'));
  const report = readJson(reportPath);
  assert.equal(complete.complete, true, 'A partial extraction cannot produce the 109-game scorecard');
  assert.equal(index.sourceSha, report.sourceSha);
  assert.equal(index.games, report.expectedGames);
  assert.deepEqual(Object.keys(index.perGame).sort(), report.games.map(game => game.code).sort());
  const games = report.games.map(game => {
    const indexed = index.perGame[game.code], bytes = readFileSync(join(extracted, indexed.index.path));
    assert.equal(hash(bytes), indexed.index.sha256, `${game.code}: per-game extraction digest`);
    const rows = gunzipSync(bytes).toString('utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
    assert.ok(rows.every(row => row.sourceSha === report.sourceSha && row.game === game.code));
    return buildGameQualityCorpus(game, rows, indexed);
  });
  return { schema: 'sic.explainability-quality-corpus.v1', sourceSha: report.sourceSha, runId: index.runId,
    reportSha256: hash(readFileSync(reportPath)), indexSha256: hash(readFileSync(join(extracted, 'all-games-index.json'))),
    rubric: 'docs/diagnostics/sic-choice-rationale-109/explainability-rubric.md', games };
}

export function compileQualityRatings(corpus, review) {
  assert.equal(review.schema, 'sic.explainability-quality-review.v1');
  assert.equal(review.sourceSha, corpus.sourceSha, 'Review must name the exact campaign source');
  assert.deepEqual(Object.keys(review.games).sort(), corpus.games.map(game => game.code).sort(), 'One review for every cohort game');
  const perGame = {};
  for (const game of corpus.games) {
    const assessment = review.games[game.code];
    assert.equal(assessment.sampleSha256, game.sampleSha256, `${game.code}: reviewed wording changed`);
    const reviewed = assessment.reviewedSamples ?? [];
    assert.ok(reviewed.length > 0 && new Set(reviewed).size === reviewed.length, `${game.code}: explicit reviewed sample ids`);
    assert.ok(reviewed.every(id => game.samples.some(sample => sample.id === id)), `${game.code}: unknown review anchor`);
    const dimensions = {};
    for (const axis of qualityAxes.slice(0, -1)) {
      const value = assessment.dimensions?.[axis];
      assert.ok(value && Number.isFinite(value.score) && value.score >= 0 && value.score <= 5 && nonempty(value.reason), `${game.code}: missing ${axis} judgment`);
      dimensions[axis] = value;
    }
    dimensions.decisiveCoverage = { score: game.dynamicDecisiveCoverage.score,
      reason: `${game.dynamicDecisiveCoverage.numerator}/${game.dynamicDecisiveCoverage.denominator} moments repérés disposent des trois textes composés, des faits source et d’une preuve préalable. Valeur = 5 × ${game.dynamicDecisiveCoverage.numerator}/${game.dynamicDecisiveCoverage.denominator}, arrondie à 0,1. Ce calcul mesure le contenu candidat disponible et ne vaut pas admission sémantique.`,
      ...game.dynamicDecisiveCoverage };
    const reviewedVariants = new Set(game.samples.filter(row => reviewed.includes(row.id)).map(row => row.variant)).size;
    const allChannelsQualified = game.historicalMigration.allThreeQualified === game.operations;
    const entireCorpusReviewed = assessment.reviewExtent === 'complete' && reviewed.length === game.operations && reviewedVariants === game.observedVariants;
    const provisional = !entireCorpusReviewed || !allChannelsQualified || game.completedLevels !== game.targetLevels;
    assert.ok(assessment.reviewExtent !== 'complete' || entireCorpusReviewed, `${game.code}: partial samples cannot claim full review`);
    const score = round(qualityAxes.reduce((sum, axis) => sum + dimensions[axis].score, 0) / qualityAxes.length);
    perGame[game.code] = { score, maxScore: 5, provisional, dimensions,
      calculation: `(${qualityAxes.map(axis => dimensions[axis].score).join(' + ')}) / 5 = ${score}`,
      reviewedSamples: reviewed, sampledActions: game.samples.filter(row => reviewed.includes(row.id)).map(({ id, level, sequence, kind, texts, locations }) => ({ id, level, sequence, kind, texts, locations })),
      reviewCoverage: { reviewedSamples: reviewed.length, totalOperations: game.operations, sampledVariants: reviewedVariants, observedVariants: game.observedVariants,
        completedLevels: game.completedLevels, targetLevels: game.targetLevels },
      limitations: assessment.limitations, additionalReviewEvidence: assessment.additionalReviewEvidence ?? [],
      historicalMigration: game.historicalMigration, sampleSha256: game.sampleSha256 };
  }
  return { schema: 'sic.explainability-ratings.v1', sourceSha: corpus.sourceSha, runId: corpus.runId,
    rubric: corpus.rubric, noteQualityScope: 'Editorial review of composed candidate wording, including wording awaiting semantic qualification. Prewritten wording is excluded. Scores are provisional and do not certify migration or runtime behavior.',
    calculation: 'Arithmetic mean of five equally weighted dimensions, each 0–5. Vocabulary is part of clarity. Migration percentage is not an input.',
    reviewer: review.reviewer, reviewDate: review.reviewDate, corpusSha256: hash(corpus), reviewSha256: hash(review),
    gameCount: Object.keys(perGame).length, meanScore: round(Object.values(perGame).reduce((sum, game) => sum + game.score, 0) / Object.keys(perGame).length), perGame };
}

export function ratingMarkdown(ratings) {
  const games = Object.values(ratings.perGame);
  const reviewed = games.reduce((sum, row) => sum + row.reviewCoverage.reviewedSamples, 0);
  const operations = games.reduce((sum, row) => sum + row.reviewCoverage.totalOperations, 0);
  const lines = ['# Candidate C — qualité des explications dynamiques par jeu', '',
    `Source évaluée : \`${ratings.sourceSha}\`, [run ${ratings.runId}](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/${ratings.runId}).`, '',
    '**Toutes les notes sont provisoires.** Elles jugent les textes composés candidats, y compris ceux dont la qualification reste ouverte. Les phrases héritées orange sont exclues de cette note.', '',
    `Revue éditoriale : **${ratings.gameCount} jeux, ${reviewed}/${operations} opérations relues**, dont les cinq récupérations C, les actions FT09 63 et 64 et les cas du défaut de compteur FT09 au niveau 5. Moyenne non pondérée des notes par jeu : **${ratings.meanScore.toFixed(1)}/5**, provisoire. Ce résultat ne décrit ni un taux de victoire ni un taux de migration.`, '',
    'Calcul : **(clarté + fidélité + enchaînement + preuves + couverture des moments décisifs) / 5**. Chaque axe vaut de 0 à 5 ; vocabulaire et grammaire entrent dans la clarté. Le taux de migration se publie séparément et ne multiplie pas la note.', '',
    'La couverture des moments décisifs ci-dessous mesure la présence des trois textes composés avec faits source et preuve préalable. Elle ne remplace pas leur qualification sémantique. Les moments sont repérés mécaniquement (entrée/fin de niveau, nouvelle variante, retour adverse, récupération) ; leur inventaire reste à compléter par la revue.', '',
    '[Barème et limites](explainability-rubric.md), [jugements éditoriaux](candidate-c-explainability-review.json), [corpus de travail compressé](candidate-c-explainability-corpus.json.gz) et [données utilisées par l’interface](../../../public/sic-explainability-ratings.json). Le JSON de l’interface conserve les justifications par axe, textes relus, ancrages et empreintes des journaux.', '',
    '| Jeu | Note /5 | Clarté | Fidélité | Enchaînement | Preuves | Moments /5 | Échantillons / opérations | Variantes échantillonnées / observées | Migration 3 canaux |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'];
  for (const [code, row] of Object.entries(ratings.perGame)) {
    const d = row.dimensions, c = row.reviewCoverage;
    lines.push(`| ${code} | ${row.score.toFixed(1)} P | ${d.clarity.score} | ${d.fidelity.score} | ${d.continuity.score} | ${d.evidence.score} | ${d.decisiveCoverage.score} | ${c.reviewedSamples}/${c.totalOperations} | ${c.sampledVariants}/${c.observedVariants} | ${row.historicalMigration.allThreeQualifiedPercent}% |`);
  }
  lines.push('', 'P = provisoire. Une phrase orange reste une lacune, quelle que soit la note qualitative du texte dynamique candidat.', '', '## Détail des calculs et constats', '');
  for (const [code, row] of Object.entries(ratings.perGame)) {
    lines.push(`### ${code}`, '', `**${row.score.toFixed(1)}/5 provisoire.** Calcul : ${row.calculation}.`, '',
      `Actions relues : ${row.reviewedSamples.map(id => '\`' + id + '\`').join(', ')}.`, '');
    for (const axis of qualityAxes) lines.push(`- **${qualityAxisLabels[axis]} — ${row.dimensions[axis].score}/5** : ${row.dimensions[axis].reason}`);
    lines.push('', `Limites : ${row.limitations}`, '');
    if (row.additionalReviewEvidence?.length) lines.push('Preuves de la revue étendue : ' + row.additionalReviewEvidence.map(path => `[${path.split('/').at(-1)}](../../../${path})`).join(', ') + '.', '');
  }
  return lines.join('\n');
}

export function summarizeQualityRatings(ratings) {
  const reportUrl = 'https://github.com/yannick-fontan-1981/sra-playground/blob/codex/sic-choice-rationale-109/docs/diagnostics/sic-choice-rationale-109/candidate-c-explainability.md';
  return { schema: 'sic.explainability-ratings-summary.v1', sourceSha: ratings.sourceSha,
    runId: ratings.runId, gameCount: ratings.gameCount, meanScore: ratings.meanScore,
    noteQualityScope: ratings.noteQualityScope, calculation: ratings.calculation,
    reviewDate: ratings.reviewDate, reviewSha256: ratings.reviewSha256,
    detailDataUrl: '/sic-explainability-ratings.json', reportUrl,
    perGame: Object.fromEntries(Object.entries(ratings.perGame).map(([code, row]) => [code, {
      score: row.score, maxScore: row.maxScore, provisional: row.provisional,
      dimensions: row.dimensions, calculation: row.calculation,
      reviewCoverage: row.reviewCoverage, limitations: row.limitations,
      detailUrl: `${reportUrl}#${code.toLowerCase()}`,
    }])) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, first, second, outJson, outMd] = process.argv.slice(2);
  if (mode === 'corpus') writeJson(outJson, buildQualityCorpus(first, second));
  else if (mode === 'compile') {
    const ratings = compileQualityRatings(readJson(first), readJson(second));
    writeJson(outJson, ratings);
    if (outMd) writeFileSync(outMd, ratingMarkdown(ratings));
    console.log(JSON.stringify({ games: ratings.gameCount, meanScore: ratings.meanScore, sourceSha: ratings.sourceSha }));
  } else if (mode === 'summary') writeJson(second, summarizeQualityRatings(readJson(first)));
  else throw new Error('Expected corpus EXTRACTED REPORT OUT_JSON, compile CORPUS REVIEW OUT_JSON OUT_MD or summary RATINGS OUT_JSON');
}
