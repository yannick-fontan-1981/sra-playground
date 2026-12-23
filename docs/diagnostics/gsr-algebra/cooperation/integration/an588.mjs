import { publish, read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
const cat = (n) => [0, 1, 2].flatMap((i) => unpack(n + '-' + i));
const primary = cat('AN586'),
  exploratory = cat('AN587'),
  base = cat('AN576-protected');
const snapshot = (r) => r.events.map(({ i, after, pass }) => [i, after, pass]);
const solved = (rs) => rs.some((r) => r.pass);
const count = (xs, p) => xs.filter(p).length;
const witness = primary.map((g) => g.branches.witness);
assert.equal(primary.length, 137);
assert.equal(new Set(primary.map((g) => g.code)).size, 137);
assert.equal(
  count(primary, (g) => g.split !== 'development'),
  35,
);
for (const [j, g] of primary.entries()) {
  assert.equal(g.code, base[j].code);
  assert.equal(g.code, exploratory[j].code);
  assert.deepEqual(witness[j].map(snapshot), base[j].branches.protected.map(snapshot));
  for (const h of [g, exploratory[j]])
    for (const runs of Object.values(h.branches)) {
      assert.equal(runs.length, 3);
      assert.deepEqual(runs.slice(0, 2).map(snapshot), witness[j].slice(0, 2).map(snapshot));
      for (const r of runs) {
        assert.ok(r.events.length <= 8);
        assert.equal(
          r.pass,
          r.events.some((e) => e.pass),
        );
      }
      if (h === g) assert.equal(runs[2].events[0].i, witness[j][2].events[0].i);
      if (solved(witness[j].slice(0, 2))) assert.deepEqual(runs.map(snapshot), witness[j].map(snapshot));
    }
}
function measure(data) {
  const result = {};
  for (const arm of Object.keys(data[0].branches)) {
    const runs = data.map((g) => g.branches[arm]);
    const codes = (pred) => data.filter((g, j) => pred(runs[j], witness[j])).map((g) => g.code);
    const wins = codes(solved),
      added = codes((a, b) => solved(a) && !solved(b)),
      lost = codes((a, b) => solved(b) && !solved(a));
    const events = runs.flatMap((a) => a[2].events),
      trace = events.filter((e) => e.objective);
    const metrics = {
      games: wins.length,
      trials: count(runs.flat(), (r) => r.pass),
      actions: runs.flat().reduce((s, r) => s + r.events.length, 0),
      reserve: count(data, (g) => g.split !== 'development' && solved(g.branches[arm])),
      wins,
      added,
      lost,
      changedGames: count(
        runs,
        (a, j) => JSON.stringify(snapshot(a[2])) !== JSON.stringify(snapshot(witness[j][2])),
      ),
    };
    if (trace.length) {
      const guided = trace.filter((e) => e.objective.path[0] === e.i);
      Object.assign(metrics, {
        proposals: trace.length,
        overrides: count(trace, (e) => e.i !== e.objective.control),
        alerts: count(trace, (e) => e.objective.alert),
        guided: guided.length,
        pairs: count(guided, (e) => e.objective.path.length === 2),
        finished: count(guided, (e) => e.objective.stage === 'finish'),
        predictions: count(guided, (e) => e.objective.hit !== null),
        hits: count(guided, (e) => e.objective.hit),
        validate: count(guided, (e) => e.objective.stage === 'validate'),
        validated: count(guided, (e) => e.objective.stage === 'validate' && e.pass),
      });
    }
    result[arm] = metrics;
  }
  return result;
}
const fixed = measure(primary),
  fresh = measure(exploratory);
assert.equal(fixed.witness.games, 9);
assert.equal(fixed.witness.trials, 19);
const replays = read('AN588-replay.json');
assert.equal(
  Object.values({ ...fixed, ...fresh }).reduce((s, r) => s + r.trials, 0),
  replays.stats.passed,
);
const local = unpack('AN585').map(({ code, path, need, label, drop, changes, shortest, hold, calls }) => {
  const examples = hold.flatMap(([, h]) =>
    [...new Set(h.outcomes)].map((win) => ({ pred: h.prediction, win })),
  );
  return {
    code,
    label,
    path,
    need,
    shortest,
    calls,
    removable: count(drop, Boolean),
    otherFinalWins: count(changes, (r) => r.k === path.length - 1 && r.pass),
    states: hold.length,
    positives: count(examples, (x) => x.win),
    tp: count(examples, (x) => x.pred && x.win),
    fp: count(examples, (x) => x.pred && !x.win),
  };
});
function check(rows) {
  const states = new Set(rows.map((t) => t.state));
  return {
    prefixes: rows.length,
    states: states.size,
    alerts: count(rows, (t) => t.predicts),
    hits: count(rows, (t) => t.predicts && t.outcomes[0]),
    other: count(rows, (t) => t.predicts && t.outcomes[1]),
    missed: count(rows, (t) => !t.predicts && t.outcomes[0]),
  };
}
const contrasts = cat('AN585-contrast');
const paired = contrasts.flatMap((g) =>
  g.rules.map(({ need, i, examples }) => ({
    code: g.code,
    need,
    i,
    all: check(examples),
    fresh: check(examples.filter((t) => t.fresh)),
  })),
);
const report = {
  fixed,
  fresh,
  replay: replays.stats,
  local,
  paired,
  contrastCalls: contrasts.reduce((s, g) => s + g.calls, 0),
};
publish('AN588.json', report);
console.log(
  'AN588',
  Object.entries({ ...fixed, ...fresh })
    .map(([k, v]) => k + '=' + v.games + '/' + v.trials)
    .join(' '),
);
