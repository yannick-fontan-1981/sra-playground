import test from 'node:test';
import assert from 'node:assert/strict';
import { motionExperiments } from '../src/sic/visible-motion-experiments.ts';

function example(vertical: boolean) {
  const pitch = vertical ? 5 : 3,
    floor = vertical ? 5 : 1,
    rim = vertical ? 2 : 8;
  const shape = { pitch, floor, backing: 0 };
  const actors = [
    { ink: vertical ? 6 : 3, cell: '2,2' },
    { ink: vertical ? 4 : 7, cell: vertical ? '7,8' : '9,6' },
  ];
  const object = vertical ? '7,10' : '7,6';
  const tiles = new Map<
    string,
    { pixels: number[]; uniform: boolean; object: boolean; gate: unknown; plate: boolean; mirror: null }
  >();
  for (let y = 1; y <= 13; y++)
    for (let x = 1; x <= 13; x++) {
      const cell = x + ',' + y;
      const pixels = Array<number>(pitch ** 2).fill(cell === object ? rim : cell === '3,12' ? 11 : floor);
      if (cell === object) pixels[(pitch ** 2 - 1) / 2] = 10;
      tiles.set(cell, {
        pixels,
        uniform: cell !== object,
        object: cell === object,
        gate: null,
        plate: false,
        mirror: null,
      });
    }
  const scene = {
    actors,
    active: actors[0]!,
    goals: vertical ? ['11,10', '12,10'] : ['10,3', '10,4'],
    tiles,
  };
  const directions = [1, -1, 64, -64].map((axis, i) => ({ axis, action: 'key-' + (vertical ? 3 - i : i) }));
  const controls = { select: vertical ? 'tap' : 'choose', directions };
  const ctx = {
    stamp: {
      session: 'session',
      episodeNonce: 'epoch',
      revision: 1,
      observationRef: 'frame',
      frameDigest: 'digest',
    },
    binding: 'planned',
    guard: 'frame',
    hypothesisSince: 0,
    sealedAt: 0,
    available: [controls.select, ...directions.map((d) => d.action)],
  };
  return { scene, shape, controls, ctx };
}
for (const vertical of [false, true])
  test(
    'an aligned distant load separates exchange and coupled movement ' + (vertical ? 'below' : 'to the left'),
    () => {
      const { scene, shape, controls, ctx } = example(vertical);
      const result = motionExperiments(scene, shape, controls, ctx, 2)!;
      assert.equal(result.choice?.actor, 1);
      assert.equal(
        result.choice?.input,
        controls.directions.find((d) => d.axis === (vertical ? 64 : -1))!.action,
      );
      assert.equal(result.choice?.cost, 2);
      const moved = result.choice!.forecasts.filter((f) => f.model === 'collective' || f.model === 'field');
      assert.equal(moved[0]!.outcome, moved[1]!.outcome);
      assert.equal(moved[0]!.outcome, vertical ? '1|130,583|711' : '1|130,392|390');
      assert.equal(new Set(result.choice!.forecasts.map((f) => f.outcome)).size, 3);
      const reversed = motionExperiments(
        scene,
        shape,
        { ...controls, directions: [...controls.directions].reverse() },
        ctx,
        2,
      );
      assert.deepEqual(result.choice, reversed?.choice);
      assert.equal(motionExperiments(scene, shape, controls, ctx, 1), undefined);
      const missing = ctx.available.filter((a) => a !== result.choice!.input);
      const ambiguous = motionExperiments(scene, shape, controls, { ...ctx, available: missing }, 2);
      assert.equal(ambiguous?.comparison.preferred.length, 3);
      assert.equal(ambiguous?.choice, undefined);
      assert.equal(
        motionExperiments({ ...scene, goals: [scene.goals[0]!, scene.goals[0]!] }, shape, controls, ctx, 2),
        undefined,
      );
      scene.tiles.get('4,3')!.gate = { open: false };
      assert.equal(motionExperiments(scene, shape, controls, ctx, 2), undefined);
    },
  );
