import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { arms } from '../../../../../src/gsa/finish-policy.mjs';
const cat = (n) => [0, 1, 2].flatMap((j) => unpack(n + '-' + j));
const count = (a, f) => a.filter(f).length;
const prior = cat('AN576-protected'),
  fixed = cat('AN597'),
  fresh = cat('AN598');
const games = prior.map((g) => g.code);
assert.equal(games.length, 137);
assert.equal(new Set(games).size, 137);
const pass = (rs) => rs.some((r) => r.pass);
const witness = prior.map((g) => g.branches.protected);
assert.equal(count(witness, pass), 9);
assert.equal(
  count(witness.flat(), (r) => r.pass),
  19,
);
const replay = read('AN600-replay.json');
const checks = replay.checks;
const cal = unpack('AN505');
const routes = new Set();
for (const c of checks) {
  assert.ok(c.completed > 0);
  const cmds = cal.find((g) => g.code === c.code).commands;
  const path = c.commands.map((x) => cmds.findIndex((k) => JSON.stringify(k) === JSON.stringify(x)));
  for (const r of c.trials) routes.add(JSON.stringify([c.code, r.prefix, r.arm, r.trial, path]));
}
function campaign(data, n) {
  assert.deepEqual(
    data.map((g) => g.code),
    games,
  );
  assert.equal(
    count(data, (g) => g.split !== 'development'),
    35,
  );
  return Object.fromEntries(
    arms.map((arm) => {
      const wins = [],
        added = [],
        lost = [];
      let trials = 0,
        reserve = 0,
        calls = 0,
        revised = 0,
        decisions = 0;
      for (const [j, g] of data.entries()) {
        const a = g.branches[arm],
          w = witness[j];
        assert.equal(a.length, 3);
        assert.deepEqual(a.slice(0, 2), w.slice(0, 2));
        assert.equal(g.solved, pass(w.slice(0, 2)));
        if (g.solved) assert.deepEqual(a, w);
        const first = a[2].events[0].i;
        assert.equal(first, g.first);
        if (n === 597) assert.equal(first, w[2].events[0].i);
        for (const [p, r] of a.entries()) {
          calls += r.events.length;
          assert.ok(r.events.length <= 8);
          assert.equal(
            r.pass,
            r.events.some((e) => e.pass),
          );
          if (!r.pass) continue;
          trials++;
          const key = JSON.stringify([g.code, 'AN' + n + '-', arm, p + 1, r.events.map((e) => e.i)]);
          assert.ok(routes.delete(key), 'unmatched native success');
        }
        if (pass(a)) {
          wins.push(g.code);
          if (g.split !== 'development') reserve++;
        }
        if (pass(a) && !pass(w)) added.push(g.code);
        if (!pass(a) && pass(w)) lost.push(g.code);
        for (const { evidence: e } of a[2].events)
          if (e) {
            decisions++;
            if (e.p.some((p, i) => p < e.fixed[i])) revised++;
          }
      }
      return [arm, { games: wins.length, trials, reserve, calls, added, lost, decisions, revised }];
    }),
  );
}
const campaigns = {
  fixed: campaign(fixed, 597),
  newOpening: campaign(fresh, 598),
  different: count(fresh, (g, j) => g.first !== fixed[j].first),
};
assert.equal(routes.size, 0);
const local = cat('AN592'),
  contrast = cat('AN599'),
  edits = cat('AN599-edits'),
  extended = cat('AN600-time');
const sum = (a, f) => a.reduce((s, t) => s + f(t), 0);
const probes = local.flatMap((g) => g.probes);
const score = (a, pred) => ({
  n: a.length,
  states: new Set(a.map((t) => t.state)).size,
  hits: count(a, (t) => pred(t) && t.pass),
  falseAlerts: count(a, (t) => pred(t) && !t.pass),
  miss: count(a, (t) => !pred(t) && t.pass),
});
const sample = contrast.flatMap((g) => g.examples);
const rules = {
  raw: sum(local, (g) => g.raw.length),
  calibrated: sum(local, (g) => g.rules.length),
  probes: probes.length,
  disputes: count(probes, (t) => t.disagree),
  survive: sum(local, (g) => g.remaining.length),
  revised: sum(local, (g) => g.revised.length),
  tests: sample.length,
  newStates: count(sample, (t) => t.fresh),
  newPass: count(sample, (t) => t.fresh && t.pass),
};
const review = extended.map((g) => {
  const t = g.results.flatMap((r) => r.tests);
  return {
    code: g.code,
    rules: g.results.map((r) => [r.i, r.need]),
    initial: score(
      t.filter((e) => e.prior.time != null),
      (e) => e.prior.time,
    ),
    revised: score(t, (e) => e.prediction),
    fresh: score(
      t.filter((e) => e.fresh),
      (e) => e.prediction,
    ),
  };
});
const last = edits.flatMap((r) => r.effects.at(-1).tests);
const controls = {
  paths: edits.length,
  alternateFinishes: last.length,
  pass: count(last, (t) => t.pass),
  removable: count(edits, (r) => r.effects.at(-1).without),
};
const diagnostics = [local, contrast, edits, extended].map((x) => sum(x, (g) => g.calls));
const extra = unpack('AN600-check');
const challenge = extra.map(({ code, commands, examples: t }) => ({
  code,
  commands,
  earlier: score(
    t.filter((e) => e.initial.time != null),
    (e) => e.initial.time,
  ),
  revised: score(t, (e) => e.prediction),
  fresh: score(
    t.filter((e) => e.fresh),
    (e) => e.prediction,
  ),
}));
diagnostics.push(sum(extra, (g) => g.calls));
publish('AN600.json', { challenge, campaigns, rules, review, controls, diagnostics, replay: replay.stats });
console.log(JSON.stringify(rules));
console.log(JSON.stringify(controls));
