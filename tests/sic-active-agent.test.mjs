import assert from 'node:assert/strict';
import test from 'node:test';
import { createActiveAgent, runActiveEpisode } from '../scripts/sic-active-agent.mjs';
import { generateActiveCases, publicSpec, createActiveWorld } from '../scripts/sic-active-lab.mjs';

const smallBatch = generateActiveCases({ seed: 26112841, perFamily: 1 });
const example = family => structuredClone(smallBatch.cases.find(spec => spec.family === family));

test('different private worlds with exactly the same public contract choose the same first experiment', () => {
  const first = example('F8'), second = structuredClone(first);
  second.id = 'unrelated-private-identity'; second.family = 'unrelated'; second.seed = 0;
  second.privateSpec.goal = { kind: 'matching', remote: 1 };
  for (const command of second.publicSpec.commands) second.privateSpec.laws[command] = { kind: 'swap' };
  assert.deepEqual(publicSpec(first), publicSpec(second));
  const a = createActiveAgent(publicSpec(first)), b = createActiveAgent(publicSpec(second));
  assert.deepEqual(a.next(96), b.next(96));
  assert.deepEqual(a.report().learned, b.report().learned);
});

test('public input mutation and returned-decision mutation cannot rewrite the retained forecast', () => {
  const pub = publicSpec(example('F1')), agent = createActiveAgent(pub);
  pub.commands.fill('UNAVAILABLE'); pub.initial.factors.p0 = 999;
  const chosen = agent.next(96), retained = agent.report().decisions[0];
  assert.ok(chosen);
  assert.ok(chosen.actions.every(action => action.command !== 'UNAVAILABLE'));
  assert.notEqual(agent.report().observation.factors.p0, 999);
  try { chosen.offer.predictions[0].factors.injected = 123; } catch (error) { assert.ok(error instanceof TypeError); }
  try { chosen.actions[0].kind = 'injected'; } catch (error) { assert.ok(error instanceof TypeError); }
  assert.deepEqual(agent.report().decisions[0], retained);
});

test('masked command effect is acquired only after its paid inspection, with both return references', () => {
  const spec = example('F5'), world = createActiveWorld(spec), agent = createActiveAgent(publicSpec(spec));
  let gestures = 0, firstCommandReturn, inspectedEffect;
  while (gestures < 12 && !inspectedEffect) {
    const decision = agent.next(spec.publicSpec.budget - gestures);
    assert.ok(decision);
    for (const [index, action] of decision.actions.entries()) {
      const beforeClaims = agent.report().claims.length;
      agent.beforeAction(action);
      const receipt = world.step(action);
      agent.receive(receipt, decision, { last: index === decision.plannedActions.length - 1 });
      gestures++;
      if (action.kind === 'command') {
        firstCommandReturn ??= receipt.after.ref;
        assert.equal(agent.report().claims.length, beforeClaims, 'a masked command return has not established all effect factors');
      }
      if (action.kind === 'inspect' && agent.report().claims.length > beforeClaims) {
        inspectedEffect = agent.report().claims.at(-1);
        assert.equal(inspectedEffect.afterRef, receipt.after.ref);
        assert.equal(inspectedEffect.commandReturnRef, firstCommandReturn);
        assert.ok(inspectedEffect.observationSupport.includes(firstCommandReturn));
        break;
      }
    }
  }
  assert.ok(inspectedEffect);
  const report = agent.report();
  assert.equal(report.decisions[0].actions[0].kind, 'inspect');
  assert.equal(report.decisions[0].atGesture, 0);
  assert.equal(report.inspections, report.receipts.filter(receipt => receipt.action.kind === 'inspect').length);
  assert.equal(report.gestures, report.receipts.length);
  assert.equal(report.firstUsefulGesture, 3);
});

test('a contradicted selection stops the prefix before its planned unknown command', () => {
  const spec = example('F8'), world = createActiveWorld(spec), executed = [];
  let faultIndex = null;
  const report = runActiveEpisode(publicSpec(spec), action => {
    executed.push(structuredClone(action));
    const receipt = world.step(action);
    if (action.kind === 'select' && faultIndex === null) {
      faultIndex = executed.length;
      receipt.after.factors.selected = 1 - action.subject;
    }
    return receipt;
  });
  assert.ok(faultIndex !== null, 'the ambiguous receiver generates a public selection experiment');
  assert.equal(report.stopped, 'public-model-contradiction');
  assert.equal(executed.length, faultIndex);
  assert.equal(report.gestures, faultIndex);
  assert.equal(report.contradictions.at(-1).kind, 'unexpected-prefix-return');
  assert.equal(report.success, false);
});

