import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [input, output, attemptText] = process.argv.slice(2);
if (!input || !output) throw new Error('Expected artifact directory and report directory.');
const runAttempt = attemptText === undefined ? undefined : Number(attemptText);
if (runAttempt !== undefined && (!Number.isSafeInteger(runAttempt) || runAttempt < 1)) {
  throw new Error('Expected a positive workflow attempt.');
}
const folders = runAttempt === undefined ? [] : readdirSync(input, { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name);
const selectedReceipts = new Map();
function receipt(key) {
  if (selectedReceipts.has(key)) return selectedReceipts.get(key);
  const prefix = `resolution-audit-${key}-receipt-attempt-`;
  const attempts = folders.filter(folder => folder.startsWith(prefix))
    .map(folder => Number(folder.slice(prefix.length)))
    .filter(attempt => Number.isSafeInteger(attempt) && attempt > 0 && attempt <= runAttempt);
  if (!attempts.length) throw new Error(`No eligible receipt for ${key}.`);
  const selected = prefix + Math.max(...attempts);
  selectedReceipts.set(key, selected);
  return selected;
}
const read = file => readFileSync(runAttempt === undefined ? join(input, file)
  : join(input, receipt(file === 'manifest.json' ? 'inventory' : 'lot-' + file.split('.')[0]), file), 'utf8');
const manifest = JSON.parse(read('manifest.json'));
const digest = raw => createHash('sha256').update(raw).digest('hex');
const results = new Map(), integrity = [], timing = [];
for (const lot of manifest.groups) {
  try {
    const raw = read(lot.label + '.jsonl');
    if (read(lot.label + '.sha').trim() !== manifest.auditCommit
      || read(lot.label + '.digest').trim().split(/\s+/)[0] !== digest(raw)) throw new Error('Révision ou empreinte différente.');
    const rows = raw.trim().split(/\r?\n/).map(line => JSON.parse(line));
    if (rows.map(row => row.code).join(',') !== lot.games.join(',') || rows.some(row => results.has(row.code))) {
      throw new Error('La liste des jeux reçus diffère du manifeste ou contient des doublons.');
    }
    const start = Number(read(lot.label + '.start')), end = Number(read(lot.label + '.end'));
    for (const row of rows) results.set(row.code, row);
    timing.push({ label: lot.label, start, end });
  } catch (error) {
    integrity.push({ lot: lot.label, games: lot.games, problem: error.code === 'ENOENT' ? 'Artefact incomplet ou manquant.' : error.message });
  }
}

const mean = values => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
const onFive = value => value === null ? null : Math.round(value * 50) / 10;
const ratio = (number, count) => count ? number / count : null;
const normalize = text => text?.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() ?? '';
const distinct = (why, title) => Boolean(normalize(why) && normalize(why) !== normalize(title));
const causes = /\b(?:because|evidence|earlier|suggest|reference|observed|shown|showed|only|needs?|keeps?|compare|permits?|allows?|reachable|before|after|leave|opens?|would|predicted|if|blocked|shorter|closer|required|first in a sequence)\b/i;
const explicitChoice = /\b(?:can distinguish|tests? whether|fewest|nearest|least visible exposure|(?:model|projection) predicts|(?:uses|needs) (?:it|this piece) to (?:move|reach|open|prepare|test)|so it can|to enable|enables|at the cost of)\b/i;
const orderedChoice = /\b(?:first among (?:untested|available|controls? with no recorded effect)|first (?:\w+ )?in (?:(?:the|its) )?(?:reading|test) order|remaining (?:directions|controls|inputs) in order|(?:test|reading) order breaks (?:the|a) tie)\b/i;
const routeCriterion = /\bshortest (?:usable |reachable |projected |known )?(?:route|path)\b/i;
const measuredCost = /\b\d+ (?:moves?|commands?|jumps?|clicks?|steps?)\b/i;
const visibleAssociation = /\b(?:visible link|match|color match|repeated pattern) suggests\b/i;
const sceneFeature = /\b(?:color|shape|pattern|line|position|mark|pixels?)\b/i;
const repeatMeasuredEffect = /\balready changed [^.!?]{1,90} while [^.!?]{1,100} stayed (?:fixed|the same)\.\s+SIC repeats\b/i;
const routeProgressOnly = /^the route toward [^.]+ has \d+ moves? left in this leg\. the route (?:leaves the other parts in place|allows room for both the carrier and its part)\.$/i;
function rationaleQuality(row) {
  if (!distinct(row.why, row.title)) return 0;
  const hasCriterion = [causes, explicitChoice, orderedChoice, repeatMeasuredEffect].some(pattern => pattern.test(row.why))
    || (routeCriterion.test(row.why) && measuredCost.test(row.why))
    || (visibleAssociation.test(row.why) && sceneFeature.test(row.why));
  const clue = hasCriterion && !routeProgressOnly.test(row.why);
  if (!clue) return .45;
  return row.prior.length && row.evidence ? 1 : .8;
}

const vague = /^(?:the (?:settled board|native check|game increased|game recorded another|game returned)|a command return was recorded|part of the board changed|this action has no comparable)/i;
const locatedStop = /^the settled board confirms that the piece at row \d+, column \d+ (?:stops at row \d+, column \d+|stays there)\b/i;
const vagueReturn = text => vague.test(text ?? '') && !locatedStop.test(text ?? '');
function testQuality(row) {
  const picturedVerdict = row.comparisonFrame && ['supported', 'refuted'].includes(row.experimentVerdict);
  const checked = row.matched !== null || picturedVerdict;
  const specificResult = row.result && !vagueReturn(row.result);
  if (checked && specificResult) return 1;
  if (row.expected && row.comparisonFrame && row.recordedEffect && specificResult) return .8;
  return checked && row.why ? .65 : checked || row.outcome ? .4 : .1;
}
const roles = /\b(?:crate|water|mirror|door|gate|button|pressure plate|platform|enemy|key|furnace|carrier|switch|teleport)\b/i;
const opaque = /\b(?:[a-z]+_[a-z_]+|(?:OP|ACTION|P)\d+|observation_ref|native check matched)\b/i;
const alternative = /\b(?:compare|either|choose|instead|alternative|only|versus|whether|otherwise|if|failed|blocked|closer|shorter|more|less|best)\b/i;
const concrete = /\b(?:reach|align|match|transfer|occupy|attach|release|shift|activate|reveal|separate|cross|avoid|hold|open|close|form|clear|press|select|restore|replace|reserve|place|bring|rotate)\w*/i;
const vagueTarget = /^(?:(?:measure|test|probe|check) (?:a |an |the )?(?:input|direction|action|effect|command|response|movement)(?:\b.*)?|(?:complete|win) the level|work toward level completion|review the command return)$/i;

const criteria = {
  objective: 'Objectif concret et identifié dans la scène',
  rationale: 'Indices d’une raison du choix, distincte du titre de l’action',
  evidence: 'Lien visible vers une preuve pertinente',
  test: 'Effet attendu et retour expliqué',
  continuity: 'Lien entre étapes, changements de plan et fin',
  completion: 'Condition de victoire reliée à un retour observable',
  alternatives: 'Alternatives et incertitude visibles quand elles sont disponibles',
  vocabulary: 'Vocabulaire clair, ancré et proportionné aux preuves',
  recovery: 'Contradictions et récupérations expliquées',
};

const issues = {
  missingPlan: 'Décision exécutée dont le plan est absent de la projection',
  hiddenNative: 'Question ou motif natif présent, justification absente du résumé',
  missingNative: 'Justification absente du résumé et des champs natifs collectés',
  restatedAction: 'Motif qui répète le titre de l’action',
  selectionReview: 'Lien entre le choix et son objectif à relire',
  implicitEvidence: 'Référence à un retour antérieur côté moteur, preuve difficile à retrouver dans le résumé',
  vagueReturn: 'Retour décrit par un statut, des pixels ou une validation générique',
  untranslatedReturn: 'Retour natif absent ou sans verdict lors d’une action intermédiaire',
  missingRevision: 'Contradiction ou récupération peu visible dans les phases retenues',
  groupedNonconsecutive: 'Regroupement de retours non consécutifs qui gomme les étapes intercalées',
  lexicalUnqualified: 'Nom de rôle ou de décor employé sans indice visible sur son origine',
  opaque: 'Statut technique ou nom interne visible sans explication',
  terminalGap: 'Victoire officielle sans retour qui explique sa condition',
  finishClaimWithoutBoard: 'Retour de fin décrit, avec ou sans image d’une réaction partielle',
  unpublishedAlternatives: 'Alternatives publiées côté moteur sans comparaison visible dans le résumé',
};

const endingLabels = {
  animation: 'Image de l’effet attendu',
  reaction: 'Image d’une réaction partielle',
  submission: 'État au moment de la dernière commande',
  transition: 'Transition visible, effet final à vérifier',
  before: 'Plateau avant la dernière commande, effet final à vérifier',
  projected: 'Effet final encore à vérifier',
  claimed: 'Effet annoncé sans image associée',
  official: 'Verdict officiel seul',
};
const endingScores = { animation: 5, reaction: 3, submission: 3, transition: 2, before: 2, projected: 1, claimed: 0, official: 0 };
const unverifiedEnding = /unverified|before the (?:planned|actual)|one projected move|could not be|before .* could be (?:checked|verified)/i;

function rate(level) {
  const audit = level.audit;
  if (!audit || audit.rows.length === 0) return { level: level.level, won: level.won, actions: level.actions, auditable: false,
    reason: audit ? 'Aucune action explicable sur ce niveau.' : 'Projection absente du reçu de rejeu.' };
  const rows = audit.rows, phases = audit.summary?.phases ?? [];
  const heads = rows.filter((row, index) => index === 0 || row.plan === null || rows[index - 1].plan !== row.plan);
  const critical = heads.filter(row => !row.completed);
  const use = critical.length ? critical : heads;
  const problems = Object.fromEntries(Object.keys(issues).map(kind => [kind, { count: 0, samples: [] }]));
  const issue = (kind, row) => {
    const item = problems[kind];
    item.count++;
    if (row && item.samples.length < 3) item.samples.push({ action: row.sequence ?? row.action, command: row.command, family: row.family,
      title: row.title, exactMotif: row.why, nativeQuestion: row.nativeQuestion, nativeNeed: row.wanted,
      priorActions: row.prior, outcome: row.outcome, result: row.result });
  };
  for (const row of use) {
    if (!row.plan && !row.nativeQuestion && !row.wanted) issue('missingPlan', row);
    if (!row.why) issue(row.nativeQuestion || row.prior.length || (row.wanted && !/^G_/i.test(row.wanted)) ? 'hiddenNative' : 'missingNative', row);
    else if (!distinct(row.why, row.title)) issue('restatedAction', row);
    else if (rationaleQuality(row) < .8) issue('selectionReview', row);
    if (row.prior.length && !row.evidence && !row.proof && !/\b(?:action|source|prior|evidence)\b/i.test(row.why ?? '')) issue('implicitEvidence', row);
    if (vagueReturn(row.result)) issue('vagueReturn', row);
    if (opaque.test([row.title, row.result].join(' '))) issue('opaque', row);
    if (row.candidates && !row.displayedAlternatives && !alternative.test(row.why ?? '')) issue('unpublishedAlternatives', row);
  }
  for (const row of rows) {
    if (!row.completed && row.matched === null && !row.outcome) issue('untranslatedReturn', row);
  }
  const phaseAt = new Map(phases.map(phase => [phase.action, phase]));
  const negative = rows.filter(row => row.matched === false || row.experimentVerdict === 'refuted');
  for (const row of negative) if (!phaseAt.has(row.sequence)) issue('missingRevision', row);
  const revisions = new Set(rows.flatMap(row => row.changedPlanAfter ? [row.changedPlanAfter] : []));
  const refutationsBeforeNewPlan = rows.filter((row, index) => {
    const next = rows[index + 1];
    return next && row.plan !== next.plan && (row.matched === false || row.experimentVerdict === 'refuted');
  });
  const linkedRefutations = refutationsBeforeNewPlan.filter(row => revisions.has(row.sequence)).length;
  const refutedSequences = new Set(refutationsBeforeNewPlan.map(row => row.sequence));
  const citedRefutations = rows.filter((row, index) => {
    const previous = rows[index - 1];
    return previous && refutedSequences.has(previous.sequence) && !revisions.has(previous.sequence)
      && row.primaryCitedAction === previous.sequence;
  }).length;
  const recoveries = audit.recoveries ?? [];
  for (const row of recoveries) if (!/(?:undid|reset|recover|restor)/i.test(phaseAt.get(row.sequence)?.recovery ?? phaseAt.get(row.sequence)?.result ?? '')) issue('missingRevision', row);
  for (const phase of phases) {
    if (phase.count > 1 && phase.latest - phase.action + 1 > phase.count) issue('groupedNonconsecutive', phase);
    if (roles.test([phase.title, phase.rationale, phase.result].join(' ')) &&
      !/\b(?:observed|suspected|likely|could|seems|matching|evidence|action \d|confirmed|pattern|marked)\b/i.test(phase.rationale ?? '')) {
      issue('lexicalUnqualified', phase);
    }
  }
  const done = rows.findLast(row => row.completed);
  const finishingEvidence = !done ? null : done.completionWitness ? 'board'
    : done.recordedEffect && !vagueReturn(done.result) ? 'described' : 'official';
  if (finishingEvidence === 'official') issue('terminalGap', done);
  if (finishingEvidence === 'described') issue('finishClaimWithoutBoard', done);
  const plannedOfficialFinish = finishingEvidence === 'official' && Boolean(done.expected && done.why);
  const transitionFrames = done?.transitionFrames;
  const observedTransition = Array.isArray(transitionFrames) && transitionFrames.length === 2
    && transitionFrames.every(frame => typeof frame === 'string' && frame.length > 0);
  const finishingSupport = !done ? null : done.finishingImage
    ?? (done.completionWitness ? 'animation' : done.animationWitness ? 'reaction'
      : observedTransition ? 'transition' : done.lastObservedArrangement ? 'before' : finishingEvidence === 'official' ? 'official' : unverifiedEnding.test(done.result ?? '') ? 'projected' : 'claimed');
  const completion = finishingSupport === null ? null : endingScores[finishingSupport];
  const finalCheck = done ? { action: done.sequence, expected: done.expected, observed: done.result,
    image: done.completionFrame ?? done.animationFrame ?? done.comparisonFrame
      ?? (observedTransition ? transitionFrames.join(' / ') : done.lastObservedArrangement ? 'Board before the winning action' : null),
    focus: done.completionFocus ?? [],
    comparisonOnly: Boolean(done.comparisonFrame && !done.completionFrame && !done.animationFrame),
    returnedFrameCount: done.returnedFrameCount ?? null, onlyNextLevelImage: done.onlyNextLevelImage ?? null } : null;

  const objectiveClarity = row => {
    const title = row.title ?? '';
    if (!title || /^(?:review the command return|work toward level completion)$/i.test(title)) return 0;
    if (vagueTarget.test(title)) return .4;
    return concrete.test(title) ? 1 : .65;
  };
  const ranked = use.filter(row => distinct(row.why, row.title));
  const objective = onFive(mean(use.map(objectiveClarity)));
  const rationale = onFive(mean(use.map(rationaleQuality)));
  const evidence = onFive(mean(use.map(row => row.evidence || row.prior.length && /\b(?:action|source|evidence)\b/i.test(row.why ?? '') ? 1
    : row.proof && row.why ? .8 : row.proof ? .5 : row.prior.length ? .25 : 0)));
  const test = onFive(mean(use.map(testQuality)));
  const grouping = problems.groupedNonconsecutive.count / Math.max(1, phases.length);
  const continuity = onFive(Math.max(0, .6 * ratio(ranked.length, use.length) + .4 * ratio(phases.filter(phase => phase.rationale).length, Math.max(1, phases.length))
    - .25 * grouping - (problems.terminalGap.count ? .2 : 0)));
  const alternatives = onFive(mean(use.filter(row => row.candidates || row.displayedAlternatives || row.mode === 'exploration').map(row =>
    row.displayedAlternatives || alternative.test(row.why ?? '') ? 1 : alternative.test(row.title ?? '') ? .35 : 0)));
  const vocabulary = onFive(mean(phases.map(phase => {
    const text = [phase.title, phase.rationale, phase.result].join(' ');
    const grounded = /\b(?:observed|suspected|likely|could|seems|matching|evidence|action \d|confirmed|pattern|marked)\b/i.test(phase.rationale ?? '');
    return (opaque.test(text) ? .4 : 1) * (roles.test(text) && !grounded ? .65 : 1);
  })));
  const eventCount = negative.length + recoveries.length;
  const recoveryScore = eventCount ? onFive(1 - problems.missingRevision.count / eventCount) : null;
  const notes = { objective, rationale, evidence, test, continuity, completion, alternatives, vocabulary, recovery: recoveryScore };
  return { level: level.level, won: level.won, actions: level.actions, auditable: true, rows: rows.length, heads: heads.length,
    choicePoints: use.length, priorChoicePoints: use.filter(row => row.prior.length).length,
    finishingEvidence, plannedOfficialFinish, finishingSupport, finalCheck,
    summary: audit.summary, lexicon: audit.lexicon, recoveries, scores: notes,
    refutationsBeforeNewPlan: refutationsBeforeNewPlan.length, linkedRefutations, citedRefutations,
    issues: Object.fromEntries(Object.entries(problems).filter(([, item]) => item.count)) };
}

const rounds = manifest.games.map(game => {
  const run = results.get(game.code), raw = run?.levelStats ?? [];
  const levelResults = raw.map(rate);
  const valid = levelResults.filter(level => level.auditable);
  const notes = Object.fromEntries(Object.keys(criteria).map(key => [key,
    mean(valid.flatMap(level => level.scores[key] === null ? [] : [level.scores[key]]))]));
  for (const key of Object.keys(notes)) if (notes[key] !== null) notes[key] = Math.round(notes[key] * 10) / 10;
  const flaws = {};
  for (const level of valid) for (const [kind, item] of Object.entries(level.issues)) {
    const aggregate = flaws[kind] ??= { count: 0, samples: [] };
    aggregate.count += item.count;
    if (aggregate.samples.length < 4) aggregate.samples.push(...item.samples.slice(0, 4 - aggregate.samples.length)
      .map(sample => ({ ...sample, level: level.level })));
  }
  const budgetsAgree = raw.every(level => JSON.stringify(level.budget) === JSON.stringify(game.budgets[level.level - 1]));
  const countersAgree = valid.every(level => level.rows === level.actions);
  const runnerMatches = !run || run.status === 'harness_error' || (run.mode === 'sic' && run.parallelWorkers === 1 && run.target === game.levels);
  if (!budgetsAgree || !countersAgree || !runnerMatches) integrity.push({ game: game.code, budgetsAgree, countersAgree, runnerMatches });
  return { code: game.code, title: game.name, group: game.group, listed: game.levels, reached: raw.length, won: run?.levels ?? 0,
    actions: run?.actions ?? 0, elapsedMs: raw.reduce((ms, level) => ms + (level.ms ?? 0), 0), status: run?.status ?? 'missing',
    terminal: run?.reason ?? run?.message ?? null, notes, flaws, levelResults,
    lexicon: [...new Set(valid.flatMap(level => level.lexicon))].sort() };
});

const summary = {
  rationaleRubric: 'explicit-choice-criteria',
  ...Object.fromEntries(['source', 'auditCommit', 'referenceHash', 'historicalHash', 'solver', 'startLevel', 'parallelWorkers'].map(key => [key, manifest[key]])),
  gamesExpected: rounds.length, gamesReceived: results.size, gamesWithRatings: rounds.filter(game => game.notes.objective !== null).length,
  levelsListed: rounds.reduce((n, game) => n + game.listed, 0), levelsVisited: rounds.reduce((n, game) => n + game.reached, 0),
  levelsAudited: rounds.flatMap(game => game.levelResults).filter(level => level.auditable).length,
  levelsWon: rounds.reduce((n, game) => n + game.won, 0),
  commands: rounds.reduce((n, game) => n + game.actions, 0),
  projectedActions: rounds.flatMap(game => game.levelResults).reduce((n, level) => n + (level.rows ?? 0), 0),
  publicPlans: rounds.flatMap(game => game.levelResults).reduce((n, level) => n + (level.summary?.decisions ?? 0), 0),
  statedReasons: rounds.flatMap(game => game.levelResults).reduce((n, level) => n + (level.summary?.reasons ?? 0), 0),
  checkedReturns: rounds.flatMap(game => game.levelResults).reduce((n, level) => n + (level.summary?.checks ?? 0), 0),
  timelineActions: [...results.values()].flatMap(game => game.levelStats ?? []).reduce((n, level) => n + (level.audit?.summary?.timelineCount ?? 0), 0),
  choicePoints: rounds.flatMap(game => game.levelResults).reduce((n, level) => n + (level.choicePoints ?? 0), 0),
  priorChoicePoints: rounds.flatMap(game => game.levelResults).reduce((n, level) => n + (level.priorChoicePoints ?? 0), 0),
  replaySeconds: Math.round(rounds.reduce((n, game) => n + game.elapsedMs, 0) / 1000),
  lotWallSeconds: timing.length ? Math.max(...timing.map(lot => lot.end)) - Math.min(...timing.map(lot => lot.start)) : null,
  maxConcurrentLots: timing.length ? Math.max(...timing.map(lot => timing.filter(other => other.start <= lot.start && other.end > lot.start).length)) : null,
  integrity,
  counts: Object.fromEntries(Object.keys(issues).map(kind => [kind, rounds.reduce((sum, game) => sum + (game.flaws[kind]?.count ?? 0), 0)])),
};
const reviewedLevels = rounds.flatMap(game => game.levelResults);
summary.refutationsBeforeNewPlan = reviewedLevels.reduce((count, level) => count + (level.refutationsBeforeNewPlan ?? 0), 0);
summary.linkedRefutations = reviewedLevels.reduce((count, level) => count + (level.linkedRefutations ?? 0), 0);
summary.citedRefutations = reviewedLevels.reduce((count, level) => count + (level.citedRefutations ?? 0), 0);
const stoppedLevels = rounds.flatMap(game => game.levelResults.flatMap(level => {
  if (!level.summary?.stop || level.won) return [];
  const returnAtStop = level.summary.stoppedAt;
  return [{
    game: game.code, level: level.level, actions: level.actions, reason: level.summary.stop,
    action: returnAtStop?.action ?? null, result: returnAtStop?.result ?? null,
    plannedTest: returnAtStop?.plannedTest ?? null,
  }];
}));
summary.stoppedLevels = {
  total: stoppedLevels.length,
  withLastReturn: stoppedLevels.filter(level => level.action !== null && level.result).length,
  withPendingTest: stoppedLevels.filter(level => level.plannedTest).length,
  levels: stoppedLevels,
};
summary.finishingEvidence = {
  board: reviewedLevels.filter(level => level.finishingEvidence === 'board').length,
  described: reviewedLevels.filter(level => level.finishingEvidence === 'described').length,
  official: summary.counts.terminalGap,
  officialWithExpectedEffect: reviewedLevels.filter(level => level.plannedOfficialFinish).length,
};

summary.finishingSupport = Object.fromEntries(Object.keys(endingLabels).map(kind => [
  kind, reviewedLevels.filter(level => level.finishingSupport === kind).length,
]));
const winsWithoutImage = reviewedLevels.filter(level => level.finalCheck
  && !['animation', 'reaction', 'submission', 'transition', 'before'].includes(level.finishingSupport));
summary.finishingComparisons = reviewedLevels.filter(level => level.finalCheck?.comparisonOnly).length;
summary.finishesWithoutImage = {
  total: winsWithoutImage.length,
  nextLevelImageOnly: winsWithoutImage.filter(level => level.finalCheck.onlyNextLevelImage === true).length,
  otherReturns: winsWithoutImage.filter(level => level.finalCheck.onlyNextLevelImage === false).length,
  visibilityUnknown: winsWithoutImage.filter(level => level.finalCheck.onlyNextLevelImage === null).length,
};
summary.animationFromNextLevelOnly = rounds.flatMap(game => game.levelResults.flatMap(level =>
  level.finalCheck?.onlyNextLevelImage && ['animation','reaction'].includes(level.finishingSupport)
    ? [{ game: game.code, level: level.level, action: level.finalCheck.action }] : []));
mkdirSync(output, { recursive: true });
if (runAttempt !== undefined) writeFileSync(join(output, 'selected-receipts.json'), JSON.stringify(Object.fromEntries(selectedReceipts), null, 2) + '\n');
const save = (file, contents) => writeFileSync(join(output, file), contents);
const csv = fields => fields.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',');
const scoreNames = Object.keys(criteria);

