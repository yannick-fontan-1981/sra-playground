import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { recallMotion, learnException, applies, proposal } from '../../../../../src/gsa/motion-memory.mjs';
import matrix from './AN297.json' with { type: 'json' };
import previous from './AN291.json' with { type: 'json' };
import proposals from './AN301-principles.json' with { type: 'json' };
const file = (n) => new URL(n, import.meta.url);
const rows = JSON.parse(gunzipSync(readFileSync(file('AN297-episodes.gz'))));
const folds = [...new Set(matrix.games.map((g) => g.fold))];
assert.equal(folds.length, 80);
const strata = { inside: {}, outside: {} },
  stats = {},
  models = {},
  games = {},
  groups = {},
  examples = {};
const loss = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
const empty = () => ({ n: 0, hits: 0, error: 0, changed: 0, gain: 0, harm: 0 });
function score(s, k, d, baseline, diff) {
  const t = (s[k] ??= empty());
  t.n++;
  t.hits += +(d === 0);
  t.error += d;
  t.changed += +diff;
  t.gain += +(baseline > 0 && d === 0);
  t.harm += +(baseline === 0 && d > 0);
}
const external = proposals.map(proposal);
for (const target of folds) {
  const training = rows.filter((x) => x.fold !== target);
  const border = recallMotion(training, target, false, 'edge'),
    withoutBorder = recallMotion(training, target, false, 'interior'),
    recall = recallMotion(training, target),
    permuted = recallMotion(training, target, true);
  const model = learnException(training, target, proposals);
  models[target] = model;
  groups[target] = {};
  for (const { code, fold } of matrix.games.filter((g) => g.fold === target)) {
    const game = (games[code] = { fold, unknown: 0, stats: {} });
    for (const x of rows.filter((y) => y.code === code)) {
      const { facts: f, positions: p } = x;
      const rule = (r) => (r && applies(r, f) ? r.predict : 'individual');
      const echo = recall(f);
      const choice = {
        individual: 'individual',
        joint: 'follow',
        persistence: 'stay',
        inertia: 'coast',
        analogy: echo.predict,
        hybrid: f.outside ? 'stay' : echo.predict,
        edgeOnly: border(f).predict,
        noEdge: withoutBorder(f).predict,
        permuted: permuted(f).predict,
        induction: rule(model.induced),
        combined: rule(model.combined),
        ...Object.fromEntries(external.map((r, i) => ['proposal' + i, rule(r)])),
      };
      if (!x.actual) {
        game.unknown++;
        continue;
      }
      const baseline = loss(p.individual, x.actual);
      for (const [name, k] of Object.entries(choice)) {
        const d = loss(p[k], x.actual);
        for (const s of [stats, game.stats, groups[fold], strata[f.outside ? 'outside' : 'inside']])
          score(s, name, d, baseline, loss(p[k], p.individual) > 0);
        if ((d === 0) !== (baseline === 0)) {
          const cause = d === 0 ? 'gain' : 'harm';
          examples[name + '/' + cause] ??= {
            id: x.id,
            fold,
            facts: f,
            choice: k,
            predicted: p[k],
            individual: p.individual,
            actual: x.actual,
            ...(name === 'analogy' ? { echo } : {}),
          };
        }
      }
    }
  }
}
assert.equal(stats.individual.hits, previous.total.responseHits);
assert.equal(stats.joint.hits, previous.total.jointHits);
const paired = {};
for (const k of Object.keys(stats)) {
  const scored = Object.values(groups).filter((g) => g[k]);
  const a = scored.map((g) => g[k].hits - g.individual.hits);
  paired[k] = {
    better: a.filter((n) => n > 0).length,
    worse: a.filter((n) => n < 0).length,
    tie: a.filter((n) => !n).length,
    meanFamilyError: scored.reduce((n, g) => n + g[k].error / g[k].n, 0) / a.length,
  };
}
const store = (name, obj) => {
  const body = JSON.stringify(obj) + '\n';
  if (process.argv.includes('--write')) writeFileSync(file(name), body);
  assert.equal(readFileSync(file(name), 'utf8').trim(), body.trim());
};
store('AN300-transfer.json', { stats, paired, games, examples, strata });
store('AN303-concepts.json', { proposals, models });
console.log(stats.analogy, stats.edgeOnly, stats.noEdge, strata.inside.analogy, strata.outside.analogy);
