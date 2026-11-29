import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ACTIVE_FAMILIES, activeRandom, createActiveWorld, enumerateCommandHypotheses, generateActiveCases,
  transferActiveCase } from '../scripts/sic-active-lab.mjs';
import { runActiveEpisode } from '../scripts/sic-active-agent.mjs';
import { certifyActiveCase, certifyActiveComposition, createActiveOracleWorld, oracleActivePredictionSurvivors, oracleVisibleActiveChanges,
  validateActiveOracleContract, verifyActiveDecision, verifyActiveDecisionTrace, verifyActiveEffectClaims, verifyActiveGoalPrediction, verifyActiveGoalRevisions,
  verifyActiveModelEliminations, verifyActiveReplay } from '../scripts/sic-active-oracle.mjs';

const pilot = generateActiveCases();
const sourceFor = family => structuredClone(pilot.cases.find(spec => spec.family === family));
const claimFrom = (receipt, before = receipt.before, after = receipt.after) => {
  const visible = oracleVisibleActiveChanges(before, after);
  return { id: receipt.id, command: receipt.action.command, beforeRef: before.ref, afterRef: after.ref,
    before: before.factors, after: after.factors,
    changes: visible.changes.map(change => ({ field: change.field, from: change.before, to: change.after })),
    unobserved: visible.unknown, eliminated: [], compatible: ['still-possible'], status: 'observed' };
};

test('independent interpreter agrees on 2400 legal returns across the complete 80-case pilot', () => {
  let gestures = 0;
  for (const spec of pilot.cases) {
    assert.deepEqual(validateActiveOracleContract(spec), []);
    const draw = activeRandom(spec.seed), simulator = createActiveWorld(spec), oracle = createActiveOracleWorld(spec);
    assert.deepEqual(simulator.observation(), oracle.observation());
    assert.deepEqual(spec.publicSpec.initial, oracle.observation());
    const history = [];
    for (let index = 0; index < 30; index++) {
      const alternatives = [...spec.publicSpec.commands.map(command => ({ kind: 'command', command })),
        { kind: 'select', subject: draw(2) }, { kind: 'inspect' }, { kind: 'check' }, { kind: 'support' }, { kind: 'recharge' }];
      const action = alternatives[draw(alternatives.length)], receipt = simulator.step(action);
      assert.deepEqual(receipt, oracle.step(action), spec.id + ':gesture-' + (index + 1));
      history.push(receipt); gestures++;
    }
    assert.equal(verifyActiveReplay(spec, history).valid, true);
  }
  assert.equal(gestures, 2400);
});

test('all 80 positive cases have a physically verified path under the common cap', () => {
  for (const spec of pilot.cases) {
    const certificate = certifyActiveCase(spec);
    assert.equal(certificate.solvable, true, spec.id);
    assert.equal(certificate.publicInformationPolicyCertified, false);
    assert.equal(certificate.scope, 'actual-world-physical-reachability');
    const world = createActiveWorld(spec), history = certificate.policy.map(action => world.step(action));
    assert.equal(history.length, certificate.commandLowerBound);
    assert.equal(history.at(-1).after.officialVerdict, 'accepted');
    assert.equal(verifyActiveReplay(spec, history).valid, true);
  }
  for (const family of ACTIVE_FAMILIES) assert.equal(pilot.cases.filter(spec => spec.family === family.id).length, 10);
});

test('an impossible actual world is not admitted as physically solvable', () => {
  const spec = sourceFor('F1'), [command, other] = spec.publicSpec.commands;
  spec.privateSpec.laws[command] = { kind: 'remote' };
  spec.privateSpec.laws[other] = { kind: 'remote' };
  spec.privateSpec.initial.p0 = spec.privateSpec.initial.p1 = spec.publicSpec.destinations[0].site;
  spec.privateSpec.goal = { kind: 'matching', remote: null };
  const certificate = certifyActiveCase(spec);
  assert.equal(certificate.solvable, false);
  assert.equal(certificate.reason, 'no-physical-path-under-cap');
});

