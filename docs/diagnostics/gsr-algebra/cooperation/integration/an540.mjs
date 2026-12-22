import { unpack } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import assert from 'node:assert/strict';
const games = [0, 1, 2].flatMap((i) => unpack('AN538-' + i));
for (const prefix of ['AN539-', 'AN540-adaptive-']) {
  const extras = [0, 1, 2].flatMap((i) => unpack(prefix + i));
  assert.equal(extras.length, games.length);
  for (const [j, g] of games.entries()) {
    assert.equal(extras[j].code, g.code);
    Object.assign(g.branches, extras[j].branches);
  }
}
for (const g of games) {
  const states = new Map();
  for (const runs of Object.values(g.branches)) {
    assert.equal(runs.length, 3);
    runs.forEach((r, j) => {
      assert.equal(r.events[0].i, g.branches.recall[j].events[0].i);
      const prefix = [];
      for (const e of r.events) {
        prefix.push(e.i);
        const key = prefix.join('/');
        if (states.has(key)) assert.equal(states.get(key), e.after);
        states.set(key, e.after);
      }
    });
  }
  assert.deepEqual(g.branches.adaptive[0], g.branches.recall[0]);
}
const original = new Map(read('AN527.json').rows.map((r) => [r.code, r.paths.recall]));
const forks = new Map(read('AN535.json').rows.map((r) => [r.code, r]));
assert.equal(new Set(games.map((g) => g.code)).size, 137);
const names = Object.keys(games[0].branches);
const path = (r) => r.events.map((e) => e.i).join('/');
const pass = (g, arm) => g.branches[arm].some((t) => t.pass);
const rows = games.map((g) => {
  const { code, split, branches } = g;
  const base = original.get(code);
  assert.deepEqual(branches.recall.map(path), base.paths);
  assert.equal(pass(g, 'recall'), base.pass);
  const results = {};
  for (const [k, runs] of Object.entries(branches)) {
    const paths = runs.map(path);
    const events = runs.flatMap((t) => t.events);
    const different = paths.filter((p, i) => p !== base.paths[i]).length;
    const wins = runs.flatMap(({ pass }, i) => (pass ? [i + 1] : []));
    results[k] = {
      paths,
      wins,
      different,
      changes: events.filter((e) => e.i !== e.neutral).length,
      probes: events.filter((e) => e.i !== e.without).length,
    };
  }
  return { code, split, results };
});
function stats(data) {
  return Object.fromEntries(
    names.map((k) => {
      const events = data.flatMap((g) => g.branches[k].flatMap((r) => r.events));
      const unseen = events.filter((e) => e.novel && e.measure?.source === 'transfer');
      const effects = unseen.filter((e) => e.measure.changed);
      const correct = (es) =>
        Object.fromEntries(
          ['selected', 'relative', 'fixed', 'local', 'still'].map((m) => [
            m,
            es.filter((e) => (m === 'selected' ? e.measure.correct : e.measure.scores[m] === 1)).length,
          ]),
        );
      const changed = (other) =>
        data.filter((g) => g.branches[k].some((r, i) => path(r) !== path(g.branches[other][i]))).length;
      const namesIf = (f) =>
        data
          .filter(f)
          .map((g) => g.code)
          .sort();
      const probes = events.filter((e) => e.i !== e.without);
      return [
        k,
        {
          actions: events.length,
          episodes: data.flatMap((g) => g.branches[k]).filter((r) => r.pass).length,
          newEpisodes: data.flatMap((g) =>
            g.branches[k].filter((r, j) => r.pass && !g.branches.recall[j].pass),
          ).length,
          lostEpisodes: data.flatMap((g) =>
            g.branches[k].filter((r, j) => !r.pass && g.branches.recall[j].pass),
          ).length,
          wins: namesIf((g) => pass(g, k)),
          added: namesIf((g) => pass(g, k) && !pass(g, 'recall')),
          lost: namesIf((g) => !pass(g, k) && pass(g, 'recall')),
          gamesChanged: changed('recall'),
          vsAnchor: changed('anchor'),
          vsPredict: changed('predict'),
          changed: events.filter((e) => e.neutral !== e.i).length,
          probes: probes.length,
          probeGames: namesIf((g) => g.branches[k].some((t) => t.events.some((e) => e.without !== e.i)))
            .length,
          discriminated: probes.filter((e) => e.measure?.any && e.measure.split).length,
          unsupported: probes.filter((e) => e.measure && !e.measure.any).length,
          sources: Object.fromEntries(
            ['seen', 'history', 'ambiguous', 'transfer'].map((s) => [
              s,
              events.filter((e) => e.measure?.source === s).length,
            ]),
          ),
          unseen: unseen.length,
          exact: correct(unseen),
          moving: effects.length,
          hits: correct(effects),
          choices: Object.fromEntries(
            ['fixed', 'relative', 'local', 'still'].map((m) => [
              m,
              unseen.filter((e) => e.measure.choice === m).length,
            ]),
          ),
          oracle: effects.filter((e) => e.measure.any).length,
        },
      ];
    }),
  );
}
const total = stats(games),
  reserve = stats(games.filter((g) => g.split !== 'development'));
const test = games.filter((g) => forks.get(g.code).sites > 0);
const counts = {};
for (const k of ['best', 'fixed', 'relative', 'local']) {
  const hit = (g) => forks.get(g.code).scores[k].contrast,
    best = (g) => forks.get(g.code).scores.best.contrast;
  counts[k] = {
    hits: test.filter(hit).length,
    extra: test.filter((g) => best(g) && !hit(g)).length,
    missed: test.filter((g) => !best(g) && hit(g)).length,
  };
}
publish('AN540.json', { total, reserve, counts, rows });
for (const [k, v] of Object.entries(total))
  console.log(k, v.actions, v.gamesChanged, v.probes, v.wins.join(','));
