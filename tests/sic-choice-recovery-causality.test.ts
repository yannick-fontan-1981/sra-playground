import assert from 'node:assert/strict';
import test from 'node:test';
import { createPreparedEffects } from '../src/sic/test-prepared-effects.ts';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { officialLossRationale, selectRecoveryRationale } from '../src/sic/choice-recovery-rationale.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { recoverExperimentRoute } from '../src/sic/experiment-grammar.ts';
import { closedSupportRegion } from '../src/sic/compose-support-plan.ts';
import type { Board } from '../src/sic/contact-frontier-search.ts';
import type { RelayModel, RelayState } from '../src/sic/observed-relay-plan.ts';
import { sicObservedMotionCycle, sicObservedRecoverableSupportRoute, sicObservedTransportDeadlock,
  type NativeObservation } from '../src/logos-engine/v6-native-types.ts';

const entry = 'recovery-review:epoch:1:revision:1:frame:abcdef01';
const prior = 'recovery-review:epoch:1:revision:3:frame:abcdef03';
const current = 'recovery-review:epoch:1:revision:5:frame:abcdef05';
const at = { observationRef: current, sequence: 4, level: 1, stepIndex: 0 };
const observation = { observation_ref: current, level_epoch: 1, revision: 5, frame_hash: 'abcdef05' } as NativeObservation;
const capabilities = { automatic: true, canUndo: false, canReset: true };

function reset(source: unknown, reason: string) {
  const choice = selectRecoveryRationale(source as ChoiceRationale | undefined, 'reset', { reason, ...capabilities }, at);
  assert.ok(choice);
  const why = resolutionSentence(choice.clause, [], choice);
  assert.ok(why);
  return { choice, why };
}

test('the transport reset consumes a current closure proof, not a stale or absent one', () => {
  const family = createPreparedEffects();
  const memory: any = family.state();
  memory.contactFrontier = { deadlock: { ref: current, previous: prior, edge: 'observed-push', configurations: 97 } };
  family.restore(memory);
  assert.equal(family.requestedStopReason!(observation), sicObservedTransportDeadlock);
  const source = family.requestedStopRationale!(observation, sicObservedTransportDeadlock);
  const rendered = reset(source, sicObservedTransportDeadlock);
  assert.equal(rendered.choice.criterion, 'recovery.reset.transport_deadlock');
  assert.match(rendered.why, /did not find a route among 97 arrangements with the measured rules.*earlier arrangement had a predicted route/);
  assert.deepEqual(rendered.choice.evidence, [current, prior]);
  memory.contactFrontier.deadlock.repair = { project: { steps: [{}] },
    priorPushes: ['ACTION1'], remainingPushes: [] };
  family.restore(memory);
  const blocked = reset(family.requestedStopRationale!(observation, sicObservedTransportDeadlock), sicObservedTransportDeadlock);
  assert.match(blocked.why, /SIC found no available push for the movable piece/);
  memory.contactFrontier.deadlock.repair.remainingPushes = ['ACTION2'];
  family.restore(memory);
  assert.doesNotMatch(reset(family.requestedStopRationale!(observation, sicObservedTransportDeadlock), sicObservedTransportDeadlock).why,
    /no available push/);
  memory.contactFrontier.deadlock.ref = prior;
  family.restore(memory);
  assert.equal(family.requestedStopReason!(observation), null);
  assert.equal(family.requestedStopRationale!(observation, sicObservedTransportDeadlock), undefined);
  delete memory.contactFrontier.deadlock;
  family.restore(memory);
  assert.equal(family.requestedStopRationale!(observation, sicObservedTransportDeadlock), undefined);
  // Later source mutation cannot turn the retained pre-reset cause into a success.
  assert.match(rendered.why, /did not find a route among 97 arrangements/);
});

test('a reachable support transfer or an exhausted search budget cannot provide transport closure evidence', () => {
  const board: Board = { width: 9, height: 4, floor: new Set([0, 11, 12, 13, 15, 34]), actor: 11,
    goals: [15], parts: [0, 34], roles: ['load', 'exchanger'], pivotIndex: 1,
    motors: [{ op: 'east', delta: 1 }, { op: 'west', delta: -1 }, { op: 'north', delta: -9 }, { op: 'south', delta: 9 }],
    transport: { op: 'exchange', land: from => from === 0 ? 12 : from === 12 ? 0 : null } };
  assert.equal(closedSupportRegion(board, 100, new Set(['load'])), null,
    'An independently movable support still enables passage; immobility of the other object is insufficient.');
  const inaccessible = { ...board, transport: { op: 'exchange', land: () => null } };
  assert.ok(closedSupportRegion(inaccessible, 100, new Set(['load']))! > 0);
  assert.equal(closedSupportRegion(board, 1, new Set(['load'])), null,
    'A search budget limit must not be narrated as zero possible routes.');
});