test('an out-of-grammar command return is retained as a contradiction and no later action executes', () => {
  const spec = example('F1'), world = createActiveWorld(spec), executed = [];
  let faultIndex = null;
  const report = runActiveEpisode(publicSpec(spec), action => {
    executed.push(structuredClone(action));
    const receipt = world.step(action);
    if (action.kind === 'command' && faultIndex === null) {
      faultIndex = executed.length;
      receipt.after.factors.p0 = spec.publicSpec.size + 10;
    }
    return receipt;
  });
  assert.ok(faultIndex !== null);
  assert.equal(executed.length, faultIndex);
  assert.equal(report.stopped, 'public-model-contradiction');
  assert.equal(report.claims.at(-1).status, 'model_refuted');
  assert.equal(report.success, false);
});

test('all twenty F7/F8 initial complete placements receive an official negative test before disturbance', () => {
  const cases = generateActiveCases({ seed: 26112841, perFamily: 10 }).cases.filter(spec => ['F7', 'F8'].includes(spec.family));
  assert.equal(cases.length, 20);
  for (const spec of cases) {
    const world = createActiveWorld(spec), agent = createActiveAgent(publicSpec(spec));
    const decision = agent.next(spec.publicSpec.budget);
    assert.deepEqual(decision.actions, [{ kind: 'check' }], spec.id);
    assert.ok(decision.guaranteedEliminated > 0);
    agent.beforeAction(decision.actions[0]);
    const receipt = world.step(decision.actions[0]);
    assert.equal(receipt.after.materialPlacement, true);
    assert.equal(receipt.after.officialVerdict, 'rejected');
    agent.receive(receipt, decision);
    const report = agent.report();
    assert.equal(report.gestures, 1);
    assert.equal(report.firstUsefulGesture, 1);
    assert.ok(report.goalRevisions[0].eliminated.length > 0);
    assert.equal(report.claims.length, 0, 'official negative goal evidence is not a fictitious command measurement');
  }
});

test('repetition counters distinguish physical probes from questions whose hypothesis sets changed', () => {
  const spec = example('F5'), world = createActiveWorld(spec);
  const report = runActiveEpisode(publicSpec(spec), action => world.step(action));
  const finished = report.decisions.filter(decision => report.completedDecisions.includes(decision.decision));
  const physical = finished.filter(decision => decision.offer.id.startsWith('measure:'))
    .map(decision => JSON.stringify([decision.offer.context, decision.offer.id]));
  assert.equal(report.repeatedExperiments, finished.length - new Set(finished.map(decision => decision.experimentKey)).size);
  assert.equal(report.repeatedPhysicalProbes, physical.length - new Set(physical).size);
  assert.equal(report.inspections, report.receipts.filter(receipt => receipt.action.kind === 'inspect').length);
  assert.ok(report.decisions.some(decision => decision.offer.id === 'inspect-missing-public-factors'));
  assert.ok(report.gestures <= spec.publicSpec.budget);
  assert.ok(report.decisions.every(decision => decision.actions.length <= 16));
});

test('success requires a frozen positive prediction followed by the observed official verdict', () => {
  const spec = example('F7'), world = createActiveWorld(spec);
  const report = runActiveEpisode(publicSpec(spec), action => world.step(action));
  assert.equal(report.success, true);
  assert.equal(report.goalRevisions[0].materialPlacement, true);
  assert.equal(report.goalRevisions[0].officialVerdict, 'rejected');
  const prediction = report.goalTrials.at(-1), verdict = report.goalRevisions.at(-1);
  assert.equal(prediction.verdict, 'accepted');
  assert.ok(prediction.evidenceRefs.length > 0);
  assert.equal(verdict.forecastRealized, true);
  assert.equal(verdict.officialVerdict, 'accepted');
  assert.equal(verdict.trialId, prediction.id);
  assert.equal(report.receipts.at(-1).after.ref, verdict.returnRef);
});
