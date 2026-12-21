import assert from 'node:assert/strict';
import { games, read, publish } from './an316-io.mjs';
import { AdaptiveMotion } from '../../../../../src/gsa/revisable-world.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
const data = games(),
  { programs } = read('AN318.json');
const proposal = read('AN324.json').found.ranked[0].tree;
const registry = read('AN345.json');
const variants = { A: [null, false], B: [proposal, false], C: [null, true], D: [proposal, true] };
const add = (s, k, n = 1) => (s[k] = (s[k] ?? 0) + Number(n));
function score(g) {
  const engines = Object.fromEntries(
    Object.entries(variants).map(([k, v]) => [k, new AdaptiveMotion(programs, ...v)]),
  );
  const levels = Object.fromEntries(g.levels.map((l) => [l, {}]));
  const changes = [];
  for (const r of g.rows) {
    const l = levels[r.level];
    const forecasts = Object.fromEntries(Object.entries(engines).map(([k, e]) => [k, e.forecast(r)]));
    add(l, 'n');
    add(l, 'eligible', !!r.fields);
    add(l, 'moving', moves(r.actual));
    add(l, 'unique', !r.repeat);
    add(l, 'individual', equal(r.step, r.actual));
    add(l, 'inertia', equal(r.inertia, r.actual));
    add(l, 'still', !moves(r.actual));
    for (const [k, p] of Object.entries(forecasts)) {
      const d = p.prediction,
        hit = equal(d, r.actual);
      add(l, k, hit);
      add(l, k + 'Moving', hit && moves(r.actual));
      add(l, k + 'Unique', hit && !r.repeat);
      add(l, k + 'Abs', Math.abs(d[0] - r.actual[0]) + Math.abs(d[1] - r.actual[1]));
      // Bernoulli event "stationary", forecast is deterministic (0 or 1).
      add(l, k + 'BrierSum', Number(moves(d) !== moves(r.actual)));
      add(l, k + 'Changed', !equal(d, forecasts.A.prediction));
      engines[k].observe(r, p);
    }
    if (!equal(forecasts.A.prediction, forecasts.D.prediction)) {
      const win = equal(forecasts.D.prediction, r.actual),
        loss = equal(forecasts.A.prediction, r.actual);
      add(l, 'wins', win);
      add(l, 'losses', loss);
      changes.push({ i: r.i, level: r.level, key: r.key, win, loss });
    }
  }
  return {
    code: g.code,
    fold: g.fold,
    split: g.split,
    levels,
    changes,
    abstain: g.abstain,
    edits: engines.D.changes.length,
    contexts: engines.D.leaves.size,
  };
}
function combine(rows) {
  const t = { games: rows.length };
  for (const g of rows) {
    for (const l of Object.values(g.levels)) for (const [k, v] of Object.entries(l)) add(t, k, v);
    for (const k of ['abstain', 'edits', 'contexts']) add(t, k, g[k]);
  }
  for (const k of Object.keys(variants)) t[k + 'Brier'] = t.n ? t[k + 'BrierSum'] / t.n : null;
  if (t.n)
    t.contributions = {
      invention: t.B - t.A,
      revision: t.C - t.A,
      revisionWithConcept: t.D - t.B,
      conceptWithRevision: t.D - t.C,
      interaction: t.D - t.B - t.C + t.A,
    };
  return t;
}
const results = data.map(score);
assert.equal(results.length, 137);
assert.deepEqual(data.slice().reverse().map(score).reverse(), results);
const groups = Object.fromEntries(
  [...new Set(results.map((g) => g.fold))].map((f) => [f, combine(results.filter((g) => g.fold === f))]),
);
const partitions = Object.fromEntries(
  ['development', 'validation', 'confirmation'].map((k) => {
    const rows = results.filter((g) => g.split === k),
      s = combine(rows);
    const delta = (t) => (t.D ?? 0) - (t.A ?? 0);
    const byGame = rows.map((g) => [g.code, delta(combine([g]))]);
    const byGroup = [...new Set(rows.map((g) => g.fold))].map((f) => [f, delta(groups[f])]);
    s.gains = byGame.filter(([, n]) => n > 0);
    s.regressions = byGame.filter(([, n]) => n < 0);
    s.byGroup = byGroup.filter(([, n]) => n);
    s.passed = s.D > Math.max(s.A, s.B, s.C) && s.DMoving >= s.AMoving && !byGroup.some(([, n]) => n < 0);
    return [k, s];
  }),
);
const total = combine(results);
assert.equal(total.n, 36809);
assert.equal(total.A, 35553);
for (const [k, n] of Object.entries(read('AN336.json').totals)) assert.equal(partitions.development[k], n);
const runs = read('AN342.json').out;
const utility = Object.fromEntries(
  ['active', 'direct'].map((k) => [
    k,
    {
      actions: runs.reduce((n, g) => n + g[k].log.length, 0),
      reached: runs.filter((g) => g[k].reached).length,
      credit: runs.reduce((n, g) => n + g[k].credit, 0),
    },
  ]),
);
const gate = {
  rule: registry.gate,
  predictions: partitions.validation.passed && partitions.confirmation.passed,
  utility: utility.active.credit > utility.direct.credit && utility.active.actions <= utility.direct.actions,
};
gate.qualified = gate.predictions && gate.utility;
publish('AN348.json', { proposal, total, partitions, groups, results, utility, gate });
for (const [k, s] of Object.entries(partitions))
  console.log(k, s.n, s.A, s.B, s.C, s.D, s.AMoving, s.DMoving, s.wins, s.losses, s.gains, s.regressions);
console.log('qualified', gate.qualified);
