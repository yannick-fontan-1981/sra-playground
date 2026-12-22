import { read, publish } from './an316-io.mjs';
import { store, unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { examples, learnDifferences, chooseDifference } from '../../../../../src/gsa/contrast-transfer.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
import assert from 'node:assert/strict';
const fit = read('AN448.json'),
  dev = read('AN445.json').partitions.development;
const { removed } = unpack('AN448');
const training = examples(unpack('AN447'));
const masked = fit.features.map((k) =>
  learnDifferences(
    training.map((r) => {
      const t = { ...r.t };
      delete t[k];
      return { ...r, t };
    }),
  ),
);
const variants = ['B', 'border', 'L', 'E', 'K', 'P', 'U', 'T', 'S', 'permuted'];
const sum = (a, f) => a.reduce((s, r) => s + Number(f(r)), 0);
const hits = (v, y) => +equal(v, y);
function effect(rows, a, b) {
  const dif = rows.filter((r) => !equal(r.v[a], r.v[b]));
  const d = (r) => r.hit[a] - r.hit[b];
  const events = [...Map.groupBy(dif, (r) => r.prefix).values()].map((t) => sum(t, d) / t.length);
  return {
    changes: dif.length,
    good: sum(dif, (r) => d(r) > 0),
    bad: sum(dif, (r) => d(r) < 0),
    net: sum(dif, d),
    mobile: sum(dif, (r) => (r.mobile ? d(r) : 0)),
    events: events.length,
    gained: sum(events, (n) => n > 0),
    lost: sum(events, (n) => n < 0),
    weighted: sum(events, (n) => n),
  };
}
function brief(rows) {
  const arms = {};
  for (const k of variants)
    arms[k] = {
      total: sum(rows, (r) => r.hit[k]),
      mobile: sum(rows, (r) => r.mobile && r.hit[k]),
      l1: sum(rows, (r) => r.y.reduce((s, n, i) => s + Math.abs(n - r.v[k][i]), 0)),
    };
  const delta = Object.fromEntries(
    ['L', 'E', 'K', 'T', 'U', 'permuted'].map((k) => [k, effect(rows, 'S', k)]),
  );
  return {
    n: rows.length,
    mobile: sum(rows, (r) => r.mobile),
    alternatives: sum(rows, (r) => r.offered),
    transfers: sum(rows, (r) => r.decision === 'transfer'),
    exact: sum(rows, (r) => r.decision === 'exact'),
    suspended: sum(rows, (r) => r.decision === 'suspend'),
    abstain: sum(rows, (r) => r.decision === 'abstain'),
    arms,
    delta,
  };
}
const groups = (rows, k) => [...Map.groupBy(rows, (r) => r[k])].map(([id, t]) => ({ [k]: id, ...brief(t) }));
function assess(rows) {
  const b = brief(rows),
    folds = groups(rows, 'fold');
  let seed = 445;
  function interval(k) {
    const dist = Array.from({ length: 2000 }, () =>
      sum(
        folds,
        () =>
          folds[Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32) * folds.length)]
            .delta[k].net,
      ),
    ).sort((a, b) => a - b);
    return [dist[49], dist[1949]];
  }
  return {
    ...b,
    folds,
    intervals: Object.fromEntries(['L', 'E', 'K', 'U'].map((k) => [k, interval(k)])),
    improved: folds.filter((t) => t.delta.L.net > 0).length,
    worse: folds.filter((t) => t.delta.L.net < 0).length,
    transferWins: folds.filter((t) => t.delta.E.net > 0).length,
    transferLosses: folds.filter((t) => t.delta.E.net < 0).length,
  };
}
const trace = [],
  games = [],
  campaigns = [];
const newData = unpack('AN455-pairs');
const history = new Set();
for (const n of [
  'AN352-history',
  'AN352-fresh',
  'AN397-observations',
  'AN433-observations',
  'AN435-observations',
])
  for (const g of unpack(n)) for (const r of g.rows) history.add(r.prefix);
