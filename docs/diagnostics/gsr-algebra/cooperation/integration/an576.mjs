import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
const path = (r) => r.events.map((e) => e.i).join('/');
const games = [0, 1, 2].flatMap((j) => {
  const prior = unpack('AN564-guard-' + j),
    extra = unpack('AN576-' + j),
    constrained = unpack('AN576-protected-' + j);
  return unpack('AN574-' + j).map((g, k) => {
    assert.equal(g.code, prior[k].code);
    assert.equal(extra[k].code, g.code);
    const shared = new Map();
    assert.equal(constrained[k].code, g.code);
    Object.assign(g.branches, extra[k].branches, constrained[k].branches);
    for (const [arm, runs] of Object.entries(g.branches)) {
      assert.equal(runs.length, 3);
      for (const [i, r] of runs.entries()) {
        const ref = prior[k].branches.guard[i];
        if (arm === 'reference' || !i || prior[k].branches.guard[0].pass) assert.equal(path(r), path(ref));
        assert.equal(r.events[0].i, ref.events[0].i);
        assert.ok(r.events.length <= 8);
        const prefix = [];
        for (const [n, e] of r.events.entries()) {
          prefix.push(e.i);
          if (n) assert.equal(e.state, r.events[n - 1].after);
          const key = prefix.join('/');
          if (shared.has(key)) assert.equal(shared.get(key), e.after);
          shared.set(key, e.after);
        }
      }
    }
    return g;
  });
});
assert.equal(new Set(games.map((g) => g.code)).size, 137);
const names = Object.keys(games[0].branches);
function score(data) {
  const won = (g, arm) => g.branches[arm].some((r) => r.pass);
  const result = {};
  for (const arm of names) {
    const runs = data.flatMap((g) => g.branches[arm].map((r, j) => ({ r, b: g.branches.reference[j] })));
    const events = runs.flatMap((t) => t.r.events);
    const used = events.filter((e) => e.goal);
    const decisions = used.filter((e) => e.i !== e.neutral);
    const delta = (mode) => runs.filter((t) => t.r.pass === mode && t.b.pass !== mode).length;
    const unique = (fn) =>
      data
        .filter(fn)
        .map((g) => g.code)
        .sort();
    const goalImpact = Object.fromEntries(
      ['pass', 'completion', 'contact'].map((kind) => {
        const a = used.filter((e) => e.goal.kind === kind);
        return [
          kind,
          {
            considered: a.length,
            decisions: a.filter((e) => e.i !== e.neutral).length,
            multi: a.filter((e) => e.goal.route.length > 1).length,
            changedWinner: runs.filter(
              ({ r, b }) =>
                r.pass && !b.pass && r.events.some((e) => e.goal?.kind === kind && e.i !== e.neutral),
            ).length,
          },
        ];
      }),
    );
    result[arm] = {
      steps: events.length,
      wins: unique((g) => won(g, arm)),
      newGames: unique((g) => won(g, arm) && !won(g, 'reference')),
      lostGames: unique((g) => !won(g, arm) && won(g, 'reference')),
      passed: runs.filter((t) => t.r.pass).length,
      added: delta(true),
      lost: delta(false),
      decisions: decisions.length,
      modified: unique((g) => g.branches[arm].some((r, i) => path(r) !== path(g.branches.reference[i])))
        .length,
      goalImpact,
    };
  }
  return result;
}
const total = score(games),
  reserve = score(games.filter((g) => g.split !== 'development'));
const rows = games.map(({ code, split, branches }) => ({
  code,
  split,
  results: Object.fromEntries(
    Object.entries(branches).map(([arm, runs]) => [arm, runs.map((r) => ({ path: path(r), pass: r.pass }))]),
  ),
}));
publish('AN576.json', { total, reserve, rows });
for (const [k, v] of Object.entries(total))
  console.log(
    k,
    v.steps,
    v.wins.length,
    v.passed,
    v.added,
    v.lost,
    v.modified,
    v.decisions,
    v.newGames.join(','),
    v.lostGames.join(','),
  );
