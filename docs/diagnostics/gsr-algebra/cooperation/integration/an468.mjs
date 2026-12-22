import { read, publish } from './an316-io.mjs';
import { store, unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
import { arbitrate } from '../../../../../src/gsa/transfer-arbiter.mjs';
import assert from 'node:assert/strict';
const dev = read('AN457.json').partitions.development;
const sum = (a, f) => a.reduce((s, e) => s + Number(f(e)), 0);
function scores(rows, arms, base) {
  const result = {};
  for (const k of arms) {
    let total = 0,
      mobile = 0,
      fp = 0,
      proposed = 0,
      l1 = 0,
      good = 0,
      bad = 0,
      changes = 0;
    for (const r of rows) {
      const v = r[k],
        b = r[base],
        hit = equal(v, r.actual),
        baseline = equal(b, r.actual);
      total += +hit;
      mobile += +(hit && moves(r.actual));
      fp += +(moves(v) && !moves(r.actual));
      changes += +!equal(v, b);
      proposed += +moves(v);
      good += +(hit && !baseline);
      bad += +(!hit && baseline);
      l1 += Math.abs(v[0] - r.actual[0]) + Math.abs(v[1] - r.actual[1]);
    }
    result[k] = { total, mobile, fp, proposed, l1, good, bad, changes, net: good - bad };
  }
  return result;
}
function cold(rows) {
  const considered = rows.filter((t) => !t.overlap);
  const objects = considered.flatMap((t) => t.roles);
  const observable = objects.filter((r) => r.actual);
  const keys = [
    'zero',
    'geometry',
    'prior',
    'top',
    'strict',
    'transfer',
    'reversed',
    ...(rows[0]?.level === 2 ? ['oneGeometry', 'nominated', 'opposite'] : []),
  ];
  return {
    tested: rows.length,
    excluded: rows.length - considered.length,
    distinct: new Set(considered.map((t) => t.prefix)).size,
    n: observable.length,
    missing: objects.length - observable.length,
    games: new Set(considered.map((t) => t.code)).size,
    mobile: sum(observable, (r) => moves(r.actual)),
    brier: observable.length
      ? sum(observable, (r) => (r.p - Number(moves(r.actual))) ** 2) / observable.length
      : null,
    prior: observable.length
      ? sum(observable, (r) => (r.baseP - Number(moves(r.actual))) ** 2) / observable.length
      : null,
    arms: scores(observable, keys, 'zero'),
  };
}
const group = (rows, k, fn) => [...Map.groupBy(rows, (t) => t[k])].map(([id, a]) => ({ [k]: id, ...fn(a) }));
const forks = unpack('AN465'),
  hist = unpack('AN465-history'),
  second = unpack('AN465-second');
function panel(trials) {
  const reserved = trials.filter((t) => !dev.includes(t.fold));
  return {
    total: cold(trials),
    reserved: cold(reserved),
    splits: group(trials, 'split', cold),
    byGame: group(trials, 'code', cold),
    groups: group(reserved, 'fold', cold),
  };
}
for (const t of [...forks, ...hist, ...second]) {
  assert.equal(t.proof, hash(t.roles.map(({ actual, ...r }) => r)));
  assert.ok(t.roles.every((r) => !r.donors.includes(t.fold)));
}
const initial = panel(forks),
  other = panel(second);
const firstEpisodes = ['AN457', 'AN458'].map((tag) => ({
  tag,
  ...panel(hist.filter((t) => t.tag === tag && !t.i)),
}));
// Later first commands are distinct from the initial decision. They may
// benefit from a changed frame, never from an outcome in the predictor.
const firstUse = panel(hist.filter((t) => t.i > 0));
const { model, panels } = read('AN448.json'),
  { arbiters } = read('AN459.json');
const inputs = unpack('AN467-pairs'),
  trace = [];
const arms = ['B', 'L', 'E', 'S', 'U', 'K', 'border', 'A'];
function repeated(rows) {
  const branch = Object.fromEntries([...Map.groupBy(rows, (t) => t.branch)].map(([k, a]) => [k, a.length]));
  return { n: rows.length, mobile: sum(rows, (r) => moves(r.actual)), branch, arms: scores(rows, arms, 'L') };
}
function assess(rows) {
  const b = repeated(rows),
    folds = group(rows, 'fold', repeated);
  let seed = 457;
  function interval(k, metric) {
    const d = folds.map((f) => f.arms.A[metric] - f.arms[k][metric]);
    const trials = Array.from({ length: 2000 }, () =>
      sum(
        d,
        () => d[Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32) * d.length)],
      ),
    ).sort((a, b) => a - b);
    return [trials[49], trials[1949]];
  }
  return {
    ...b,
    folds,
    intervals: {
      L: interval('L', 'total'),
      E: interval('E', 'total'),
      S: interval('S', 'total'),
      U: interval('U', 'total'),
      mobile: interval('L', 'mobile'),
    },
    vsB: {
      wins: sum(folds, (r) => r.arms.A.total > r.arms.B.total),
      losses: sum(folds, (r) => r.arms.A.total < r.arms.B.total),
    },
    improved: sum(folds, (r) => r.arms.A.net > 0),
    worse: sum(folds, (r) => r.arms.A.net < 0),
    transferWins: sum(folds, (r) => r.arms.A.total > r.arms.E.total),
    transferLosses: sum(folds, (r) => r.arms.A.total < r.arms.E.total),
  };
}
const campaigns = [],
  seen = new Set();
