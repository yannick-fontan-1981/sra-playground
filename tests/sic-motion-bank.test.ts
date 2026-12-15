import assert from 'node:assert/strict';
import test from 'node:test';
import { transferMotion, type MotionTransfer } from '../src/sic/motion-transfer.ts';
import {
  groupFor,
  agreedOpen,
  pressureTest,
  revisePressure,
  crossingRoles,
} from '../src/sic/pressure-hypotheses.ts';
import { nextMotion, readMotion, admitMotion, recordMotion } from '../src/sic/motion-study.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import type { MotionTile } from '../src/sic/visible-motion-experiments.ts';
import type { RelayState } from '../src/sic/observed-relay-plan.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
test('an initially open output is not evidence for a particular negative threshold', () => {
  const start: RelayState = { actors: [11, 12], loads: [], reflectors: [], supports: [] };
  const first = { ...start, actors: [1, 12] },
    second = { ...start, actors: [11, 2] },
    both = { ...start, actors: [1, 2] };
  let group = groupFor([1, 2], start, true, '0')!;
  assert.equal(group.live.length, 4);
  assert.equal(agreedOpen(group, first), false);
  let before = start;
  for (const [i, after] of [first, start, second, both, first].entries()) {
    const t = pressureTest(group, 18, String(i), {
      before,
      after,
      actor: 0,
      action: 'ACTION4',
      projected: [],
    })!;
    assert.equal(revisePressure(group, t, String(i), String(i + 1), after, undefined), undefined);
    group = revisePressure(group, t, String(i), String(i + 1), after, after !== both)!;
    before = after;
  }
  assert.equal(group.live.length, 1);
  assert.ok(group.live[0]!.inverse);
  assert.ok(agreedOpen(group, first) && agreedOpen(group, second) && !agreedOpen(group, both));
  assert.equal(crossingRoles(group, 18, first, '5'), undefined);
});
for (const rotate of [false, true])
  test(
    'reuses dry roles near water and preserves all candidate controls at pitch ' + (rotate ? 5 : 3),
    async () => {
      const pitch = rotate ? 5 : 3,
        mid = (pitch * pitch - 1) / 2,
        floor = rotate ? 3 : 4,
        rim = rotate ? 7 : 2,
        accent = rotate ? 10 : 11,
        seal = rotate ? 9 : 14,
        fluid = rotate ? 12 : 8;
      const shape = {
        pitch,
        phase: [0, 0] as const,
        floor,
        backing: 0,
        mask: [mid - pitch, mid - 1, mid, mid + 1, mid + pitch],
      };
      const cell = (x: number, y: number) => (rotate ? 10 - y + 64 * x : x + 64 * y);
      const key = (n: number) => [n % 64, n >> 6].join(',');
      const first = cell(2, 2),
        second = cell(2, 6),
        far = cell(8, 3),
        door = cell(9, 3),
        open = cell(7, 8),
        covered = cell(8, 6),
        load = cell(3, 8),
        left = cell(4, 2),
        right = cell(4, 6),
        bridge = cell(6, 5);
      const actors = [
        { cell: key(first), ink: 6 },
        { cell: key(second), ink: 15 },
      ];
      const blank = (value = floor) => Array<number>(pitch * pitch).fill(value);
      const motif = blank(13);
      motif[mid] = 5;
      const surface = blank(rotate ? 11 : 9).map((v, i) => (shape.mask.includes(i) ? 13 : v));
      const body = blank(rotate ? 14 : 10).map((v, i) => (i % 2 === 0 ? v : 5));
      const mark = (pixels: number[], color: number) => {
        const p = pixels.slice();
        for (const i of [0, pitch - 1, pitch * (pitch - 1), pitch * pitch - 1]) p[i] = i === 0 ? color : rim;
        return p;
      };
      const plate = blank();
      plate[mid] = accent;
      for (const j of [-pitch, pitch, -1, 1]) plate[mid + j] = rim;
      const gate = (color: number, pass: boolean) => {
        const t = blank(rim);
        t[mid] = pass ? floor : 5;
        for (const j of [-pitch, pitch, -1]) t[mid + j] = color;
        t[mid + 1] = pass ? floor : rim;
        return t;
      };
      const keys = rotate
        ? ['ACTION2', 'ACTION3', 'ACTION4', 'ACTION1']
        : ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'];
      const commands = [...keys, 'ACTION5', 'ACTION6'].sort();
      const obs = (i: number) =>
        ({
          observation_ref: 'frame' + i,
          revision: i,
          level_epoch: 4,
          levels_completed: 3,
          available_action_refs: commands,
          frame_hash: 'f' + i,
        }) as unknown as NativeObservation;
      const pattern = (v: number[]) => JSON.stringify(v.map(String));
      const memory: MotionTransfer = {
        mask: JSON.stringify([pitch, shape.mask]),
        pattern: pattern(motif),
        commands: commands.join(','),
        members: [
          { appearance: '6', model: 'collective', proofs: ['field'] },
          { appearance: '15', model: 'exchange', proofs: ['swap'] },
        ],
        controls: keys.map((action, i) => ({ action, axis: [-64, 64, -1, 1][i]! })),
        verified: keys,
        boundary: 'frame1',
        directions: ['a', 'b', 'c', 'd'],
        surfaceProof: {
          appearance: pattern(surface),
          medium: String(fluid),
          input: 'ACTION5',
          before: 'make',
          after: 'made',
        },
        subjects: {
          appearance: pattern(body),
          proofs: (['exchange', 'joint', 'disappearance'] as const).map((kind, i) => ({
            kind,
            role: i ? 'collective' : 'exchange',
            input: keys[i]!,
            before: 'b' + i,
            after: 'a' + i,
          })),
        },
      };
      const tiles = new Map<
        string,
        MotionTile & { plateAccent: number | null; gate: null | { accent: number; open: boolean } }
      >();
      for (let x = 0; x <= 10; x++)
        for (let y = 0; y <= 10; y++) {
          const n = cell(x, y),
            pad = [first, second, far].includes(n);
          const pixels =
            n === door
              ? gate(accent, false)
              : n === open
                ? gate(seal, true)
                : n === covered
                  ? mark(motif, seal)
                  : n === load
                    ? motif
                    : n === left || n === right
                      ? body
                      : pad
                        ? plate
                        : n === bridge
                          ? surface
                          : blank(x === 6 ? fluid : floor);
          tiles.set(key(n), {
            pixels,
            uniform: new Set(pixels).size === 1,
            object: n === load,
            mirror: null,
            plate: pad,
            plateAccent: pad ? accent : null,
            gate: n === door ? { accent, open: false } : n === open ? { accent: seal, open: true } : null,
          });
        }
      const scene = { actors, active: actors[1]!, goals: [key(cell(10, 2)), key(cell(10, 4))], tiles };
      const start = () => transferMotion(memory, scene, shape, obs(1));
      const m = start()!;
      assert.ok(m.position.state.loads.includes(covered));
      assert.deepEqual(m.position.state.supports, [bridge]);
      assert.deepEqual(new Set(m.position.state.subjects), new Set([left, right]));
      assert.equal(m.rebound?.refs.length, 6);
      const masked = tiles.get(key(covered))!,
        pixels = masked.pixels;
      masked.pixels = mark(blank(1), seal);
      assert.equal(start(), undefined);
      masked.pixels = pixels;
      const proofs = memory.subjects!.proofs;
      memory.subjects!.proofs = proofs.slice(1);
      assert.equal(start(), undefined);
      memory.subjects!.proofs = proofs;
      const rows = Array.from({ length: pitch * 11 }, () => Array<number>(pitch * 11).fill(floor));
      const set = (n: number, v: readonly number[]) =>
        v.forEach(
          (value, i) =>
            (rows[(n >> 6) * pitch + Math.floor(i / pitch)]![(n % 64) * pitch + (i % pitch)] = value),
        );
      for (const [k, t] of tiles) {
        const [x, y] = k.split(',').map(Number);
        set(x! + 64 * y!, t.pixels);
      }
      for (const [n, v] of [
        [first, 6],
        [second, 15],
      ] as const) {
        const glyph = blank();
        for (const i of shape.mask) glyph[i] = v;
        if (v === 15) glyph[mid + 1] = 0;
        set(n, mark(glyph, accent));
      }
      assert.deepEqual(readMotion(m, rows)?.state, m.position.state);
      const seq = await nextMotion(m, obs(1), rows, 220);
      assert.ok(seq?.length);
      assert.equal(m.crossing?.target, far);
      assert.deepEqual(new Set(m.crossing!.held), new Set([first, second]));
      assert.equal(m.crossing!.mandatory.length, 4);
      assert.ok(m.crossing!.route.at(-1)!.after.actors.every((n) => m.goals.includes(n)));
      assert.ok(admitMotion(m, seq[0]!, rows));
      retainNativeJson(m);
      const altered = structuredClone(rows);
      altered[(right >> 6) * pitch + Math.floor(pitch / 2)]![(right % 64) * pitch + Math.floor(pitch / 2)] =
        0;
      assert.equal(admitMotion(m, seq[0]!, altered), false);
      const contradicted = structuredClone(m);
      recordMotion(contradicted, seq[0]!, obs(1), obs(2), altered);
      assert.ok(contradicted.suspended);
      assert.deepEqual(contradicted.proofs, m.proofs);
    },
  );
