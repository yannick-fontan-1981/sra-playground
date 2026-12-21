import { publish, read } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { unpack } from './an352-io.mjs';
import { Forecaster } from '../../../../../src/gsa/law-forecast.mjs';
import { Atlas, rebuild, identity } from '../../../../../src/gsa/law-atlas.mjs';
import { reference } from '../../../../../src/gsa/vector-laws.mjs';
import { integrate } from '../../../../../src/gsa/law-simulation.mjs';
import { moves, add } from '../../../../../src/gsa/observable-properties.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const journal = unpack('AN357'),
  manifest = read('AN349.json');
const history = unpack('AN352-history'),
  prior = new Set(history.flatMap((g) => g.rows.map((r) => r.prefix)));
const fresh = process.argv.includes('--fresh');
const corpus = fresh ? unpack('AN352-fresh') : history;
const inc = (t, k, n = 1) => (t[k] = (t[k] ?? 0) + Number(n));
const merge = (to, t) => {
  for (const [k, n] of Object.entries(t)) inc(to, k, n);
};
const summary = {},
  results = [],
  byFold = {},
  catalog = new Map();
for (const fold of [...new Set(corpus.map((g) => g.fold))]) {
  const { rules, prefixes } = rebuild(journal, fold);
  assert.ok(rules.every((t) => t.proofs.every((w) => w.fold !== fold)));
  const atlas = new Atlas(rules);
  for (const g of corpus.filter((g) => g.fold === fold)) {
    const pilot = new Forecaster(atlas, journal.programs, prefixes);
    const seen = new Set(),
      levels = {},
      stats = {},
      novel = {},
      examples = [],
      horizons = {};
    const forecasts = createHash('sha256');
    const scheduled = new Map();
    for (let i = 0; i < g.rows.length; ) {
      const index = g.rows[i].i,
        queue = [];
      while (i < g.rows.length && g.rows[i].i === index) {
        const { actual, ...x } = g.rows[i++];
        const p = pilot.before(x);
        forecasts.update(JSON.stringify([x.ref, p.answers, p.chosen]));
        queue.push({ x, actual, p });
      }
      for (const { x, p, actual } of queue) {
        const s = { n: 1 },
          moving = moves(actual);
        inc(s, 'moving', moving);
        const { A, B, C, D, F } = p.answers;
        inc(s, 'cautiousChanges', !equal(F, B));
        for (const [arm, v] of Object.entries({
          ...p.answers,
          border: reference(x),
          inertia: x.vectors.drift,
          still: [0, 0],
        })) {
          const hit = equal(v, actual);
          inc(s, arm, hit);
          inc(s, arm + 'Mobile', moving && hit);
          inc(s, arm + 'Distance', Math.abs(v[0] - actual[0]) + Math.abs(v[1] - actual[1]));
        }
        inc(s, 'shared', prefixes.has(x.prefix));
        inc(s, 'local', !!p.own);
        inc(s, 'called', !!p.rich.rule);
        inc(s, 'treeChecks', p.rich.checks);
        inc(s, 'flatChecks', p.flat.checks);
        if (p.rich.rule && !p.own) {
          const id = identity(p.rich.rule.meaning);
          catalog.set(id, (catalog.get(id) ?? 0) + 1);
          inc(s, 'reused');
          inc(s, 'invented', p.rich.rule.induced);
          inc(s, 'alternative', !!p.rich.alternative);
          if (p.rich.alternative) {
            inc(s, 'rivalHit', equal(actual, p.rich.alternative.v));
            inc(s, 'selectedHit', equal(actual, p.rich.v));
          }
          inc(s, 'correctedByTransfer', !equal(B, actual) && equal(D, actual));
          inc(s, 'brokenByTransfer', equal(B, actual) && !equal(D, actual));
        }
        if (!equal(A, D)) {
          inc(s, 'changed');
          inc(s, 'wins', equal(D, actual));
          inc(s, 'losses', equal(A, actual));
          const kind = equal(A, actual) ? 'loss' : equal(D, actual) ? 'win' : 'other';
          if (!examples.some((e) => e.kind === kind))
            examples.push({
              kind,
              i: x.i,
              ref: x.ref,
              A,
              B,
              C,
              D,
              actual,
              law: p.chosen,
              source: p.own ? 'local' : p.rich.rule?.proofs,
            });
        }
        const id = x.start + '/' + x.id;
        const waiting = (scheduled.get(id) ?? []).filter(
          (w) => w.last === x.i - 1 && x.relation.recent && w.n < 4,
        );
        if (p.chosen)
          waiting.push({
            last: x.i,
            n: 0,
            actual: [0, 0],
            predicted: integrate(p.chosen, x, 4),
            base: integrate('response', x, 4),
          });
        for (const w of waiting) {
          w.last = x.i;
          w.n++;
          w.actual = add(w.actual, actual);
          if (w.n === 3) continue;
          const h = (horizons[w.n] ??= {});
          inc(h, 'n');
          for (const k of ['predicted', 'base']) {
            const v = w[k][w.n - 1];
            inc(h, k + 'Missing', !v);
            inc(h, k, !!v && equal(v, w.actual));
          }
        }
        scheduled.set(id, waiting);
        merge(stats, s);
        merge((levels[x.level] ??= {}), s);
        if (!seen.has(x.ref) && !(fresh ? prior : prefixes).has(x.prefix)) merge(novel, s);
        seen.add(x.ref);
        pilot.after(x, p, actual);
      }
    }
    results.push({
      code: g.code,
      fold,
      split: g.split,
      levels,
      stats,
      novel,
      examples,
      horizons,
      proof: forecasts.digest('hex'),
    });
    merge((byFold[fold] ??= {}), novel);
    for (const name of [g.split, 'total', ...(g.split !== 'development' ? ['reserved'] : [])]) {
      const part = (summary[name] ??= { stats: {}, novel: {}, horizons: {} });
      merge(part.stats, stats);
      merge(part.novel, novel);
      for (const [n, h] of Object.entries(horizons)) merge((part.horizons[n] ??= {}), h);
    }
  }
}
const hold = summary.reserved.novel;
const improved = [],
  regressed = [];
for (const f of [...manifest.partitions.validation, ...manifest.partitions.confirmation]) {
  const t = byFold[f];
  if (t.D > t.A) improved.push(f);
  if (t.D < t.A) regressed.push(f);
}
const gate = {
  improved,
  regressed,
  motion:
    hold.D > Math.max(hold.A, hold.B, hold.C) &&
    hold.DMobile > Math.max(hold.AMobile, hold.BMobile, hold.CMobile) &&
    improved.length >= 2 &&
    !regressed.length,
  tree: hold.D > hold.E,
  active: false,
};
assert.equal(summary.total.stats.n, read('AN352-' + (fresh ? 'fresh' : 'history') + '.json').total);
assert.equal(results.length, 137);
const name = fresh ? 'AN396' : 'AN375';
publish(name + '.json', { summary, gate, byFold, catalog: [...catalog], results });
const { n, moving, A, B, C, D, E, P, AMobile, DMobile } = hold;
console.log(name, JSON.stringify({ n, moving, A, B, C, D, E, P, AMobile, DMobile, gate }));
