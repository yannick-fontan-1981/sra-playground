import assert from 'node:assert/strict';
import test from 'node:test';
import { exactJointPath, type JointScene } from '../src/logos-engine/v6-joint-transport.ts';

test('a legal push onto a square that cannot reach any target is distinguished from a blocked move', () => {
  const scene: JointScene = { scale: 2, offset: [0, 0], player: [2, 1], wall_count: 0, sprite_count: 3,
    floor: new Set(['0,1', '1,1', '2,1', '3,1', '0,2', '1,2', '2,2']),
    boxes: new Set(['1,1']), targets: new Set(['3,1']) };
  const directions = { Up: [0, -1], Down: [0, 1], Left: [-1, 0], Right: [1, 0] };
  const route = exactJointPath(scene, directions, 1, () => 0);
  assert.deepEqual(route.consideredStarts, [
    { action: 'Up', kind: 'blocked', at: [2, 0], obstruction: 'unmapped_floor', pushing: false },
    { action: 'Down', kind: 'walk', landing: [2, 2] },
    { action: 'Left', kind: 'cannot_reach_target', destination: [0, 1] },
    { action: 'Right', kind: 'walk', landing: [3, 1] },
  ]);
  assert.equal(route.path[0]?.[0], 'Down');
  assert.deepEqual(route.path.at(-1)?.[2][1], new Set(['3,1']));
});

test('a blocked push names the occupied landing and an available push reports its occupation change', () => {
  const floor = new Set(Array.from({ length: 20 }, (_, i) => `${i % 5},${Math.floor(i / 5)}`));
  const scene: JointScene = { scale: 2, offset: [0, 0], player: [1, 1], wall_count: 0, sprite_count: 5, floor,
    boxes: new Set(['2,1', '3,1']), targets: new Set(['2,2', '3,2']) };
  const directions = { Up: [0, -1], Down: [0, 1], Left: [-1, 0], Right: [1, 0] };
  const blocked = exactJointPath(scene, directions, 1, () => 0).consideredStarts.find(start => start.action === 'Right');
  assert.deepEqual(blocked, { action: 'Right', kind: 'blocked', at: [3, 1], obstruction: 'occupied', pushing: true });
  const afterApproach = exactJointPath({ ...scene, player: [2, 0] }, directions, 1, () => 0);
  assert.deepEqual(afterApproach.consideredStarts.find(start => start.action === 'Down'),
    { action: 'Down', kind: 'push', landing: [2, 1], destination: [2, 2], markedBefore: false, markedAfter: true });
});
