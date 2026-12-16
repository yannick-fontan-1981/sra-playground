import assert from 'node:assert/strict';
import { explainJointCondition } from '../src/sic/inner-voice-joint-condition.ts';
import test from 'node:test';
import {
  preserveMotion,
  unfamiliarMotion,
  transferMotion,
  gateMatches,
  releaseTrial,
  observeRelease,
  type MotionTransfer,
} from '../src/sic/motion-transfer.ts';
import {
  nextMotion,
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
      const fresh = unfamiliarMotion(scene, shape, frame(1), memory.controls)!;
      assert.deepEqual(fresh.proofs, [[], []]);
      assert.deepEqual(fresh.verified, []);
      assert.equal(fresh.inherited, undefined);
      assert.ok(fresh.candidates.every((roles) => roles.includes('field') && roles.includes('exchange')));
      assert.equal(unfamiliarMotion(scene, shape, frame(1), [{ action: 'missing', axis: 1 }]), undefined);
      assert.equal(preserveMotion(fresh, frame(1), { ...frame(2), levels_completed: 2 }), undefined);
      const m = transferMotion(memory, scene, shape, frame(1))!;
      assert.deepEqual(fresh.gates, m.gates);
      assert.deepEqual(fresh.position, m.position);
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
      // A second visible pair is active already. Removing its actor
      // distinguishes a held passage from a latch without touching the first.
      const secondMark = rotated ? 9 : 3;
      const occupied = tiles.get(label(7))!;
      const gate = tiles.get(label(5))!;
      const other = (open: boolean) => glyph(open).map((v) => (v === accent ? secondMark : v));
      const corners = [0, pitch - 1, pitch * (pitch - 1), pitch * pitch - 1];
      const under = Array<number>(pitch ** 2).fill(floor);
      corners.forEach((i, k) => {
        under[i] = k ? rim : secondMark;
      });
      shape.mask.forEach((k) => {
        under[k] = second;
      });
      Object.assign(occupied, { plateAccent: secondMark, pixels: under, uniform: false });
      Object.assign(gate, { gate: { open: true, accent: secondMark }, pixels: other(true), uniform: false });
      const transferred = () => transferMotion(memory, { ...scene, active: actors[1]! }, shape, frame(1));
      const pair = transferred()!;
      assert.equal(pair.gates!.length, 2);
      const initial = pair.gates!.find((g) => g.control === site(7))!;
      assert.ok(initial.initiallyOpen);
      assert.equal(initial.opened, undefined);
      const release = releaseTrial(pair, initial, instruction.input)!;
      assert.equal(release.question.id, 'C25');
      assert.equal(
        releaseTrial(pair, pair.gates!.find((g) => g.control === site(4))!, instruction.input),
        undefined,
      );
      const changed = (open: boolean, otherOpen = false) => {
        const rows = Array.from({ length: pitch * 11 }, () => Array<number>(pitch * 11).fill(floor));
        const draw = (n: number, pixels: number[]) => {
          const [x, y] = point(n);
          pixels.forEach((v, i) => {
            rows[y! * pitch + Math.floor(i / pitch)]![x! * pitch + (i % pitch)] = v;
          });
        };
        const body = (ink: number, active: boolean) =>
          Array.from({ length: pitch ** 2 }, (_, k) =>
            shape.mask.includes(k) ? (active && k === mid + (rotated ? pitch : 1) ? 0 : ink) : floor,
          );
        draw(1, body(first, false));
        draw(8, body(second, true));
        draw(3, cargo);
        draw(5, other(open));
        draw(6, glyph(otherOpen));
        return rows;
      };
      const goal = '1|' + site(1) + ',' + site(8) + '|' + site(3);
      const move: MotionInstruction = {
        ...instruction,
        actor: 1,
        trial: release,
        from: site(7),
        to: site(8),
        before: '1|' + site(1) + ',' + site(7) + '|' + site(3),
        expected: goal,
        forecasts: [{ model: 'exchange', outcome: goal }],
      };
      for (const [open, unrelated] of [
        [false, false],
        [true, false],
        [false, true],
      ] as const) {
        const snapshot = structuredClone(pair);
        const rows = changed(open, unrelated);
        assert.equal(checkMotion(snapshot, move, rows, false).matched, !open && !unrelated);
        recordMotion(snapshot, move, frame(1), frame(2), rows);
        assert.equal(!!snapshot.suspended, open || unrelated);
        assert.equal(snapshot.release?.outcome, open ? 'maintien' : 'désactivation');
        assert.deepEqual(snapshot.proofs, pair.proofs);
        assert.equal(
          snapshot.gates!.find((g) => g.control === site(7))!.closed,
          open || unrelated ? undefined : frame(2).observation_ref,
        );
        assert.equal(snapshot.gates!.find((g) => g.control === site(4))!.opened, undefined);
      }
      const hidden = changed(false);
      assert.equal(
        observeRelease(pair, release, readMotion(pair, hidden)!.state, [], frame(2).observation_ref),
        undefined,
      );
      const mixed = { ...readMotion(pair, hidden)!.state, loads: [site(4)] };
      assert.equal(observeRelease(pair, release, mixed, hidden, frame(2).observation_ref), undefined);
      const stale = structuredClone(pair);
      stale.latest = 'unrelated';
      assert.equal(
        observeRelease(stale, release, readMotion(pair, hidden)!.state, hidden, frame(2).observation_ref),
        undefined,
      );
      plate.plateAccent = secondMark;
      assert.equal(transferred(), undefined);
      plate.plateAccent = accent;
      gate.gate!.open = false;
      assert.equal(transferred(), undefined);
      // Two matching overlays now point to the same passage. One
      // release distinguishes two pairs of rivals, not a unique rule.
      gate.gate!.open = true;
      const twin = tiles.get(label(1))!;
      const body = under.map((v, k) => (shape.mask.includes(k) ? first : v));
      body[mid + (rotated ? pitch : 1)] = 0;
      Object.assign(twin, { plateAccent: secondMark, pixels: body, uniform: false });
      const learned = structuredClone(memory);
      learned.members[1]!.model = 'walk';
      const multi = transferMotion(learned, scene, shape, frame(1))!;
      const link = multi.gates!.find((g) => g.cell === site(5))!;
      assert.equal(link.group!.live.length, 4);
      assert.deepEqual(link.group!.sites, [site(1), site(7)]);
      const initialState = multi.position.state;
      const landing = { ...initialState, actors: [site(2), site(7)] };
      const plan = await nextMotion(multi, frame(1), beforeGroup(), 4);
      function beforeGroup() {
        const rows = image(false);
        const draw = (n: number, pixels: number[]) => {
          const [x, y] = point(n);
          pixels.forEach((v, i) => {
            rows[y! * pitch + Math.floor(i / pitch)]![x! * pitch + (i % pitch)] = v;
          });
        };
        draw(1, body);
        draw(2, Array<number>(pitch ** 2).fill(floor));
        draw(3, cargo);
        draw(4, [...plate.pixels]);
        draw(5, other(true));
        draw(7, under);
        return rows;
      }
      assert.equal(plan?.length, 1);
      const firstChoice = plan![0]!;
      assert.equal(firstChoice.input, keys[rotated ? 1 : 3]);
      assert.equal(firstChoice.pressure?.forecasts.length, 4);
      assert.equal(firstChoice.trial?.question.id, 'C25');
      const afterGroup = beforeGroup();
      const replacePixels = (n: number, pixels: number[]) => {
        const [x, y] = point(n);
        pixels.forEach((v, i) => {
          afterGroup[y! * pitch + Math.floor(i / pitch)]![x! * pitch + (i % pitch)] = v;
        });
      };
      replacePixels(
        1,
        [...plate.pixels].map((v) => (v === accent ? secondMark : v)),
      );
      replacePixels(
        2,
        body.map((v, k) => (shape.mask.includes(k) ? v : floor)),
      );
      replacePixels(5, other(false));
      assert.deepEqual(readMotion(multi, afterGroup)!.state, landing);
      assert.ok(checkMotion(multi, firstChoice, afterGroup, false).matched);
      recordMotion(multi, firstChoice, frame(1), frame(2), afterGroup);
      assert.ok(!multi.suspended);
      assert.equal(link.group!.live.length, 2);
      assert.deepEqual(link.group!.proofs, ['board-1', 'board-2']);
      const source = explainJointCondition('prior', [0, 1], [
        { ref: 'closed', active: [0], gate: 'closed' },
        { ref: 'open', active: [0, 1], gate: 'open' },
      ]);
      assert.ok(source.schema);
      const target = explainJointCondition(String(link.cell), link.group!.sites, link.group!.samples, source.schema);
      assert.equal(target.status, 'supported');
      assert.deepEqual(target.required, [{ role: site(1), refs: ['board-1', 'board-2'] }]);
      assert.deepEqual(multi.proofs, m.proofs);
      assert.equal(multi.gates!.find((g) => g.cell === site(6))!.closed, undefined);
    },
  );
