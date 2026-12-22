import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import {
  ReferenceState,
  inventReference,
  projectReference,
} from '../../../../../src/gsa/reference-state.mjs';
import { arbitrate, fitArbiter } from '../../../../../src/gsa/transfer-arbiter.mjs';
import { suggest, forecastRole } from '../../../../../src/gsa/opening-laws.mjs';
import { nominate } from '../../../../../src/gsa/opening-priority.mjs';
test('AN457-459: independent panel and no post-action input to arbitration', () => {
  const [m, a, b] = read('AN459.json').arbiters;
  assert.equal(m.folds.length, 48);
  assert.ok(a.folds.every((k) => !b.folds.includes(k)));
  assert.throws(() => fitArbiter([{ split: 'confirmation' }], null, []), /family/);
  assert.throws(() => arbitrate({ actual: [2, 3] }, null, null), /future/);
});
test('AN460: a point and a nonpoint affect different persistent coordinates', () => {
  const rules = [
    { mode: 'sum', filter: 'impulse' },
    { mode: 'inverse', filter: 'point' },
  ].map((r) => ({ ...r, offset: [1, 0], span: 32 }));
  const state = new ReferenceState(rules, []);
  state.observe({ point: false, subject: [3, 1], anchor: [1, 1] });
  assert.deepEqual(state.predict().sum, [3, 0]);
  assert.deepEqual(state.predict().inverse, [1, 0]);
  assert.deepEqual(state.predict().fixedTarget, [-1, 0]);
  state.observe({ point: true, subject: [1, 2], anchor: [1, 1] });
  assert.deepEqual(state.predict().inverse, [1, -1]);
  assert.deepEqual(state.predict().sum, [3, 0]);
  state.observe({ point: true, subject: [1, 2] });
  assert.equal(state.predict().status, 'unbound');
});
test('AN461-462: inference is constrained to visible relative motion', () => {
  const train = read('AN462.json').records;
  const initial = new Map(train.filter((t) => !t.sequence.length).map((t) => [t.sig, t.actual]));
  const samples = train
    .filter((t) => t.sequence.length === 1)
    .map((t) => ({ initial: initial.get(t.sig), offset: t.forecast.offset, actual: t.actual }));
  const { exact } = inventReference(samples);
  assert.deepEqual(exact, [['minus', 'response', 'drift']]);
  assert.deepEqual(projectReference(exact[0], [3, 5], [2, -1]), [1, 6]);
  assert.equal(projectReference(exact[0], null, [1, 0]), null);
  const extra = read('AN462-extended.json');
  assert.ok(extra.records.every((t) => !initial.has(t.sig)));
  assert.equal(extra.stats.eligible.hits.learned, extra.stats.eligible.n);
});
test('AN463-465: no target outcome at inference, no target source at retrieval', () => {
  const future = { actual: [0, 0] };
  assert.throws(() => forecastRole(future, null), /future/);
  assert.throws(() => suggest(future, null), /future/);
  assert.throws(() => nominate([future], null), /future/);
  const data = unpack('AN465');
  assert.equal(new Set(data.map((t) => t.code)).size, 137);
  for (const t of data) {
    assert.ok(!t.overlap);
    assert.ok(t.roles.every((r) => !r.donors.includes(t.fold)));
  }
});
test('AN466-468: counts reconcile, forecasts never imply player wins', () => {
  const s = read('AN468.json');
  for (const c of s.campaigns) {
    assert.equal(new Set(c.games.map((g) => g.code)).size, 137);
    assert.equal(
      c.total.n,
      c.games.reduce((v, g) => v + g.n, 0),
    );
    assert.equal(c.total.arms.A.total - c.total.arms.L.total, c.total.arms.A.net);
  }
  assert.equal(s.player.active, false);
  assert.equal(s.player.winChange, null);
});

test('AN468: prospective ranking uses every comparable branch with equal tie weights', () => {
  const receipt = read('AN468-reaction.json');
  const data = unpack('AN465-third');
  assert.equal(receipt.total.actions, data.length);
  for (const g of receipt.games) {
    assert.ok(g.complete);
    const rows = data.filter((t) => t.code === g.code);
    const max = Math.max(...rows.map((t) => t.prediction.p));
    const chosen = rows.filter((t) => t.prediction.p === max);
    assert.equal(
      g.value.learned,
      chosen.filter((t) => t.roles.some((r) => r.actual?.some(Boolean))).length / chosen.length,
    );
  }
});