test('world replay rejects a forged official success, a mutated object and a free gesture', () => {
  const spec = sourceFor('F7'), world = createActiveWorld(spec);
  const original = [world.step({ kind: 'check' })];
  assert.equal(original[0].after.materialPlacement, true);
  assert.equal(original[0].after.officialVerdict, 'rejected');
  for (const mutate of [
    receipt => { receipt.after.officialVerdict = 'accepted'; },
    receipt => { receipt.after.factors.p1 = -1; },
    receipt => { receipt.cost = 0; },
  ]) {
    const forged = structuredClone(original); mutate(forged[0]);
    assert.equal(verifyActiveReplay(spec, forged).valid, false);
  }
  assert.equal(verifyActiveReplay(spec, original, { budget: 0 }).valid, false);
});

test('P05 audit requires both simultaneous object changes and detects an omitted coeffect', () => {
  const spec = sourceFor('F4'), command = spec.publicSpec.commands.find(command => spec.privateSpec.laws[command].kind === 'joint');
  const receipt = createActiveWorld(spec).step({ kind: 'command', command }), claim = claimFrom(receipt);
  const valid = verifyActiveEffectClaims([receipt], [claim]);
  assert.equal(valid.valid, true);
  assert.equal(valid.multiObject, 1);
  const incomplete = structuredClone(claim); incomplete.changes = incomplete.changes.filter(change => change.field !== 'p1');
  assert.equal(verifyActiveEffectClaims([receipt], [incomplete]).valid, false);
});

test('a delayed paid inspection can support an effect but a second physical command cannot', () => {
  const spec = sourceFor('F5'), world = createActiveWorld(spec), history = [world.step({ kind: 'inspect' })];
  const command = spec.publicSpec.commands.find(command => spec.privateSpec.laws[command].kind === 'move');
  const receipt = world.step({ kind: 'command', command }); history.push(receipt);
  const inspected = world.step({ kind: 'inspect' }); history.push(inspected);
  const supported = claimFrom(receipt, receipt.before, inspected.after);
  assert.equal(verifyActiveEffectClaims(history, [supported]).valid, true);
  const falseEndpoint = structuredClone(supported); falseEndpoint.afterRef = receipt.after.ref;
  assert.equal(verifyActiveEffectClaims(history, [falseEndpoint]).valid, false);
  history.push(world.step({ kind: 'command', command }));
  const later = world.step({ kind: 'inspect' }); history.push(later);
  const crossedCommand = claimFrom(receipt, receipt.before, later.after);
  assert.ok(verifyActiveEffectClaims(history, [crossedCommand]).errors.some(error => error.kind === 'intervening-physical-action'));
});

test('missing factors stay unknown and cannot be inserted into a P05 proof', () => {
  const spec = sourceFor('F5'), receipt = createActiveWorld(spec).step({ kind: 'command', command: spec.publicSpec.commands[0] });
  const claim = claimFrom(receipt);
  assert.ok(claim.unobserved.includes('remote'));
  assert.equal(verifyActiveEffectClaims([receipt], [claim]).valid, true);
  const fabricated = structuredClone(claim);
  fabricated.after.remote = 1;
  assert.equal(verifyActiveEffectClaims([receipt], [fabricated]).valid, false);
});

test('public model elimination cannot use an evaluator-only factor', () => {
  const spec = sourceFor('F5'), models = enumerateCommandHypotheses(spec.publicSpec);
  const receipt = createActiveWorld(spec).step({ kind: 'command', command: spec.publicSpec.commands[0] });
  const claim = claimFrom(receipt);
  claim.compatible = models.map(model => model.id);
  assert.equal(verifyActiveModelEliminations(spec.publicSpec, [receipt], [claim], models).valid, true);
  // Remote is hidden on both endpoints; both remote-toggle and stationary
  // predictions on that field remain possible when visible positions agree.
  const remote = models.find(model => model.kind === 'remote');
  const before = { ...receipt.before.factors }; delete before.remote;
  const after = { ...before };
  const forged = { ...claim, before, after, eliminated: [remote.id], compatible: models.filter(model => model.id !== remote.id).map(model => model.id) };
  assert.ok(verifyActiveModelEliminations(spec.publicSpec, [receipt], [forged], models).errors
    .some(error => error.kind === 'unsupported-model-elimination'));
});

