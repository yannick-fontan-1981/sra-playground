import { attach } from './an434-frames.mjs';
import { unpack, store } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
import { decide } from '../../../../../src/gsa/applicability.mjs';
import { contributions } from '../../../../../src/gsa/source-impact.mjs';
import { select } from '../../../../../src/gsa/transfer-selection.mjs';
import assert from 'node:assert/strict';
const name = process.argv.includes('--an445')
  ? 'AN454'
  : process.argv.includes('--an446')
    ? 'AN455'
    : process.argv.includes('--an435')
      ? 'AN443'
      : process.argv.includes('--an433')
        ? 'AN442'
        : 'AN430';
const src = attach(
    unpack(name),
    name === 'AN454'
      ? 'AN445'
      : name === 'AN455'
        ? 'AN446'
        : name === 'AN442'
          ? 'AN433'
          : name === 'AN443'
            ? 'AN435'
            : 'AN397',
  ),
  dev = read('AN433.json').partitions.development;
const lab = name === 'AN430' ? 'AN438' : name + '-transfer';
const ledger = contributions(unpack('AN357'), src.pool);
const { models } = read('AN436.json'),
  old = read('AN402.json');
const judge = (v, y) => Number(equal(v, y));
const sum = (rows, fn) => rows.reduce((a, b) => a + Number(fn(b)), 0);
const variants = ['B', 'border', 'D', 'H', 'M', 'R', 'J', 'N', 'C', 'L', 'X', 'Y', 'reverse'];
const trace = [],
  all = [];
