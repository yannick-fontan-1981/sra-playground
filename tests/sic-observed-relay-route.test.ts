import assert from 'node:assert/strict';
import test from 'node:test';
import { inferRelayBindings, type RelayScene } from '../src/sic/relay-configuration.ts';
import type { NativeBox, NativePoint } from '../src/logos-engine/v6-native-types.ts';
import { findRelayPlan, relayTransitionKey, type RelayModel, type RelayState } from '../src/sic/observed-relay-plan.ts';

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

test('a witnessed exchange stays available from another stance after a specific forecast is contradicted', async () => {
  const start: RelayState = { actors: [65, 72], loads: [67], reflectors: [], supports: [] };
  const model: RelayModel = {
    floor: new Set([65, 66, 67, 72, 129, 130, 131]), water: new Set(), gates: [], plate: null,
    goals: [67, 72], arms: [], controls: [[{ action: 'right', axis: 1 }, { action: 'down', axis: 64 },
      { action: 'up', axis: -64 }], []], trigger: '', capacity: [0, 0], exchanges: [{ cargo: 'measured-exchange' }],
  };
  const options = { maxNodes: 80, yieldControl: async () => {} };
  const first = (await findRelayPlan(model, start, options))?.[0];
  assert.equal(first?.action, 'right');
  assert.deepEqual(first?.after.actors, [67, 72]);
  assert.deepEqual(first?.after.loads, [65]);
  const refuted = relayTransitionKey(first!.before, first!.actor, first!.action, first!.after);
  const revised = await findRelayPlan({ ...model, refutedTransitions: new Set([refuted]) }, start, options);
  assert.equal(revised?.[0]?.action, 'down');
  assert.deepEqual(revised?.at(-1)?.after.actors, [67, 72]);
  assert.deepEqual(revised?.at(-1)?.after.loads, [131]);
});

test('a disconnected destination rejects only the modeled route, while a possible support admits search', async () => {
  const start: RelayState = { actors: [65, 70], loads: [66], reflectors: [], supports: [] };
  const model: RelayModel = {
    floor: new Set([65, 66, 68, 70]), water: new Set(), gates: [], plate: null,
    goals: [68, 70], arms: [], controls: [[{ action: 'right', axis: 1 }], []], trigger: '', capacity: [1, 0],
  };
  let searched = false;
  const options = { maxNodes: 30, yieldControl: async () => { searched = true; } };
  assert.equal(await findRelayPlan(model, start, options), undefined);
  assert.equal(searched, false);
  const route = await findRelayPlan({ ...model, water: new Set([67]) }, start, options);
  assert.equal(searched, true);
  assert.deepEqual(route?.at(-1)?.after.actors, [68, 70]);
  assert.deepEqual(route?.at(-1)?.after.supports, [67]);
});

test('a measured reflection can cross transparent cells between disconnected footholds', async () => {
  for (const [incoming, outgoing] of [[-1,-64],[64,1]] as const) {
    const mirror = 260, source = mirror + 3 * incoming, destination = mirror + 3 * outgoing;
    const pose: RelayState = { actors: [source], reflectors: [mirror], supports: [], loads: [] };
    const model: RelayModel = {
      floor: new Set([source,mirror,destination]), water: new Set(), gates: [], plate: null,
      goals: [destination], arms: [[incoming,outgoing]], controls: [[]], capacity: [0], trigger: 'reflect',
      rayTransparent: new Set([mirror + incoming, mirror + 2 * incoming, mirror + outgoing, mirror + 2 * outgoing]),
    };
    const options = { maxNodes: 20, yieldControl: async () => {} };
    const route = await findRelayPlan(model, pose, options);
    assert.deepEqual(route?.at(-1)?.after.actors, [destination]);
    assert.equal(await findRelayPlan({ ...model, rayTransparent: new Set([mirror + incoming]) }, pose, options), undefined);
  }
});