for (const k of [
  'AN352-history',
  'AN352-fresh',
  'AN397-observations',
  'AN433-observations',
  'AN435-observations',
  'AN445-observations',
  'AN446-observations',
])
  for (const g of unpack(k)) for (const t of g.rows) seen.add(t.prefix);
for (const name of ['AN457', 'AN458']) {
  const rows = [],
    games = [];
  for (const g of inputs.filter((t) => t.name === name)) {
    const j = dev.indexOf(g.fold),
      m = j < 0 ? model : panels[j % 2],
      arb = arbiters[j < 0 ? 0 : 1 + (j % 2)];
    assert.ok(!arb.folds.includes(g.fold));
    const game = [];
    for (const { actual, ...r } of g.rows) {
      assert.ok(!seen.has(r.prefix));
      const p = arbitrate(r, m, arb);
      const sample = {
        actual,
        ref: r.ref,
        prefix: r.prefix,
        level: r.level,
        code: g.code,
        fold: g.fold,
        split: g.split,
        L: r.L,
        B: r.B,
        border: r.border,
        ...p,
      };
      game.push(sample);
      rows.push(sample);
      if (!equal(p.A, r.L) || !equal(p.S, p.U)) trace.push({ name, ...sample });
    }
    games.push({
      code: g.code,
      fold: g.fold,
      split: g.split,
      ...repeated(game),
      levels: group(game, 'level', repeated),
    });
  }
  const raw = unpack(name + '-observations');
  for (const g of raw) for (const t of g.rows) seen.add(t.prefix);
  const reserved = assess(rows.filter((r) => !dev.includes(r.fold)));
  const { B, A, border, L } = reserved.arms;
  const gate = {
    coverage: games.length === 137 && games.every((g) => g.n),
    local: A.total > L.total && A.mobile > L.mobile && A.total > B.total && A.mobile > B.mobile,
    border: A.total >= border.total && A.mobile >= border.mobile,
    baselineGroups: reserved.vsB.wins >= 2 && !reserved.vsB.losses,
    groups: reserved.improved >= 2 && !reserved.worse,
    incremental: reserved.transferWins >= 2 && !reserved.transferLosses,
  };
  const report = {
    name,
    actions: sum(raw, (g) => g.steps),
    gate,
    reserved,
    total: repeated(rows),
    games,
    splits: group(rows, 'split', repeated),
  };
  campaigns.push(report);
  for (const a of [reserved, report.total])
    console.log(
      name,
      a.n,
      a.mobile,
      arms.map((k) => [k, a.arms[k].total, a.arms[k].mobile, a.arms[k].net].join('/')).join(' '),
    );
  console.log(reserved.improved, reserved.worse, JSON.stringify(gate));
}
const digest = store('AN468', trace);
const { zero, geometry, transfer } = initial.reserved.arms;
const coldGate = {
  total: transfer.total > zero.total && transfer.total > geometry.total,
  movement: transfer.mobile > geometry.mobile,
  groups:
    sum(initial.groups, (g) => g.arms.transfer.net > 0) >= 2 &&
    initial.groups.every((g) => g.arms.transfer.net >= 0),
};
publish('AN468.json', {
  digest,
  initial,
  other,
  firstEpisodes,
  firstUse,
  campaigns,
  coldGate,
  player: { active: false, goalUtility: null, winChange: null },
});
