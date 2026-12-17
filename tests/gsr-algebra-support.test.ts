import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDim3Backend } from '../src/games/dim3/backend.ts';
import { advance, confirms, readBoard, type Board } from '../src/sic/context-board.ts';
import { planDelivery } from '../src/sic/context-delivery.ts';
import { supportBindings } from '../src/sic/context-support.ts';

test('co-location is a directed relation and ambiguous self support is disallowed', () => {
  assert.deepEqual(
    supportBindings([
      { ink: 20, surfaces: [1, 30] },
      { ink: 30, surfaces: [2] },
    ])?.pairs,
    [[0, 1]],
  );
  assert.equal(
    supportBindings([
      { ink: 20, surfaces: [20] },
      { ink: 30, surfaces: [2] },
    ]),
    undefined,
  );
});
for (const flip of [false, true])
  test(
    'independent physical receipts validate and refute the proposed roles ' +
      (flip ? 'transposed' : 'original'),
    async () => {
      const game = createDim3Backend();
      let frame = game.dispatch({ type: 'load', code: 'DIM3', level: 1 });
      const visible = () =>
        flip ? frame.frame[0]!.map((_, i) => frame.frame.map((r) => r[i]!)) : frame.frame;
      const first = readBoard(visible());
      assert.ok(first?.delivery?.support);
      const doubtful = structuredClone(visible()).map((r) => [...r]);
      const { left, top, pitch } = first.grid,
        start = first.positions[first.active]!;
      doubtful[top + (start >> 6) * pitch + Math.floor(pitch / 2)]![
        left + (start % 64) * pitch + Math.floor(pitch / 2)
      ] = first.grid.roles[first.active]!.ink;
      assert.equal(readBoard(doubtful), undefined);
      let b: Board = first;
      const plan = await planDelivery(b);
      assert.ok(plan.steps?.length);
      let nested = 0;
      for (const intent of plan.steps) {
        while (intent.actor !== b.active) {
          frame = game.dispatch({ type: 'action', actionId: 5, data: {} });
          b = { ...b, active: (b.active + 1) % b.positions.length };
          assert.ok(confirms(b, visible()));
        }
        const next = advance(b, intent);
        assert.ok(next);
        const actionId = (flip ? [-1, 1, -64, 64] : [-64, 64, -1, 1]).indexOf(intent.axis) + 1;
        frame = game.dispatch({ type: 'action', actionId, data: {} });
        if (frame.levelsCompleted) break;
        assert.ok(confirms(next, visible()));
        if (new Set(next.positions).size < next.positions.length) {
          nested++;
          const n = next.positions[intent.actor]!;
          const corrupted = visible().map((r) => [...r]);
          corrupted[top + (n >> 6) * pitch + Math.floor(pitch / 2)]![
            left + (n % 64) * pitch + Math.floor(pitch / 2)
          ] = next.grid.roles[next.active]!.ink;
          assert.equal(confirms(next, corrupted), false);
          const below = next.positions.findIndex((m, i) => m === n && i !== intent.actor);
          assert.equal(advance(next, { actor: below, axis: 1 }), undefined);
          const without = {
            ...b,
            delivery: { ...b.delivery!, support: { pairs: [], above: b.delivery!.support!.above } },
          };
          assert.equal(advance(without, intent), undefined);
        }
        b = next;
      }
      assert.ok(nested > 0);
      assert.equal(frame.levelsCompleted, 1);
    },
  );
