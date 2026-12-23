import assert from 'node:assert/strict';
import test from 'node:test';
import { pose, motion } from '../src/gsa/grasp-lab.mjs';
import { condition, exchange, tighten, relay } from '../src/gsa/passage-lab.mjs';

const field = () => ({
  w: 10,
  n: 1,
  deltas: [-10, 10, -1, 1],
  walk: new Set(Array.from({ length: 100 }, (_, i) => i)),
  actors: [31, 57],
  boxes: [32, 67],
  active: 0,
  inks: [15, 2],
  force: new Map(),
  pair: [32, 67],
  gates: new Map(),
  plates: new Map(),
  turns: new Map(),
  attachments: new Map(),
  goals: [
    { p: 67, ink: 15 },
    { p: 32, ink: 2 },
  ],
  grips: [
    { i: 0, k: -1, kind: 'push' },
    { i: 1, k: -10, kind: 'draw' },
  ],
});
test('Both occupied sites exchange their carriers and offsets at the same instant', () => {
  const m = field(),
    s = pose(m);
  const swapped = exchange(m, s);
  assert.deepEqual(swapped.b, [67, 32]);
  assert.deepEqual(swapped.a, [66, 22]);
  assert.deepEqual(exchange(m, swapped), s);
  assert.deepEqual(
    relay(m, s, 1).map((x) => x.d),
    [5],
  );
  m.walk.delete(22);
  assert.equal(exchange(m, s), undefined);
});
test('A departing carrier can board a remote operator before the next delivery', () => {
  const m = field();
  m.actors = [30];
  m.boxes = [32];
  m.grips.length = 1;
  m.inks.length = 1;
  m.goals = [{ p: 68, ink: 15 }];
  const s = pose(m),
    jump = exchange(m, s),
    walked = { ...jump, a: [66] },
    pushed = motion(m, walked, 4);
  const schedule = tighten(
    m,
    s,
    [
      { d: 5, to: jump },
      { d: 4, to: pushed },
    ],
    3,
  );
  assert.deepEqual(
    schedule.map((x) => x.d),
    [4, 5, 4],
  );
  assert.deepEqual(schedule.at(-1).to.b, [68]);
  assert.equal(
    tighten(
      m,
      s,
      [
        { d: 5, to: jump },
        { d: 4, to: pushed },
      ],
      2,
    ),
    undefined,
  );
});
test('Only partial activation of a group distinguishes alternatives. Covered or contradictory readings abstain', () => {
  const m = field();
  m.back = 9;
  m.floor = 6;
  m.gates = new Map([
    [36, [31, 38]],
    [46, [31, 38]],
  ]);
  const rows = Array.from({ length: 10 }, () => Array(10).fill(9)),
    s = pose(m);
  assert.equal(condition(m, s, rows), true);
  rows[3][6] = 6;
  assert.equal(condition(m, s, rows), undefined);
  rows[4][6] = 6;
  assert.equal(condition(m, s, rows), false);
  assert.equal(condition(m, { ...s, a: [31, 38] }, rows), undefined);
  assert.equal(condition(m, { ...s, a: [31, 36, 46] }, rows), undefined);
});
test('A sideways passenger can keep holding a plate while another operator pushes', () => {
  const m = field();
  m.grips.push({ i: 0, k: 10, kind: 'push' });
  m.actors[1] = 42;
  const s = pose(m);
  assert.deepEqual(motion(m, s, 4).a, [32, 43]);
  m.aligned = true;
  assert.deepEqual(motion(m, s, 4).a, [32, 42]);
});