test('a revision reset retains the measured rules and changes its reason when the recovery cause changes', () => {
  const family = createObservedActorComposition();
  const laws = { '3,4': { control: '3,4', closedWhenPressed: true, evidence: [prior] } };
  const memory: any = { ...family.state(), epoch: 1, revisionRestartAt: current, revisionGateLaws: laws,
    revisionRestartChoice: { reason: 'revision_restart', checked: 2, previousMirrors: 'previous arrangement',
      currentMirrors: 'changed arrangement', laws: 1 } };
  family.restore(memory);
  const source = family.requestedStopRationale!(observation, sicObservedMotionCycle);
  const rendered = reset(source, sicObservedMotionCycle);
  assert.equal(rendered.choice.criterion, 'recovery.reset.actor_revision_restart');
  assert.match(rendered.why, /reflectors moved.*did not find a route among 2 tested arrangements.*keeps 1 rule from the earlier observations/);
  assert.deepEqual(rendered.choice.evidence, [current, prior]);
  const preserved: any = family.stateAfterLevelReset!(observation, [], undefined, sicObservedMotionCycle);
  assert.deepEqual(preserved.revisionGateLaws, laws);
  assert.deepEqual(preserved.revisionResetProof, [prior]);
  assert.equal(preserved.revisionRestarted, true);
  delete memory.revisionRestartAt;
  delete memory.revisionRestartChoice;
  memory.motion = { last: current, cycle: ['a', 'b'], visits: ['a', 'b', 'a', 'b', 'a', 'b'] };
  family.restore(memory);
  const repeated = reset(family.requestedStopRationale!(observation, sicObservedMotionCycle), sicObservedMotionCycle);
  assert.equal(repeated.choice.criterion, 'recovery.reset.actor_motion_cycle');
  assert.match(repeated.why, /sequence of 2 positions.*3 cycles/);
  assert.doesNotMatch(repeated.why, /tested arrangements|measured rule/);
});

test('support recovery names the retained entry route and refuses an unrecorded cost instead of inventing zero', () => {
  const family = createObservedActorComposition();
  const memory: any = { ...family.state(), epoch: 1,
    mobileSupportEntry: { reference: entry }, mobileSupportRestart: { at: current,
      route: [{ actor: 0, action: 'ACTION2' }, { actor: 1, action: 'ACTION3' }], cost: 3, budget: 10 },
    hydraulic: { evidence: prior }, mobileSupportMotion: { load: { reference: prior } } };
  family.restore(memory);
  const source = family.requestedStopRationale!(observation, sicObservedRecoverableSupportRoute);
  const rendered = reset(source, sicObservedRecoverableSupportRoute);
  assert.equal(rendered.choice.criterion, 'recovery.reset.actor_support_recovery');
  assert.match(rendered.why, /cannot reach the required destinations from the current arrangement with the measured rules.*predicted route from the initial arrangement.*requires 2 moves and 1 selection click.*10 remaining commands/);
  assert.deepEqual(rendered.choice.evidence, [current, entry, prior]);
  delete memory.mobileSupportRestart.cost;
  family.restore(memory);
  assert.equal(family.requestedStopRationale!(observation, sicObservedRecoverableSupportRoute), undefined);
  const future = { ...(source as ChoiceRationale), evidence: [current.replace('revision:5', 'revision:6')] };
  assert.equal(captureChoiceRationale(future, at), undefined);
});

test('entry recovery needs a closed current search and an available entry route; a limit alone stays undecided', async () => {
  const pivot = 8 + 8 * 64, resting = pivot + 64, goal = pivot + 1, trapped = goal + 1;
  const model: RelayModel = { floor: new Set([pivot, resting, goal, trapped]), water: new Set(), gates: [],
    plate: null, goals: [goal], arms: [[64, 1]], controls: [[]], capacity: [0], trigger: 'ACTION7', nearestReflection: true };
  const initial: RelayState = { actors: [resting], reflectors: [pivot], loads: [], supports: [] };
  const blocked = { ...initial, reflectors: [trapped] };
  const search = { maxNodes: 80, singleStep: true, yieldControl: async () => {} };
  const route = await recoverExperimentRoute(model, blocked, initial, 0, search);
  assert.equal(route?.length, 1);
  assert.equal(route![0]!.after.actors[0], goal);
  assert.equal(await recoverExperimentRoute(model, blocked, initial, 0, { ...search, maxNodes: 0 }), undefined);
  assert.equal(await recoverExperimentRoute(model, initial, blocked, 0, search), undefined);
  assert.equal(await recoverExperimentRoute(model, blocked, blocked, 0, search), undefined);
});

test('an official-loss reset is specific to the fatal command and an available retry budget', () => {
  const facts = { command: 'ACTION4', sequence: 4, remaining: 45, remainingMs: 1500, newFatalChoice: true, state: 'GAME_OVER' };
  const source = officialLossRationale(facts, [current]);
  const rendered = reset(source, 'sic_observed_game_over');
  assert.equal(rendered.choice.criterion, 'recovery.reset.official_loss');
  assert.match(rendered.why, /game ended the trial after Right.*45 remaining actions/);
  assert.equal(officialLossRationale({ ...facts, state: 'NOT_FINISHED' }, [current]), undefined);
  assert.equal(officialLossRationale({ ...facts, newFatalChoice: false }, [current]), undefined);
  assert.equal(officialLossRationale({ ...facts, remainingMs: 0 }, [current]), undefined);
  assert.equal(selectRecoveryRationale(source, 'reset', { reason: 'sic_observed_game_over', ...capabilities, canReset: false }, at), undefined);
  facts.command = 'ACTION1'; facts.state = 'WIN';
  assert.match(resolutionSentence(rendered.choice.clause, [], rendered.choice)!, /trial after Right/);
  assert.equal((rendered.choice.facts.cause as any).state, 'GAME_OVER');
});
