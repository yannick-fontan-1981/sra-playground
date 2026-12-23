import assert from 'node:assert/strict';
import test from 'node:test';
import { arrange, pose, motion, infer, uncover, handleField } from '../src/gsa/grasp-lab.mjs';

function floor(overrides = {}) {
  const w = 9;
  const walk = new Set();
  for (let y = 1; y <= 7; y++) for (let x = 1; x <= 7; x++) walk.add(x + y * w);
  return {
    w,
    n: 1,
    deltas: [-w, w, -1, 1],
    actors: [29, 21],
    active: 0,
    boxes: [30],
    inks: [4],
    grips: [
      { i: 0, k: -1, kind: 'push' },
      { i: 0, k: -w, kind: 'slide' },
    ],
    goals: [{ p: 33, ink: 4 }],
    force: new Map([[4, 2]]),
    walk,
    tools: new Map(),
    turns: new Map(),
    attachments: new Map(),
    ...overrides,
  };
}
test('A lateral contact and a fork contribute to the same translation, with different approach axes', () => {
  for (const ink of [4, 12]) {
    const m = floor({ inks: [ink], goals: [{ p: 33, ink }], force: new Map([[ink, 2]]) }),
      s = pose(m);
    assert.equal(motion(m, { ...s, a: [29, 12] }, 4), undefined);
    const t = motion(m, s, 4);
    assert.deepEqual(t.a, [30, 22]);
    assert.deepEqual(t.b, [31]);
    assert.equal(arrange(m, s, 2), undefined);
    assert.deepEqual(
      arrange(m, s, 3).map((x) => x.d),
      [4, 4, 4],
    );
    m.walk.delete(22);
    assert.equal(motion(m, s, 4), undefined);
  }
});
test('A rotation reassigns grips while the operators stay put. A station can change their type', () => {
  const m = floor();
  m.turns.set(30, 1);
  const s = pose(m),
    t = motion(m, s, 5);
  assert.deepEqual(t.a, s.a);
  assert.deepEqual(t.r, [1]);
  assert.deepEqual(t.b, s.b);
  assert.deepEqual(motion(m, { ...t, a: [21, 31] }, 2).b, [39]);
  m.turns.clear();
  m.attachments.set(30, -1);
  const q = motion(m, s, 5);
  assert.equal(q.extra[0].kind, 'draw');
  assert.deepEqual(motion(m, q, 3).b, [29]);
  assert.equal(motion(m, q, 5), undefined);
});
test('Mutually blocking deliveries in a single lane cannot be justified by the two independent distances', () => {
  const m = floor({
    boxes: [29, 33],
    actors: [28, 34],
    inks: [3, 7],
    force: new Map(),
    goals: [
      { p: 33, ink: 3 },
      { p: 29, ink: 7 },
    ],
    grips: [
      { i: 0, k: -1, kind: 'push' },
      { i: 1, k: 1, kind: 'push' },
    ],
  });
  assert.equal(arrange(m, pose(m), 100), undefined);
});
test('Only a forced assignment licenses a provisional target, dropped if the exposed tile contradicts it', () => {
  const m = floor({
    boxes: [29, 32, 48],
    actors: [28, 23],
    inks: [2, 5, 6],
    force: new Map(),
    goals: [
      { p: 50, ink: 5 },
      { p: 49, ink: 6 },
    ],
    grips: [
      { i: 0, k: -1, kind: 'push' },
      { i: 1, k: -9, kind: 'push' },
      { i: 2, k: -1, kind: 'push' },
    ],
  });
  infer(m, pose(m));
  assert.deepEqual(m.goals.at(-1), { p: 32, ink: 2, occluded: true });
  const rows = Array.from({ length: 18 }, () => Array(18).fill(3));
  const b = { n: 5, w: 18, floor: 3, inks: m.inks, goals: [{ p: 40, ink: 2, occluded: true }] };
  const s = { a: [], b: [40] },
    t = { a: [], b: [130] };
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) if (!i || !j || i === 4 || j === 4) rows[2 + i][4 + j] = 2;
  assert.equal(uncover(b, s, t, rows), false);
  assert.equal(b.goals[0].occluded, false);
  b.goals[0].occluded = true;
  rows[2][4] = 3;
  assert.equal(uncover(b, s, t, rows), true);
  assert.equal(b.goals.length, 0);
  assert.equal(handleField(rows), undefined);
});
