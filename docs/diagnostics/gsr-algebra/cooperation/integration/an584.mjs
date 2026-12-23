import { unpack } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
import { rank, selectModel } from '../../../../../src/gsa/win-hypotheses.mjs';
import assert from 'node:assert/strict';
const cat = (n) => [0, 1, 2].flatMap((i) => unpack(n + '-' + i));
const games = cat('AN583'),
  base = cat('AN577'),
  cal = unpack('AN505');
assert.equal(new Set(games.map((g) => g.code)).size, 137);
const models = read('AN582.json').models;
const rows = [];
for (const g of games) {
  const other = base.find((t) => t.code === g.code);
  assert.equal(other.code, g.code);
  const fit = selectModel(models, g.fold);
  const histories = [...other.train, ...other.validation];
  const states = new Set(histories.map((c) => c.state));
  for (const b of cal.find((k) => k.code === g.code).blocks) {
    states.add(b.origin.digest);
    for (const o of b.results) states.add(o.digest);
  }
  for (const c of g.cases) {
    if (!c.answers) continue;
    const xs = c.answers;
    const verified = rank(xs, fit);
    assert.ok(xs.every((x, i) => x.i === verified[i].i && x.score === verified[i].score));
    const known = states.has(c.state),
      duplicate = histories.some((h) => h.history.map((e) => e.i).join('/') === c.path.join('/'));
    const best = (key) => xs.slice().sort((a, b) => b[key] - a[key] || a.i - b.i)[0];
    rows.push({
      code: g.code,
      split: g.split,
      known,
      duplicate,
      xs,
      score: xs[0]?.pass,
      volume: best('volume')?.pass,
      prior: best('prior')?.pass,
      context: best('context')?.pass,
      visual: c.achieved,
    });
  }
}
function stats(a) {
  const xs = a.flatMap((c) => c.xs);
  return {
    menus: a.length,
    seen: a.filter((c) => c.known).length,
    repeated: a.filter((c) => c.duplicate).length,
    actions: xs.length,
    passes: xs.filter((x) => x.pass).length,
    alerts: xs.filter((x) => x.alert).length,
    wins: a
      .filter((c) => c.xs.some((x) => x.pass))
      .map((c) => ({ code: c.code, known: c.known, top: c.score })),
    ...Object.fromEntries(
      ['score', 'volume', 'prior', 'context'].map((k) => [k, a.filter((c) => c[k]).length]),
    ),
    reached: a.filter((c) => c.visual).length,
    afterReached: a.filter((c) => c.visual && c.xs.some((x) => x.pass)).length,
    visualPredictions: xs.filter((x) => x.goals.length).length,
    visualHits: xs.filter((x) => x.reached).length,
    visualPass: xs.filter((x) => x.goals.length && x.pass).length,
  };
}
const all = games.flatMap((g) => g.cases);
const result = {
  games: games.length,
  calls: games.reduce((s, g) => s + g.calls, 0),
  paths: all.length,
  withGoal: all.filter((c) => c.goal.length).length,
  early: all.filter((c) => c.early).length,
  all: stats(rows),
  fresh: stats(rows.filter((c) => !c.known)),
  reserve: stats(rows.filter((c) => c.split !== 'development')),
};
publish('AN584.json', result);
console.log('AN584', result.games, result.all.menus, result.all.passes);
