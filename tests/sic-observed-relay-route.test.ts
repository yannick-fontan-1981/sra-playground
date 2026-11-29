import assert from 'node:assert/strict';
import test from 'node:test';
import { inferRelayBindings, type RelayScene } from '../src/sic/relay-configuration.ts';
import { findRelayPlan, relayTransitionKey, relayTranslationIndependentOfGate, type RelayModel, type RelayStep } from '../src/sic/observed-relay-plan.ts';
import type { NativeBox, NativePoint } from '../src/logos-engine/v6-native-types.ts';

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
