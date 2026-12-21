import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { credit, withdraw } from '../../../../../src/gsa/source-impact.mjs';
import { difference, select } from '../../../../../src/gsa/transfer-selection.mjs';
import { contact } from '../../../../../src/gsa/projected-contact.mjs';
import { eventClock, forecastWindow } from '../../../../../src/gsa/event-windows.mjs';
test('AN434: contact is relative to background, not an absolute colour', () => {
  const f = [
      [0, 0, 0, 0],
      [0, 2, 3, 0],
      [0, 0, 0, 0],
    ],
    x = {
      limits: [
        [-1, -1],
        [2, 1],
      ],
      vectors: { response: [1, 0] },
    };
  assert.deepEqual(
    contact(f, x),
    contact(
      f.map((row) => row.map((c) => 7 - c)),
      x,
    ),
  );
  assert.ok(contact(f, x).obstacle);
});
test('AN435: stopping and exact displacement are separately weighted', () => {
  const a = difference(0.8, { p: 0.7, gain: 0.3 }, true, false);
  assert.ok(a.delta < 0);
  assert.ok(Math.abs(a.local - 0.32) < 1e-8);
  assert.throws(() => select({ actual: [0, 0] }, null, null), /pre-outcome/);
});
test('AN436: removing a proof can revoke a choice without deleting the next alternative', () => {
  const ledger = new Map(
    ['a', 'b'].map((k) => [
      k,
      { cost: 1, specificity: 2, entries: new Map([[1, { net: k === 'a' ? 1 : 0, proof: k === 'a' }]]) },
    ]),
  );
  const x = {
    B: [0, 0],
    candidates: [
      { key: 'a', v: [1, 0], support: 2, score: 7 },
      { key: 'b', v: [0, 1], support: 3, score: 4 },
    ],
  };
  assert.deepEqual(withdraw(x, ledger, null), [1, 0]);
  assert.deepEqual(withdraw(x, ledger, 1), [0, 1]);
  const e = { source: 1, target: 2, effect: 1, movement: 0, prefix: 'p', context: 'c' };
  assert.deepEqual(credit([e]), credit(Array(10).fill(e)));
});
test('AN437: fitted models respect both splits and budgets', () => {
  const [all, a, b] = read('AN436.json').models;
  assert.equal(all.folds.length, 48);
  assert.ok(a.folds.every((f) => !b.folds.includes(f)));
  assert.equal(new Set([...a.folds, ...b.folds]).size, 48);
  for (const m of [all, a, b])
    for (const tree of [m.activity, m.vector]) assert.ok(!tree.interrupted && tree.probes <= 4096);
});
test('AN439-441: a visible transition, a repeated scene and an unknown scene differ', () => {
  const spec = { mode: 'sum', span: 2, filter: 'impulse', offset: [0, 0] };
  const events = [
    { scene: 'a', v: [1, 0] },
    { scene: 'b', v: [2, 0] },
    { scene: 'b', v: [0, 0] },
  ];
  assert.deepEqual(forecastWindow(spec, events), [2, 0]);
  assert.deepEqual(eventClock(spec, events), [3, 0]);
  events[2].scene = null;
  assert.deepEqual(eventClock(spec, events), [2, 0]);
  const challenge = read('AN441.json');
  assert.ok(challenge.results.every((t) => t.rules.every((q) => q.n > 0 && q.misses.length > 0)));
  const { stats } = read('AN441-clock.json');
  assert.equal(stats.scored, 44);
  assert.ok(stats.scores.filter((s) => s.eventClock).every((s) => s.exact === stats.scored));
});
test('AN442-444: total gain and incremental source benefit remain separate', () => {
  const report = read('AN444.json');
  assert.equal(report.observable, 137);
  assert.equal(report.player.enabled, false);
  for (const [i, name] of ['AN442', 'AN443'].entries()) {
    const games = unpack(name + '-transfer').games;
    assert.equal(games.length, 137);
    const { reserved, gate } = read(name + '-transfer.json');
    const delta = reserved.arms.C.total - reserved.arms.N.total;
    assert.equal(delta, reserved.source.isolated.good - reserved.source.isolated.bad);
    assert.equal(gate.border, false);
    const evidence = report.campaigns[i].evidence;
    assert.equal(evidence.length, reserved.source.isolated.swaps);
    for (const e of evidence) assert.notDeepEqual(e.C, e.N);
  }
});
