import assert from 'node:assert/strict';
import test from 'node:test';
import { compareAllocations } from '../src/sic/inner-voice-allocation.ts';
import { projectionPairs } from '../src/sic/motion-allocation.ts';
import { groupFor } from '../src/sic/pressure-hypotheses.ts';
import {
  nextMotion,
  admitMotion,
  checkMotion,
  recordMotion,
  type MotionStudy,
} from '../src/sic/motion-study.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';

test('coverage precedes effort, equal coverage favors lower cost, and no option can exceed the budget', () => {
  const options = [
    { occupant: 'actor' as const, cost: 3, available: 1 },
    { occupant: 'load' as const, cost: 12, available: 2 },
  ];
  const choose = (required: number, budget: number) =>
    compareAllocations('obs', 8, required, budget, options, ['cross', 'box']);
  assert.equal(choose(2, 12)?.chosen, 'load');
  assert.equal(choose(1, 12)?.chosen, 'actor');
  assert.equal(choose(2, 11), undefined);
  options[0]!.available = 2;
  assert.equal(choose(2, 12)?.chosen, 'actor');
  options[0]!.cost = 12;
  assert.equal(choose(2, 12), undefined);
});
for (const rotate of [false, true])
  test(
    'predicts a compound landing and stops when the mirror stays in place, ' +
      (rotate ? 'rotated' : 'translated'),
    async () => {
      const pitch = rotate ? 5 : 3,
        mid = (pitch * pitch - 1) / 2,
        floor = rotate ? 4 : 3,
        rim = rotate ? 2 : 7,
        accent = rotate ? 11 : 15,
        link = rotate ? 8 : 10,
        control = rotate ? 14 : 12,
        ink = rotate ? 9 : 6;
      const shape = {
        pitch,
        phase: [0, 0] as const,
        floor,
        backing: 0,
        mask: [mid - pitch, mid - 1, mid, mid + 1, mid + pitch],
      };
      const cell = (x: number, y: number) => (rotate ? 9 - y + 64 * x : x + 64 * y);
      const free = cell(8, 6),
        pivot = cell(3, 4),
        seat = cell(3, 5),
        pad = cell(1, 4),
        isolated = cell(3, 2),
        release = cell(6, 6),
        origin = cell(8, 4),
        other = cell(8, 5),
        door = cell(7, 8);
      const arms = rotate ? [-64, 1] : [-1, -64];
      const blank = (value = floor) => Array<number>(pitch * pitch).fill(value);
      const mirror = blank().map((_, i) => {
        const u = i % pitch,
          v = Math.floor(i / pitch),
          a = rotate ? v - u : u + v + 1 - pitch;
        return a < 0 ? floor : a === 0 ? 0 : 5;
      });
      const covered = mirror.slice();
      covered[rotate ? pitch - 1 : 0] = rim;
      covered[mid + (rotate ? -pitch : -1)] = accent;
      const commands = rotate
          ? ['ACTION2', 'ACTION3', 'ACTION4', 'ACTION5']
          : ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'],
        trigger = rotate ? 'ACTION1' : 'ACTION5';
      const frame = (n: number) =>
        ({
          observation_ref: 'frame-' + n,
          revision: n,
          level_epoch: 2,
          available_action_refs: [...commands, trigger, 'ACTION6'],
          levels_completed: 1,
          frame_hash: 'f' + n,
        }) as unknown as NativeObservation;
      const tiles = Array.from({ length: 100 }, (_, i) => cell(i % 10, Math.floor(i / 10)));
      const water = [-64, 64, -1, 1].map((a) => isolated + a);
      const state = { actors: [cell(1, 8), seat], supports: [], loads: [origin], reflectors: [free] };
      const group = groupFor([seat, isolated], state, false, 'frame-1')!;
      const motif = blank(13);
      motif[mid] = 5;
      const m: MotionStudy = {
        shape,
        initial: 'frame-1',
        latest: 'frame-1',
        inks: [ink, 16],
        motif,
        position: { active: 1, state },
        floor: tiles.filter((n) => n !== pivot && n !== free && !water.includes(n)),
        water,
        goals: [cell(8, 8), cell(9, 8)],
        plates: [seat, isolated, pad],
        gates: [
          { cell: other, control: pad, accent: control, rim, source: 'frame-1' },
          { cell: door, control: seat, rim, accent: link, group, source: 'frame-1' },
        ],
        candidates: [['collective'], ['exchange']],
        arms: [arms],
        contour: null,
        proofs: [['prior-field'], ['prior-trade']],
        controls: commands.map((action, i) => ({ action, axis: [-64, 64, -1, 1][i]! })),
        verified: commands,
        directions: ['d1', 'd2', 'd3', 'd4'],
        rejected: [],
        surfaceProof: {
          input: trigger,
          before: 'before',
          after: 'after',
          appearance: 'surface',
          medium: 'water',
        },
        mirrorProof: {
          pattern: JSON.stringify(mirror.map(String)),
          arms,
          trigger,
          refs: ['before', 'after', 'uncovered'],
        },
      };
      const gate = (color: number, open: boolean) => {
        const t = blank(rim);
        t[mid] = open ? floor : 5;
        for (const i of [-pitch, pitch, -1]) t[mid + i] = color;
        t[mid + 1] = open ? floor : rim;
        return t;
      };
      const draw = (stage: 'start' | 'ready' | 'return', failed = false) => {
        const rows = Array.from({ length: 10 * pitch }, () => Array<number>(10 * pitch).fill(floor));
        const set = (n: number, patch: number[]) =>
          patch.forEach((v, i) => {
            rows[(n >> 6) * pitch + Math.floor(i / pitch)]![(n % 64) * pitch + (i % pitch)] = v;
          });
        const body = (v: number, active: boolean) => {
          const t = blank();
          for (const i of shape.mask) t[i] = v;
          if (active) t[mid + 1] = 0;
          return t;
        };
        for (const n of water) set(n, blank(17));
        const target = body(rim, false);
        target[mid] = accent;
        set(release, target);
        set(free, mirror);
        set(pivot, stage === 'return' ? gate(accent, false) : covered);
        set(other, gate(control, stage === 'ready'));
        set(door, gate(link, stage === 'return'));
        set(cell(1, 8), body(ink, false));
        if (stage === 'start') {
          set(seat, body(16, true));
          set(origin, motif);
        }
        if (stage === 'ready') {
          set(pad, motif);
          set(origin, body(16, true));
          set(release, body(1, false));
          const outline = blank(1);
          outline[mid] = link;
          set(isolated, outline);
        }
        if (stage === 'return') {
          set(isolated, motif);
          set(release, body(16, true));
          const seated = mirror.slice();
          seated[rotate ? pitch - 1 : 0] = rim;
          if (!failed) set(seat, seated);
        }
        return rows;
      };
      const start = draw('start');
      assert.equal(projectionPairs(m, frame(1), start).length, 1);
      const ambiguous = structuredClone(m);
      ambiguous.position.state.reflectors.push(cell(5, 6));
      assert.deepEqual(projectionPairs(ambiguous, frame(1), start), []);
      const missing = structuredClone(m);
      missing.mirrorProof!.refs = ['after'];
      assert.deepEqual(projectionPairs(missing, frame(1), start), []);
      const first = await nextMotion(m, frame(1), start, 160);
      assert.ok(first?.length);
      assert.equal(m.assignment?.choice.chosen, 'load');
      assert.ok(m.assignment!.pair.refs.includes('uncovered'));
      assert.ok(m.assignment!.route.at(-1)!.after.loads.includes(pad));
      // Inspect the landing independently of the preparation path.
      m.assignment!.route = [];
      m.latest = 'frame-2';
      m.position.state = { ...state, actors: [cell(1, 8), origin], loads: [pad] };
      group.samples.push({ ref: 'frame-2', gate: 'closed', active: [] });
      const ready = draw('ready');
      const seq = await nextMotion(m, frame(2), ready, 90);
      assert.equal(seq?.length, 1);
      const step = seq![0]!;
      assert.equal(step.input, trigger);
      assert.equal(step.pressure?.joint?.length, 2);
      assert.ok(admitMotion(m, step, ready));
      retainNativeJson(step);
      const wrong = draw('return', true);
      assert.equal(checkMotion(m, step, wrong, false).matched, false);
      const trial = structuredClone(m);
      recordMotion(trial, step, frame(2), frame(3), wrong);
      assert.ok(trial.suspended);
      assert.equal(trial.assignment?.projected, undefined);
      assert.deepEqual(trial.proofs, m.proofs);
      const success = draw('return');
      assert.ok(checkMotion(m, step, success, false).matched);
      recordMotion(m, step, frame(2), frame(3), success);
      assert.ok(!m.suspended);
      assert.equal(m.position.state.seated, seat);
      assert.equal(m.assignment?.projected, 'frame-3');
      assert.equal(m.gates![1]!.group!.live.length, 2);
      assert.ok(!admitMotion(m, step, ready));
      retainNativeJson(m);
    },
  );
