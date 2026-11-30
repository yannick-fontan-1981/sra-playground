import assert from 'node:assert/strict';
import test from 'node:test';
import { inferRelayBindings, type RelayScene } from '../src/sic/relay-configuration.ts';
import { findRelayPlan, relaySingleSteps, relayTransitionKey, relayTranslationIndependentOfGate, type RelayModel, type RelayStep } from '../src/sic/observed-relay-plan.ts';
import type { NativeBox, NativePoint } from '../src/logos-engine/v6-native-types.ts';

test('recovery distinguishes an exhausted relay from a search stopped at its bound', async () => {
  const pose = { actors: [65], reflectors: [], loads: [], supports: [] };
  const model: RelayModel = {
    floor: new Set([65, 66]), water: new Set([90]), gates: [], plate: null, goals: [90],
    arms: [], controls: [[{ action: 'east', axis: 1 }]], capacity: [0], trigger: '',
    observedTargets: [66],
  };
  let exhausted = false;
  const options = { yieldControl: async () => {}, onExhausted: () => { exhausted = true; } };
  assert.equal(await findRelayPlan(model, pose, { ...options, maxNodes: 1 }), undefined);
  assert.equal(exhausted, false);
  assert.equal(await findRelayPlan(model, pose, { ...options, maxNodes: 8 }), undefined);
  assert.equal(exhausted, true);
});

test('a walk stops at the hydraulic control so the other actor can use the phase', async () => {
  const pose = { actors: [65, 193], reflectors: [], loads: [], supports: [] };
  const east = { action: 'east', axis: 1 };
  const model: RelayModel = {
    floor: new Set([65, 66, 67, 193, 195]), water: new Set([194]), gates: [], plate: null, goals: [67, 195],
    arms: [], controls: [[east], [east]], capacity: [0, 0], trigger: '',
    platforms: [{ cell: 194, control: 66, activeWhenPressed: true }],
  };

  const route = await findRelayPlan(model, pose, { maxNodes: 24, yieldControl: async () => {} });
  assert.deepEqual(route?.map(step => step.actor), [0, 1, 1, 0]);
  assert.deepEqual(route?.map(step => step.after.actors), [[66, 193], [66, 194], [66, 195], [67, 195]]);
});

test('a supported step can consume hydraulic availability and transport a separate footing', () => {
  const pose = { actors: [66, 75], reflectors: [], loads: [], supports: [132] };
  const model: RelayModel = {
    floor: new Set([66, 75]), water: new Set([67, 132, 133]), gates: [], plate: null, goals: [],
    arms: [], controls: [[{ action: 'east', axis: 1 }], []], capacity: [0, 0], trigger: '',
    mobileSupports: [2], platforms: [{ cell: 67, control: 75, activeWhenPressed: true }],
  };

  const [crossing] = relaySingleSteps(model, pose);
  assert.deepEqual(crossing?.after.actors, [67, 75]);
  assert.deepEqual(crossing?.after.supports, [133]);
  assert.deepEqual(relaySingleSteps({ ...model, mobileSupports: undefined }, pose)[0]?.after.supports, [132]);
  assert.deepEqual(relaySingleSteps({ ...model, platforms: [] }, pose), []);

  const heldFooting = { ...pose, supports: [132], actors: [66, 132] };
  const [fixedSupport] = relaySingleSteps({ ...model, floor: new Set([66, 67]) }, heldFooting);
  assert.deepEqual(fixedSupport?.after.supports, [132]);
});

test('a translation separates an unobserved gate from the proofs it consumes', () => {
  const gate = { cell: 130, control: 68, closedWhenPressed: false };
  const before = { actors: [66, 68], reflectors: [324], loads: [258], supports: [] };
  const after = { ...before, actors: [67, 68] };
  const step: RelayStep = { actor: 0, action: 'east', before, after, projected: [] };

  assert.equal(relayTranslationIndependentOfGate(step, gate, null, 1), true);
  assert.equal(relayTranslationIndependentOfGate(step, gate, null, undefined), false);
  assert.equal(relayTranslationIndependentOfGate(step, gate, null, -1), false);
  assert.equal(relayTranslationIndependentOfGate({ ...step, projected: [132] }, gate, null, 1), false);
  assert.equal(relayTranslationIndependentOfGate({ ...step, after: { ...after, actors: [67, 69] } }, gate, null, 1), false);
  assert.equal(relayTranslationIndependentOfGate({ ...step, after: { ...after, loads: [gate.cell] } }, gate, null, 1), false);
});

