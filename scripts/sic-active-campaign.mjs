import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { parseArgs } from 'node:util';
import { predictGoalHypothesis } from '../src/sic/goal-hypothesis-ledger.ts';
import { ActiveEffectLedger } from '../src/sic/active-experiment.ts';
import { ACTIVE_FACTOR_FIELDS, runActiveEpisode } from './sic-active-agent.mjs';
import { ACTIVE_FAMILIES, activeFacts, createActiveWorld, enumerateCommandHypotheses,
  generateActiveCases, predictActive, publicSpec, transferActiveCase } from './sic-active-lab.mjs';
import { buildActiveCompositionScene, verifyActiveComposition } from './sic-active-composition.mjs';
import { certifyActiveCase, certifyActiveComposition, verifyActiveDecisionTrace, verifyActiveEffectClaims, verifyActiveGoalPrediction,
  verifyActiveGoalRevisions, verifyActiveModelEliminations, verifyActiveReplay } from './sic-active-oracle.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const hash = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const copy = value => structuredClone(value);
const compact = value => Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined));
const sum = (rows, key) => rows.reduce((total, row) => total + (typeof key === 'function' ? key(row) : row[key] ?? 0), 0);
const distribution = values => {
  const sorted = values.filter(value => value !== null && value !== undefined).sort((a, b) => a - b);
  return { n: sorted.length, min: sorted[0] ?? null, median: sorted[Math.floor(sorted.length / 2)] ?? null,
    max: sorted.at(-1) ?? null, sum: sum(sorted.map(value => ({ value })), 'value') };
};

export function auditActiveEpisode(spec, trace) {
  const publicConfig = publicSpec(spec), models = enumerateCommandHypotheses(publicConfig);
  const audits = {
    replay: verifyActiveReplay(spec, trace.receipts),
    effects: verifyActiveEffectClaims(trace.receipts, trace.claims),
    elimination: verifyActiveModelEliminations(publicConfig, trace.receipts, trace.claims, models),
    goals: verifyActiveGoalRevisions(publicConfig, trace),
    decisions: verifyActiveDecisionTrace(publicConfig, trace, models),
  };
  const errors = Object.entries(audits).flatMap(([component, audit]) => audit.valid ? [] : [{ component, errors: audit.errors }]);
  const usefulTicks = [...trace.claims.filter(claim => claim.eliminated.length).map(claim =>
    trace.receipts.findIndex(receipt => receipt.after.ref === claim.afterRef) + 1),
  ...trace.goalRevisions.filter(revision => revision.eliminated.length).map(revision =>
    trace.receipts.findIndex(receipt => receipt.after.ref === revision.returnRef) + 1)].filter(tick => tick > 0);
  const usefulDecisions = trace.decisions.filter(decision => usefulTicks.some(tick =>
    tick > decision.atGesture && tick <= decision.atGesture + decision.actions.length));
  return { valid: !errors.length, errors, audits,
    firstUsefulDecision: usefulDecisions.length ? Math.min(...usefulDecisions.map(decision => decision.atGesture + 1)) : null,
    firstEvidenceGesture: usefulTicks.length ? Math.min(...usefulTicks) : null };
}

/** New relational states, not only recoloured copies of an already tested
 * placement. The configurations are fixed without consulting the true goal. */
export function activeGoalChallenges(spec) {
  const challenges = [];
  for (const variant of [1, 2]) for (const arrangement of ['matching', 'crossed']) for (const remote of [0, 1]) {
    const challenge = transferActiveCase(spec, variant), sites = challenge.publicSpec.destinations.map(item => item.site);
    challenge.id += '-prediction-' + arrangement + '-' + remote;
    Object.assign(challenge.privateSpec.initial, { p0: sites[arrangement === 'matching' ? 0 : 1],
      p1: sites[arrangement === 'matching' ? 1 : 0], remote });
    // A different public sensor exposes the complete challenge placement. This
    // tests transfer of the goal rule, separately from learning to inspect it.
    challenge.publicSpec.visibility.hiddenFactors = [];
    challenge.publicSpec.initial = createActiveWorld(challenge, { prefix: 'challenge' }).observation();
    challenges.push(challenge);
  }
  return challenges;
}