for (const name of ['AN445', 'AN446']) {
  const batch = newData.filter((g) => g.name === name),
    rows = [];
  const actions = read(name + '-fresh.json').games;
  const ablations = dev.map((fold, i) => ({ fold, tree: removed[i] }));
  const features = fit.features.map((field, i) => ({ field, tree: masked[i] }));
  for (const g of batch) {
    const idx = dev.indexOf(g.fold);
    assert.equal(idx < 0, g.split !== 'development');
    const model = idx < 0 ? fit.model : fit.panels[idx % 2];
    const output = [];
    for (const { actual, ...r } of g.rows) {
      assert.ok(!history.has(r.prefix));
      const p = chooseDifference(r, model);
      const scrambled = chooseDifference(
        {
          ...r,
          options: r.options.map((o) => ({
            ...o,
            t: {
              ...o.t,
              place: o.t.alternativeTarget,
              alternativeTarget: o.t.place,
              halo: o.t.previousDestination,
              previousDestination: o.t.halo,
            },
          })),
        },
        model,
      );
      const v = {
        B: r.B,
        border: r.border,
        L: r.L,
        E: p.E,
        P: p.P,
        S: p.S,
        K: p.K,
        U: p.U,
        T: p.T,
        permuted: scrambled.S,
      };
      const hit = Object.fromEntries(variants.map((k) => [k, hits(v[k], actual)]));
      const obs = {
        fold: g.fold,
        code: g.code,
        split: g.split,
        prefix: r.prefix,
        ref: r.ref,
        level: r.level,
        y: actual,
        mobile: moves(actual),
        offered: r.options.length > 0 && !r.match && !r.ambiguous,
        decision: p.decision,
        v,
        hit,
      };
      if (obs.offered && idx < 0) {
        for (const m of [...ablations, ...features]) {
          const pred = chooseDifference(r, m.tree).S;
          if (equal(pred, p.S)) continue;
          m.events ??= new Map();
          const bucket = m.events.get(r.prefix) ?? [];
          bucket.push(hit.S - hits(pred, actual));
          m.events.set(r.prefix, bucket);
        }
      }
      if (obs.offered || !equal(p.S, r.L) || r.ambiguous)
        trace.push({
          name,
          code: g.code,
          ref: r.ref,
          i: r.i,
          prefix: r.prefix,
          decision: p.decision,
          v,
          chosen: p.chosen,
          actual,
        });
      rows.push(obs);
      output.push(obs);
    }
    games.push({
      name,
      code: g.code,
      fold: g.fold,
      split: g.split,
      actions: actions.find((t) => t.code === g.code).actions,
      ...brief(output),
      levels: groups(output, 'level'),
    });
  }
  for (const g of unpack(name + '-observations')) for (const x of g.rows) history.add(x.prefix);
  function impact({ tree, events, ...tag }) {
    const items = [...(events ?? new Map()).values()];
    return {
      ...tag,
      changed: items.length,
      net: sum(items, (t) => sum(t, (n) => n)),
      byEvent: sum(items, (t) => sum(t, (n) => n) / t.length),
    };
  }
  const reserved = assess(rows.filter((t) => t.split !== 'development')),
    total = brief(rows);
  const { S, L, B, border } = reserved.arms;
  const gate = {
    coverage: batch.length === 137 && batch.every((g) => g.rows.length),
    local: S.total > L.total && S.mobile > L.mobile,
    primary: S.total > B.total && S.mobile > B.mobile,
    border: S.total >= border.total && S.mobile >= border.mobile,
    families: reserved.improved >= 2 && reserved.worse === 0,
    incremental: reserved.transferWins >= 2 && reserved.transferLosses === 0,
  };
  campaigns.push({
    name,
    actions: sum(actions, (t) => t.actions),
    total,
    reserved,
    gate,
    splits: groups(rows, 'split'),
    sources: ablations.map(impact),
    features: features.map(impact),
  });
  console.log(
    name,
    total.n,
    JSON.stringify(gate),
    reserved.improved,
    reserved.worse,
    reserved.transferWins,
    reserved.transferLosses,
  );
  for (const a of [reserved, total])
    console.log(...variants.map((k) => [k, a.arms[k].total, a.arms[k].mobile].join('/')));
  console.log(JSON.stringify(reserved.delta.E));
}
const digest = store('AN456', trace);
publish('AN456.json', {
  digest,
  fit: hash(fit),
  campaigns,
  games,
  player: { active: false, openGoalBenefit: null, winChange: null },
});
