// Reconcile every command and the actual composition invocations, independently from the registry.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import { audit, compareRuns } from './i2-review.mjs';
import catalog from './catalog.json' with { type: 'json' };

import { routes, sha } from './i3b-audit.mjs';
const routing = process.env.GSA_REVIEW_ROUTING === '1';
const source = routing ? sha : 'c976851d6a8d67ac48874fb899bdb434ac90baef';
const arms = routing ? ['active', 'base', 'observe'] : ['active', 'base', 'observe', 'off'];
const add = (o, k, n = 1) => (o[k] = (o[k] ?? 0) + n);
const totals = () => ({ actions: 0, linked: 0, credits: 0, visited: 0, ms: 0, timed: 0, offers: 0 });
const [root, out, watch] = process.argv.slice(2);
const files = new Map(),
  missing = [],
  games = [],
  errors = [];
const modules = Object.fromEntries(
  readdirSync('src/sic/algebra')
    .filter((f) => f.endsWith('.ts'))
    .sort()
    .map((f) => [f.slice(0, -3), { calls: 0, games: 0 }]),
);
const groups = {},
  stages = {},
  families = {},
  controls = Object.fromEntries(arms.map((k) => [k, totals()]));
for (const file of readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.json'))) {
  const path = join(root, file),
    m = JSON.parse(readFileSync(path));
  assert(arms.includes(m.arm) && catalog.some((g) => g.code === m.code));
  const name = m.code + '/' + m.arm;
  assert(!files.has(name));
  files.set(name, path.slice(0, -5));
}
function inspect(run) {
  const { arm } = run.meta;
  // I3B keeps I3 active across all arms. Only the router changes.
  const check = audit(routing || arm === 'base' ? { ...run, meta: { ...run.meta, arm: 'active' } } : run);
  const composed = routing || arm === 'active' || arm === 'observe';
  const counts = {},
    ops = {},
    perLevel = {};
  let i = 0;
  for (const [kind, x, m] of run.events) {
    if (kind !== 'forecast' && kind !== 'revision') continue;
    if (kind === 'forecast' && i === 0) assert(m.calls['exact/ratio'] >= 2);
    const ids = m.stages.map(([id, ok]) => {
      assert(ok, id);
      return id;
    });
    for (const id of ids) add(counts, id);
    for (const [fn, n] of Object.entries(m.calls)) {
      const mod = fn.split('/')[0];
      assert(Object.hasOwn(modules, mod) && Number.isSafeInteger(n) && n > 0);
      // exact.ts initializes zero and one on import. Neither is a decision.
      const calls = n - Number(fn === 'exact/ratio' && i === 0 && kind === 'forecast') * 2;
      assert(calls >= 0);
      if (calls) add(ops, mod, calls);
    }
    if (!composed) assert.deepEqual(ids, []);
    if (kind === 'forecast') {
      assert(m.calls['alternatives/forecastAlternatives']);
      if (composed) {
        assert(ids.includes('L01'));
        if (x.score === 3) assert(ids.includes('E04') && x.prior);
        if (x.choice.score === 3) assert(ids.includes('E04') && x.choice.expected === 'change');
        if (x.choice.status === 'contrast') assert(ids.includes('E03') && m.calls['inference/witnesses']);
        if (ids.includes('E04')) assert(m.calls['inference/quantify']);
      }
    } else {
      const level = check.lines[i++][1];
      if (composed) {
        assert.deepEqual(ids, ['V02', 'D02', 'G02', 'F02', 'V07']);
        for (const name of [
          'alternatives/reviewAlternatives',
          'relations/row',
          'relations/select',
          'relations/project',
        ])
          assert(m.calls[name], name);
        add(perLevel, level);
      }
    }
  }
  assert.equal(i, check.linked);
  return { check, counts, ops, perLevel, route: routing ? routes(run) : undefined };
}
const levels = [
  [
    'game',
    'level',
    'status',
    'actions',
    'cycles',
    ...(routing ? ['I3', 'shadow'] : ['I2', 'observe', 'off']),
  ],
];
for (const g of catalog) {
  const runs = {},
    results = {},
    armsData = {};
  for (const arm of arms) {
    const key = g.code + '/' + arm;
    if (!files.has(key)) {
      missing.push(key);
      continue;
    }
    try {
      const v = load(files.get(key), g, arm, true, undefined, source);
      const t = inspect(v);
      const { r } = v;
      armsData[arm] = {
        actions: r.actions,
        linked: t.check.linked,
        credits: r.levels,
        visited: r.levelStats.length,
        ms: r.levelStats.reduce((s, l) => s + l.ms, 0),
        timed: Number(r.reason.includes('time')),
        offers: t.check.experiments.length,
        reason: r.reason,
        trace: r.trace,
        hashes: v.meta.hashes,
      };
      results[arm] = t;
      runs[arm] = v;
    } catch (e) {
      errors.push({ key, why: e.message.slice(0, 110), at: e.stack.split('at ')[1]?.slice(-55) });
    }
  }
  if (!arms.every((a) => runs[a])) continue;
  const a = results.active;
  for (const k of arms) {
    assert.deepEqual(runs[k].meta.budgets, runs.active.meta.budgets);
    assert.equal(runs[k].meta.version, runs.active.meta.version);
    for (const metric of Object.keys(controls[k])) add(controls[k], metric, armsData[k][metric]);
  }
  for (const [k, n] of Object.entries(a.ops)) {
    add(modules[k], 'calls', n);
    add(modules[k], 'games');
  }
  for (const [k, n] of Object.entries(a.counts)) {
    const t = (stages[k] ??= { games: 0, calls: 0 });
    add(t, 'games');
    add(t, 'calls', n);
  }
  for (const [k, n] of Object.entries(a.check.families)) add(families, k, n);
  for (let i = 0; i < g.levels; i++) {
    const l = runs.active.r.levelStats[i],
      closed = a.perLevel[i + 1] ?? 0;
    assert.equal(closed, l?.actions ?? 0);
    levels.push([
      g.code,
      i + 1,
      !l ? 'unreached' : l.won ? 'credit' : runs.active.r.reason,
      l?.actions,
      l ? closed : null,
      ...arms.slice(1).map((k) => runs[k].r.levelStats[i]?.won),
    ]);
  }
  const contrasts = {};
  for (const [k, ref, act] of [
    ['increment', 'base', 'active'],
    ['intervention', 'observe', 'active'],
    ...(routing
      ? [['control', 'base', 'observe']]
      : [
          ['control', 'off', 'observe'],
          ['total', 'off', 'active'],
        ]),
  ]) {
    const c = compareRuns(runs[ref], runs[act], results[act].check);
    assert(c.comparable, g.code + ' ' + k);
    if (c.changed) assert(k !== 'control' && c.attributed, g.code + ' ' + k);
    if (routing) {
      const vote = results[act].route.votes.find((v) => !v.fallback && c.changed && v.n <= c.changed);
      c.attributed = !!(c.changed && k !== 'control' && vote);
      c.direct = !!(c.attributed && vote.n === c.changed);
      c.firstVote = vote?.n ?? null;
      if (c.changed) assert(c.attributed, g.code + ' no earlier routed intervention');
    }
    contrasts[k] = c;
  }
  const group = (groups[g.group] ??= {});
  for (const [k, n] of Object.entries({
    games: 1,
    levels: g.levels,
    visited: armsData.active.visited,
    actions: armsData.active.actions,
    cycles: a.check.linked,
    credits: armsData.active.credits,
  }))
    add(group, k, n);
  const prefix = contrasts.increment.common;
  const before = results.base.check;
  const originalByStep = new Map(before.experiments.map((e) => [e.n, e]));
  const scores = a.check.experiments
    .filter((e) => e.n <= prefix && originalByStep.has(e.n))
    .flatMap((e) => {
      const old = originalByStep.get(e.n);
      return old.score === e.score && old.peer === e.peer
        ? []
        : [
            {
              n: e.n,
              level: e.level,
              previous: old.score,
              score: e.score,
              oldPeer: old.peer,
              peer: e.peer,
              issued: e.issued,
            },
          ];
    });
  games.push({
    code: g.code,
    levels: g.levels,
    ...armsData,
    stages: a.counts,
    ...(routing ? { route: a.route, shadowVotes: results.observe.route.votes } : {}),
    pending: !!a.check.pending,
    scores,
    changedScores: a.check.lines.slice(0, prefix).filter((row, n) => row[9] !== before.lines[n][9]).length,
    reinforced: a.check.lines.filter((row) => row[9] === 3).length,
    reinforcedOffers: a.check.experiments.filter((e) => e.score === 3).length,
    modules: a.ops,
    contrasts,
  });
}
const select = (f) => games.filter(f).map((g) => g.code);
const summary = {
  source,
  games: games.length,
  receipts: files.size,
  levels: levels.length - 1,
  modules: Object.values(modules).filter((m) => m.games).length,
  families: Object.keys(families).length,
  increment: select((g) => g.contrasts.increment.changed),
  intervention: select((g) => g.contrasts.intervention.changed),
  modifiedPeers: select((g) => g.scores.some((e) => e.peer !== e.oldPeer)),
  modifiedProposals: games.reduce((s, g) => s + g.scores.length, 0),
  changedScores: games.reduce((s, g) => s + g.changedScores, 0),
  reinforcedOffers: select((g) => g.reinforcedOffers > 0),
  reinforced: games.reduce((n, g) => n + g.reinforced, 0),
  pending: select((g) => g.pending),
  creditChanges: select((g) => arms.some((k) => g[k].credits !== g.active.credits)),
  ...(routing
    ? {
        probes: games.reduce((n, g) => n + g.route.probes, 0),
        votes: games.reduce((n, g) => n + g.route.votes.length, 0),
        restored: select((g) => g.route.votes.some((v) => v.restored)),
        voted: select((g) => g.route.votes.length),
        issued: select((g) => g.route.votes.some((v) => !v.fallback && v.peer === v.issued)),
        direct: select((g) => g.contrasts.increment.direct && g.contrasts.intervention.direct),
        gains: select((g) =>
          ['increment', 'intervention'].every(
            (k) => g.contrasts[k].attributed && !g.contrasts[k].timed && g.contrasts[k].delta > 0,
          ),
        ),
        routed: Object.fromEntries(
          [...new Set(games.flatMap((g) => Object.keys(g.route.counts)))].sort().map((id) => [
            id,
            {
              games: games.filter((g) => g.route.counts[id]).length,
              calls: games.reduce((s, g) => s + (g.route.counts[id] ?? 0), 0),
            },
          ]),
        ),
      }
    : {}),
  missing: missing.length,
  errors: errors.length,
};
console.log({ summary, stages, controls, issues: errors.slice(0, 2) });
if (!watch) {
  assert.equal(summary.games, 137);
  assert.equal(summary.receipts, routing ? 411 : 548);
  assert.equal(summary.levels, 923);
  assert.deepEqual(errors, []);
  assert.deepEqual(missing, []);
  for (const k of ['L01', 'V02', 'D02', 'G02', 'F02', 'V07']) assert.equal(stages[k].games, 137);
  for (const k of ['active', 'observe', 'base']) assert.equal(controls[k].actions, controls[k].linked);
  if (!routing) assert.equal(controls.off.linked, 0);
}
writeFileSync(
  out + '.json',
  JSON.stringify({ summary, controls, groups, stages, modules, families, errors, missing, games }, null, 2) +
    '\n',
);
const csv = (suffix, data) =>
  writeFileSync(out + suffix + '.csv', data.map((row) => row.join(',')).join('\n') + '\n');
csv('-levels', levels);
csv('', [
  [
    'game',
    'levels',
    'visited',
    'active',
    ...(routing ? ['I3', 'shadow'] : ['I2', 'observe', 'off']),
    'commands',
    'cycles',
    'modules',
    'offers',
    'changed_scores_vs_' + (routing ? 'I3' : 'I2'),
    'first_delta_' + (routing ? 'I3' : 'I2'),
    'first_delta_observe',
    ...(routing ? ['routed_steps', 'probes', 'votes', 'direct'] : []),
    'stop',
  ],
  ...games.map((g) => [
    g.code,
    g.levels,
    g.active.visited,
    ...arms.map((k) => g[k].credits),
    g.active.actions,
    g.active.linked,
    Object.keys(g.modules).length,
    g.active.offers,
    g.changedScores,
    g.contrasts.increment.changed,
    g.contrasts.intervention.changed,
    ...(routing
      ? [
          Object.keys(g.route.counts).length,
          g.route.probes,
          g.route.votes.length,
          g.contrasts.increment.direct,
        ]
      : []),
    g.active.reason,
  ]),
]);