export function predictActiveGoalTransfer(challenge, sourceTrace) {
  const facts = compact(activeFacts(challenge.publicSpec, challenge.publicSpec.initial.factors));
  const predictions = sourceTrace.goalHypotheses.map(hypothesis =>
    ({ hypothesisId: hypothesis.id, verdict: predictGoalHypothesis(hypothesis, facts) }));
  const first = predictions[0]?.verdict;
  const verdict = first && predictions.every(prediction => prediction.verdict === first) ? first : 'unknown';
  const prediction = Object.freeze({ verdict, predictions,
    evidenceRefs: sourceTrace.goalRevisions.filter(revision => revision.forecastRealized
      && revision.officialVerdict !== 'unknown').map(revision => revision.returnRef),
    beforeRef: challenge.publicSpec.initial.ref, facts,
  });
  const predictionDigest = hash(prediction);
  // The prediction above is complete before the fresh physical CHECK exists.
  const world = createActiveWorld(challenge, { prefix: 'challenge' });
  const receipt = world.step({ kind: 'check' });
  assert.equal(hash(prediction), predictionDigest);
  const audit = verifyActiveGoalPrediction(challenge, prediction, { sourceHistory: sourceTrace.receipts, beforeFirstAction: true });
  const replay = verifyActiveReplay(challenge, [receipt], { prefix: 'challenge' });
  return { id: challenge.id, prediction, predictionDigest, receipt, audit, replayValid: replay.valid,
    valid: audit.valid && replay.valid, correct: audit.supported, abstained: prediction.verdict === 'unknown' };
}

/** Rebuild P05 after deleting precisely one observation node. Every alias of
 * that node, including its use as a later command's precondition, is withheld. */
export function activeKnowledgeWithoutReturn(pub, trace, removedRef) {
  const ledger = new ActiveEffectLedger({ commands: pub.commands, hypotheses: enumerateCommandHypotheses(pub),
    fields: ACTIVE_FACTOR_FIELDS,
    predict: (model, before) => compact(predictActive(pub, before, { kind: 'command', command: '' }, model) ?? {}) });
  for (const claim of trace.claims) {
    if ([claim.beforeRef, claim.afterRef, claim.commandReturnRef].includes(removedRef)) continue;
    ledger.observe({ id: claim.id, command: claim.command, beforeRef: claim.beforeRef, afterRef: claim.afterRef,
      before: claim.before, after: claim.after });
  }
  return { modelsByCommand: Object.fromEntries(pub.commands.map(command => [command, ledger.hypotheses(command)])),
    evidenceByCommand: Object.fromEntries(pub.commands.map(command => [command,
      ledger.history().filter(claim => claim.command === command && claim.status === 'observed').map(claim => claim.afterRef)])) };
}

/** Freeze each command's first complete acquisition capsule. Later ordinary
 * uses remain in the source trace, but do not silently supply replacement proof
 * to a withdrawal experiment on that original capsule. */
export function firstActiveAcquisition(pub, trace) {
  const claims = pub.commands.flatMap(command => {
    const own = trace.claims.filter(claim => claim.command === command);
    const first = own.findIndex(claim => claim.compatible.length === 1 && claim.status === 'observed');
    return (first < 0 ? own : own.slice(0, first + 1)).filter(claim => claim.eliminated.length);
  }).sort((a, b) => trace.claims.indexOf(a) - trace.claims.indexOf(b));
  const acquisitionTrace = { ...trace, claims };
  return { trace: acquisitionTrace, learned: activeKnowledgeWithoutReturn(pub, acquisitionTrace, null),
    acquiredAt: Object.fromEntries(pub.commands.map(command => [command,
      claims.filter(claim => claim.command === command).at(-1)?.afterRef ?? null])) };
}

function composition(spec, learned, availableRefs) {
  const world = createActiveWorld(spec, { prefix: 'composition' }), preparatory = [];
  if (spec.publicSpec.visibility.hiddenFactors.length) preparatory.push(world.step({ kind: 'inspect' }));
  const initial = world.observation(), scene = buildActiveCompositionScene(publicSpec(spec), initial);
  const feasibility = certifyActiveComposition(spec, scene);
  const outcome = verifyActiveComposition({ publicSpec: publicSpec(spec), initial, scene, learned, availableRefs,
    execute: action => world.step(action) });
  const history = [...preparatory, ...outcome.executed.map(receipt => receipt.physicalReturn)];
  const replay = verifyActiveReplay(spec, history, { prefix: 'composition' });
  return { ...outcome, feasibility, preparatoryGestures: preparatory.length, totalGestures: history.length,
    independentReplayValid: replay.valid, independentReplayErrors: replay.errors };
}

