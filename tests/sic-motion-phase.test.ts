import assert from 'node:assert/strict';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import test from 'node:test';
import { transferMotion, type MotionTransfer } from '../src/sic/motion-transfer.ts';
import { closesOnPress, confirmRemoteBarrier } from '../src/sic/remote-phase-barrier.ts';
import { relaySingleSteps, type RelayModel } from '../src/sic/observed-relay-plan.ts';
import { testImpulse } from '../src/sic/motion-phase.ts';
import { admitMotion, nextMotion, checkMotion, recordMotion } from '../src/sic/motion-study.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import type { MotionTile } from '../src/sic/visible-motion-experiments.ts';

for (const rotated of [false, true])
  test(
    'a reversed relation reveals a translated mirror and predicts the landing ' +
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
      const trigger = rotated ? 'ACTION1' : 'ACTION5';
      if (rotated) keys[3] = 'ACTION5';
      const commands = [...keys, 'ACTION6', trigger].sort();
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

      const point = (n: number) =>
        rotated ? [9 - Math.floor(n / 10), n % 10] : [n % 10, Math.floor(n / 10)];
      const label = (n: number) => point(n).join(','),
        site = (n: number) => point(n)[0]! + 64 * point(n)[1]!;
      const actors = [
        { ink: first, cell: label(71) },
        { ink: second, cell: label(11) },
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

      const blank = () => Array<number>(pitch ** 2).fill(floor);
      const mirror = blank().map((_, i) => {
        const u = i % pitch,
          v = Math.floor(i / pitch);
        const z = rotated ? v - u : u + v + 1 - pitch;
        return z < 0 ? floor : z === 0 ? 0 : 5;
      });
      const covered = mirror.slice();
      covered[rotated ? pitch - 1 : 0] = rim;
      covered[rotated ? 2 * pitch - 1 : 1] = accent;
      const pad = blank();
      pad[mid] = accent;
      for (const j of [-pitch, pitch, -1, 1]) pad[mid + j] = rim;
      for (let n = 0; n < 100; n++) {
        const pixels =
          n === 27
            ? cargo
            : n === 78
              ? glyph(true)
              : n === 81
                ? pad
                : n === 54
                  ? blank().fill(14)
                  : [36, 56].includes(n)
                    ? covered
                    : blank();
        tiles.set(label(n), {
          pixels,
          object: n === 27,
          uniform: new Set(pixels).size === 1,
          mirror: null,
          gate: n === 78 ? { open: true, accent } : null,
          plate: n === 81,
          plateAccent: n === 81 ? accent : null,
        });
      }
      const scene = { actors, active: actors[0]!, goals: [label(88), label(89)], tiles };
      function draw(pressed: boolean, revealed: boolean, ambiguous = false, unchanged = false) {
        const rows = Array.from({ length: pitch * 10 }, () => Array<number>(pitch * 10).fill(floor));
        const set = (n: number, pixels: readonly number[]) => {
          const [x, y] = point(n);
          pixels.forEach((v, i) => {
            rows[y! * pitch + Math.floor(i / pitch)]![x! * pitch + (i % pitch)] = v;
          });
        };
        for (let i = 0; i < 100; i++) set(i, tiles.get(label(i))!.pixels);
        for (const [n, ink] of [
          [pressed ? 81 : 71, first],
          [11, second],
        ] as const) {
          const body = blank();
          for (const i of shape.mask) body[i] = ink;
          if (ink === first) body[mid + 1] = 0;
          set(n, body);
        }
        set(78, glyph(unchanged || !pressed));
        if (revealed) {
          for (const n of ambiguous ? [36, 56] : [56]) {
            set(n, glyph(!pressed));
            set(n + 1, mirror);
          }
          if (!pressed) {
            const outline = blank().fill(1);
            outline[mid] = 14;
            set(54, outline);
          }
        }
        return rows;
      }
      const m = transferMotion(memory, scene, shape, frame(1))!;
      assert.ok(m.gates![0]!.inverse);
      const before = draw(false, false),
        apply = draw(true, true),
        released = draw(false, true);
      const [press] = (await nextMotion(m, frame(1), before, 32))!;
      assert.ok(press?.phaseTest);
      assert.ok(admitMotion(m, press, before));
      assert.equal(press.input, keys[rotated ? 2 : 1]);
      assert.equal(checkMotion(m, press, draw(true, true, false, true), false).matched, false);
      const ambiguous = structuredClone(m);
      recordMotion(ambiguous, press, frame(1), frame(2), draw(true, true, true));
      assert.ok(ambiguous.phase!.pending);
      assert.equal(ambiguous.phase!.pending!.displaced, undefined);
      recordMotion(m, press, frame(1), frame(2), apply);
      assert.equal(m.phase!.confirmed.length, 0);
      assert.equal(m.phase!.pending?.displaced?.pivot, site(57));
      const [release] = (await nextMotion(m, frame(2), apply, 31))!;
      assert.ok(release?.phaseTest);
      recordMotion(m, release, frame(2), frame(3), released);
      assert.deepEqual(m.phase!.confirmed, [site(78)]);
      assert.deepEqual(m.position.state.reflectors, [site(57)]);
      assert.deepEqual(m.phase!.refs, ['board-1', 'board-2', 'board-3']);
      const [project] = (await nextMotion(m, frame(3), released, 30))!;
      assert.ok(project);
      assert.equal(project.input, trigger);
      assert.deepEqual(project.targets, [site(54)]);
      assert.ok(admitMotion(m, project, released));
      assert.equal(admitMotion(m, project, draw(false, false)), false);
      retainNativeJson(m);
      retainNativeJson(project);
      const axis = site(57) - site(56);
      const trial: RelayModel = {
        floor: new Set(m.floor),
        goals: m.goals,
        arms: m.arms,
        water: new Set(m.water),
        plate: null,
        trigger: '',
        capacity: [0, 0],
        controls: [[{ action: press.input, axis: site(81) - site(71) }], []],
        gates: [{ cell: site(56), control: site(81), closedWhenPressed: true }],
        actorPiston: true,
        observedPistons: { [site(56)]: axis },
      };
      const start = { ...m.position.state, actors: [site(71), site(56)] };
      assert.equal(relaySingleSteps(trial, start).length, 0);
      const step = relaySingleSteps({ ...trial, transmitToReflector: true }, start)[0]!;
      assert.equal(step.after.actors[1], site(57));
      assert.deepEqual(step.after.reflectors, [site(58)]);
      assert.equal(testImpulse(m, step), false);
      m.reflection = 'projection';
      assert.ok(testImpulse(m, step));
      assert.equal(
        relaySingleSteps(
          { ...trial, transmitToReflector: true, controls: [...trial.controls, []], capacity: [0, 0, 0] },
          { ...start, loads: [site(58)], actors: [...start.actors, site(59)] },
        ).length,
        0,
      );
    },
  );
test('the shared sign agrees with direct activation and inhibition and requires a reversal', () => {
  for (const pressed of [false, true])
    for (const open of [false, true]) {
      const first = {
        cell: 30,
        control: 21,
        pressed,
        solid: !open,
        before: 'one',
        after: 'two',
        from: 'v1',
        to: 'v2',
      };
      const second = {
        ...first,
        pressed: !pressed,
        solid: open,
        before: 'two',
        after: 'one',
        from: 'v2',
        to: 'v3',
      };
      assert.equal(closesOnPress(open, pressed), open !== pressed);
      assert.equal(confirmRemoteBarrier(first, second)?.closedWhenPressed, closesOnPress(open, pressed));
      assert.equal(confirmRemoteBarrier(first, { ...second, solid: first.solid }), undefined);
      assert.equal(confirmRemoteBarrier(first, { ...second, control: 22 }), undefined);
    }
});
