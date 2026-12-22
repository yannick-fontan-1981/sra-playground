import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, localEffect, effects } from '../../../../../src/gsa/effect-binding.mjs';
import { synthesize, accepts, trainGate, evidence } from '../../../../../src/gsa/phase-gate.mjs';
import { timingPlans, objectiveTable } from '../../../../../src/gsa/phase-schedule.mjs';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
test('AN493: locked displacements can be separated by a third command', () => {
  const rows = [
    [1, 1],
    [0, 0],
    [0, 1],
  ].map(([a, b]) => ({ parts: { x: { v: [a, 0] }, y: { v: [b, 0] } } }));
  assert.equal(classify(rows.slice(0, 2), 0, 'x'), 'coupled');
  assert.equal(classify(rows, 0, 'x'), 'separable');
  assert.equal(classify(rows.concat({ parts: null }), 0, 'x'), 'partial');
});
test('AN494: recolouring at a fixed shape cannot count as motion', () => {
  const a = [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ],
    b = [
      [0, 0, 0],
      [0, 2, 0],
      [0, 0, 0],
    ];
  const records = Object.values(effects(a, b));
  assert.ok(records.some((r) => r.lost === 'recoloured'));
  assert.ok(!records.some((r) => r.v?.some(Boolean)));
});
test('AN495-498: a shared click effect or missing branch is not an exclusive hit', () => {
  const click = (v) => ({ c: { data: { x: 0, y: 0 } }, next: [[v]] });
  assert.equal(localEffect([[0]], [click(1), click(0)], 0).exclusive, 1);
  assert.equal(localEffect([[0]], [click(1), click(1)], 0).exclusive, 0);
  assert.equal(localEffect([[0]], [click(1), { next: null }], 0), null);
});
test('AN499: synthesis generalizes only supported corrections and rejects a one-stream gain', () => {
  const samples = [0, 1].flatMap((batch) =>
    [false, false, true, true, true].map((hit) => ({
      mode: 'time',
      y: hit,
      clock: true,
      seen: false,
      batch,
      flags: { conflict: hit },
    })),
  );
  const gate = synthesize(samples);
  assert.deepEqual(gate.terms, [['conflict', true]]);
  assert.ok(!accepts(gate.terms, {}));
  assert.equal(synthesize(samples.filter((t) => t.batch === 0)).terms, null);
  assert.throws(() => evidence({}, [], { after: 12 }, 'local'), /future/);
});
test('AN500-501: receipts reconstruct using calibration alone and exclude earlier paths', () => {
  const raw = unpack('AN487'),
    old = unpack('AN489'),
    prior = unpack('AN490'),
    test = unpack('AN501');
  const saved = read('AN499.json').rows;
  assert.equal(new Set(test.map((g) => g.code)).size, 137);
  for (const [j, g] of raw.entries()) {
    const gate = trainGate(g.trials, old[j].chosen).guard;
    assert.deepEqual(gate, saved[j].guard);
    const seen = new Set(prior[j].schedules.flat().map((e) => e.id));
    for (const t of g.trials) {
      let id = '';
      for (const e of t.events) seen.add((id += e.u));
    }
    for (const e of test[j].rows) {
      assert.ok(!seen.has(e.id));
      seen.add(e.id);
    }
  }
});
test('AN502: wait through a silent state, never through a predicted disturbance', () => {
  const rule = { start: 0, period: 2, word: [false, true] };
  const m = {
    table: new Map(),
    prior: [false, false],
    rules: [rule, rule],
    guard: { mode: 'time', terms: [] },
    previous: 'time',
  };
  assert.equal(timingPlans(m, 's', [], 0).gated, 1);
  assert.equal(timingPlans(m, 's', [1], 0).gated, 0);
  assert.equal(timingPlans(m, 's', [], 0, 1).gated, 0);
  m.rules[1] = { start: 0, period: 1, word: [true] };
  assert.equal(timingPlans(m, 's', [], 0).gated, 0);
  const objective = objectiveTable([
    { events: ['s', 'other'].map((after) => ({ before: 's', u: 0, after })) },
  ]);
  assert.equal(objective('s', 0), 'other');
  assert.equal(objective('s', 1), null);
});
test('AN503: trace alignment, same cap and public level transitions', () => {
  const matched = unpack('AN503'),
    old = unpack('AN491');
  assert.equal(matched.length, 137);
  for (const [i, g] of matched.entries()) {
    assert.deepEqual(
      g.runs[0].steps.map((s) => s.i),
      old[i].branches.actor.path,
    );
    for (const r of Object.values(g.runs)) {
      assert.ok(r.steps.length <= 8);
      if (r.pass) assert.ok(r.steps.at(-1).completed > 0);
    }
  }
});
test('AN504: distinct branches for matched controls and no prior activation prefix', () => {
  const data = unpack('AN504-new');
  assert.ok(data.length > 0);
  for (const r of data) {
    assert.ok(!r.outcomes.some((e) => e.replayed));
    for (const [arm, n] of Object.entries(r.plans)) {
      const observed = r.outcomes[n];
      assert.equal(r.scores[arm].specific, !!observed?.hit && !observed.alternative);
      assert.equal(r.scores[arm].hit, !!observed?.hit);
    }
  }
});
