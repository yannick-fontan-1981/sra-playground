import assert from 'node:assert/strict';
import test from 'node:test';
import { transferMotion, type MotionTransfer } from '../src/sic/motion-transfer.ts';
import { admitMotion, nextMotion, checkMotion, recordMotion } from '../src/sic/motion-study.ts';
import { rememberSurface } from '../src/sic/motion-surface.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import type { MotionTile } from '../src/sic/visible-motion-experiments.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';

for (const rotated of [false, true])
  test('a measured surface is reidentified and tested separately, pitch ' + (rotated ? 5 : 3), async () => {
    const pitch = rotated ? 5 : 3,
      mid = (pitch * pitch - 1) / 2,
      floor = rotated ? 4 : 3,
      water = rotated ? 8 : 9,
      ink = rotated ? 12 : 6;
    const shape = {
      pitch,
      mask: [mid - pitch, mid - 1, mid, mid + 1, mid + pitch],
      floor,
      backing: 0,
      phase: [0, 0] as const,
    };
    const keys = rotated
        ? ['ACTION2', 'ACTION3', 'ACTION4', 'ACTION5']
        : ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'],
      trigger = rotated ? 'ACTION1' : 'ACTION5';
    const commands = [...keys, trigger, 'ACTION6'].sort();
    const frame = (n: number) =>
      ({
        frame_hash: 'f' + n,
        revision: n,
        level_epoch: n < 2 ? 1 : 2,
        observation_ref: 'o' + n,
        available_action_refs: commands,
        levels_completed: n < 2 ? 0 : 1,
      }) as unknown as NativeObservation;
    const site = (i: number) =>
      rotated ? (9 - (i % 10)) * 64 + Math.floor(i / 10) : Math.floor(i / 10) * 64 + (i % 10);
    const key = (i: number) => [site(i) % 64, site(i) >> 6].join(',');
    const fill = (n: number) => Array<number>(pitch ** 2).fill(n);
    const cargo = fill(13);
    cargo[mid] = 5;
    const support = fill(rotated ? 11 : 10).map((v, i) => (shape.mask.includes(i) ? 13 : v));
    const memory: MotionTransfer = {
      mask: JSON.stringify([pitch, shape.mask]),
      commands: commands.join(','),
      members: [
        { appearance: String(ink), model: 'collective', proofs: ['collective'] },
        { appearance: '15', model: 'walk', proofs: ['walker'] },
      ],
      pattern: JSON.stringify(cargo.map(String)),
      controls: keys.map((action, i) => ({ action, axis: [-64, 64, -1, 1][i]! })),
      verified: keys,
      boundary: 'o2',
      directions: ['direction'],
    };
    const actors = [
      { cell: key(42), ink },
      { cell: key(76), ink: 15 },
    ];
    const tiles = new Map<
      string,
      MotionTile & { plateAccent: number | null; gate: { accent: number; open: boolean } | null }
    >();
    for (let i = 0; i < 90; i++) {
      const pixels =
        i === 17 ? cargo : [33, 65].includes(i) ? support : [34, 66].includes(i) ? fill(water) : fill(floor);
      if (i === 11 || i === 14) {
        pixels.fill(7);
        pixels[mid] = i === 14 ? 5 : 2;
        if (i === 14) for (const j of [-pitch, -1, 1]) pixels[mid + j] = 2;
      }
      tiles.set(key(i), {
        pixels,
        object: i === 17,
        uniform: new Set(pixels).size === 1,
        plate: i === 11,
        plateAccent: i === 11 ? 2 : null,
        gate: i === 14 ? { accent: 2, open: false } : null,
        mirror: null,
      });
    }
    const scene = { actors, active: actors[0]!, goals: [key(43), key(77)], tiles };
    const draw = (move: boolean, slide: boolean) => {
      const rows = Array.from({ length: pitch * 10 }, () => Array<number>(pitch * 10).fill(floor));
      const set = (i: number, values: readonly number[]) =>
        values.forEach((v, j) => {
          rows[(site(i) >> 6) * pitch + Math.floor(j / pitch)]![(site(i) % 64) * pitch + (j % pitch)] = v;
        });
      for (let i = 0; i < 90; i++) set(i, tiles.get(key(i))!.pixels);
      for (const [n, v] of [
        [move ? 43 : 42, ink],
        [76, 15],
      ] as const) {
        const glyph = fill(floor);
        for (const j of shape.mask) glyph[j] = v;
        if (v === ink) glyph[mid + (rotated ? -pitch : 1)] = 0;
        set(n, glyph);
      }
      if (slide) {
        set(33, fill(water));
        set(34, support);
      }
      return rows;
    };
    const prior = transferMotion(memory, scene, shape, frame(0))!;
    assert.deepEqual(prior.position.state.supports, []);
    prior.water.push(site(33));
    const s = {
      input: trigger,
      targets: [site(33)],
      actor: 0,
      before: 'prev',
      expected: 'next',
      forecasts: [],
      contrast: true,
      selection: false,
      from: site(42),
      to: site(42),
    };
    rememberSurface(
      prior,
      s,
      { ...prior.position.state, loads: [], supports: [site(33)] },
      draw(false, false),
      frame(1),
    );
    assert.ok(prior.surfaceProof);
    memory.surfaceProof = prior.surfaceProof;
    const recover = () => transferMotion(memory, scene, shape, frame(2))!;
    const m = recover();
    assert.deepEqual(m.surfaceReading?.refs, ['o0', 'o1']);
    assert.deepEqual(m.surfaceReading?.pending, [site(33), site(65)]);
    memory.surfaceProof = { ...prior.surfaceProof, before: '' };
    assert.equal(recover().surfaceReading, undefined);
    memory.surfaceProof = { ...prior.surfaceProof, medium: 'different' };
    assert.equal(recover().surfaceReading, undefined);
    const before = draw(false, false);
    const proposals = await nextMotion(m, frame(2), before, 16);
    assert.equal(proposals?.length, 1);
    const step = proposals![0]!;
    assert.equal(step.input, keys[rotated ? 0 : 3]);
    assert.equal(step.surfaceProbe?.from, site(33));
    assert.equal(step.surfaceProbe?.to, site(34));
    assert.ok(admitMotion(m, step, before));
    retainNativeJson(step);
    const unreadable = draw(true, true);
    unreadable[(site(34) >> 6) * pitch]![(site(34) % 64) * pitch] = 0;
    assert.equal(checkMotion(m, step, unreadable, false).matched, false);
    for (const slide of [true, false]) {
      const trial = structuredClone(m),
        after = draw(true, slide);
      assert.ok(checkMotion(trial, step, after, false).matched);
      recordMotion(trial, step, frame(2), frame(3), after);
      assert.ok(!trial.suspended);
      assert.deepEqual(trial.surfaceReading!.pending, [site(65)]);
      assert.deepEqual(trial.surfaceReading!.fixed, slide ? [] : [site(33)]);
      assert.deepEqual(trial.proofs, m.proofs);
      assert.deepEqual(trial.candidates, m.candidates);
      assert.ok(trial.position.state.supports.includes(site(slide ? 34 : 33)));
      assert.equal(admitMotion(trial, step, after), false);
      retainNativeJson(trial);
    }
  });