function firstDivergence(active, fixed) {
  const length = Math.max(active.receipts.length, fixed.receipts.length);
  for (let i = 0; i < length; i++) {
    const a = active.receipts[i], b = fixed.receipts[i];
    if (JSON.stringify(a?.action) === JSON.stringify(b?.action)) continue;
    return { gesture: i + 1, publicBefore: a?.before ?? b?.before,
      activeAction: a?.action ?? null, fixedOrderAction: b?.action ?? null,
      activeReturn: a?.after ?? null, fixedOrderReturn: b?.after ?? null,
      activeDecision: active.decisions.findLast(decision => decision.atGesture <= i) ?? null,
      fixedOrderDecision: fixed.decisions.findLast(decision => decision.atGesture <= i) ?? null };
  }
  return null;
}

function summarizeArm(trace, audit) {
  return { success: trace.success && audit.valid, officialAccepted: trace.accepted, gestures: trace.gestures,
    statesExamined: trace.statesExamined, firstUsefulDecision: audit.firstUsefulDecision,
    firstEvidenceGesture: audit.firstEvidenceGesture, firstAcceptedGesture: trace.firstAcceptedGesture,
    effectReturns: audit.audits.effects.claims, validEffectReturns: audit.audits.effects.justified,
    multiObjectReturns: audit.audits.effects.multiObject, localAndRemoteReturns: audit.audits.effects.localAndRemote,
    stationaryReturns: audit.audits.effects.stationary,
    distinctCommandModels: Object.values(trace.learned.modelsByCommand).filter(models => models.length === 1).length,
    remainingGoalHypotheses: trace.goalHypotheses.length, goalRevisions: trace.goalRevisions.length,
    negativeMaterialPlacements: trace.goalRevisions.filter(revision => revision.materialPlacement === true
      && revision.officialVerdict === 'rejected').length,
    firstMaterialVerdict: trace.goalRevisions.find(revision => revision.materialPlacement === true)?.officialVerdict ?? null,
    repeatedExperiments: audit.audits.decisions.repeatedExperiments, repeatedPhysicalProbes: trace.repeatedPhysicalProbes,
    inspections: trace.inspections, stopped: trace.stopped, valid: audit.valid, errors: audit.errors };
}

export function compareActiveCase(spec) {
  const certificate = certifyActiveCase(spec); // Evaluator side only; no policy/path crosses into the agent.
  const arms = {};
  for (const policy of ['active', 'fixed-order']) {
    const world = createActiveWorld(spec);
    const trace = runActiveEpisode(publicSpec(spec), action => world.step(action), { policy, stateBudget: 30000 });
    arms[policy] = { trace, audit: auditActiveEpisode(spec, trace) };
  }
  const source = arms.active.trace;
  const goalTransfers = activeGoalChallenges(spec).map(challenge => predictActiveGoalTransfer(challenge, source));
  const availableRefs = source.receipts.flatMap(receipt => [receipt.before.ref, receipt.after.ref]);
  const acquisition = firstActiveAcquisition(publicSpec(spec), source);
  const bridge = composition(spec, acquisition.learned, availableRefs);
  const ablationClaim = acquisition.trace.claims.find(claim => claim.compatible.length === 1 && claim.eliminated.length && claim.changes.length
    && bridge.usedEvidenceIds.includes(claim.afterRef));
  const removedRef = ablationClaim?.afterRef ?? null;
  const ablated = removedRef ? composition(spec, activeKnowledgeWithoutReturn(publicSpec(spec), acquisition.trace, removedRef),
    availableRefs.filter(ref => ref !== removedRef)) : null;
  const row = { id: spec.id, family: spec.family, signature: spec.signature,
    physicallySolvable: certificate.solvable, oracleScope: certificate.scope,
    publicInformationPolicyCertified: certificate.publicInformationPolicyCertified,
    physicalCommandLowerBound: certificate.commandLowerBound,
    active: summarizeArm(source, arms.active.audit), fixedOrder: summarizeArm(arms['fixed-order'].trace, arms['fixed-order'].audit),
    firstDivergence: firstDivergence(source, arms['fixed-order'].trace),
    goalTransfer: { total: goalTransfers.length, correct: goalTransfers.filter(item => item.correct).length,
      incorrect: goalTransfers.filter(item => !item.valid).length, abstained: goalTransfers.filter(item => item.abstained).length,
      acceptedPredictions: goalTransfers.filter(item => item.correct && item.prediction.verdict === 'accepted').length,
      rejectedPredictions: goalTransfers.filter(item => item.correct && item.prediction.verdict === 'rejected').length },
    composition: { planned: bridge.planned, pass: bridge.pass && bridge.independentReplayValid,
      gestures: bridge.totalGestures, usedEffect: bridge.usedEffect, evidence: bridge.usedEvidenceIds,
      physicallyApplicable: bridge.feasibility.withinCompositionBudget, acquisitionSnapshot: acquisition.acquiredAt,
      firstMismatch: bridge.firstMismatch, independentReplayValid: bridge.independentReplayValid },
    ablation: { removedRef, performed: !!removedRef, planRetained: ablated?.planned ?? null,
      successRetained: ablated?.pass ?? null, independentReplayValid: ablated?.independentReplayValid ?? null },
    nativeGames: { played: 0, wins: 0 },
  };
  return { row, evidence: { certificate, arms, goalTransfers, bridge,
    acquisitionCapsule: { claims: acquisition.trace.claims, acquiredAt: acquisition.acquiredAt },
    ablation: { scope: 'first-acquisition-capsule-without-later-remeasurements', removedRef, result: ablated } } };
}