test('independent forecast audit handles overlapping missing fields conservatively', () => {
  const predictions = [{ hypothesis: 'a', factors: { local: 1 } },
    { hypothesis: 'b', factors: { remote: 1 } }, { hypothesis: 'c', factors: {} }];
  assert.equal(oracleActivePredictionSurvivors(predictions), 3);
  const decision = { offer: { id: 'opaque', action: { kind: 'command', command: 'opaque' }, cost: 1,
    predictions, context: 'public', evidenceRefs: ['r0'] }, reason: 'separate_hypotheses',
    hypothesisCount: 3, worstRemaining: 1, guaranteedEliminated: 2 };
  assert.equal(verifyActiveDecision(decision, { availableRefs: ['r0'], remainingBudget: 1 }).valid, false);
  const informative = structuredClone(decision);
  informative.offer.predictions = [{ hypothesis: 'a', factors: { local: 0 } },
    { hypothesis: 'b', factors: { local: 1 } }, { hypothesis: 'c', factors: { local: 1 } }];
  informative.worstRemaining = 2; informative.guaranteedEliminated = 1;
  assert.equal(verifyActiveDecision(informative, { availableRefs: ['r0'], remainingBudget: 1 }).valid, true);
  assert.equal(verifyActiveDecision(informative, { availableRefs: [], remainingBudget: 1 }).valid, false);
  assert.equal(verifyActiveDecision(informative, { availableRefs: ['r0'], remainingBudget: 0 }).valid, false);
});

test('fresh goal prediction is checked against official truth and source evidence only', () => {
  const source = sourceFor('F7'), sourceHistory = [createActiveWorld(source).step({ kind: 'check' })];
  const target = transferActiveCase(source, 2);
  const prediction = { verdict: 'rejected', evidenceRefs: [sourceHistory[0].after.ref], revision: 1 };
  assert.equal(verifyActiveGoalPrediction(target, prediction, { sourceHistory }).supported, true);
  assert.equal(verifyActiveGoalPrediction(target, { ...prediction, verdict: 'accepted' }, { sourceHistory }).valid, false);
  assert.equal(verifyActiveGoalPrediction(target, prediction, { sourceHistory, beforeFirstAction: false }).valid, false);
  assert.equal(verifyActiveGoalPrediction(target, { ...prediction, evidenceRefs: ['new-episode:o7'] }, { sourceHistory }).valid, false);
  assert.equal(verifyActiveGoalPrediction(target, { verdict: 'unknown', evidenceRefs: [] }, { sourceHistory }).correct, false);
});

test('every real goal revision is audited against its frozen public prediction and official verdict', () => {
  const spec = sourceFor('F7'), world = createActiveWorld(spec);
  const trace = runActiveEpisode(spec.publicSpec, action => world.step(action));
  const audit = verifyActiveGoalRevisions(spec.publicSpec, trace);
  assert.equal(audit.valid, true, JSON.stringify(audit.errors));
  assert.ok(audit.justifiedEliminations > 0);
  assert.ok(audit.rejectedMaterialPlacements > 0);
  assert.ok(audit.remaining.includes(`goal-${spec.privateSpec.goal.kind}-${spec.privateSpec.goal.remote ?? 'any'}`));
  const forged = structuredClone(trace);
  forged.goalRevisions[0].eliminated.push(`goal-${spec.privateSpec.goal.kind}-${spec.privateSpec.goal.remote ?? 'any'}`);
  assert.ok(verifyActiveGoalRevisions(spec.publicSpec, forged).errors.some(error => error.kind === 'unsupported-goal-elimination'));
  const hiddenFact = structuredClone(trace);
  hiddenFact.goalTrials[0].expectedFacts.hiddenGoalIndex = 17;
  assert.ok(verifyActiveGoalRevisions(spec.publicSpec, hiddenFact).errors.some(error => error.kind === 'unobserved-pre-action-goal-fact'));
  const models = enumerateCommandHypotheses(spec.publicSpec);
  assert.equal(verifyActiveDecisionTrace(spec.publicSpec, trace, models).valid, true);
  const falseForecast = structuredClone(trace);
  const experiment = falseForecast.decisions.find(decision => decision.offer.id.startsWith('measure:'));
  experiment.offer.predictions[0].factors.p0 = 999;
  assert.ok(verifyActiveDecisionTrace(spec.publicSpec, falseForecast, models).errors
    .some(error => error.kind === 'incorrect-public-command-forecast'));
  const missingAlternative = structuredClone(trace);
  missingAlternative.decisions.find(decision => decision.offer.id.startsWith('measure:')).offer.predictions.pop();
  assert.ok(verifyActiveDecisionTrace(spec.publicSpec, missingAlternative, models).errors
    .some(error => error.kind === 'forecast-omits-compatible-command-model'));
});

