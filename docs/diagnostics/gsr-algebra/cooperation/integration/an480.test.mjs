import test from 'node:test';
import assert from 'node:assert/strict';
import { audit, contrast } from '../../../../../src/gsa/branch-contrast.mjs';
import { infer } from '../../../../../src/gsa/contrast-analogy.mjs';
import { transport, relative, testReference } from '../../../../../src/gsa/latent-transfer.mjs';
import { clockLibrary, behindScreen } from '../../../../../src/gsa/response-memory.mjs';
import { delayPrior } from '../../../../../src/gsa/delay-prior.mjs';
import { unpack } from './an352-io.mjs';
import { read } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
test('AN469-471: shared drift, missing tracks and terminal branches cannot identify control', () => {
  const rows = [
    { actual: { x: [1, 0], y: [0, 1], z: [1, 1] } },
    { actual: { x: [1, 0], y: [0, 0] } },
    { actual: null },
  ];
  assert.equal(contrast(rows, 0, 'x').specific, false);
  assert.equal(contrast(rows, 0, 'y').rest, true);
  assert.equal(contrast(rows, 0, 'z'), null);
  assert.equal(contrast(rows, 2, 'x'), null);
  assert.equal(audit({ rows }).specific, 1);
});
test('AN472: identical scenes and target families never vote. Repeating a family does not outweigh another', () => {
  const sample = { bits: [1, 0], f: 1, scene: 'source', specific: true, laws: ['step'] };
  const q = { bits: [1, 0], kind: 0, programs: { step: [3, 0] } };
  const data = [
    [
      sample,
      sample,
      { ...sample, f: 2, specific: false },
      { ...sample, f: 3 },
      { ...sample, f: 4, scene: 'here' },
    ],
  ];
  const result = infer(q, data, 3, 'here');
  assert.deepEqual(result.donors, [1]);
  assert.equal(result.p, 0.5);
  assert.throws(() => infer({ ...q, actual: null }, data, 3, 'here'));
});
test('AN474: no test action can change the seal or retrieve its own family', () => {
  for (const name of ['AN474', 'AN474-fourth']) {
    for (const g of unpack(name)) {
      const locks = g.rows.map(({ c, probe, A, B, G, p, prior }) => ({ c, probe, A, B, G, p, prior }));
      assert.equal(hash(locks), g.seal);
      assert.ok(locks.every((t) => !t.A?.donors.includes(g.fold)));
    }
  }
});
test('AN475-477: independent drift cancels, loss is unknown, measurements cannot choose the anchor', () => {
  const law = read('AN477.json').law;
  assert.deepEqual(relative({ x: [4, 3], y: [1, 3] }, 'x', 'y'), [3, 0]);
  assert.equal(relative({ x: [4, 3] }, 'x', 'y'), null);
  assert.deepEqual(transport(law, [5, 0], [3, 0]).fixed, [2, 0]);
  const rows = [
    { probe: 1, actual: { x: [4, 3], y: [1, 3] }, response: { x: [2, 0], y: [0, 0] } },
    { A: { role: 'x', v: [5, 0] }, actual: { x: [90, 1] } },
  ];
  assert.equal(testReference({ sizes: { x: 1, y: 3 }, rows }, 0, law, true)[0].hits.fixed, true);
  assert.equal(testReference({ sizes: { x: 1, y: 3, z: 4 }, rows }, 0, law, true)[0].lost, true);
});
test('AN478-479: a silent prefix may carry information, competing explanations can remain unresolved', () => {
  const event = { p: 2, q: 2, changed: true };
  const lib = clockLibrary(
    [1, 2].map((fold) => ({ fold, events: [event], split: 'development' })),
    1,
  );
  assert.ok(lib.every((r) => !r.families.includes(1)));
  assert.equal(behindScreen(lib, [event], 1, 2).certain, false);
  assert.equal(behindScreen(lib, [event], 2, 2).prediction, true);
  assert.equal(behindScreen(lib, [event, { ...event, changed: false }], 2, 2).prediction, null);
});
test('AN480: all action counts reconcile and only runtime transitions count', () => {
  for (const r of read('AN480.json').reports) {
    for (const k of ['A', 'B', 'G', 'reverse']) {
      const m = r.total.metrics[k];
      assert.equal(m.abstain + m.unreadable + m.readable, r.total.actions);
      assert.ok(m.specific <= m.direction && m.direction <= m.actor);
    }
  }
  for (const tag of ['AN480-live', 'AN480-live-fourth']) {
    const { records, stats, level } = read(tag + '.json');
    assert.equal(new Set(records.map((g) => g.code)).size, level === 1 ? 137 : 134);
    for (const g of records) {
      assert.equal(hash(g.plan), g.seal);
      const a = g.arms[g.plan.first.A];
      assert.equal(a.progress, stats.results.A.includes(g.code));
      if (a.progress) assert.ok(a.status[0] > level || a.status[2] === 'WIN');
    }
  }
});
test('AN480: conditional latent-state predictions exclude the target even for exact analogies', () => {
  const prior = delayPrior(
    [true],
    [
      { x: [true], fold: 2, scene: 'a', change: true },
      { x: [false], fold: 1, scene: 'b', change: false },
    ],
    2,
    'c',
  );
  assert.deepEqual(prior, { families: [1], p: 0 });
  const r = read('AN480-delay.json');
  assert.ok(r.records.every((g) => !g.prior.families.includes(g.fold)));
  assert.equal(r.total.n, r.records.flatMap((g) => g.trials).length);
});
