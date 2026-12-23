import assert from 'node:assert/strict';
import test from 'node:test';
import { meet, interleaved, splitWorld } from '../src/gsa/split-lab.mjs';
const scene = (pair, open, small = []) => ({
  pair,
  open: new Set(open),
  small,
  dirs: [-10, 10, -1, 1],
  gate: new Map(),
  press: new Map(),
  danger: new Set(),
});
test('An independent blocker is parked before the pair is selected again', () => {
  const m = scene([41, 45], [41, 42, 43, 44, 45, 33], [43]);
  const plan = meet(m, 5);
  assert.deepEqual(
    plan.map((t) => t.d ?? [t.select]),
    [[43], 1, [41], 4, 4],
  );
  assert.equal(meet(m, 4), undefined);
  assert.equal(meet(m, 12, false), undefined);
  assert.deepEqual(plan.at(-1).p, [43, 43]);
  assert.deepEqual(m.small, [43]);
});
test('A movable stop can break the phase lock of two synchronized controls', () => {
  const field = scene(
    [42, 26],
    [11, 12, 16, 17, 51, 52, 56, 57, 21, 22, 26, 27, 31, 32, 33, 34, 35, 36, 37, 41, 42, 46, 47],
    [34],
  );
  field.danger = new Set([1, 2, 6, 7, 61, 62, 66, 67, 23, 24, 25, 43, 44, 45]);
  assert.equal(meet(field, 24, false), undefined);
  const plan = meet(field, 24);
  assert.ok(plan?.some((x) => x.select === 34));
  assert.ok(plan.some((x) => x.unit !== undefined && x.unit !== 34));
  assert.equal(plan.at(-1).p[0], plan.at(-1).p[1]);
});
test('A common switch opens a passage from the previous joint position', () => {
  const m = scene([21, 25], [21, 22, 23, 25, 15], [15]);
  m.gate.set(24, 8);
  m.press.set(21, 8);
  assert.deepEqual(
    interleaved(m, 2).map((x) => x.d),
    [4, 4],
  );
  m.press.set(21, 9);
  assert.equal(interleaved(m, 2), undefined);
});
test('Unpartitioned objects are insufficient to infer paired control', () => {
  const rows = Array.from({ length: 20 }, () => Array(24).fill(8));
  for (const p of [3, 18]) for (let y = 4; y < 7; y++) rows[y].fill(11, p, p + 3);
  assert.equal(splitWorld(rows), undefined);
});
