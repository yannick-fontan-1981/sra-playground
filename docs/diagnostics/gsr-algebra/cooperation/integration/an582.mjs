import { unpack } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { selectModel, rank, inventRules } from '../../../../../src/gsa/win-hypotheses.mjs';
import assert from 'node:assert/strict';
const games = unpack('AN581');
const models = read('AN581.json').models.map(({ exclude, folds, tree }) => {
  const prior = read('AN580.json').models.find((m) => m.exclude === exclude);
  return { exclude, folds, prior: prior.tree, context: tree, rules: inventRules(games, exclude) };
});
function assess(data, key) {
  const cases = [];
  for (const g of data) {
    const fit = selectModel(models, g.fold);
    for (const t of g[key]) {
      const predictions = rank(t.answers, fit);
      const wins = t.answers.filter((a) => a.pass).map((a) => a.i);
      const outcome = predictions.map((p) => ({ ...p, pass: wins.includes(p.i) }));
      cases.push(outcome);
    }
  }
  const all = cases.flat(),
    positive = cases.filter((c) => c.some((x) => x.pass));
  const top = (field) =>
    positive.filter((c) => [...c].sort((a, b) => b[field] - a[field] || a.i - b.i)[0].pass).length;
  const counts = (f) => ({ predicted: all.filter(f).length, hits: all.filter((x) => f(x) && x.pass).length });
  return {
    cases: cases.length,
    options: all.length,
    wins: all.filter((x) => x.pass).length,
    positive: positive.length,
    score: top('score'),
    prior: top('prior'),
    context: top('context'),
    amplitude: top('volume'),
    expected: positive.reduce((n, c) => n + c.filter((r) => r.pass).length / c.length, 0),
    rules: counts((x) => x.strength > 0),
    alerts: counts((x) => x.alert),
    visual: counts((x) => x.goals.length),
  };
}
assert.equal(games.length, 137);
const training = assess(games, 'train'),
  checks = assess(games, 'tests'),
  reserve = assess(
    games.filter((g) => g.split !== 'development'),
    'tests',
  );
publish('AN582.json', { models, training, checks, reserve });
console.log(JSON.stringify(training));
console.log(JSON.stringify(checks));
console.log(models.map((m) => m.rules.length));
