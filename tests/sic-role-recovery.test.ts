import assert from 'node:assert/strict';
import test from 'node:test';
import { createDim5Backend } from '../src/games/dim5/backend.ts';
import { advance, confirms, readBoard } from '../src/sic/context-board.ts';
import { readRole, recordRole, type RoleProposal } from '../src/sic/context-route.ts';
import { transportStances } from '../src/sic/transport-stance.ts';
import type { NativeObservation, NativePoint } from '../src/logos-engine/v6-native-types.ts';
import type { JointScene } from '../src/logos-engine/v6-joint-transport.ts';

test('a contradicted contact ends the old suffix and preserves the measured command', () => {
  const sim = createDim5Backend();
  const start = sim.dispatch({ type: 'load', code: 'DIM5', level: 1 });
  const board = readBoard(start.frame)!;
  const intent = { actor: board.active, axis: 1 };
  const old = advance(board, intent)!;
  const { frame } = sim.dispatch({ type: 'action', actionId: 4 });
  assert(!confirms(old, frame));
  const proposal = {
    contextual: {
      board,
      controls: { ACTION4: 1 },
      proofs: ['prior'],
      ref: 'a',
      epoch: 1,
      path: [intent, intent],
      pushes: [],
      trial: { actor: board.active, mode: 'push' },
    },
    motions: [{ input: 'ACTION4', axis: 1 }],
  } as unknown as RoleProposal;
  const before = { observation_ref: 'a', level_epoch: 1 } as NativeObservation;
  const after = { observation_ref: 'b', level_epoch: 1 } as NativeObservation;
  assert.equal(readRole(proposal, 0, frame), undefined);
  const result = recordRole(proposal, 0, before, after, frame, undefined, start.frame);
  assert.equal(result.stopped, undefined);
  assert.deepEqual(result.controls, { ACTION4: 1 });
  assert.deepEqual(result.path, []);
  assert.equal(result.contact?.mode, 'pull');
  assert(!result.trial);
  assert(confirms(result.board, frame));
  assert(!readRole(proposal, 0, start.frame, start.frame));
});

const commands: Record<string, NativePoint> = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
function field(): JointScene {
  return {
    scale: 5,
    offset: [0, 0],
    wall_count: 0,
    sprite_count: 2,
    player: [1, 1],
    floor: new Set(['1,1', '1,2', '2,2', '3,2', '4,2']),
    boxes: new Set(['3,2']),
    targets: new Set(['4,2']),
  };
}
test('transport recovery preserves public inputs and independently verifies every push', async () => {
  const scene = field();
  const route = await transportStances(scene, commands);
  assert.deepEqual(
    route?.map(([action, push]) => [action, push]),
    [
      ['down', false],
      ['right', false],
      ['right', true],
    ],
  );
  assert.deepEqual(scene.boxes, new Set(['3,2']));
  assert.deepEqual(route?.at(-1)?.[2][1], scene.targets);
  assert.equal(await transportStances(scene, { ...commands, other: [1, 0] }), undefined);
  scene.floor.delete('4,2');
  assert.equal(await transportStances(scene, commands), undefined);
});
test('a supporting actor can carry a pulling actor, with no erasure of the original floor', () => {
  const b = readBoard(createDim5Backend().dispatch({ type: 'load', code: 'DIM5', level: 1 }).frame)!;
  const [r, c] = b.grid.roles;
  const scene = {
    ...b,
    positions: [99, 100],
    active: 0,
    cells: { 98: r!.load, 99: r!.floor, 100: c!.floor, 101: r!.floor },
    delivery: {
      ...b.delivery!,
      links: undefined,
      pulls: [0],
      ground: { 98: r!.floor, 99: r!.floor, 100: c!.floor, 101: r!.floor },
    },
  };
  const one = advance(scene, { actor: 0, axis: 1 })!;
  assert.deepEqual(one.positions, [100, 100]);
  const two = advance(one, { actor: 0, axis: 1 })!;
  assert.equal(two.cells[100], r!.load);
  assert.equal(two.delivery?.ground[100], c!.floor);
  assert.equal(scene.cells[98], r!.load);
});
