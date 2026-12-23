import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { continuations } from '../../../../../src/gsa/resume-search.mjs';
import { induce, forecast } from '../../../../../src/gsa/learned-progress.mjs';
test('AN712 No future effect or answer enters the classifier', () => {
  const rows = Array.from({ length: 20 }, (_, i) => ({
    fold: i % 4,
    facts: [i < 10 ? 'bind/true' : 'bind/false'],
    label: i < 10 ? 'win' : 'failed',
  }));
  const tree = induce(rows, 2);
  assert.equal(tree.test, 'bind/true');
  assert.deepEqual(forecast(tree, rows[0]), forecast(tree, { ...rows[0], effect: 'still', label: 'failed' }));
  const x = read('AN712.json');
  assert.equal(x.depth, 0);
  for (const [fold, t] of Object.entries(unpack('AN712'))) assert.ok(!t.groups.includes(Number(fold)));
});
test('AN713 Suffix requires a sensitive visible transition and the same public menu', () => {
  const a = { role: 'move', menu: 'axes', effect: 'aligned', label: 'sensitive' },
    b = { role: 'turn', label: 'win' };
  const bank = [
    { steps: [a, b], fold: 9 },
    { steps: [a, b], fold: 9 },
  ];
  assert.equal(continuations(bank, 'axes', [a]).get('turn').size, 1);
  assert.equal(continuations(bank, 'other', [a]).size, 0);
  a.label = 'exchangeable';
  assert.equal(continuations(bank, 'axes', [a]).size, 0);
  a.label = 'sensitive';
  a.effect = 'still';
  assert.equal(continuations(bank, 'axes', [a]).size, 0);
});
test('AN716-720 Matched budgets, source isolation and no artificial addition of wins', () => {
  for (const suffix of ['-', '-alt-']) {
    const rows = [0, 1, 2].flatMap((i) => unpack('AN716' + suffix + i));
    assert.equal(new Set(rows.map((r) => r.code)).size, 137);
    for (const [k, limit, n] of [
      ['short', 8, 24],
      ['long', 256, 19],
    ]) {
      const sample = rows.filter((r) => r[k]);
      assert.equal(sample.length, n);
      for (const row of sample)
        for (const arm of Object.values(row[k])) {
          assert.equal(
            arm.calls,
            arm.checks.reduce((s, t) => s + t.charged, 0),
          );
          assert.ok(arm.calls <= limit);
          assert.equal(
            arm.pass,
            arm.checks.some((t) => t.pass),
          );
          assert.ok(
            arm.checks.every(
              (c) => c.path.length <= 8 && ![...c.from, ...c.recovered, c.source].includes(row.fold),
            ),
          );
        }
    }
  }
  const x = read('AN720.json');
  assert.equal(x.after.route.minErrors, 0);
  assert.ok(x.last.tried > 0 && x.last.won < x.last.tried);
});
