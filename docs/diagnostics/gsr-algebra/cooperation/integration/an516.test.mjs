import test from 'node:test';
import assert from 'node:assert/strict';
import { deltas, windows } from '../../../../../src/gsa/intervention-map.mjs';
import { meet } from '../../../../../src/gsa/compose-effects.mjs';
import { jointGoal, satisfaction, attribution } from '../../../../../src/gsa/joint-effects.mjs';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
const block = (...frames) => ({
  origin: { digest: 'origin', frame: [[0, 0, 0, 0, 0, 0]] },
  results: frames.map((row) => ({ frame: [row], comparable: true })),
});
test('AN505-507: discard common ticks but retain an exclusive remote write', () => {
  const d = deltas(
    block([1, 0, 0, 0, 0, 2], [1, 0, 0, 0, 0, 0]),
    [0, 1].map((x) => ({ id: 6, data: { x, y: 0 } })),
  );
  assert.equal(d.common, 1);
  assert.equal(d.variable, 1);
  assert.equal(d.rows[0].remote, 1);
  assert.equal(d.rows[0].differential, 1);
  assert.equal(d.rows[1].differential, 0);
});
test('AN508-510: a changing background cannot open a control window', () => {
  const a = block([1, 0], [1, 0]),
    b = block([2, 0], [2, 0]),
    c = block([2, 1], [2, 0]);
  assert.equal(windows(a, b).transitions[0].status, 'none');
  assert.equal(windows(a, c).transitions[0].status, 'open');
  assert.equal(windows(c, a).transitions[0].status, 'closed');
  b.results[0].comparable = false;
  assert.equal(windows(a, b).transitions.length, 0);
});
test('AN511: no preparation control changes its visible origin', () => {
  const origins = new Map(unpack('AN505').map((g) => [g.code, g.blocks[0]]));
  for (const g of read('AN511.json').records) {
    const a = origins.get(g.code);
    for (const r of g.arms) assert.equal(a.results[r.p].digest, a.origin.digest);
  }
});
test('AN512: compose relative displacements, reject common drift and excessive cost', () => {
  const a = { bbox: [0, 0, 0, 0] },
    b = { bbox: [2, 0, 2, 0] },
    f = [[0, 0, 0, 0]];
  const op = { i: 1, u: [1, 0], v: [0, 0] };
  assert.equal(meet(a, b, [op], f, 2).length, 2);
  assert.equal(meet(a, b, [op], f, 1), null);
  assert.equal(meet(a, b, [{ ...op, v: op.u }], f, 3), null);
});
test('AN513-514: all methods use the same 137 starts and budget', () => {
  const data = unpack('AN513'),
    runs = new Map([0, 1, 2].flatMap((i) => unpack('AN514-' + i)).map((r) => [r.code, r]));
  assert.equal(runs.size, 137);
  for (const g of data) {
    const r = runs.get(g.code);
    assert.equal(hash(g.plans), r.seal);
    for (const k of ['raw', 'simple', 'causal']) {
      assert.equal(r.branches[k].length, 3);
      for (const [i, t] of r.branches[k].entries()) {
        assert.ok(t.steps.length <= 8);
        assert.deepEqual(
          t.steps.map((s) => s.i),
          g.plans[k][i].path.slice(0, t.steps.length),
        );
        if (t.pass) assert.ok(t.steps.at(-1).status[1] > 0);
      }
    }
  }
});
test('AN515: swaps use all other sampled commands at each winning position', () => {
  const starts = new Map(unpack('AN505').map((t) => [t.code, t.commands]));
  for (const r of unpack('AN515')) {
    assert.ok(r.control.pass);
    assert.equal(r.swaps.length, r.path.length);
    for (const t of r.swaps) {
      assert.equal(t.alternatives.length, starts.get(r.code).length - 1);
      assert.ok(t.alternatives.every((a) => a.i !== r.path[t.pos]));
    }
  }
});
test('AN516: a joint goal requires both exclusive changes; replacement checks are independent', () => {
  const goal = jointGoal([[0, 0, 0]], [[[1, 1, 0]], [[1, 0, 2]]]);
  assert.deepEqual(goal.seq, [0, 1]);
  assert.deepEqual(satisfaction([[0, 1, 2]], goal.domains), [true, true]);
  assert.equal(jointGoal([[0]], [[[1]], [[1]]]), null);
  assert.ok(attribution([true, true], [true, false], [false, true]).selective);
  assert.equal(attribution([true, true], [true, true], [false, true]).necessary, false);
  for (const r of unpack('AN516-joint')) assert.equal(hash(r.goal), r.seal);
});
