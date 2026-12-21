import assert from 'node:assert/strict';
import test from 'node:test';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
// Only give the learner grids and commands. The box, contents and outside
// reference are known to the test fixture alone.
function scene(
  x,
  { item = x + 2, anchor = 20, y = 2, palette = [2, 4, 6], width = 5, twin = false, open = false } = {},
) {
  const grid = Array.from({ length: 14 }, () => Array(24).fill(0));
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < width; i++) {
      if ((!i || !j || i === width - 1 || j === 4) && !(open && j === 0 && i === 1))
        grid[y + j][x + i] = palette[0];
    }
  if (item !== null) grid[y + 2][item] = palette[1];
  if (twin) grid[11][8] = palette[1];
  if (anchor !== null) grid[10][anchor] = palette[2];
  return grid;
}
const move = { id: 4 };
function learn(rows, after, cmd = move) {
  const t = new MotionTree(rows);
  const first = t.forecast(cmd);
  assert.equal(first.single.length, 0);
  assert.equal(first.questions.length, 0);
  t.observe(after);
  return t;
}
for (const [cmd, x, dx, options] of [
  [move, 1, 2, {}],
  [{ id: 1 }, 10, -2, { width: 7, palette: [7, 3, 8], y: 3 }],
  [{ id: 6, data: { x: 12, y: 4 } }, 2, 3, { width: 6, palette: [11, 8, 3], y: 5 }],
])
  test('predict both roles from raw images under recoding ' + cmd.id, () => {
    const frame = (i) => scene(x + i * dx, options);
    const t = learn(frame(0), frame(1), cmd);
    const p = t.forecast(cmd);
    assert.equal(p.questions.length, 1);
    const [q] = p.questions;
    assert.deepEqual(q.relations, ['assembly', 'container']);
    assert.equal(q.frame, 'external');
    assert.equal(q.learned, p.at);
    assert.equal(p.due, p.at + 1);
    assert.equal(t.graph.models[0].schema, 'enclosure');
    assert(t.graph.edges.some((e) => e.relation === 'partOf' && e.source === 'hypothesis'));
    assert(t.graph.edges.some((e) => e.relation === 'examines' && e.object === q.b));
    for (const a of q.alternatives)
      assert.deepEqual(
        a.models.map((m) => m.position[0]),
        [x + 2 * dx + 2, x + dx + 2],
      );
    assert.equal(t.observe(frame(2)).questions[0].verdict, 'compatible');
  });
test('a field fragment framed like a passenger stays undecided', () => {
  const t = learn(scene(1, { item: null }), scene(3, { item: null }));
  assert.equal(t.unresolvedFills.length, 1);
  assert.equal(t.forecast(move).questions.length, 0);
});
test('an open outline cannot establish enclosure', () => {
  const t = learn(scene(1, { open: true }), scene(3, { open: true }));
  assert(t.links.length > 0);
  assert.equal(t.stats.contained, 0);
});
test('no action or identity leakage across changing commands and ambiguous copies', () => {
  const t = learn(scene(1), scene(3));
  assert.deepEqual(t.forecast({ id: 6, data: { x: 5, y: 6 } }).questions, []);
  t.observe(scene(3));
  assert.equal(t.forecast({ id: 6, data: { x: 6, y: 6 } }).single.length, 0);
  t.observe(scene(3));
  const [q] = t.forecast(move).questions;
  assert.equal(q.since, 1);
  assert.equal(t.observe(scene(5, { twin: true })).questions[0].verdict, 'unknown');
  assert.equal(t.ambiguous[0].length, 2);
  assert.equal(t.censored.get(q.b), 'ambiguous');
  assert.equal(t.forecast(move).questions.length, 0);
  t.observe(scene(7));
  assert.equal(t.forecast(move).questions.length, 0);
});
test('identical observations cannot disambiguate an exchange', () => {
  const t = learn(scene(1, { twin: true }), scene(1, { twin: true }));
  assert.equal(t.ambiguous.length, 1);
  assert.equal(t.stats.ambiguous, 2);
  assert.equal(t.forecast(move).single.length, 0);
});
test('camera shift remains a possible explanation without an exterior witness', () => {
  const t = learn(scene(1, { anchor: null }), scene(3, { anchor: null }));
  assert.equal(t.forecast(move).questions[0].frame, 'global-compatible');
  assert.equal(t.observe(scene(5, { anchor: null })).questions[0].verdict, 'frame unresolved');
});
test('an exterior witness moving with the pair defeats the local interpretation', () => {
  const t = learn(scene(1), scene(3));
  const q = t.forecast(move).questions[0];
  assert.deepEqual(q.reference.shifted, [22, 10]);
  const [r] = t.observe(scene(5, { anchor: 22 })).questions;
  assert.equal(r.witness, 'shifted');
  assert.equal(r.verdict, 'frame unresolved');
});
test('a fixed item contradicts common motion only if the driver moved as expected', () => {
  for (const [x, verdict] of [
    [4, 'contradiction'],
    [3, 'antecedent failed'],
  ]) {
    const t = learn(scene(2), scene(3));
    t.forecast(move);
    assert.equal(t.observe(scene(x, { item: 5 })).questions[0].verdict, verdict);
    if (x === 4) assert.equal(t.links.length, 0);
  }
});
test('projection outside the raster is flagged, never evidence against a link', () => {
  const t = learn(scene(16), scene(18));
  assert.equal(t.forecast(move).questions[0].outside, true);
  assert.equal(t.observe(scene(18)).questions[0].verdict, 'outside view');
});
test('one sealed prediction per observation, no tampering via the exported forecast', () => {
  const t = learn(scene(1), scene(3));
  assert.throws(() => t.observe(scene(5)), /Forecast first/);
  t.forecast(move).questions[0].to[0] = 100;
  assert.throws(() => t.forecast(move), /Missing feedback/);
  assert.equal(t.observe(scene(5)).questions[0].verdict, 'compatible');
});
test('predict a new participant from a motion learned before its appearance', () => {
  const t = learn(scene(1, { item: null }), scene(3, { item: null }));
  const other = { id: 3 };
  t.forecast(other);
  t.observe(scene(4));
  t.forecast(other);
  t.observe(scene(5));
  const [q] = t.forecast(move).questions;
  assert.equal(q.priorResponse, null);
  assert.deepEqual(q.response, [7, 4]);
  assert.deepEqual(q.alternatives[1].models[0].position, [9, 4]);
  assert.equal(t.observe(scene(7)).questions[0].verdict, 'compatible');
});
