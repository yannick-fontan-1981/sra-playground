import assert from 'node:assert/strict';
import { hash } from './an313-receipts.mjs';
import { unpack } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { induce, duration } from '../../../../../src/gsa/functional-relay.mjs';
const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
const count = (rows, fn) => rows.filter(fn).length;
const sum = (rows, fn) => rows.reduce((s, r) => s + fn(r), 0);
const sig = (runs) => hash(runs.map((t) => t.events.map((e) => [e.i, e.after, e.pass])));
const visible = cat(638),
  sources = cat(640),
  games = read('AN313.json').games;
const programs = sources.flatMap((s) => s.programs),
  trials = programs.flatMap((p) => p.trials);
const facts = trials.map((t) => t.result).filter(Boolean);
assert.equal(new Set(visible.map((s) => s.idx)).size, 102);
for (const s of [...visible, ...sources]) {
  assert.equal(games[s.idx].split, 'development');
  assert.equal(games[s.idx].fold, s.fold);
}
const library = induce(sources, null);
const discovery = {
  worlds: visible.length,
  calls: sum(visible, (s) => s.calls),
  examples: programs.length,
  prior: sum(visible, (s) => s.prior),
  winningWorlds: sources.length,
  experiments: trials.length,
  cost: sum(sources, (s) => s.calls),
  complete: facts.length,
  necessary: count(facts, (f) => f.necessary),
  chains: count(facts, (f) => f.chain),
  nonterminal: count(facts, (f) => f.chain && !f.terminal),
  distinctPaths: count(programs, (p) => p.trials.some((t) => t.result?.chain)),
  clocks: library.clocks,
  returnExamples: library.returns.length,
};
const series = [false, true].map((alt) => {
  const rows = cat(alt ? 645 : 644),
    fixed = cat(alt ? '646-alt' : 646),
    old = cat(alt ? 635 : 634),
    cycle = cat(alt ? '636-alt' : '636-local'),
    menus = cat(alt ? 623 : 622);
  const replay = read('AN647' + (alt ? '-alt' : '') + '.json');
  assert.equal(replay.digest, hash(rows));
  assert.equal(replay.games, 137);
  assert.deepEqual(rows.map((g) => g.code).sort(), games.map((g) => g.code).sort());
  const experiments = rows.map((g, j) => {
    const b = g.branches,
      base = b.prior;
    for (const r of [fixed[j], old[j], cycle[j], menus[j]]) assert.equal(r.code, g.code);
    const free = cycle[j],
      a = free.plan && menus[j].commands[free.plan.a].id,
      c = free.plan && menus[j].commands[free.plan.b].id;
    assert.equal(sig(base), sig(old[j].branches.phase));
    assert.deepEqual(g.plan.geometry, fixed[j].geometry);
    assert.ok(g.plan.clocks.every((x) => x.fold !== g.fold));
    if (g.plan.route) assert.notEqual(g.plan.route.source, g.fold);
    const variants = {
      ...b,
      local: old[j].branches.local,
      cycle: free.branches.cycle,
      typed: a > 4 && a !== 6 && c <= 4 ? free.branches.cycle : free.branches.local,
    };
    for (const [k, r] of Object.entries(fixed[j].branches)) variants['fixed' + k] = r;
    // Source-free post-hoc comparator. Select using only the two paid attempts.
    // In every case that would invoke the old phase learner a local
    // cycle proposal already exists. Otherwise fixed3 has no prior transfer.
    if (!free.plan) assert.equal(g.phase, null);
    variants.noSources = free.plan ? free.branches.cycle : variants.fixed3;
    for (const r of Object.values(variants)) {
      assert.ok(r.length <= 3 && r.every((t) => t.events.length <= 8));
      assert.equal(sig(r.slice(0, 2)), sig(base.slice(0, 2)));
    }
    if (g.plan.geometry && !g.plan.route) {
      const d = duration(g.plan.clocks);
      assert.equal(sig(b.analogy), sig(fixed[j].branches[d]));
    }
    return { code: g.code, split: g.split, variants };
  });
  const stats = {};
  const wins = (k) => experiments.filter((g) => g.variants[k].at(-1).pass).map((g) => g.code);
  const prior = wins('prior');
  for (const k of Object.keys(experiments[0].variants)) {
    const won = wins(k);
    stats[k] = {
      won,
      held: count(experiments, (g) => g.split !== 'development' && won.includes(g.code)),
      changed: count(experiments, (g) => sig(g.variants[k]) !== sig(g.variants.prior)),
      calls: sum(experiments, (g) => sum(g.variants[k], (t) => t.events.length)),
      gained: won.filter((c) => !prior.includes(c)),
      lost: prior.filter((c) => !won.includes(c)),
    };
  }
  const primary = ['local', 'cycle', 'typed', 'prior', 'single', 'spatial', 'wrong'];
  const extra = Object.keys(stats).filter((k) => k.startsWith('fixed'));
  const unique = (arms) =>
    stats.analogy.gained.filter((code) => arms.every((k) => !stats[k].won.includes(code)));
  const edge = rows.filter((g) => g.plan.route),
    timed = rows.filter((g) => g.plan.geometry && !g.plan.route);
  const last = (g) => g.branches.analogy.at(-1).events;
  const checks = replay.checks.map((t) => ({
    code: t.code,
    calls: t.calls,
    removed: t.removals,
    necessary: count(t.trials, (x) => x.result?.necessary),
    chains: count(t.trials, (x) => x.result?.chain),
    pairs: t.trials.length,
    omittedWins: count(t.omissions, (x) => x.pass),
    finishes: t.doses.flatMap((x) => x.outcomes.flatMap((pass, i) => (pass ? [[x.k, i]] : []))),
  }));
  return {
    games: rows.length,
    reserve: count(rows, (g) => g.split !== 'development'),
    stats,
    returns: edge.map((g) => g.code),
    returnExecuted: count(edge, (g) => last(g)[g.plan.route.path.length - 1]?.instruction?.kind === 'return'),
    timed: timed.length,
    switchExecuted: count(timed, (g) => last(g).some((e) => e.instruction?.kind === 'switch' && e.forced)),
    doses: [...new Set(timed.map((g) => duration(g.plan.clocks)))],
    primaryOnly: unique(primary),
    afterFixed: unique(primary.concat(extra)),
    paths: replay.wins.length,
    checks,
  };
});
const result = { discovery, series };
publish('AN648.json', result);
export default result;
