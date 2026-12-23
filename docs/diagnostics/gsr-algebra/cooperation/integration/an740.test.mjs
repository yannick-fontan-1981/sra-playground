import test from 'node:test';
import assert from 'node:assert/strict';
import { applies, support, invent } from '../../../../../src/gsa/victory-concepts.mjs';
import { contrast } from '../../../../../src/gsa/causal-goals.mjs';
import { unpack } from './an352-io.mjs';
import { read } from './an316-io.mjs';
test('AN734 Matched interventions preserve prefix and chronology', () => {
  const groups = [0, 1, 2].flatMap((i) => unpack('AN734-' + i));
  assert.equal(groups.length, 56);
  assert.equal(groups.flatMap((t) => t.edits).length, 232);
  for (const t of groups) {
    assert.ok(t.first.pass && !t.other.pass);
    assert.equal(t.first.view, t.other.view);
    for (const { keep, cross } of t.edits) if (cross) assert.equal(keep.view, cross.view);
  }
});
test('AN735 An observed alternative can falsify a conjunction, missing measurements abstain', () => {
  const row = (method, area, change, pass) => ({ method, pass, measures: { area, change } });
  const examples = [row('reference', 1, 2, true), row('last', 2, 2, false), row('replace', 1, 3, false)];
  const rule = invent({ fold: 1, examples });
  assert.equal(rule.terms.length, 2);
  for (const e of examples) assert.equal(applies(rule, e.measures), e.pass);
  assert.equal(applies(rule, { area: 1 }), null);
  assert.equal(applies(rule, { area: 2 }), false);
  examples.push(row('replace', 1, 3, true));
  assert.equal(invent({ fold: 1, examples }), null);
});
test('AN736 One vote per family, contradictory explanations cancel', () => {
  const a = { terms: [{ left: 'area', right: 4, value: true }], fold: 1, kind: 'pointer' };
  const b = { ...a, terms: [{ left: 'area', right: 2, value: true }] };
  assert.deepEqual(support([a, a, b], { area: 3 }), { from: [], score: 0 });
  assert.deepEqual(support([a, a, { ...b, fold: 2 }], { area: 3 }), { from: [1, 2], score: 0 });
});
test('AN737 AN738 Distinguish a clock, a matched response and a contradiction', () => {
  const rule = { left: 'area', right: 4 };
  const t = (area, changed, kind = 'pointer') => ({ kind, m: { area }, changed });
  const compare = (rows) => contrast(rows, rule, 'pointer');
  assert.deepEqual(compare([[t(1, true)], [t(7, false)]]), { positive: 0, negative: 0, same: 0 });
  assert.deepEqual(
    compare([
      [t(1, true), t(7, false)],
      [t(1, true), t(7, true)],
      [t(2, false), t(6, true)],
      [t(3, true), t(8, false, 'axis')],
    ]),
    { positive: 1, negative: 1, same: 1 },
  );
  for (const row of read('AN737.json')) assert.ok(!row.selected.seen);
});
test('AN739 All seven decisions use the same 138 starts and charged budgets', () => {
  for (const tag of ['-', '-alt-']) {
    const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + tag + i));
    const reference = cat(731),
      test = cat(739),
      response = cat('740-repair');
    assert.equal(new Set(test.map((t) => t.code)).size, 138);
    for (const [i, row] of test.entries()) {
      assert.equal(row.root, reference[i].root);
      assert.equal(row.root, response[i].root);
      assert.equal(row.code, response[i].code);
      assert.deepEqual(row.arms.reference, reference[i].arms.localRevision);
      const all = Object.values({ ...row.arms, ...response[i].arms });
      assert.equal(all.length, 7);
      for (const r of all) {
        assert.equal(
          r.calls,
          r.checks.reduce((s, c) => s + c.charged, 0),
        );
        assert.equal(
          r.pass,
          r.checks.some((t) => t.pass),
        );
        assert.ok(r.calls <= 24 && r.checks.every((t) => t.path.length <= 8));
        assert.ok(r.checks.every((t) => ![t.source, ...t.recovered, ...t.from].includes(row.fold)));
      }
    }
  }
});
test('AN740 Every inclusion-minimal witness contains all required positions', () => {
  for (const t of read('AN740-subsets.json')) {
    assert.equal(t.legal + t.interrupted, 2 ** t.length - 1);
    assert.ok(t.minimal.length && t.minimal.every((p) => t.required.every((i) => p.includes(i))));
  }
});

import { bindings, select } from '../../../../../src/gsa/contact-binding.mjs';
test('AN740 Connected contact distinguishes a repeated object from distant equal ink', () => {
  const grid = '0'.repeat(64) + '011100001' + '0'.repeat(4096 - 73);
  const click = (x) => ({ id: 6, data: { x, y: 1 } });
  const h = [{ cmd: click(1), grid }];
  const across = bindings(h, grid, click(3)),
    far = bindings(h, grid, click(8));
  assert.equal(across.componentThen, 1);
  assert.equal(across.adjacent, 0);
  assert.equal(far.componentThen, 0);
  assert.equal(far.colorThen, 1);
});
test('AN740 Freeze the choice before new offsets, retain old negative controls', () => {
  const [x] = read('AN740-rebind.json');
  const [prior] = read('AN740-challenge.json');
  assert.deepEqual(
    x.rows.slice(0, prior.rows.length).map(({ votes, ...row }) => row),
    prior.rows,
  );
  assert.equal(new Set(x.rows.map((t) => t.key)).size, x.rows.length);
  const training = x.rows.filter((t) => ['neighbor', 'archive'].includes(t.method));
  assert.deepEqual(select(training), x.selected);
  const held = x.rows.filter((t) => t.method === 'new');
  assert.ok(held.some((t) => t.pass) && held.some((t) => !t.pass));
  assert.equal(held.length, 58);
  assert.ok(held.every((t) => t.votes[x.selected.name] === t.pass));
  assert.equal(held.filter((t) => t.votes.exact !== t.pass).length, 30);
});