for (const g of src.archive) {
  const i = dev.indexOf(g.fold);
  const model = models[i < 0 ? 0 : 2 - (i % 2)],
    legacy = i < 0 ? old.model : old.cross[i % 2];
  assert.ok(!model.folds.includes(g.fold));
  const reverse = {
    ...model,
    credit: Object.fromEntries(
      Object.entries(model.credit).map(([k, v]) => [
        k,
        {
          prior: { gain: -v.prior.gain, activity: -v.prior.activity },
          cases: Object.fromEntries(
            Object.entries(v.cases).map(([a, b]) => [a, { gain: -b.gain, activity: -b.activity }]),
          ),
        },
      ]),
    ),
  };
  for (const { actual, ...x } of g.rows) {
    const { B, border, D, ref, level } = x;
    const call = x.candidates.length > 0;
    const o = call ? select(x, src.pool, model, ledger, g.fold) : { C: B, J: B, M: B, R: B, p: null };
    const { H, R: oldR } = decide(legacy, x, src.pool);
    const values = {
      B,
      border,
      D,
      H,
      C: o.C,
      J: o.J,
      N: o.N ?? B,
      M: o.M,
      R: o.R,
      L: x.witness?.v ?? B,
      X: x.witness?.v ?? o.J,
      Y: x.witness?.v ?? o.C,
      reverse: call ? select(x, src.pool, reverse, ledger, g.fold).C : B,
    };
    const ok = Object.fromEntries(variants.map((k) => [k, judge(values[k], actual)]));
    const offered = x.candidates.some((c) => equal(c.v, actual));
    const invalid = call && !o.alternatives && !x.candidates.every((c) => equal(c.v, B));
    const reason =
      !call || ok.C
        ? ''
        : !offered
          ? 'unavailable'
          : invalid
            ? 'unknown'
            : !o.causal || !equal(o.causal.v, actual)
              ? 'selection'
              : 'refusal';
    const previous = ok.H || !offered ? '' : !equal(oldR, actual) ? 'selection' : 'refusal';
    const r = {
      ref,
      fold: g.fold,
      code: g.code,
      split: g.split,
      level,
      call,
      ok,
      offered,
      actual,
      values,
      mob: moves(actual),
      p: o.p,
      reason,
      previous,
      invalid,
    };
    all.push(r);
    if (call) trace.push({ ref, ...o, previous, reason });
  }
}
function brief(rows) {
  const calls = rows.filter((e) => e.call),
    scored = calls.filter((r) => r.p != null);
  const arms = {};
  for (const k of variants) {
    const good = sum(rows, (e) => e.ok[k] && !e.ok.B),
      bad = sum(rows, (e) => e.ok.B && !e.ok[k]);
    arms[k] = {
      total: sum(rows, (e) => e.ok[k]),
      mobile: sum(rows, (e) => e.mob && e.ok[k]),
      good,
      bad,
      net: good - bad,
      changed: sum(rows, (e) => !equal(e.values[k], e.values.B)),
      tp: sum(rows, (e) => e.mob && moves(e.values[k])),
      fp: sum(rows, (e) => !e.mob && moves(e.values[k])),
      l1: sum(rows, (e) => e.actual.reduce((s, z, i) => s + Math.abs(z - e.values[k][i]), 0)),
    };
  }
  const extra = (a, b) => ({
    swaps: sum(rows, (r) => !equal(r.values[a], r.values[b])),
    good: sum(rows, (r) => r.ok[a] && !r.ok[b]),
    bad: sum(rows, (r) => r.ok[b] && !r.ok[a]),
  });
  const source = {
    isolated: extra('C', 'N'),
    hybrid: extra('Y', 'L'),
    joint: extra('X', 'L'),
    swaps: sum(calls, (r) => !equal(r.values.C, r.values.J)),
    good: sum(calls, (r) => r.ok.C && !r.ok.J),
    bad: sum(calls, (r) => r.ok.J && !r.ok.C),
  };
  return {
    n: rows.length,
    mobile: sum(rows, (r) => r.mob),
    calls: calls.length,
    offered: sum(calls, (r) => r.offered),
    unknown: sum(calls, (r) => r.invalid),
    brier: scored.length ? sum(scored, (r) => (r.p - Number(r.mob)) ** 2) / scored.length : null,
    errors: Object.fromEntries(
      ['unavailable', 'selection', 'refusal', 'unknown'].map((k) => [k, sum(calls, (r) => r.reason === k)]),
    ),
    recovered: Object.fromEntries(
      ['selection', 'refusal'].map((k) => [
        k,
        [sum(calls, (r) => r.previous === k), sum(calls, (r) => r.previous === k && r.ok.C)],
      ]),
    ),
    source,
    arms,
  };
}
const group = (rows, k) => [...Map.groupBy(rows, (r) => r[k])].map(([id, a]) => ({ [k]: id, ...brief(a) }));
function assess(rows) {
  const report = brief(rows),
    folds = group(rows, 'fold');
  let seed = 433;
  function bounds(k, base, key) {
    const gains = folds.map((t) => t.arms[k][key] - t.arms[base][key]);
    const boot = Array.from({ length: 2000 }, () =>
      sum(
        gains,
        () =>
          gains[
            Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) * gains.length) / 2 ** 32)
          ],
      ),
    ).sort((a, b) => a - b);
    return [boot[49], boot[1949]];
  }
  return {
    ...report,
    folds,
    wins: sum(folds, (r) => r.arms.C.net > 0),
    losses: sum(folds, (r) => r.arms.C.net < 0),
    intervals: {
      total: bounds('C', 'B', 'total'),
      mobile: bounds('C', 'B', 'mobile'),
      credit: bounds('C', 'N', 'total'),
      hybrid: bounds('Y', 'L', 'total'),
      joint: bounds('X', 'L', 'total'),
    },
  };
}
const games = src.archive.map((g) => {
  const rows = all.filter((r) => r.code === g.code);
  return { code: g.code, split: g.split, fold: g.fold, ...brief(rows), levels: group(rows, 'level') };
});
assert.equal(games.length, 137);
const reserved = assess(all.filter((r) => !dev.includes(r.fold)));
const { C, B, border, H } = reserved.arms;
if (name === 'AN430') {
  assert.deepEqual(
    [H.total, reserved.recovered.selection[0], reserved.recovered.refusal[0]],
    [10021, 31, 27],
  );
}
const gate = {
  total: C.total > B.total,
  mobile: C.mobile > B.mobile,
  border: C.total >= border.total && C.mobile >= border.mobile,
  families: reserved.wins >= 2,
  regressions: reserved.losses === 0,
  coverage: games.every((g) => g.n > 0),
};
const digest = store(lab, { games, trace });
const splits = Object.fromEntries(
  [...Map.groupBy(all, (r) => r.split)].map(([k, rows]) => [k, assess(rows)]),
);
const result = { digest, model: hash(models), gate, reserved, splits, total: brief(all) };
publish(lab + '.json', result);
console.log(
  lab,
  all.length,
  games.filter((t) => t.n).length,
  reserved.n,
  reserved.calls,
  reserved.wins,
  reserved.losses,
  JSON.stringify(reserved.source),
);
for (const a of [reserved, splits.development])
  console.log(
    ...variants.map((k) => [k, a.arms[k].total, a.arms[k].mobile, a.arms[k].good, a.arms[k].bad].join('/')),
  );
console.log(JSON.stringify(reserved.recovered), JSON.stringify(reserved.errors));