test('relay feasibility distinguishes an immobile support receiver from a missing learned proof', () => {
  const spec = sourceFor('F2'), [moving, remote] = spec.publicSpec.commands;
  spec.privateSpec.laws[moving] = { kind: 'move', receiver: 1, delta: 1 };
  spec.privateSpec.laws[remote] = { kind: 'remote' };
  const site = (spec.privateSpec.initial.p0 + 1) % spec.publicSpec.size;
  const scene = { support: { subject: 0, site }, initial: { factors: structuredClone(spec.privateSpec.initial) } };
  const impossible = certifyActiveComposition(spec, scene);
  assert.equal(impossible.physicalSupportReachable, false);
  assert.equal(impossible.reason, 'support-physically-unreachable');
  spec.privateSpec.laws[moving].receiver = 0;
  const possible = certifyActiveComposition(spec, scene);
  assert.equal(possible.physicalSupportReachable, true);
  assert.equal(possible.minimumSupportGestures, 1);
  assert.equal(possible.minimumPhysicalGestures, 5);
  assert.equal(possible.publicInformationPolicyCertified, false);
  const below = certifyActiveComposition(spec, scene, { commandBudget: 4 });
  assert.equal(below.physicalSupportReachable, true);
  assert.equal(below.withinCompositionBudget, false);
});

test('a sixteen-gesture preparation prefix is not counted as a completed repeated experiment', () => {
  const spec = sourceFor('F6'), world = createActiveWorld(spec);
  const trace = runActiveEpisode(spec.publicSpec, action => world.step(action));
  const unfinished = trace.decisions.filter(decision => decision.actions.length < decision.plannedActions.length);
  assert.ok(unfinished.length > 0, 'This witness must execute a prefix ending before the final probe');
  const models = enumerateCommandHypotheses(spec.publicSpec);
  const audit = verifyActiveDecisionTrace(spec.publicSpec, trace, models);
  assert.equal(audit.valid, true, JSON.stringify(audit.errors));
  assert.equal(audit.repeatedExperiments, 0);
  for (const decision of unfinished) assert.equal(audit.rows.find(row => row.decision === decision.decision).completedExperiment, false);
  const forgedCompletionCounter = { ...trace, completedDecisions: trace.decisions.map(decision => decision.decision), repeatedExperiments: 999 };
  assert.deepEqual(verifyActiveDecisionTrace(spec.publicSpec, forgedCompletionCounter, models), audit);
  const missingReceipt = structuredClone(trace);
  missingReceipt.receipts.pop();
  assert.equal(verifyActiveDecisionTrace(spec.publicSpec, missingReceipt, models).valid, false);
});

test('independent oracle imports no simulator, learner, generator or shared predictor', async () => {
  const text = await readFile(new URL('../scripts/sic-active-oracle.mjs', import.meta.url), 'utf8');
  assert.equal(/^\s*import\s/m.test(text), false);
  assert.equal(/import\s*\(/.test(text), false);
});
