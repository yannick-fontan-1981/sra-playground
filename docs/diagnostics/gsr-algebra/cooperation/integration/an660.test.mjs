import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { predicate, rulesFor, gate } from '../../../../../src/gsa/functional-trigger.mjs';
import { lessons, nominate, anchors, changes } from '../../../../../src/gsa/interaction-conditions.mjs';
test('AN650–652 separate held prefixes and abstain on ambiguous evidence', () => {
  const x = unpack('AN650');
  for (const r of x) assert.deepEqual(predicate(r.samples), r.need);
  const facts = ['approach'];
  assert.equal(predicate([true, true, false, false].map((pass) => ({ pass, facts }))), null);
  const s = x.find((r) => r.need);
  const commands = s.types.map((id) => ({ id })),
    g = { a: 0, b: 1 };
  assert.deepEqual(rulesFor([s], s.fold, commands, g), []);
  assert.deepEqual(rulesFor([{ ...s, split: 'confirmation' }], null, commands, g), []);
  const rules = rulesFor([s], null, commands, g);
  assert.equal(rules.length, 1);
  const step = gate(g, rules, []);
  assert.equal(step([]).i, 0);
  assert.equal(step([{ i: 0, effect: { n: 0 } }]), null);
  const tests = read('AN652.json').checks.filter((r) => r.need);
  assert.equal(tests.length, 17);
  assert.ok(tests.every((t) => t.correct && !t.errors));
  assert.ok(tests.some((t) => t.hits[0] !== tests.find((u) => u.idx === t.idx && u.b === t.b).hits[0]));
});
test('AN653–655 reject related or failed lessons and distinguish local from distant feedback', () => {
  const s = unpack('AN653');
  assert.equal(s.length, 45);
  for (const fold of new Set(s.map((r) => r.fold))) {
    const a = lessons(s, fold);
    assert.ok(a.every((r) => r.fold !== fold && !('point' in r)));
    assert.deepEqual(
      a,
      lessons(
        s.filter((r) => r.fold !== fold),
        null,
      ),
    );
  }
  assert.deepEqual(lessons([{ ...s[0], pass: false }], null), []);
  const f = Array.from({ length: 12 }, () => Array(12).fill(0));
  for (const x of [2, 8]) for (const y of [3, 4]) f[y][x] = f[y][x + 1] = 1;
  const p = anchors(f)[0],
    copy = structuredClone(f);
  copy[3][2] = 4;
  const history = [{ ...p, delta: changes(f, copy) }];
  assert.equal(anchors(f, history).filter((a) => a.condition[2]).length, 1);
  assert.equal(nominate([], history, [], 'local'), null);
  assert.equal(nominate([p], [{ ...p, delta: [] }], [], 'reactive'), null);
});
test('AN656–658 reproduce each paired comparison and isolate the change in menu', async () => {
  const { default: r } = await import('./an658.mjs');
  for (const s of r.series) {
    assert.equal(s.games, 137);
    assert.equal(s.held, 35);
    assert.equal(s.stats.prior.won.length, 12);
    assert.deepEqual(s.stats.gate.won, s.stats.prior.won);
    assert.equal(s.stats.analogy.won.length, 16);
    assert.equal(s.stats.analogy.held, 8);
    assert.deepEqual(s.stats.analogy.lost, []);
    assert.deepEqual(s.candidates, ['AMZE']);
  }
});
test('AN659–660 require a cross-family loss, functional masks and native substitutions', async () => {
  const { default: r } = await import('./an660.mjs');
  assert.deepEqual(r.replicated, ['AMZE']);
  for (const s of r.series) {
    const t = s.attribution[0];
    assert.equal(t.split, 'validation');
    assert.deepEqual(t.essential[0].sources, ['PIPE']);
    assert.ok(t.essential[0].isolated);
    assert.deepEqual(t.essential[0].necessaryAt, [1, 2, 3]);
    assert.deepEqual(t.pivotal, [2, 6]);
    assert.deepEqual(t.shortestSubsequence, [2, 3, 6]);
  }
});