export function summarizeActiveRows(rows) {
  const policy = key => ({ success: rows.filter(row => row[key].success).length,
    officialAccepted: rows.filter(row => row[key].officialAccepted).length,
    gestures: distribution(rows.map(row => row[key].gestures)), statesExamined: distribution(rows.map(row => row[key].statesExamined)),
    firstUsefulDecision: distribution(rows.map(row => row[key].firstUsefulDecision)),
    firstEvidenceGesture: distribution(rows.map(row => row[key].firstEvidenceGesture)),
    effectReturns: sum(rows, row => row[key].effectReturns), validEffectReturns: sum(rows, row => row[key].validEffectReturns),
    commandModelsIdentified: sum(rows, row => row[key].distinctCommandModels),
    singleGoalHypothesis: rows.filter(row => row[key].remainingGoalHypotheses === 1).length,
    stationaryReturns: sum(rows, row => row[key].stationaryReturns), multiObjectReturns: sum(rows, row => row[key].multiObjectReturns),
    localAndRemoteReturns: sum(rows, row => row[key].localAndRemoteReturns),
    negativeMaterialPlacements: sum(rows, row => row[key].negativeMaterialPlacements),
    firstMaterialNegative: rows.filter(row => row[key].firstMaterialVerdict === 'rejected').length,
    repeatedExperiments: sum(rows, row => row[key].repeatedExperiments),
    repeatedPhysicalProbes: sum(rows, row => row[key].repeatedPhysicalProbes),
    inspections: sum(rows, row => row[key].inspections), auditErrors: rows.filter(row => !row[key].valid).length });
  return { cases: rows.length, physicallySolvable: rows.filter(row => row.physicallySolvable).length,
    active: policy('active'), fixedOrder: policy('fixedOrder'),
    costComparison: { activeFewerGestures: rows.filter(row => row.active.gestures < row.fixedOrder.gestures).length,
      equalGestures: rows.filter(row => row.active.gestures === row.fixedOrder.gestures).length,
      activeMoreGestures: rows.filter(row => row.active.gestures > row.fixedOrder.gestures).length,
      savedGestures: sum(rows, row => row.fixedOrder.gestures - row.active.gestures) },
    goalTransfer: { predictions: sum(rows, row => row.goalTransfer.total), correct: sum(rows, row => row.goalTransfer.correct),
      incorrect: sum(rows, row => row.goalTransfer.incorrect), abstained: sum(rows, row => row.goalTransfer.abstained),
      acceptedPredictions: sum(rows, row => row.goalTransfer.acceptedPredictions), rejectedPredictions: sum(rows, row => row.goalTransfer.rejectedPredictions),
      casesWithAcceptedAndRejectedPrediction: rows.filter(row => row.goalTransfer.acceptedPredictions && row.goalTransfer.rejectedPredictions).length },
    composition: { success: rows.filter(row => row.composition.pass).length, planned: rows.filter(row => row.composition.planned).length,
      physicallyApplicable: rows.filter(row => row.composition.physicallyApplicable).length,
      gestures: sum(rows, row => row.composition.gestures), replayErrors: rows.filter(row => !row.composition.independentReplayValid).length },
    ablation: { performed: rows.filter(row => row.ablation.performed).length,
      planRemoved: rows.filter(row => row.ablation.performed && !row.ablation.planRetained).length,
      successRetained: rows.filter(row => row.ablation.successRetained).length },
    nativeGames: { played: 0, wins: 0 }, heldOutGamesReadOrRun: 0, operatorReserveReadOrGenerated: 0 };
}

