import assert from 'node:assert/strict';
import test from 'node:test';
import { examples, fit, plan, revise, predict } from '../../../../../src/gsa/method-learning.mjs';
import { relations } from '../../../../../src/gsa/relative-context.mjs';
import { unpack } from './an352-io.mjs';
import { read } from './an316-io.mjs';
test('AN721 No teacher strategy or future information is present in student events', () => {
  const source = unpack('AN721');
  const rows = examples(source);
  assert.equal(rows.length, 1329);
  assert.equal(rows.filter((r) => r.effect === 'credit').length, 12);
  assert.equal(
    rows.filter((r) => r.history.length === 0).length,
    source.flatMap((t) => t.steps).filter((s) => s.reset).length,
  );
  assert.ok(!JSON.stringify(rows).includes('sic_'));
  const { train, validation } = read('AN722.json');
  assert.ok(train.every((g) => !validation.includes(g)));
});
test('AN722 The grammar is reconstructed and the last rejected revision rolled back', () => {
  const m = unpack('AN722'),
    s = read('AN722.json'),
    g = unpack('AN721');
  const group = (a) => examples(a.map((code) => g.find((t) => t.code === code)));
  const x = revise(group(s.train), group(s.validation));
  assert.deepEqual(x.model, m);
  assert.deepEqual(x.ledger, s.ledger);
  assert.equal(s.ledger.at(-1).accepted, null);
  assert.deepEqual(s.ledger.at(-1).parent, m.terms);
  assert.throws(() => revise([], []));
});
test('AN723-724 Learned memory changes plans, reordered effects and changed goals challenge it', () => {
  const m = fit([{ role: 'a', history: [], effect: 'light' }], ['role']);
  const win = (h, r) => Number(h.at(-1)?.effect === 'light' && r === 'b');
  assert.equal(plan(m, [], ['a', 'b'], 1, win).chance, 0);
  assert.equal(plan(m, [], ['a', 'b'], 2, win).chance, 1);
  assert.deepEqual(predict(m, [], 'a'), { light: 1 });
  const { totals, results } = read('AN724.json');
  assert.ok(totals.teacher[0] > totals.copy[0] && totals.teacher[0] > totals.perturbed[0]);
  assert.ok(totals.teacher[1] < totals.copy[1]);
  assert.equal(totals.teacher[0], results.length);
  assert.deepEqual(totals.teacher, totals.manual);
});
test('AN725-726 Relation literals survive palette renaming and augment the same interventions', () => {
  const g = '0'.repeat(4096).split('');
  g[23] = '1';
  g[99] = '2';
  const run = (a) => relations(a.join(''), [], { id: 6, data: { x: 23, y: 0 } });
  assert.deepEqual(run(g), run(g.map((t) => String(Number(t) + 5))));
  for (let i = 0; i < 3; i++) {
    const a = unpack('AN725-' + i);
    assert.deepEqual(
      a.map((g) => ({ ...g, examples: g.examples.map(({ relations, ...t }) => t) })),
      unpack('AN717-' + i),
    );
  }
  const m = read('AN726.json');
  assert.ok(m.both.minErrors < m.facts.minErrors && m.both.loss > m.constant.loss);
});

import { repairs } from '../../../../../src/gsa/binding-repairs.mjs';
import { Inquiry } from '../../../../../src/gsa/causal-inquiry.mjs';
test('A fresh inquiry accepts a silent first intervention before any reset', () => {
  const m = new Inquiry(),
    b = { o: { frame_hash: 'demo' }, rows: Array.from({ length: 64 }, () => Array(64).fill(0)) },
    c = { action_ref: 'ACTION1', data: {} };
  m.before(b, c);
  m.after(b, c, b, false);
  assert.equal(m.seen.size, 1);
  m.boundary();
  assert.equal(m.seen.size, 0);
});
test('AN727 Keep candidate histories distinct and stop on credit or interruption', () => {
  const ps = [
      { role: 'a', effect: 'x' },
      { role: 'b', effect: 'y' },
    ],
    rows = [...ps, { role: 'c', effect: 'credit' }];
  const run = () => repairs(rows, ps, ['effect/1', 'effect/2']);
  const all = [...run()];
  assert.equal(new Set(all.map((t) => JSON.stringify(t.actions))).size, 4);
  for (const verdict of [{ pass: true }, { interrupted: true }]) {
    const it = run();
    assert.equal(it.next().value.stage, 'exact');
    assert.ok(it.next(verdict).done);
  }
  const s = read('AN727.json').summary;
  assert.ok(s['shift-revise'][2] > s['shift-free'][2]);
  assert.ok(s['repeat-revise'][2] < s['repeat-free'][2]);
});
