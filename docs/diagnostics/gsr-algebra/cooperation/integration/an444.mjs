import { attach } from './an434-frames.mjs';
import { select } from '../../../../../src/gsa/transfer-selection.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { contributions, withdraw } from '../../../../../src/gsa/source-impact.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const { models } = read('AN436.json'),
  dev = models[0].folds;
const campaigns = [],
  games = new Map(),
  prior = new Set();
for (const k of ['AN352-history', 'AN352-fresh', 'AN397-observations'])
  for (const g of unpack(k)) for (const r of g.rows) prior.add(r.prefix);
const sum = (a, f) => a.reduce((n, e) => n + Number(f(e)), 0);
const measure = (t) =>
  Object.fromEntries(
    Object.entries(t.arms).map(([k, v]) => [k, [v.total, v.mobile, v.good, v.bad, v.changed]]),
  );
for (const [k, name] of [
  ['AN433', 'AN442'],
  ['AN435', 'AN443'],
]) {
  const s = read(name + '-transfer.json'),
    a = attach(unpack(name), k),
    extra = unpack(name + '-transfer');
  const { direct, wide, minus } = read(name + '-sources.json');
  const cap = read(k + '-fresh.json'),
    raw = unpack(k + '-observations');
  const ledger = contributions(unpack('AN357'), a.pool);
  assert.equal(s.model, hash(models));
  assert.equal(s.reserved.arms.D.total, direct.hits);
  const fixed = dev.map((source) => ({ source, effect: 0, changed: 0 }));
  const actual = new Map(extra.trace.map((t) => [t.ref, t]));
  const evidence = [];
  for (const g of extra.games) {
    const history = raw.find((h) => h.code === g.code);
    const eligible = new Set(history.rows.filter((t) => !prior.has(t.prefix)).map((t) => t.ref));
    assert.equal(eligible.size, g.n);
    const game = games.get(g.code) ?? { code: g.code, fold: g.fold, split: g.split };
    game[k] = {
      actions: cap.games.find((t) => t.code === g.code).actions,
      n: g.n,
      mobile: g.mobile,
      calls: g.calls,
      source: g.source,
      arms: measure(g),
      levels: g.levels.map((t) => ({ level: t.level, n: t.n, arms: measure(t) })),
    };
    games.set(g.code, game);
    if (dev.includes(g.fold)) continue;
    for (const r of a.archive.find((t) => t.code === g.code).rows) {
      if (!r.candidates.length) continue;
      for (const t of fixed) {
        const v = withdraw(r, ledger, t.source);
        t.effect += Number(equal(r.D, r.actual)) - Number(equal(v, r.actual));
        t.changed += +!equal(v, r.D);
      }
      const item = actual.get(r.ref);
      const { actual: outcome, ...x } = r;
      const run = (credit) => select(x, a.pool, { ...models[0], credit }, ledger, g.fold);
      const neutral = run({}).C;
      assert.deepEqual(neutral, item.N);
      assert.deepEqual(run(models[0].credit).C, item.C);
      if (!equal(item.C, neutral)) {
        const vote = [...ledger.get(item.causal.key).entries]
          .filter(([, e]) => e.proof)
          .map(([source]) => {
            const copy = { ...models[0].credit };
            delete copy[source];
            const residual = run(copy);
            return { source, without: residual.C, utility: residual.causal?.impact };
          });
        evidence.push({
          code: g.code,
          ref: r.ref,
          prefix: r.prefix,
          track: r.track,
          i: r.i,
          level: r.level,
          B: r.B,
          C: item.C,
          N: neutral,
          actual: outcome,
          chosen: item.causal,
          law: a.pool[item.causal.key],
          vote,
        });
      }
    }
  }
  for (const g of raw) for (const r of g.rows) prior.add(r.prefix);
  const causal = minus.map((r) => {
    const f = fixed.find((e) => e.source === r.exclude);
    return {
      ...f,
      prior: models[0].credit[f.source]?.prior?.gain ?? 0,
      full: direct.hits - r.hits,
      fullMobile: direct.mobile - r.mobile,
    };
  });
  const both = causal.filter((e) => e.prior && e.full);
  const attribution = {
    positive: sum(causal, (e) => e.full > 0),
    negative: sum(causal, (e) => e.full < 0),
    neutral: sum(causal, (e) => !e.full),
    signAgrees: sum(both, (e) => e.prior * e.full > 0),
    comparable: both.length,
    wide: [direct.possible, wide.possible, direct.hits, wide.hits],
  };
  const result = {
    k,
    gate: s.gate,
    actions: sum(cap.games, (g) => g.actions),
    games: extra.games.length,
    withRows: sum(extra.games, (g) => g.n > 0),
    withCalls: sum(extra.games, (g) => g.calls > 0),
    all: { n: s.total.n, mobile: s.total.mobile, arms: measure(s.total) },
    reserved: {
      n: s.reserved.n,
      mobile: s.reserved.mobile,
      arms: measure(s.reserved),
      intervals: s.reserved.intervals,
    },
    causal,
    attribution,
    evidence,
  };
  campaigns.push(result);
  console.log(
    k,
    JSON.stringify(attribution),
    evidence.map((r) => r.code),
  );
}
assert.equal(games.size, 137);
const both = [...games.values()];
const summary = {
  columns: ['exact', 'mobileExact', 'correctionsVsB', 'lossesVsB', 'changesVsB'],
  games: both.length,
  observable: sum(both, (g) => g.AN433.n + g.AN435.n > 0),
  called: sum(both, (g) => g.AN433.calls + g.AN435.calls > 0),
  campaigns,
  player: { enabled: false, nativeWinChange: null, alternativeSolutions: null },
  panel: both,
};
assert.equal(summary.observable, 137);
publish('AN444.json', summary);
console.log(summary.observable, summary.called);