export function runActiveCampaign({ seed = 26112841, perFamily = 10, out, allowDirty = false } = {}) {
  const startedAt = new Date().toISOString(), started = performance.now(), sha = git('rev-parse', 'HEAD');
  const sourceFiles = ['src/sic/active-experiment.ts', 'src/sic/goal-hypothesis-ledger.ts', 'src/sic/observed-actor-composition.ts',
    'src/sic/discriminating-experiment.ts', 'src/sic/effect-composer.ts',
    ...['agent', 'lab', 'oracle', 'composition', 'campaign', 'native-comparison'].map(name => 'scripts/sic-active-' + name + '.mjs')];
  const sourceHashes = Object.fromEntries(sourceFiles.map(path => [path, hash(readFileSync(resolve(root, path)))]));
  const dirtyStart = git('status', '--porcelain', '--untracked-files=all', '--', 'src', 'scripts', 'tests', '.github/workflows');
  if (dirtyStart && !allowDirty) throw new Error('Commit the execution source first, or explicitly label --allow-dirty exploratory output.');
  const batch = generateActiveCases({ seed, perFamily }), rows = [], evidence = [];
  for (const spec of batch.cases) {
    const result = compareActiveCase(spec);
    rows.push(result.row); evidence.push({ id: spec.id, ...result.evidence });
  }
  assert.equal(git('rev-parse', 'HEAD'), sha);
  assert.equal(git('status', '--porcelain', '--untracked-files=all', '--', 'src', 'scripts', 'tests', '.github/workflows'), dirtyStart);
  for (const [path, digest] of Object.entries(sourceHashes)) assert.equal(hash(readFileSync(resolve(root, path))), digest);
  const report = { schema: 'sic-active-report-v1', sourceSha: sha, sourceTree: git('rev-parse', 'HEAD^{tree}'),
    dirty: !!dirtyStart, sourceHashes, sourceFingerprint: hash(sourceHashes), baseSha: 'a4c62cc70ea41f1046983212e0ae4e61c54a7927',
    seed, familySeeds: batch.familySeeds, quotaPerFamily: perFamily,
    budgets: { gesturesPerArm: 96, expandedStatesPerArm: 30000, maxCommittedPrefix: 16,
      goalTransfer: 1, compositionGestures: 24, compositionStates: 4096 },
    comparator: 'same-public-grammar-fixed-order-policy; exact-frozen-native-family-tested-separately',
    oracleScope: 'independent physical reachability and public trace/forecast/evidence verification; no optimal epistemic-policy certificate',
    signatureCount: new Set(rows.map(row => row.signature)).size, rejectedDuplicates: batch.rejectedDuplicates,
    summary: summarizeActiveRows(rows), families: Object.fromEntries(ACTIVE_FAMILIES.map(family =>
      [family.id, { name: family.name, ...summarizeActiveRows(rows.filter(row => row.family === family.id)) }])),
    timing: { startedAt, finishedAt: new Date().toISOString(), wallSeconds: (performance.now() - started) / 1000,
      workers: 1, peakConcurrentEpisodes: 1 },
    rowsDigest: hash(rows), evidenceDigest: hash(evidence), casesDigest: hash(batch.cases),
  };
  if (out) {
    mkdirSync(out, { recursive: true });
    writeFileSync(resolve(out, 'report.json'), JSON.stringify(report, null, 2) + '\n');
    writeFileSync(resolve(out, 'results.jsonl'), rows.map(row => JSON.stringify(row)).join('\n') + '\n');
    writeFileSync(resolve(out, 'evidence.jsonl.gz'), gzipSync(evidence.map(item => JSON.stringify(item)).join('\n') + '\n', { level: 9 }));
    writeFileSync(resolve(out, 'evaluation-cases.json.gz'), gzipSync(JSON.stringify(batch.cases), { level: 9 }));
    writeFileSync(resolve(out, 'public-cases.json'), JSON.stringify(batch.cases.map(spec => ({ id: spec.id, publicSpec: publicSpec(spec) })), null, 2) + '\n');
    const examples = ACTIVE_FAMILIES.map(family => rows.find(row => row.family === family.id && row.firstDivergence)
      ?? rows.find(row => row.family === family.id));
    writeFileSync(resolve(out, 'first-counterexamples.json'), JSON.stringify(examples, null, 2) + '\n');
  }
  return report;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { seed: { type: 'string', default: '26112841' },
    'per-family': { type: 'string', default: '10' }, out: { type: 'string' }, 'allow-dirty': { type: 'boolean' } } });
  if (!values.out) throw new Error('Supply --out for durable campaign evidence.');
  const report = runActiveCampaign({ seed: Number(values.seed), perFamily: Number(values['per-family']),
    out: resolve(values.out), allowDirty: values['allow-dirty'] });
  console.log(JSON.stringify({ sourceSha: report.sourceSha, dirty: report.dirty, ...report.summary, timing: report.timing }));
  if (report.summary.active.auditErrors || report.summary.fixedOrder.auditErrors
    || report.summary.goalTransfer.incorrect || report.summary.composition.replayErrors) process.exitCode = 1;
}