test('a refuted reflection or walk is excluded only from its exact pose and actor', async () => {
  const from = { actors: [65], reflectors: [66], loads: [], supports: [] };
  const landing = 130;
  const model: RelayModel = {
    floor: new Set([65, 66, 129, landing]), water: new Set(), gates: [], plate: null, goals: [landing],
    arms: [[-1, 64]], controls: [[{ action: 'south', axis: 64 }, { action: 'east', axis: 1 }]],
    capacity: [0], trigger: 'look"through',
  };
  const options = { maxNodes: 12, yieldControl: async () => {} };
  const commands = async (refuted?: Set<string>) =>
    (await findRelayPlan({ ...model, refuted }, from, options))?.map(step => step.action);
  assert.deepEqual(await commands(), [model.trigger]);
  const wrongActor = relayTransitionKey(from, 1, model.trigger);
  assert.deepEqual(await commands(new Set([wrongActor])), [model.trigger]);
  const reflection = relayTransitionKey(from, 0, model.trigger);
  assert.deepEqual(await commands(new Set([reflection])), ['south', 'east']);
  const walk = relayTransitionKey(from, 0, 'south');
  assert.equal(await commands(new Set([reflection, walk])), undefined);
});

test('visible wire pixels bind controllers even when the frame covers part of each wire', () => {
  const support = (ref: string, x: number, y: number) => ({
    ref, point: [x, y] as NativePoint, bbox: [x - 1, y - 1, x + 1, y + 1] as NativeBox,
  });
  const source = support('source', 10, 3), goal = support('goal', 10, 8);
  const scene: RelayScene = {
    objects: [support('right', 15, 6), goal, source, support('left', 4, 6)],
    controls: [{ ...support('first', 4, 20), radius: 1 }, { ...support('second', 15, 20), radius: 1 }],
    goal, background: 0, frame: [0, 0, 19, 12],
  };
  const rows = Array.from({ length: 23 }, () => Array<number>(20).fill(0));
  for (let y = 6; y <= 20; y++) {
    rows[y]![4] = 3;
    rows[y]![15] = 3;
  }
  rows[12]!.fill(8);

  assert.deepEqual(inferRelayBindings(scene, source, rows), { 0: 'left', 1: 'right' });
  rows[10]![4] = scene.background;
  assert.deepEqual(inferRelayBindings(scene, source, rows), {});
});


test('a held gate can support a peer displacement through an intermediate site', async () => {
  const weight = 131;
  const origin = { actors: [66, 67], reflectors: [], loads: [weight], supports: [] };
  const model: RelayModel = {
    floor: new Set([66, 67, 68, 69, 70, weight]), water: new Set(),
    gates: [{ cell: 68, control: weight, closedWhenPressed: false }],
    plate: null, goals: [69, 70], arms: [], controls: [[{ action: 'east', axis: 1 }], []],
    capacity: [1, 0], trigger: '', heldLoadControls: [weight],
  };
  const options = { maxNodes: 32, yieldControl: async () => {} };
  assert.equal(await findRelayPlan(model, origin, options), undefined);
  const composed = { ...model, allowIntermediatePeerPush: true };
  assert.equal(await findRelayPlan(composed, { ...origin, loads: [] }, options), undefined);
  const route = await findRelayPlan(composed, origin, options);
  assert.deepEqual(route?.map(step => step.after.actors), [[67, 68], [68, 69], [69, 70]]);
  assert.deepEqual(route?.map(step => step.after.loads), [[weight], [weight], [weight]]);
});

test('a coupled move that consumes a required control load as footing is inadmissible', () => {
  const weight = 130;
  const origin = { actors: [66], reflectors: [], loads: [weight], supports: [] };
  const model: RelayModel = {
    floor: new Set([66, 67, weight]), water: new Set([131]), gates: [], plate: null, goals: [67],
    arms: [], controls: [[{ action: 'east', axis: 1 }]], capacity: [0], trigger: '',
    parallel: [1], trialSupport: true,
  };
  const [unheld] = relaySingleSteps(model, origin);
  assert.deepEqual(unheld?.after.supports, [131]);
  assert.deepEqual(unheld?.after.loads, []);
  assert.deepEqual(relaySingleSteps({ ...model, heldLoadControls: [weight] }, origin), []);
});
