import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { generateCases, causalSignature } from '../experiments/sic-p09-compositions/generator.mjs';
import { createWorld } from '../experiments/sic-p09-compositions/environment.mjs';
import { decodePacket } from '../experiments/sic-p09-compositions/codec.mjs';
import { solveOracle, certifyPublicPolicy, createPublicOraclePolicy,
  stepOracle, initialOracleState, auditNativeEpisode } from '../experiments/sic-p09-compositions/oracle.mjs';
import { runEpisode } from '../experiments/sic-p09-compositions/runner.mjs';

test('cycle one has 60 independent physical and observation-policy certificates, including each actual intermediate frame', () => {
  const cases = generateCases({ cycle: 1 });
  assert.equal(cases.length, 60);
  for (const scenario of cases) {
    const reference = solveOracle(scenario);
    assert.equal(reference.solvable, true, scenario.id);
    assert.equal(reference.reachedOfficialSubmit, true, scenario.id);
    const witness = certifyPublicPolicy(scenario, { createWorld });
    assert.equal(witness.publicPolicyVerified, true, scenario.id + ': ' + JSON.stringify(witness.firstMismatch));
    assert.equal(witness.reachedOfficialSubmit, true);
    assert.ok(witness.commands <= scenario.budget.commands);
    assert.ok(witness.gameTicks <= scenario.budget.ticks);
    assert.ok(witness.trace.every(step => step.independentTransitionAgrees));
    assert.ok(witness.commands >= reference.commands, 'An omniscient minimum cannot exceed this public witness.');
  }
});

test('the oracle requires an official physical submit and rejects an unreachable private terminal condition', () => {
  const scenario = generateCases({ cycle: 1, perFamily: 1 })[1];
  scenario.private.finalGoal.push({ fact: 'unreachable_official_requirement', value: true });
  assert.equal(solveOracle(scenario).solvable, false);
  const witness = certifyPublicPolicy(scenario, { createWorld });
  assert.equal(witness.publicPolicyVerified, false);
  assert.equal(witness.solved, false);
  assert.equal(witness.reachedOfficialSubmit, false);
  assert.equal(witness.firstMismatch, null, 'Independent physics agrees despite the unachieved public prediction.');
});

test('swapping the private opaque command cannot change the public policy before its distinguishing return', () => {
  const a = generateCases({ cycle: 1, perFamily: 1 })[1], b = structuredClone(a);
  a.private.positiveCommand = 'ACTION1'; b.private.positiveCommand = 'ACTION2';
  const worlds = [createWorld(a), createWorld(b)], policies = [createPublicOraclePolicy(), createPublicOraclePolicy()];
  for (let step = 0; step < 2; step++) {
    const panels = worlds.map(world => decodePacket(world.read()));
    assert.deepEqual(panels[0], panels[1]);
    const actions = policies.map((policy, index) => policy.choose(panels[index]));
    assert.deepEqual(actions[0], actions[1]);
    assert.equal(actions[0].action_ref, step === 0 ? 'ACTION5' : 'ACTION1');
    worlds.forEach((world, index) => world.step(actions[index]));
  }
  assert.notDeepEqual(decodePacket(worlds[0].read()).facts, decodePacket(worlds[1].read()).facts);
  assert.equal(certifyPublicPolicy(a, { createWorld }).publicPolicyVerified, true);
  assert.equal(certifyPublicPolicy(b, { createWorld }).publicPolicyVerified, true);
});

test('renaming commands and presentation leaves causal signatures and independently verified feasibility unchanged', () => {
  const scenario = generateCases({ cycle: 1, perFamily: 1 })[3], renamed = structuredClone(scenario);
  renamed.id = 'presentation-renamed'; renamed.family = 'unread-canary-family'; renamed.seed = 7;
  for (const collection of [renamed.controls, renamed.private.rules, renamed.private.refusal?.revealControls ?? []]) {
    for (const rule of collection) {
      rule.label = 'presentation-' + rule.id;
      rule.command.data.x += 1; rule.command.data.y += 1;
    }
  }
  assert.equal(causalSignature(renamed), causalSignature(scenario));
  assert.equal(solveOracle(renamed).commands, solveOracle(scenario).commands);
  assert.equal(certifyPublicPolicy(renamed, { createWorld }).publicPolicyVerified, true);
});

test('a wait after an uncontrasted positive action is not a valid acquisition counterexample', () => {
  const scenario = generateCases({ cycle: 1, perFamily: 1 })[0], world = createWorld(scenario);
  let state = initialOracleState();
  for (const action of [scenario.private.positiveCommand, 'ACTION5', 'ACTION5']) {
    state = stepOracle(scenario, state, action).state;
    const panel = decodePacket(world.step(action));
    assert.equal(panel.level, state.level);
    assert.equal(panel.calibration.waited, state.waited);
    assert.equal(panel.tick, state.roomTime);
  }
  assert.equal(state.level, 1);
  assert.equal(state.waited, false);
});

test('the independent oracle does not import the executor or the composer implementation', () => {
  const source = readFileSync(new URL('../experiments/sic-p09-compositions/oracle.mjs', import.meta.url), 'utf8');
  const imports = [...source.matchAll(/^import\b.*$/gm)].map(match => match[0]);
  assert.deepEqual(imports, ["import { decodePacket } from './codec.mjs';"]);
});

test('the independent native audit rejects a forged plan, altered intermediate frame, and unbacked result', async () => {
  const scenario = generateCases({ cycle: 1, perFamily: 1 })[1];
  const episode = await runEpisode(scenario);
  assert.equal(episode.solved, true);
  const actual = auditNativeEpisode(scenario, episode);
  assert.equal(actual.valid, true, JSON.stringify(actual.firstMismatch));
  assert.ok(actual.plannedEffectsChecked > 1);
  assert.equal(actual.playedActionsChecked, episode.commands);
  const forgedPlan = structuredClone(episode);
  forgedPlan.plans.find(plan => plan.effects.length).effects[0].requires.push({ fact: 'unobserved_permission', value: true });
  assert.equal(auditNativeEpisode(scenario, forgedPlan).valid, false);
  const alteredFrame = structuredClone(episode);
  alteredFrame.trace[0].animationFacts[0].armed = true;
  assert.equal(auditNativeEpisode(scenario, alteredFrame).firstMismatch.kind, 'intermediate_return_disagrees_with_independent_physics');
  const unbackedResult = structuredClone(episode);
  unbackedResult.solved = false;
  assert.equal(auditNativeEpisode(scenario, unbackedResult).firstMismatch.kind, 'official_victory_mismatch');
});
