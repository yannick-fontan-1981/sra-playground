import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnoseAccess } from '../src/sic/access-diagnosis.ts';
import { advance, readBoard, confirms } from '../src/sic/context-board.ts';
import { planDelivery } from '../src/sic/context-delivery.ts';
import { createDim2Backend } from '../src/games/dim2/backend.ts';
import { sourceInterface } from '../scripts/sic-study-source-interface.mjs';

test('diagnosis refuses a relaxed witness without a real preparation and joint replay', async () => {
  const query = {
    search: async (relaxed: boolean) => (relaxed ? ['go'] : undefined),
    conflict: () => ({ sites: [5], first: 0 }),
    repair: async () => ['remove'],
    accepts: (steps: readonly string[]) => steps.join() === 'remove,go',
  };
  const result = await diagnoseAccess(query);
  assert.equal(result.diagnosis.kind, 'interference');
  assert.deepEqual(result.steps, ['remove', 'go']);
  for (const [stage, overrides] of [
    ['relaxation', { search: async () => undefined }],
    ['attribution', { conflict: () => undefined }],
    ['repair', { repair: async () => undefined }],
    ['replay', { accepts: () => false }],
  ] as const) {
    const blocked = await diagnoseAccess({ ...query, ...overrides });
    assert.deepEqual(blocked.diagnosis, { kind: 'unresolved', stage });
    assert.equal(blocked.steps, undefined);
  }
});
test('a direct solution does not need to relax the world', async () => {
  const result = await diagnoseAccess({
    search: async (relaxed) => {
      assert.equal(relaxed, false);
      return ['go'];
    },
    conflict: () => assert.fail(),
    repair: async () => assert.fail(),
    accepts: (steps) => steps.length === 1,
  });
  assert.equal(result.diagnosis.kind, 'direct');
});
for (const variation of ['palette-controls', 'reflection']) {
  test('an obstacle requires a helper before delivery under ' + variation, async () => {
    const sim = sourceInterface(createDim2Backend(), variation);
    const { frame } = sim.dispatch({ type: 'load', code: 'DIM2', level: 1 });
    const board = readBoard(frame);
    assert.ok(board?.delivery);
    const { steps, diagnosis } = await planDelivery(board);
    assert.ok(steps?.length && diagnosis.kind === 'interference');
    assert.ok(diagnosis.sites.length > 0 && diagnosis.preparation > 0);
    assert.notEqual(steps[0]!.actor, board.delivery.owner);
    let pose = board;
    for (const step of steps) {
      const next = advance(pose, step);
      assert.ok(next);
      pose = next;
    }
    const { owner, sites } = board.delivery;
    assert.equal(pose.positions[owner], pose.grid.roles[owner]!.goal);
    assert.ok(sites.every((n) => pose.cells[n] === board.grid.roles[owner]!.load));
    assert.equal(confirms(pose, frame), false);
    assert.ok(confirms(board, frame));
  });
}
