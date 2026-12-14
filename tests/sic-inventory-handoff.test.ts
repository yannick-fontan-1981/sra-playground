import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSicVerifyInventoryTransfer } from '../src/sic/inventory-access.ts';
import { inventoryStarts, type InventoryPosition } from '../src/sic/inventory-route-plan.ts';
import type { InventoryRouteScene } from '../src/sic/inventory-route-observation.ts';
import type { NativeObservation, NativeBox, NativePoint } from '../src/logos-engine/v6-native-types.ts';

for (const [input, ink, pitch, dx, dy] of [
  ['ACTION4', 5, 3, 1, 0],
  ['ACTION1', 11, 4, 0, -1],
] as const) {
  test('The inventory reader can verify a crossing performed by another strategy ' + input, async () => {
    const frame = (energy: number, held: boolean) => {
      const rows = Array.from({ length: 24 }, () => Array<number>(24).fill(0));
      for (let i = 0; i < energy; i++) rows[0]![i] = ink;
      if (held)
        for (let x = 1; x < pitch - 1; x++) for (let y = 1; y < pitch - 1; y++) rows[2 + y]![x + 2] = ink;
      return rows;
    };
    const delta: NativePoint = [dy, dx];
    const sites = [0, 1, 2].map((i) => [3 + dy * i, 1 + dx * i] as NativePoint);
    const boxes = sites.map(
      ([r, c]) => [c * pitch, r * pitch + 4, (c + 1) * pitch - 1, (r + 1) * pitch + 3] as NativeBox,
    );
    const scene: InventoryRouteScene = {
      actor: 'piece',
      boxes,
      meter: { x: 0, y: 0, value: ink },
      interaction: 'ACTION5',
      moves: [{ input, delta }],
      slot: {
        bounds: [2, 2, 1 + pitch, 1 + pitch],
        pixels: Array.from({ length: pitch }, () => Array<number>(pitch).fill(0)),
        evidence: 'slot',
      },
      opaqueSlotInk: ink,
      links: [],
      map: {
        goal: 2,
        recharge: 0,
        nodes: sites.map((at, i) => ({ at, ordinary: true, gate: i === 1 ? 0 : null, charge: false })),
      },
    };
    const position: InventoryPosition = {
      at: 0,
      held: 0,
      energy: 6,
      charged: false,
      opened: 0,
      objects: [-1],
    };
    const start = inventoryStarts(scene.map, position, scene.moves, scene.interaction)[0]!;
    assert.ok('step' in start && start.step.kind === 'unlock');
    const finish = inventoryStarts(scene.map, start.step.position, scene.moves, scene.interaction)[0]!;
    assert.ok('step' in finish && finish.step.kind === 'finish');
    const obs = (i: number) =>
      ({
        level_epoch: 4,
        levels_completed: 3,
        state: 'NOT_FINISHED',
        frame_hash: 'frame' + i,
        observation_ref: 'view' + i,
        available_action_refs: [input, 'ACTION5'],
        entities: [{ signature: 'piece', bbox: boxes[i] }],
      }) as unknown as NativeObservation;
    const tryMove = async (fault = '') => {
      const reader = createSicVerifyInventoryTransfer();
      const read = structuredClone(scene);
      if (fault === 'ambiguous') read.moves.push({ input, delta });
      const prior = {
        epoch: 4,
        scene: read,
        position,
        route: fault === 'detour' ? [finish.step, start.step] : [start.step, finish.step],
        depositProven: false,
        stopped: false,
        evidence: ['view0'],
      };
      reader.restore!({ state: null, inventoryRoute: prior });
      const before = obs(0),
        after = obs(fault === 'elsewhere' ? 2 : 1);
      await reader.observePublicOutcome!(
        { ...before, ...(fault === 'stale' ? { observation_ref: 'another' } : {}) },
        { ...after, ...(fault === 'epoch' ? { level_epoch: 5 } : {}) },
        { action_ref: fault === 'other' ? 'ACTION5' : input, data: {} },
        frame(6, true),
        frame(fault === 'energy' ? 3 : 5, fault === 'held'),
      );
      return reader.state!().inventoryRoute as typeof prior;
    };
    const moved = await tryMove();
    assert.deepEqual(moved.position, start.step.position);
    assert.deepEqual(moved.evidence, ['view0', 'view1']);
    assert.deepEqual(moved.route, [finish.step]);
    const detour = await tryMove('detour');
    assert.deepEqual(detour.position, start.step.position);
    assert.deepEqual(detour.route, []);
    for (const fault of ['ambiguous', 'elsewhere', 'stale', 'epoch', 'other', 'held', 'energy']) {
      const still = await tryMove(fault);
      assert.deepEqual(still.position, position, fault);
      assert.deepEqual(still.evidence, ['view0'], fault);
    }
  });
}