import {
  startMotionStudy,
  recordMotion,
  nextMotion,
  admitMotion,
  checkMotion,
  reviseMotion,
} from '../src/sic/motion-study.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';

for (const vertical of [false, true])
  test(
    'only the return from the selected actor revises motion roles ' + (vertical ? 'down' : 'left'),
    async () => {
      const { scene, shape } = example(vertical);
      const { pitch: p } = shape,
        mid = (p * p - 1) / 2;
      const grid = { ...shape, phase: [0, 0] as const, mask: [mid - p, mid - 1, mid, mid + 1, mid + p] };
      const obs = (revision: number) =>
        ({
          revision,
          level_epoch: 1,
          observation_ref: 'session:epoch:1:revision:' + revision,
          frame_hash: 'image-' + revision,
          available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION6'],
        }) as unknown as NativeObservation;
      function image(active: number, distance = 0, displacement = 0) {
        const rows = Array.from({ length: p * 14 }, () => Array<number>(p * 14).fill(shape.floor));
        const set = (x: number, y: number, k: number, c: number) =>
          (rows[p * y + Math.floor(k / p)]![x * p + (k % p)] = c);
        for (const [key, tile] of scene.tiles) {
          const [x, y] = key.split(',').map(Number);
          const d = tile.object ? displacement : 0;
          if (tile.object || tile.pixels[0] !== shape.floor)
            tile.pixels.forEach((v, i) => set(x! - (vertical ? 0 : d), y! + (vertical ? d : 0), i, v));
        }
        for (const [i, a] of scene.actors.entries()) {
          const [x, y] = a.cell.split(',').map(Number),
            d = i === 1 ? distance : 0;
          const marker = vertical ? mid + p : mid - 1;
          for (const k of grid.mask)
            set(
              x! - (vertical ? 0 : d),
              y! + (vertical ? d : 0),
              k,
              i === active && k === marker ? 0 : a.ink,
            );
        }
        return rows;
      }
      const study = startMotionStudy(scene, grid, obs(1), image(0), 2)!;
      assert.ok(study);
      const select = (await nextMotion(study, obs(1), image(0), 2))![0]!;
      assert.equal(select.selection, true);
      const wrong = structuredClone(study);
      recordMotion(wrong, select, obs(1), obs(2), image(0));
      assert.ok(wrong.suspended);
      assert.deepEqual(wrong.proofs, [[], []]);
      recordMotion(study, select, obs(1), obs(2), image(1));
      assert.equal(study.candidates[1]?.length, 7);
      assert.deepEqual(study.proofs, [[], []]);
      assert.equal(await nextMotion(study, obs(1), image(1), 1), undefined);
      const testStep = (await nextMotion(study, obs(2), image(1), 1))![0]!;
      assert.equal(testStep.input, vertical ? 'ACTION2' : 'ACTION3');
      assert.equal(admitMotion(study, testStep, image(0)), false);
      assert.equal(admitMotion(study, testStep, image(1)), true);
      const contrary = structuredClone(study);
      const bad = image(1, 1, -2);
      assert.equal(checkMotion(contrary, testStep, bad, false).matched, false);
      recordMotion(contrary, testStep, obs(2), obs(3), bad);
      assert.equal(contrary.suspended, true);
      assert.deepEqual(contrary.proofs, [[], []]);
      assert.deepEqual(contrary.candidates, study.candidates);
      assert.equal(reviseMotion(testStep.forecasts, 'a', 'a', testStep.expected).propose.suspend.length, 7);
      assert.equal(reviseMotion(testStep.forecasts, 'a', 'b').propose.suspend.length, 7);
      recordMotion(study, testStep, obs(2), obs(3), image(1, 1, 1));
      assert.deepEqual(study.candidates[1], ['collective', 'field']);
      assert.deepEqual(study.proofs, [[], [obs(3).observation_ref]]);
      assert.deepEqual(retainNativeJson(study), study);
    },
  );
