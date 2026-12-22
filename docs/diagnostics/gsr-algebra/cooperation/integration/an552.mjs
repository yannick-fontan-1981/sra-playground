import { unpack } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import assert from 'node:assert/strict';
const games = [0, 1, 2].flatMap((j) => {
  const extra = unpack('AN551-live-' + j);
  return unpack('AN550-' + j).map((g, k) => {
    assert.equal(g.code, extra[k].code);
    return { ...g, branches: { ...g.branches, ...extra[k].branches } };
  });
});
assert.equal(new Set(games.map((g) => g.code)).size, 137);
const path = (r) => r.events.map((e) => e.i).join('/');
const rows = games.map(({ code, split, branches }) => {
  const states = new Map(),
    paths = {};
  for (const [k, runs] of Object.entries(branches)) {
    assert.equal(runs.length, 3);
    let changes = 0,
      questions = 0;
    paths[k] = runs.map((r, j) => {
      assert.ok(r.events.length <= 8);
      assert.equal(r.events[0].i, branches.baseline[j].events[0].i);
      const prefix = [];
      for (const [i, e] of r.events.entries()) {
        if (i) assert.equal(e.state, r.events[i - 1].after);
        prefix.push(e.i);
        const key = prefix.join('/');
        if (states.has(key)) assert.equal(states.get(key), e.after);
        states.set(key, e.after);
        if (e.i !== e.neutral) changes++;
        if (e.i !== e.without) questions++;
      }
      if (!j || branches.baseline[0].pass) assert.equal(path(r), path(branches.baseline[j]));
      return { path: path(r), pass: r.pass };
    });
    paths[k] = { runs: paths[k], changes, questions };
  }
  return { code, split, paths };
});
const methods = Object.keys(rows[0].paths);
function grade(data) {
  const result = {};
  for (const k of methods) {
    const success = data.filter((g) => g.paths[k].runs.some((t) => t.pass));
    const runs = data.flatMap((g) => g.paths[k].runs);
    const count = (f) =>
      data.reduce((n, g) => n + g.paths[k].runs.filter((r, i) => f(r, g.paths.baseline.runs[i])).length, 0);
    result[k] = {
      actions: runs.reduce((n, r) => n + r.path.split('/').length, 0),
      wins: success.map((g) => g.code).sort(),
      episodes: runs.filter((r) => r.pass).length,
      added: count((r, b) => r.pass && !b.pass),
      lost: count((r, b) => !r.pass && b.pass),
      modifiedWins: count((r, b) => r.pass && r.path !== b.path),
      gamesChanged: data.filter((g) =>
        g.paths[k].runs.some((r, j) => r.path !== g.paths.baseline.runs[j].path),
      ).length,
      changes: data.reduce((n, g) => n + g.paths[k].changes, 0),
      questions: data.reduce((n, g) => n + g.paths[k].questions, 0),
    };
  }
  return result;
}
const total = grade(rows),
  reserve = grade(rows.filter((g) => g.split !== 'development'));
const grammar = {};
for (const id of ['AN551-atom', 'AN551-unary', 'AN548', 'AN551-closure']) {
  const archive = unpack(id),
    { total: t, reserve: r } = read(id + '.json');
  const hits = archive.flatMap((g) =>
    g.events
      .filter((e) => e.novel && e.hard && e.attempt?.correct)
      .map((e) => {
        const program = g.births[e.attempt.id];
        const origin = g.events.find((a) => a.born?.includes(program.id));
        assert.ok(origin.hard && !origin.covered && origin.state !== e.state);
        assert.ok(origin.p < e.p || (origin.p === e.p && origin.t < e.t));
        return {
          code: g.code,
          from: [origin.p + 1, origin.t + 1],
          to: [e.p + 1, e.t + 1],
          other: program.i !== e.i,
          form: program.form,
          node: program.node,
        };
      }),
  );
  const score = (a) => a.old + a.attempt.won - a.attempt.lost;
  grammar[id] = {
    exact: score(t),
    reserve: score(r),
    recovered: hits.length,
    forms: new Set(hits.map((h) => h.form)).size,
    games: new Set(hits.map((h) => h.code)).size,
    other: hits.filter((h) => h.other).length,
    combined: hits.filter((h) => ['except', 'union'].includes(h.node[0])).length,
    examples: hits.filter((h) => (h.form.match(/\[/g) ?? []).length >= 3),
  };
}
publish('AN552.json', { total, reserve, grammar, rows });
for (const [k, t] of Object.entries(total))
  console.log(
    k,
    t.actions,
    t.episodes,
    t.gamesChanged,
    t.changes,
    t.questions,
    t.modifiedWins,
    t.added,
    t.lost,
  );
for (const [k, g] of Object.entries(grammar))
  console.log(k, g.exact, g.reserve, g.recovered, g.forms, g.games, g.other, g.combined);