const witnessProfiles = rounds.map(({ code }) => {
  const totals = [0, 0, 0];
  for (const level of results.get(code)?.levelStats ?? []) for (const row of level.audit?.rows ?? []) {
    if (row.completed || !row.expected || !row.result) continue;
    const visual = Boolean(row.comparisonFrame || row.transitionFrames?.length);
    if (row.experimentVerdict === 'undecided') totals[visual ? 0 : 1]++;
    if (row.matched === null && visual && ['supported', 'refuted'].includes(row.experimentVerdict)) totals[2]++;
  }
  return [code, ...totals];
});
save('preuves-dessais.csv', [
  csv(['Jeu', 'Essais indécis avec comparaison', 'Essais indécis sans comparaison affichée',
    'Verdicts décisifs avec comparaison et sans réponse binaire']),
  ...witnessProfiles.map(csv),
].join('\n') + '\n');

save('bilan.json', JSON.stringify(summary, null, 2) + '\n');
save('jeux.json', JSON.stringify(rounds, null, 2) + '\n');
save('notes-jeux.csv', [csv(['Jeu', 'Groupe', 'Niveaux du catalogue', 'Niveaux rejoués', 'Niveaux gagnés', 'Commandes', 'Arrêt',
  ...Object.values(criteria), 'Alertes prioritaires']),
...rounds.map(game => csv([game.code, game.group, game.listed, game.reached, game.won, game.actions, game.terminal,
  ...scoreNames.map(key => game.notes[key]), Object.entries(game.flaws).sort((a, b) => b[1].count - a[1].count)
    .slice(0, 4).map(([kind, item]) => issues[kind] + ' (' + item.count + ')').join(' | ')]))].join('\n') + '\n');
