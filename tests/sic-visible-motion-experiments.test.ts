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
