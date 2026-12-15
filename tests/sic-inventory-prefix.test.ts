import test from 'node:test';
import assert from 'node:assert/strict';
import { createSicVerifyInventoryTransfer } from '../src/sic/inventory-access.ts';
import type { NativeObservation, NativeBox } from '../src/logos-engine/v6-native-types.ts';

for (const [vertical, step, ink, input] of [
  [false, 3, 5, 'ACTION4'],
  [true, 4, 9, 'ACTION2'],
] as const) {
  test(
    'Each unrecorded walk in an inventory prefix uses the previous verified reserve ' + input,
    async () => {
      const scene = {
        actor: 'moving',
        slot: { bounds: [0, 2, 0, 2], pixels: [[0]] },
        meter: { x: 2, y: 0, value: ink },
        boxes: [0, 1, 2, 3].map((i) => {
          const x = vertical ? 3 : 3 + i * step,
            y = vertical ? 3 + i * step : 3;
          return [x, y, x + step - 1, y + step - 1] as NativeBox;
        }),
        map: { nodes: Array.from({ length: 4 }, () => ({ gate: null })) },
      };
      const obs = (i: number) =>
        ({
          level_epoch: 1,
          state: 'NOT_FINISHED',
          levels_completed: 0,
          entities: [{ signature: scene.actor, bbox: scene.boxes[i] }],
          available_action_refs: [input],
        }) as unknown as NativeObservation;
      const position = (i: number) => ({
        at: i,
        held: null,
        opened: 0,
        charged: false,
        objects: [],
        energy: 7 - i,
      });
      const rows = (i: number) => [
        Array<number>(2)
          .fill(0)
          .concat(Array<number>(7 - i).fill(ink)),
        [0],
        [0],
      ];
      const state = {
        position: position(0),
        scene,
        epoch: 1,
        route: [1, 2, 3].map((i) => ({ input, kind: 'walk', position: position(i) })),
      };
      const family = createSicVerifyInventoryTransfer();
      family.restore!({ state: null, inventoryRoute: state });
      const p = {
        routeState: state,
        actions: state.route.map(() => ({ action_ref: input, data: {} })),
      } as unknown as Parameters<typeof family.after>[0];
      for (let i = 0; i < 3; i++) {
        const r = await family.after(p, i, obs(i), obs(i + 1), rows(i), rows(i + 1));
        assert.equal(r.matched, true, 'step ' + (i + 1));
        assert.equal(r.seal_prefix, i === 2);
      }
      const wrong = await family.after(p, 1, obs(1), obs(2), rows(1), rows(1));
      assert.equal(wrong.matched, false);
      assert.equal(wrong.seal_prefix, true);
    },
  );
}
