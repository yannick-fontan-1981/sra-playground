import test from 'node:test';
import assert from 'node:assert/strict';
import { unpack } from './an352-io.mjs';
import { read } from './an316-io.mjs';
import { mediation, verify, locate } from '../../../../../src/gsa/functional-effects.mjs';
import { probe, inspectPair } from '../../../../../src/gsa/functional-chain.mjs';
import { phaseRules, periodic, phaseStep, binding } from '../../../../../src/gsa/phase-transfer.mjs';
const active = { n: 5, bits: [1, 0, 1] },
  off = { n: 0, bits: [0, 0, 0] };
test('AN625–628 same signs against both controls, never size or an unavailable observation alone', () => {
  const m = mediation(active, off, off);
  assert.equal(m.mode, 'enabled');
  assert.equal(mediation(off, active, active).mode, 'suppressed');
  for (const e of [active, null, { ...active, n: 1 }]) assert.equal(mediation(active, off, e), null);
  assert.equal(verify(m.stable, active, off).verdict, 'supported');
  assert.equal(verify(m.stable, off, active).verdict, 'opposed');
  assert.equal(locate(null, [], 'appeared'), null);
});
test('AN629–632 veto a wrong responder, missing tail or different prefix', () => {
  const p = {
    j: 0,
    seq: [0, 1, 2],
    other: 3,
    predictions: [{ stable: mediation(active, off, off).stable, role: 'moved' }],
  };
  const make = (t) =>
    probe(p, t).map((i) => ({
      i,
      state: 's',
      prediction: [1, 2, 3, 4],
      measure: t ? off : { ...active, box: [1, 2, 3, 4] },
    }));
  const a = make(0),
    b = make(1);
  assert.equal(inspectPair(p, a, b).confirmed, true);
  a[1].prediction[0] = 0;
  assert.equal(inspectPair(p, a, b).confirmed, false);
  p.predictions.push({ ...p.predictions[0], role: null });
  assert.equal(inspectPair(p, make(0), make(1)).confirmed, true);
  assert.equal(inspectPair(p, make(0), b).confirmed, false);
  b[0].state = 'another';
  assert.equal(inspectPair(p, a, b), null);
});
const doses = [1, 2, 3, 4, 5, 6].map((k) => ({ k, state: k % 3, pass: k % 3 === 1, effect: active }));
test('AN633 require a full repeat of the same states and success phase, exclude the receiving family', () => {
  assert.deepEqual(periodic(doses), { period: 3, first: 1, phase: 1 });
  for (const d of [
    doses.slice(0, 5),
    doses.with(4, { ...doses[4], state: 0 }),
    doses.with(5, { ...doses[5], pass: true }),
  ])
    assert.equal(periodic(d), null);
  const s = {
    fold: 1,
    split: 'development',
    types: [5, 3],
    effects: [active, off],
    rows: [{ a: 0, b: 1, doses }],
  };
  assert.deepEqual(phaseRules([s], 1), []);
  const rules = phaseRules([s, { ...s, split: 'confirmation' }], 2);
  assert.equal(rules.length, 1);
  const runs = [
      {
        events: [
          { state: 's', i: 0, effect: off },
          { state: 's', i: 1, effect: active, after: 'z' },
          { state: 'z', i: 0, effect: active },
        ],
      },
    ],
    cmds = [{ id: 4 }, { id: 5 }];
  assert.equal(binding([], cmds, runs), null);
  assert.equal(binding(null, cmds, runs).rule, null);
  const p = binding(rules, cmds, runs);
  assert.equal(p.a, 1);
  assert.equal(p.b, 0);
  assert.equal(binding(rules, cmds, [{ ...runs[0], pass: true }]), null);
});
test('AN634–635 measure a different period and abandon a misleading or late recurrence', () => {
  const plan = { a: 5, b: 1, rule: periodic(doses), anchor: 'a' };
  const f = (str, limit) =>
    phaseStep(
      plan,
      [...str].map((after) => ({ i: 5, after })),
      'phase',
      limit,
    );
  assert.equal(f('aba').kind, 'release');
  assert.equal(f('aba').period, 2);
  for (const x of ['aa', 'abb', 'abac', 'bc']) assert.equal(f(x), null);
  assert.equal(f('abcdea', 7), null);
});
test('AN636 reconcile paired outcomes, source-free control and independent native interventions', async () => {
  const { default: r } = await import('./an636.mjs');
  assert.equal(r.games, 137);
  assert.equal(r.held, 35);
  assert.equal(r.controls.multiple, 0);
  const sample = unpack('AN633');
  for (const [j, g] of r.series.entries()) {
    assert.equal(g.local.won.length, 10);
    assert.deepEqual(g.phase.gained, ['ELAS']);
    assert.deepEqual(g.phase.lost, []);
    assert.deepEqual(g.cycle.won, g.phase.won);
    assert.ok(g.cycle.changed > g.phase.changed);
    const replay = read('AN636-replay' + (j ? '-alt' : '') + '.json');
    for (const t of replay.interventions) {
      assert.equal(t.rows.length, 8);
      assert.ok(t.rows.every((x) => !x.alone && !x.invalid.length));
      const plan = g.releases.find((x) => x.code === t.code);
      assert.ok(sample.some((x) => x.fold === plan.source));
      for (const x of t.rows) assert.equal(x.winning.includes(t.b), x.k > 0 && x.k % plan.targetPeriod === 0);
    }
  }
});
