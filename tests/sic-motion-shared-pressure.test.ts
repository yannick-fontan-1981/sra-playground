import assert from 'node:assert/strict';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import test from 'node:test';
import { transferMotion, type MotionTransfer } from '../src/sic/motion-transfer.ts';
import { nextMotion, checkMotion, recordMotion } from '../src/sic/motion-study.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import type { MotionTile } from '../src/sic/visible-motion-experiments.ts';

for (const rotated of [false, true])
  test(
    'one command tests two distinct effects and transfers a proven subject ' +
      (rotated ? 'after rotation' : 'after translation'),
    async () => {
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
          frame_hash: 'frame-' + n,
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
          { appearance: String(first), model: 'collective', proofs: ['prior-load'] },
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
        { ink: second, cell: label(8) },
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

      const motif = Array.from({ length: pitch ** 2 }, (_, i) => (i % 2 ? 5 : rotated ? 14 : 15));
      const input = keys[rotated ? 1 : 3]!;
      memory.subjects = {
        appearance: JSON.stringify(motif.map(String)),
        proofs: (['exchange', 'joint', 'disappearance'] as const).map((kind) => ({
          role: kind === 'exchange' ? 'exchange' : 'collective',
          kind,
          before: 'old-' + kind,
          after: 'result-' + kind,
          input,
        })),
      };
      for (let n = 1; n <= 11; n++) {
        const gate = n === 6 || n === 7,
          plate = n === 4 || n === 5;
        const pixels =
          n === 3 ? motif : n === 11 ? cargo : gate ? glyph(false) : Array<number>(pitch ** 2).fill(floor);
        if (plate) {
          pixels[mid] = accent;
          for (const i of [-pitch, pitch, 1, -1]) pixels[mid + i] = rim;
        }
        tiles.set(label(n), {
          pixels,
          object: n === 11,
          uniform: !gate && !plate && n !== 3 && n !== 11,
          mirror: null,
          gate: gate ? { open: false, accent } : null,
          plate,
          plateAccent: plate ? accent : null,
        });
      }
      const scene = { actors, active: actors[0]!, goals: [label(9), label(10)], tiles };
      function view(moved: boolean, left = false, right = false) {
        const rows = Array.from({ length: pitch * 12 }, () => Array<number>(pitch * 12).fill(floor));
        const draw = (n: number, pixels: readonly number[]) => {
          const [x, y] = point(n);
          pixels.forEach((v, i) => {
            rows[y! * pitch + Math.floor(i / pitch)]![x! * pitch + (i % pitch)] = v;
          });
        };
        for (let n = 1; n <= 11; n++) draw(n, tiles.get(label(n))!.pixels);
        if (moved) {
          draw(3, Array<number>(pitch ** 2).fill(floor));
          const onPlate = [...motif];
          for (const j of [pitch - 1, pitch * (pitch - 1), pitch ** 2 - 1]) onPlate[j] = rim;
          onPlate[0] = accent;
          draw(4, onPlate);
        }
        draw(6, glyph(left));
        draw(7, glyph(right));
        for (const [n, ink] of [
          [moved ? 2 : 1, first],
          [8, second],
        ] as const) {
          const body = Array<number>(pitch ** 2).fill(floor);
          for (const k of shape.mask) body[k] = ink;
          if (ink === first) body[mid + (rotated ? pitch : 1)] = 0;
          draw(n, body);
        }
        return rows;
      }
      const m = transferMotion(memory, scene, shape, frame(1))!;
      assert.deepEqual(m.position.state.subjects, [site(3)]);
      assert.equal(m.rebound!.refs.length, 6);
      const seq = await nextMotion(m, frame(1), view(false), 8);
      assert.equal(seq?.length, 1);
      const step = seq![0]!;
      assert.equal(step.input, input);
      assert.equal(step.pressure!.peers!.length, 1);
      assert.equal(step.pressure!.site, site(4));
      assert.deepEqual(step.tracked!.after, [site(4)]);
      for (const opposite of [true, false]) {
        const snapshot = structuredClone(m),
          rows = view(true, true, !opposite);
        assert.ok(checkMotion(snapshot, step, rows, false).matched);
        recordMotion(snapshot, step, frame(1), frame(2), rows);
        assert.ok(!snapshot.suspended);
        const [a, b] = snapshot.gates!.map((g) => g.group!);
        assert.equal(a!.open, true);
        assert.equal(b!.open, !opposite);
        assert.equal(a!.live.length, 2);
        assert.equal(b!.live.length, 2);
        assert.equal(JSON.stringify(a!.live) === JSON.stringify(b!.live), !opposite);
        assert.deepEqual(a!.proofs, b!.proofs);
      }
      const masked = view(true, true, true);
      const [x, y] = point(7);
      masked[y! * pitch]![x! * pitch] = 0;
      for (const [s, rows] of [
        [step, masked],
        [{ ...step, pressure: { ...step.pressure!, peers: [] } }, view(true, true, true)],
      ] as const) {
        const snapshot = structuredClone(m);
        assert.equal(checkMotion(snapshot, s, rows, false).matched, false);
        recordMotion(snapshot, s, frame(1), frame(2), rows);
        assert.ok(snapshot.suspended);
        assert.deepEqual(snapshot.gates, m.gates);
        assert.deepEqual(snapshot.subjectMemory, m.subjectMemory);
      }
      const contradicted = structuredClone(m);
      recordMotion(contradicted, step, frame(1), frame(2), view(false));
      assert.ok(contradicted.suspended);
      assert.deepEqual(
        contradicted.subjectMemory!.proofs.map((p) => p.kind),
        ['exchange', 'disappearance'],
      );
      assert.deepEqual(contradicted.directions, m.directions);
      // Moving the actor onto a pad while the remote body stays still
      // must leave an instruction that survives native JSON persistence.
      const blank = tiles.get(label(2))!,
        original = tiles.get(label(3))!;
      tiles.set(label(2), tiles.get(label(5))!);
      tiles.set(label(3), blank);
      tiles.set(label(5), original);
      const still = transferMotion(memory, scene, shape, frame(1))!;
      const attempt = await nextMotion(still, frame(1), view(false), 8);
      assert.ok(attempt?.length);
      assert.deepEqual(attempt[0]!.tracked, { before: [site(5)], after: [site(5)] });
      assert.deepEqual(retainNativeJson(attempt), attempt);
      const missing = structuredClone(memory);
      missing.subjects!.proofs.splice(1, 1);
      assert.equal(transferMotion(missing, scene, shape, frame(1)), undefined);
    },
  );
