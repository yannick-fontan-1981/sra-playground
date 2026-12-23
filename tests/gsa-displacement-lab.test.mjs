import test from 'node:test';
import assert from 'node:assert/strict';
import { displacementField, displace } from '../src/gsa/displacement-lab.mjs';
import { point } from '../src/gsa/plan-points.mjs';
const room = () => ({
  blocks: [
    { p: 21, profile: [0, 1] },
    { p: 32, profile: [0] },
  ],
  walk: new Set([21, 22, 31, 32, 33]),
  dirs: [-10, 10, -1, 1],
  goal: 41,
  gate: new Set([41, 42]),
});
test('Selection belongs to the real budget and is retained while a single body moves', () => {
  const m = room(),
    plan = displace(m, 5);
  assert.deepEqual(
    plan.map((t) => t.d ?? [t.select]),
    [[32], 4, [21], 2, 2],
  );
  assert.equal(displace(m, 4), undefined);
  assert.equal(displace(m, 5, undefined, true), undefined);
  assert.deepEqual(
    m.blocks.map((v) => v.p),
    [21, 32],
  );
});
test('An empty corner can be occupied while the rest of the body slides past', () => {
  const m = room();
  m.blocks = [
    { p: 21, profile: [0, 10, 11] },
    { p: 22, profile: [0] },
  ];
  m.gate = new Set([31, 41, 42]);
  m.goal = 31;
  assert.deepEqual(
    displace(m, 2).map((t) => t.d ?? [t.select]),
    [[21], 2],
  );
  m.blocks[0].profile.push(1);
  m.walk.delete(32);
  assert.equal(displace(m, 2), undefined);
});
function picture(n, flip = false) {
  const rows = Array.from({ length: 6 * n + 4 }, () => Array(5 * n + 4).fill(4));
  const paint = (i, j, w, outer, inner) => {
    for (let dy = 0; dy < n; dy++)
      for (let dx = 0; dx < w * n; dx++)
        rows[j * n + dy + 2][i * n + dx + 2] = !dy || !dx || dy === n - 1 || dx === w * n - 1 ? outer : inner;
  };
  paint(1, 1, 2, 8, 13);
  paint(2, 2, 1, 8, 2);
  paint(1, 5, 2, 13, 4);
  return flip ? rows.map((r) => r.map((v) => (v * 3 + 1) % 16).reverse()) : rows;
}
test('The hollow destination is recovered across scale, reflection and palette changes', () => {
  for (const [n, flip] of [
    [5, false],
    [7, true],
  ]) {
    const m = displacementField(picture(n, flip));
    assert.equal(m.n, n);
    assert.equal(m.blocks[0].profile.length, 2);
    assert.equal(m.blocks[0].ink, flip ? 8 : 13);
    const plan = displace(m, 12);
    assert.equal(plan.at(-1).p[0], m.goal);
    assert.deepEqual(point(m.goal, m.W, m.n), [n * (flip ? 2 : 1) + 2 + (n >> 1), n * 5 + 2 + (n >> 1)]);
  }
});
test('A broken destination or duplicate matching player prevents a confident assignment', () => {
  const rows = picture(5);
  rows[27][10] = 4;
  assert.equal(displacementField(rows), undefined);
  const duplicate = picture(5);
  for (let y = 7; y < 12; y++) for (let x = 7; x < 17; x++) duplicate[y + 10][x] = duplicate[y][x];
  assert.equal(displacementField(duplicate), undefined);
});
