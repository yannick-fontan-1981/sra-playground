import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from './an316-io.mjs';
import { cat } from './an670.mjs';
import series from './an682.mjs';
import data from './an684.mjs';
import { edits, shared, contrast, applicable } from '../../../../../src/gsa/common-effects.mjs';
import { relations, train, ranked } from '../../../../../src/gsa/role-cues.mjs';
test('AN674 distinguish equal change counts, displaced effects and incompatible origins', () => {
  const f = [[1, 0, 0]],
    a = edits(f, [[2, 0, 0]]),
    b = edits(f, [[1, 2, 0]]),
    c = edits(f, [[3, 0, 0]]);
  assert.equal(edits(f, [[2]]), null);
  assert.equal(contrast(a, null), null);
  for (const other of [b, c])
    assert.deepEqual(contrast(a, other), { missing: a, residual: other, common: false });
  assert.ok(applicable(a, f));
  assert.ok(!applicable(a, [[0, 0, 0]]));
  const x = { i: 1, state: 'x', delta: a };
  assert.equal(shared([x, x]), null);
  assert.equal(shared([x, { ...x, i: 2, state: 'y' }]), null);
  assert.deepEqual(shared([x, { ...x, i: 2, delta: a.concat(c) }]), a);
  assert.deepEqual(shared([x, { ...x, i: 3, delta: b }]), []);
});
test('AN675–676 cross-checks with a third command can refute shared effects', () => {
  for (const { offline: t } of series) {
    assert.equal(t.positive - t.confirmed, 11);
    assert.equal(t.common, 27);
    assert.ok(t.sizeCollision > 0 && t.extra > 0 && t.comparable > t.positive);
    assert.equal(t.suppression, 46);
    assert.equal(t.confirmedSkips, 40);
  }
});
test('AN678 relative roles do not depend on palette or absolute location', () => {
  const sample = (color, x) => ({ color, width: 3, height: 3, point: { x, y: 1 } });
  const items = [sample(1, 0), sample(2, 3), sample(2, 6)],
    translated = items.map((t) => sample(t.color + 4, t.point.x + 8));
  assert.deepEqual(relations(items, items[0]), relations(translated, translated[0]));
  const row = { split: 'development', differences: [[1], [3]], fold: 0 };
  assert.deepEqual(
    train([row, { ...row, fold: 1 }, { ...row, fold: 2 }, { ...row, fold: 3, split: 'validation' }], 0, [2]),
    [{ id: 1, weights: [2] }],
  );
  const panel = { items, peers: items };
  assert.equal(ranked(panel, [], [], 'rare').p, items[0]);
  assert.equal(ranked(panel, [], [items[0].point], 'rare').p, items[1]);
});
test('AN679–682 HID arbitration precedes outcome, preserve comparison with and without roles', () => {
  for (const [j, s] of series.entries()) {
    const rows = cat(680 + j);
    assert.equal(rows.length, 137);
    assert.equal(rows.filter((g) => g.branches.guard).length, 78);
    assert.equal(s.hid.length, 13);
    for (const r of rows.filter((g) => g.branches.guard)) {
      const { hid, guard, transfer } = r.branches;
      assert.ok(hid.trace.every((e) => e.rule !== 'taught-inquiry'));
      const picked = hid.trace.length ? hid : (transfer ?? guard);
      assert.equal(picked.pass, s.stats.joint.won.includes(r.code));
    }
    assert.deepEqual(s.stats.joint.won, s.stats.hidLocal.won);
    assert.deepEqual(s.stats.joint.lost, []);
    assert.deepEqual(s.stats.transfer.lost, ['LP85']);
    assert.deepEqual(s.stats.transfer.won, s.stats.rare.won);
  }
});
test('AN683–684 native credit, contextual source removal and separate denominators', () => {
  for (const [j, s] of data.audits.entries()) {
    assert.equal(s.first.passed, 22);
    assert.equal(s.first.reserve, 10);
    assert.deepEqual(s.first.possible, []);
    const r = read(j ? 'AN683-alt.json' : 'AN683.json');
    const x = r.removals.find((t) => t.code === 'AMZE');
    assert.ok(x.fresh.won && !x.without.won && x.bySource.some((t) => t.fold === 45 && !t.won));
    const p = r.confirmed.find((t) => t.code === 'AMZE').paths;
    assert.ok(
      p.some((t) => t.arms.includes('hidLocal') && t.arms.includes('guard') && t.pivotal.length === 3),
    );
    assert.equal(s.extra.starts + s.extra.locked.length, 48);
  }
});
test('AN684 fixed-time substitutions and full removal on the pointer branch', () => {
  for (const [j, a] of data.audits.entries()) {
    const c = a.substitutions;
    assert.equal(c.actions, 36);
    assert.equal(c.trials, 216);
    assert.equal(c.fragile, 25);
    assert.equal(c.losses, 180 + 2 * j);
    assert.deepEqual(c.scores.find((t) => t.code === 'AMZE').sensitivity, [1, 1, 1]);
    assert.deepEqual(a.removed, ['DICO']);
    assert.equal(a.extra.starts, 48);
    assert.equal(a.extra.sequential.length, 10);
    assert.equal(a.extra.wins.hid.length, 15);
  }
  assert.deepEqual(data.repeated, []);
});