save('notes-niveaux.csv', [csv(['Jeu', 'Niveau', 'Gagné', 'Actions', 'Motif si non noté', ...Object.values(criteria)]),
...rounds.flatMap(game => game.levelResults.map(level => csv([game.code, level.level, level.won, level.actions, level.reason,
  ...scoreNames.map(key => level.scores?.[key])])) )].join('\n') + '\n');
save('preuves-de-fin.csv', [csv(['Jeu', 'Niveau', 'Action finale', 'Type de preuve', 'Image associée', 'Repères visibles', 'Retour affiché', 'Effet attendu', 'Images renvoyées', 'Seule image du niveau suivant']),
...rounds.flatMap(game => game.levelResults.filter(level => level.finalCheck).map(level => {
  const check = level.finalCheck;
  return csv([game.code, level.level, check.action, endingLabels[level.finishingSupport], check.image, check.focus.join(' · '), check.observed, check.expected, check.returnedFrameCount,
    check.onlyNextLevelImage === null ? null : check.onlyNextLevelImage ? 'oui' : 'non']);
}))].join('\n') + '\n');
const line = (text = '') => String(text).replace(/\s+/g, ' ').replaceAll('|', '\\|').trim();
const md = [
  '# Revue de Resolution summary',
  '',
  'Version du moteur ' + manifest.source + '. Le collecteur rejoue la projection de la synthèse à partir des commandes natives. Il ne mesure pas la lisibilité visuelle du navigateur.',
  '',
  summary.gamesReceived + '/' + summary.gamesExpected + ' jeux reçus, ' + summary.levelsAudited + ' niveaux notés, ' + summary.levelsWon + ' niveaux gagnés.',
  '',
  'La note de fin vaut 5 pour l’effet attendu visible, 3 pour une réaction partielle ou l’état observé à la dernière commande, 2 pour une transition ou le plateau avant la dernière commande, 1 pour une prévision explicite encore à vérifier et 0 pour un verdict ou une affirmation sans preuve associée. Une image de l’effet attendu ne suffit pas à établir une règle de victoire universelle.',
  'Les observations de fin, les images associées et les prévisions sont listées dans [preuves-de-fin.csv](preuves-de-fin.csv).',
  'Les images de comparaison montrent l’état des sites suivis. La note de fin continue de refléter l’effet prévu qui a pu être vérifié.',
  'La note de justification distingue le titre répété, un motif à relire, un lien explicite et un lien également rattaché à un retour antérieur. Cette grille reconnaît aussi un ordre de test annoncé, un trajet choisi pour sa longueur, une association visible et la répétition d’un effet mesuré. Les signalements orientent la lecture humaine des exemples.',
  '',
  'Sur ' + summary.projectedActions + ' actions projetées : ' + summary.publicPlans + ' plans retenus, ' + summary.statedReasons
    + ' raisons affichées et ' + summary.checkedReturns + ' retours vérifiés dans la synthèse.',
  '',
  'Parmi les ' + summary.refutationsBeforeNewPlan + ' retours contradictoires suivis d’un nouveau plan, ' + summary.linkedRefutations + ' sont cités explicitement dans une explication de changement de plan.',
  '',
  'Dans ' + summary.citedRefutations + ' autres cas, la décision suivante cite ce retour comme observation clé.',
  '',
  'Les notes sur 5 appliquent la même grille aux décisions et aux phases visibles. Un score vide signifie que le critère est non applicable ou sans données. Un jeu arrêté peut avoir un bon résumé du parcours effectivement joué.',
  '',
  'Le rapport indique le dernier retour disponible et l’expérience encore ouverte pour chaque arrêt documenté.',
  '',
  '## Définition des critères',
  '',
  ...Object.entries(criteria).map(([key, label]) => '- **' + label + '** (' + key + ')'),
  '',
  'Les signalements lexicaux demandent une lecture humaine. Une preuve peut justifier un terme même si la phrase omet ce lien. Les nombres par jeu sont des indices d’audit, la qualité causale se juge dans les cas cités.',
  '',
  '## Fiches par jeu',
];
for (const game of rounds) {
  md.push('', '### ' + game.code + ' · ' + line(game.title), '',
    game.reached + '/' + game.listed + ' niveaux visités, ' + game.won + ' gagnés, ' + game.actions + ' actions.'
      + (game.terminal ? ' Fin du rejeu — ' + line(game.terminal) + '.' : ''), '',
    scoreNames.map(key => criteria[key] + ' ' + (game.notes[key] === null ? '—' : game.notes[key] + '/5')).join(' · '), '');
  for (const stop of stoppedLevels.filter(level => level.game === game.code)) {
    md.push('#### Arrêt au niveau ' + stop.level, '', stop.reason);
    if (stop.action !== null && stop.result) md.push('', 'Action ' + stop.action + '. ' + line(stop.result));
    if (stop.plannedTest) {
      md.push('', 'Expérience ouverte — ' + line(stop.plannedTest.question));
      const setup = stop.plannedTest.setupCommands;
      if (setup > 0) md.push('Le dernier plan prévoyait encore ' + setup + ' commande' + (setup === 1 ? '' : 's') + ' de préparation.');
    }
    md.push('');
  }
  for (const [kind, item] of Object.entries(game.flaws).sort((a, b) => b[1].count - a[1].count)) {
    md.push('- ' + issues[kind] + ' (' + item.count + ').');
    for (const sample of item.samples.slice(0, 2)) {
      const motor = sample.nativeQuestion ?? sample.nativeNeed;
      md.push('  - L' + sample.level + ', action ' + sample.action + ' — ' + line(sample.title ?? sample.family ?? 'décision') + '.'
        + (motor && motor !== sample.title ? ' Moteur « ' + line(motor) + ' ».' : '')
        + (sample.exactMotif ? ' Motif affiché « ' + line(sample.exactMotif) + ' ».' : '')
        + (sample.result ? ' Retour « ' + line(sample.result) + ' ».' : ''));
    }
  }
}
save('revue-par-jeu.md', md.join('\n') + '\n');
console.log(JSON.stringify({ received: summary.gamesReceived, expected: summary.gamesExpected, audited: summary.levelsAudited,
  won: summary.levelsWon, commands: summary.commands, integrity: integrity.length, counts: summary.counts }));
if (integrity.length || results.size !== rounds.length) process.exitCode = 1;
