import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { unpack, store } from './an352-io.mjs';
import { decide } from '../../../../../src/gsa/applicability.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
import assert from 'node:assert/strict';
const confirm = process.argv.includes('--confirm'),
  name = confirm ? 'AN430-score' : 'AN405';
const { archive, pool } = unpack(confirm ? 'AN430' : 'AN399');
const { model, cross } = read('AN402.json'),
  dev = read('AN397.json').partitions.development;
assert.ok(![model, ...cross].some((m) => m.interrupted));
const variants = ['B', 'border', 'D', 'F', 'G', 'R', 'H', 'T', 'P'];
const hit = (v, y) => +equal(v, y);
const l1 = (v, y) => Math.abs(v[0] - y[0]) + Math.abs(v[1] - y[1]);
const sum = (a, f) => a.reduce((n, x) => n + Number(f(x)), 0);
const group = (items, k) => [...Map.groupBy(items, (e) => e[k])].sort(([a], [b]) => a - b);
const trace = [],
  all = [];
for (const { code, fold, split, rows } of archive) {
  const panel = dev.indexOf(fold),
    fitted = panel < 0 ? model : cross[panel % 2];
  for (const { actual, ...x } of rows) {
    const { level, ref, B, D, candidates } = x;
    const { G, R, H, T, first, chosen } = decide(fitted, x, pool);
    const v = { B, D, G, R, H, T, border: x.border, F: x.F, P: x.P };
    const scores = Object.fromEntries(variants.map((k) => [k, hit(v[k], actual)]));
    const call = !!first;
    const r = { code, fold, split, ref, level, call, mobile: moves(actual), v, actual, s: scores };
    all.push(r);
    if (!call) {
      assert.ok(equal(B, D));
      continue;
    }
    const saved = candidates.some((c) => equal(c.v, actual));
    const error = scores.H ? 'exact' : !saved ? 'no exact candidate' : !scores.R ? 'ranking' : 'guard';
    const detail = {
      ref,
      first: first.c.key,
      chosen: chosen.c.key,
      leaf: chosen.leaf.path,
      missing: chosen.leaf.missing,
      gain: chosen.leaf.gain,
      p: chosen.leaf.p,
      firstGate: first.leaf.use,
      used: !equal(H, B),
      error,
      answers: { G, R, H, T },
    };
    Object.assign(r, {
      saved,
      error,
      used: detail.used,
      unknown: !!chosen.leaf.missing,
      gain: chosen.leaf.gain ?? -2,
      p: chosen.leaf.p,
      Dscore: candidates[0].score,
      tree: x.treeChecks,
      flat: x.flatChecks,
      k: candidates.length,
      firstUnknown: !!first.leaf.missing,
      changed: !equal(R, D),
    });
    trace.push(detail);
  }
}
function brief(rows) {
  const mobile = rows.filter((e) => e.mobile),
    a = rows.filter((e) => e.call);
  const arms = {};
  for (const k of variants) {
    const good = sum(rows, (r) => r.s[k] && !r.s.B),
      bad = sum(rows, (r) => r.s.B && !r.s[k]);
    arms[k] = {
      total: sum(rows, (r) => r.s[k]),
      mobile: sum(mobile, (r) => r.s[k]),
      net: good - bad,
      good,
      bad,
      l1: sum(rows, (r) => l1(r.v[k], r.actual)),
      changed: sum(rows, (r) => !equal(r.v[k], r.v.B)),
      lostD: sum(a, (r) => !r.s.B && r.s.D && !r.s[k]),
      bothWrong: sum(a, (r) => !r.s[k] && !r.s.B),
      bothRight: sum(a, (r) => r.s[k] && r.s.B),
    };
  }
  return {
    n: rows.length,
    mobile: mobile.length,
    calls: a.length,
    candidates: sum(a, (r) => r.k),
    unknown: sum(a, (r) => r.unknown),
    firstUnknown: sum(a, (r) => r.firstUnknown),
    reranked: sum(a, (r) => r.changed),
    tree: sum(a, (r) => r.tree),
    flat: sum(a, (r) => r.flat),
    bestOffered: sum(a, (r) => r.saved),
    topChosen: sum(a, (r) => r.s.R),
    topOld: sum(a, (r) => r.s.D),
    errors: Object.fromEntries(group(a, 'error').map(([k, t]) => [k, t.length])),
    interaction: arms.H.net - arms.G.net - arms.R.net + arms.D.net,
    arms,
  };
}
function assess(rows) {
  const b = brief(rows),
    folds = group(rows, 'fold').map(([fold, a]) => ({ fold, ...brief(a) }));
  let seed = 397;
  function interval(k, mobile) {
    const effects = folds.map((r) => (mobile ? r.arms[k].mobile - r.arms.B.mobile : r.arms[k].net));
    const samples = Array.from({ length: 2000 }, () =>
      sum(
        effects,
        () =>
          effects[
            Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32) * effects.length)
          ],
      ),
    ).sort((a, b) => a - b);
    return [samples[49], samples[1949]];
  }
  const intervals = Object.fromEntries(
    ['D', 'G', 'R', 'H', 'T'].map((k) => [k, [interval(k, false), interval(k, true)]]),
  );
  const a = rows.filter((r) => r.call);
  const reliability = group(
    a.filter((r) => r.p != null).map((e) => ({ ...e, bin: Math.floor(e.p * 5) })),
    'bin',
  ).map(([bin, v]) => ({
    bin,
    n: v.length,
    groups: new Set(v.map((e) => e.fold)).size,
    p: sum(v, (e) => e.p) / v.length,
    hit: sum(v, (e) => e.s.R) / v.length,
    gain: sum(v, (e) => e.gain) / v.length,
    observed: sum(v, (e) => e.s.R - e.s.B) / v.length,
  }));
  const curve = {};
  for (const k of ['D', 'R']) {
    const key = k === 'D' ? 'Dscore' : 'gain';
    const ordered = a
      .filter((r) => !equal(r.v[k], r.v.B))
      .sort((x, y) => y[key] - x[key] || x.ref.localeCompare(y.ref));
    curve[k] = [b.arms.H.changed, 1, 5, 10, 20, 40, 80, 160, 320]
      .filter((n) => n <= ordered.length)
      .map((n) => {
        const c = ordered.slice(0, n);
        return [n, sum(c, (r) => r.s[k] && !r.s.B), sum(c, (r) => r.s.B && !r.s[k])];
      });
  }
  const cases = {};
  for (const r of a) {
    const tag = r.used
      ? r.s.H
        ? 'adoptedRight'
        : r.s.B
          ? 'adoptedWrong'
          : 'bothWrong'
      : r.s.B && !r.s.R
        ? 'refusedRight'
        : r.s.R && !r.s.B
          ? 'refusedWrong'
          : null;
    if (tag && !cases[tag]) cases[tag] = r.ref;
  }
  return {
    ...b,
    improved: folds.filter((r) => r.arms.H.net > 0).length,
    worse: folds.filter((r) => r.arms.H.net < 0).length,
    intervals,
    reliability,
    curve,
    cases,
    folds,
  };
}
const reserved = assess(all.filter((r) => !dev.includes(r.fold)));
const splits = Object.fromEntries(group(all, 'split').map(([k, v]) => [k, assess(v)]));
const games = archive.map(({ code, fold, split, readable }) => {
  const a = all.filter((e) => e.code === code);
  return {
    code,
    fold,
    split,
    readable,
    ...brief(a),
    levels: group(a, 'level').map(([level, v]) => ({ level, ...brief(v) })),
  };
});
const { B, H, border, G } = reserved.arms;
const diagnostic = G.good >= 25 && G.bad <= 15;
const pass =
  confirm &&
  H.total > B.total &&
  H.mobile > B.mobile &&
  H.total >= border.total &&
  H.mobile >= border.mobile &&
  reserved.improved >= 2 &&
  !reserved.worse;
const digest = store(name, { trace, games });
const result = {
  digest,
  model: hash(read('AN402.json')),
  total: brief(all),
  reserved,
  splits,
  diagnostic: confirm ? undefined : diagnostic,
  forecastQualified: pass,
};
publish(name + '.json', result);
console.log(name, archive.length, all.length, reserved.n, reserved.calls, pass);
for (const a of [reserved, splits.development])
  console.log(
    ...variants.map((k) => [k, a.arms[k].total, a.arms[k].mobile, a.arms[k].good, a.arms[k].bad].join('/')),
  );
console.log(
  JSON.stringify(reserved.errors),
  reserved.firstUnknown,
  reserved.unknown,
  reserved.bestOffered,
  reserved.reranked,
);
