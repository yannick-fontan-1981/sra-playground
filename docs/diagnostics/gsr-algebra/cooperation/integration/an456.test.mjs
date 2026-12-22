import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { SituationMemory, contrast } from '../../../../../src/gsa/situation-difference.mjs';
import { examples, chooseDifference } from '../../../../../src/gsa/contrast-transfer.mjs';
import { splitContext, recallContext } from '../../../../../src/gsa/hidden-contrast.mjs';
const still = [0, 0],
  right = [1, 0];
const example = (i) => ({
  scene: 'a',
  frame: [
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0],
  ],
  box: [1, 1, 1, 1],
  step: still,
  point: false,
  i,
  id: 'x',
  action: 'u',
});
test('AN445: never access future effects or act on ambiguous direct recall', () => {
  const book = new SituationMemory();
  book.observe(example(0), right);
  assert.throws(() => book.before({ ...example(1), actual: right }, still), /future/);
  assert.throws(() => book.observe(example(0), still), /causal/);
  assert.deepEqual(book.before(example(1), still).match, right);
  book.observe(example(1), still);
  const r = book.before(example(2), right);
  assert.ok(r.ambiguous);
  assert.equal(r.match, null);
  assert.equal(chooseDifference({ ...r, B: right, L: still }, {}).decision, 'suspend');
});
test('AN446: a changed landing and a distant change have distinct meanings', () => {
  const a = example(0),
    b = example(1);
  b.frame[1][2] = 2;
  const t = contrast(b, a, still, right, false);
  assert.ok(!t.alternativeTarget && t.localTarget && !t.halo);
  b.frame[1][2] = 0;
  b.frame[0][0] = 2;
  assert.ok(contrast(b, a, still, right, false).alternativeTarget);
});
test('AN447-450: one event carries one unit of training mass, including duplicated objects', () => {
  const option = { t: { place: true }, v: right };
  const r = { options: [option], actual: right, L: still, prefix: 'p' };
  const g = { split: 'development', fold: 1, rows: [r, r] };
  const ex = examples([g]);
  assert.equal(
    ex.reduce((s, t) => s + t.w, 0),
    1,
  );
  assert.throws(() => examples([{ ...g, split: 'confirmation' }]), /held-out/);
  assert.throws(() => chooseDifference(r, {}), /future/);
  assert.ok(!read('AN448.json').model.interrupted);
});
test('AN451: identical pictures can conflict, unrelated contexts never resolve them', () => {
  const x = { scene: 'same', action: 'click', events: [{ point: false, v: right }] };
  const model = splitContext(
    [
      { ...x, actual: still },
      { ...x, actual: right },
    ],
    2,
  );
  assert.equal(recallContext(model, x).status, 'suspended');
  assert.equal(recallContext(model, { ...x, scene: 'different' }).status, 'unbound');
  assert.throws(() => recallContext(model, { ...x, actual: still }), /future/);
});
test('AN453: compare two bounded and two persistent predictions before every intervention', () => {
  const { records, stats } = read('AN453.json');
  assert.equal(stats.terminal, 20);
  for (const r of records)
    for (const t of r.steps) {
      assert.equal(t.persistent.length, 2);
      assert.equal(t.window.length, 2);
    }
  assert.deepEqual(stats.hits[1], [20, 20]);
});
test('AN454-456: independent prefixes, local baseline and distinct transfer gains', () => {
  const { games, campaigns } = read('AN456.json');
  assert.equal(games.length, 274);
  const receipts = unpack('AN455-pairs');
  for (const c of campaigns) {
    const a = games.filter((g) => g.name === c.name);
    assert.equal(new Set(a.map((g) => g.code)).size, 137);
    assert.ok(a.every((g) => g.n > 0));
    const p = c.reserved;
    assert.equal(p.delta.E.net, p.arms.S.total - p.arms.E.total);
    assert.equal(p.delta.L.net, p.arms.S.total - p.arms.L.total);
  }
  const seen = new Set(
    receipts.filter((g) => g.name === 'AN445').flatMap((g) => g.rows.map((r) => r.prefix)),
  );
  for (const g of receipts)
    for (const r of g.rows) {
      if (g.name === 'AN446') assert.ok(!seen.has(r.prefix));
      assert.ok(r.options.every((o) => o.i < r.i));
    }
});
