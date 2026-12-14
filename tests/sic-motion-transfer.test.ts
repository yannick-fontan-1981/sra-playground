import assert from 'node:assert/strict';
import test from 'node:test';
import { preserveMotion, transferMotion, gateMatches, type MotionTransfer } from '../src/sic/motion-transfer.ts';
import {
  checkMotion,
  recordMotion,
  readMotion,
  type MotionInstruction,
} from '../src/sic/motion-study.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import type { MotionTile } from '../src/sic/visible-motion-experiments.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';

for (const rotated of [false, true])
  test(
    'pressure transfer binds the matched actor and requires a measured opening ' +
      (rotated ? 'after rotation' : 'after translation'),
    () => {
      const pitch = rotated ? 5 : 3,
        mid = (pitch ** 2 - 1) / 2,
        floor = rotated ? 6 : 4,
        rim = rotated ? 8 : 2,
        accent = rotated ? 3 : 9;
      const shape = {
        pitch,
        mask: [mid - pitch, mid - 1, mid, mid + 1, mid + pitch],
        floor,
        backing: 0,
        phase: [0, 0] as const,
      };
      const keys = rotated
        ? ['ACTION2', 'ACTION3', 'ACTION4', 'ACTION1']
        : ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'];
      const commands = [...keys, 'ACTION6'].sort();
      const frame = (n: number) =>
        ({
          revision: n,
          level_epoch: 2,
          observation_ref: 'board-' + n,
          available_action_refs: commands,
          levels_completed: 1,
        }) as unknown as NativeObservation;
      const first = rotated ? 12 : 7,
        second = rotated ? 13 : 11;
      const cargo = Array<number>(pitch ** 2).fill(10);
      cargo[mid] = 5;
      const memory: MotionTransfer = {
        mask: JSON.stringify([pitch, shape.mask]),
        commands: commands.join(','),
        members: [
          { appearance: String(second), model: 'exchange', proofs: ['prior-exchange'] },
          { appearance: String(first), model: 'field', proofs: ['prior-load'] },
        ],
        pattern: JSON.stringify(cargo.map(String)),
        controls: keys.map((action, i) => ({ action, axis: [-64, 64, -1, 1][i]! })),
        verified: keys,
        boundary: 'boundary',
        directions: ['prior-direction'],
      };
      const base = rotated ? 3 : 2;
      const point = (n: number) => (rotated ? [base, n] : [n, base]);
      const label = (n: number) => point(n).join(',');
      const site = (n: number) => point(n)[0]! + 64 * point(n)[1]!;
      const actors = [
        { ink: first, cell: label(1) },
        { ink: second, cell: label(7) },
      ];
      const tiles = new Map<
        string,
        MotionTile & { plateAccent: number | null; gate: null | { open: boolean; accent: number } }
      >();
      const glyph = (open: boolean) => {
        const pixels = Array<number>(pitch ** 2).fill(rim);
        pixels[mid] = open ? floor : 5;
        for (const i of [-pitch, 1, pitch]) pixels[mid + i] = accent;
        if (open) pixels[mid - 1] = floor;
        return pixels;
      };
      for (let n = 1; n <= 9; n++) {
        const pixels = n === 3 ? cargo : n === 6 ? glyph(false) : Array<number>(pitch ** 2).fill(floor);
        if (n === 4) {
          pixels[mid] = accent;
          for (const i of [-pitch, pitch, 1, -1]) pixels[mid + i] = rim;
        }
        tiles.set(label(n), {
          pixels,
          object: n === 3,
          uniform: ![3, 4, 6].includes(n),
          mirror: null,
          gate: n === 6 ? { open: false, accent } : null,
          plate: n === 4,
          plateAccent: n === 4 ? accent : null,
        });
      }
      const scene = { actors, active: actors[0]!, goals: [label(8), label(9)], tiles };
      const m = transferMotion(memory, scene, shape, frame(1))!;
      assert.deepEqual(m.candidates, [['field'], ['exchange']]);
      assert.deepEqual(m.proofs, [['prior-load'], ['prior-exchange']]);
      assert.deepEqual(m.controls, memory.controls);
      assert.deepEqual(retainNativeJson(m), m);
      assert.equal(
        transferMotion(
          { ...memory, members: [memory.members[0]!, memory.members[0]!] },
          scene,
          shape,
          frame(1),
        ),
        undefined,
      );
      assert.equal(transferMotion({ ...memory, commands: 'missing' }, scene, shape, frame(1)), undefined);
      assert.equal(
        transferMotion(
          { ...memory, members: memory.members.map((v) => ({ ...v, proofs: [] })) },
          scene,
          shape,
          frame(1),
        ),
        undefined,
      );
      const plate = tiles.get(label(4))!;
      plate.plateAccent = accent + 1;
      assert.equal(transferMotion(memory, scene, shape, frame(1)), undefined);
      plate.plateAccent = accent;
      const image = (open: boolean) => {
        const rows = Array.from({ length: pitch * 11 }, () => Array<number>(pitch * 11).fill(floor));
        const set = (n: number, i: number, v: number) => {
          const [x, y] = point(n);
          rows[y! * pitch + Math.floor(i / pitch)]![x! * pitch + (i % pitch)] = v;
        };
        glyph(open).forEach((v, i) => set(6, i, v));
        cargo.forEach((v, i) => set(4, i, v));
        for (const k of shape.mask) {
          set(2, k, k === mid + (rotated ? pitch : 1) ? 0 : first);
          set(7, k, second);
        }
        return rows;
      };
      const expected = '0|' + site(2) + ',' + site(7) + '|' + site(4);
      const instruction: MotionInstruction = {
        input: keys[rotated ? 1 : 3]!,
        actor: 0,
        selection: false,
        contrast: false,
        targets: [],
        from: site(1),
        to: site(2),
        before: '0|' + site(1) + ',' + site(7) + '|' + site(3),
        expected,
        forecasts: [{ model: 'field', outcome: expected }],
      };
      const bad = structuredClone(m);
      assert.equal(checkMotion(bad, instruction, image(false), false).matched, false);
      recordMotion(bad, instruction, frame(1), frame(2), image(false));
      assert.ok(bad.suspended);
      assert.equal(bad.gates![0]!.opened, undefined);
      assert.deepEqual(bad.proofs, m.proofs);
      const pose = readMotion(m, image(true))!.state;
      assert.equal(gateMatches(m, pose, []), false);
      const atGate = { ...pose, actors: [site(6), site(7)] };
      assert.equal(gateMatches(m, atGate, image(true)), false);
      assert.equal(checkMotion(m, instruction, image(true), false).matched, true);
      recordMotion(m, instruction, frame(1), frame(2), image(true));
      assert.equal(m.gates![0]!.opened, frame(2).observation_ref);
      assert.equal(gateMatches(m, atGate, image(true)), true);
      assert.equal(preserveMotion(m, frame(1), frame(2)), undefined);
    },
  );
