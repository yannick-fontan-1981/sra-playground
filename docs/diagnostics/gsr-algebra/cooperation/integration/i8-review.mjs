import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { isDeepStrictEqual as same } from 'node:util';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import { audit, compareRuns } from './i2-review.mjs';
import { routes } from './i3b-audit.mjs';
import catalog from './catalog.json' with { type: 'json' };
import plan from './i7-withdraw.json' with { type: 'json' };
const source = '57e17f004fe58b56903195cbe2eb2a2c1d1459d0',
  relaySource = '59089cc02a3b76fd2305f3682c984a4418ca97e4';
const [root, relay, out, partial] = process.argv.slice(2);
const index = new Map(),
  games = [],
  experiments = [],
  pairs = [],
  levels = [];
for (const [folder, pin] of [
  [root, source],
  [relay, relaySource],
]) {
  for (const f of readdirSync(folder, { recursive: true }).filter((f) => f.endsWith('.json'))) {
    const file = join(folder, f),
      m = JSON.parse(readFileSync(file));
    const label = pin === source ? m.arm : f.split(/[\\/]/).at(-2);
    assert.equal(m.source, pin);
    assert((pin === source ? ['active', 'observe'] : ['minus', 'reverse']).includes(label));
    const key = m.code + '/' + label;
    assert(!index.has(key));
    index.set(key, { file: file.slice(0, -5), removed: m.remove });
  }
}
function inspect(g, arm, remove) {
  const entry = index.get(g.code + '/' + arm);
  if (!entry) return;
  const run = load(
    entry.file,
    g,
    arm === 'observe' ? 'observe' : 'active',
    true,
    remove,
    remove ? relaySource : source,
  );
  const check = audit({ ...run, meta: { ...run.meta, arm: 'active' } });
  const evidence = routes(run);
  const r = run.r;
  assert.equal(r.actions, check.linked);
  const modules = new Set(),
    votes = [];
  let n = 0;
  for (const [kind, x, m] of run.events) {
    if (kind !== 'forecast' && kind !== 'revision') continue;
    for (const [name, count] of Object.entries(m.calls)) {
      const [module] = name.split('/');
      if (count > Number(!n && kind === 'forecast' && name === 'exact/ratio') * 2) modules.add(module);
    }
    if (kind === 'revision') {
      n++;
      if (x.choice.route) {
        assert.equal(!!x.choice.admission, arm !== 'observe');
        const v = evidence.votes.find((v) => v.n === n);
        assert(v);
        votes.push({ ...v, admission: x.choice.admission, family: x.family });
      }
    }
  }
  assert.equal(n, r.actions);
  let start = 0;
  const paths = r.levelStats.map((l, i) => {
    const actions = run.effects.slice(start, start + l.actions);
    start += l.actions;
    return { won: l.won, hash: run.starts[i][2], actions };
  });
  const blocks = run.events
    .filter((e) => e[0] === 'tail')
    .flatMap((e) => e[2])
    .filter((p) => p.withdrawn);
  const refs = new Set(blocks.map((p) => p.ref));
  let current;
  for (const [kind, x] of run.events) {
    if (kind === 'level') current = paths[x - 1];
    if (kind === 'revision' && refs.has(x.source)) current.intercepted = true;
  }
  if (remove) {
    assert(!run.effects.some((e) => e[3] === remove), g.code + ' banned family played');
    assert(blocks.every((p) => p.family === remove));
  }
  return {
    run,
    paths,
    check,
    modules,
    public: {
      credits: r.levels,
      visited: paths.length,
      actions: n,
      reason: r.reason,
      ms: r.levelStats.reduce((s, l) => s + l.ms, 0),
      hashes: run.meta.hashes,
      trace: r.trace,
      ...(remove
        ? { remove, blocks: blocks.length }
        : { probes: evidence.probes, votes, counts: evidence.counts }),
    },
  };
}
const primary = [],
  withdrawals = [];
const controlled = [['game', 'level', 'active', 'reference', 'active_actions', 'reference_actions']];
for (const g of catalog) {
  const code = g.code;
  const a = inspect(g, 'active'),
    ref = inspect(g, 'observe');
  if (a && ref) {
    const delta = compareRuns(ref.run, a.run, a.check);
    assert(delta.comparable, code);
    const at = delta.changed && a.public.votes.find((v) => !v.fallback && v.n <= delta.changed);
    if (delta.changed) assert(at, code + ' unexplained change');
    for (const v of a.public.votes)
      experiments.push({
        code,
        ...v,
        priorFamily: v.n <= delta.common || v.n === delta.changed ? ref.run.effects[v.n - 1]?.[3] : undefined,
        prior: v.n <= delta.common || v.n === delta.changed ? ref.check.lines[v.n - 1]?.[7] : undefined,
      });
    games.push({
      code,
      levels: g.levels,
      modules: [...a.modules].sort(),
      active: a.public,
      reference: ref.public,
      firstChanged: delta.changed,
      initialPair: delta.changed
        ? [ref.check.lines[delta.changed - 1]?.[7], a.check.lines[delta.changed - 1]?.[7]]
        : undefined,
      common: delta.common,
      delta: delta.delta,
      timed: delta.timed,
      caused: !!at,
      direct: !!at && at.n === delta.changed,
    });
    primary.push(code);
    for (let i = 0; i < g.levels; i++) {
      const row = (t) => (t ? (t.won ? 'won' : 'open') : 'unreached');
      controlled.push([
        code,
        i + 1,
        row(a.paths[i]),
        row(ref.paths[i]),
        a.paths[i]?.actions.length,
        ref.paths[i]?.actions.length,
      ]);
    }
  }
  const [first, known] = plan[code];
  const m = inspect(g, 'minus', first);
  if (!m) continue;
  const replacement = m.paths.filter((p) => p.won).flatMap((p) => p.actions.map((e) => e[3]));
  const second = replacement.find((f) => !known.includes(f)) ?? replacement[0];
  const reverse = second && inspect(g, 'reverse', second);
  if (second && !reverse) continue;
  assert(!second || first !== second);
  withdrawals.push({ code, without: m.public, reverse: reverse?.public });
  if (!reverse) continue;
  for (let i = 0; i < Math.min(m.public.credits, reverse.public.credits); i++) {
    const p = m.paths[i],
      q = reverse.paths[i];
    const left = new Set(p.actions.map((e) => e[3])),
      right = new Set(q.actions.map((e) => e[3]));
    const comparable = p.hash === q.hash && p.actions[0]?.[4] === q.actions[0]?.[4];
    const crossed = left.has(second) && right.has(first);
    const bothBlocked = !!(p.intercepted && q.intercepted);
    let j = 0;
    while (j < Math.min(p.actions.length, q.actions.length) && same(p.actions[j][1], q.actions[j][1])) j++;
    const divergence =
      j < Math.min(p.actions.length, q.actions.length) && p.actions[j][4] === q.actions[j][4];
    const distinct = comparable && crossed && bothBlocked && divergence;
    const record = {
      code,
      level: i + 1,
      first,
      second,
      comparable,
      crossed,
      bothBlocked,
      distinct,
      common: j,
      cost: [p.actions.length, q.actions.length],
      shared: [...left].filter((x) => right.has(x)),
    };
    if (divergence) record.actions = [p.actions[j][1], q.actions[j][1]];
    pairs.push(record);
    if (distinct) levels.push([code, i + 1, first, second, ...record.cost, j + 1, record.shared.join('|')]);
  }
}
const sum = (rows, f) => rows.reduce((s, g) => s + Number(f(g)), 0);
const armStats = (rows) =>
  Object.fromEntries(['actions', 'credits', 'visited', 'ms'].map((k) => [k, sum(rows, (r) => r[k])]));
const summary = {
  games: games.length,
  modules: new Set(games.flatMap((g) => g.modules)).size,
  levels: controlled.length - 1,
  active: armStats(games.map((g) => g.active)),
  reference: armStats(games.map((g) => g.reference)),
  completed: sum(games, (g) => g.active.credits === g.levels),
  changes: games.filter((g) => g.firstChanged).map((g) => g.code),
  credited: games.filter((g) => g.delta).map((g) => [g.code, g.delta, g.timed]),
  votes: experiments.length,
  eligible: sum(games, (g) => g.active.probes),
  issued: sum(experiments, (v) => v.peer === v.issued && !v.fallback),
  withdrawals: withdrawals.length,
  reverse: sum(withdrawals, (w) => !!w.reverse),
  runs: index.size,
  withdrawalMetrics: armStats(withdrawals.flatMap((w) => [w.without, ...(w.reverse ? [w.reverse] : [])])),
  jointlyWon: pairs.length,
  distinct: levels.length,
  alternativeGames: new Set(levels.map((row) => row[0])).size,
};
console.log(summary);
if (!partial) {
  assert.equal(primary.length, 137);
  assert.equal(summary.levels, 923);
  assert.equal(withdrawals.length, 137);
  assert.equal(index.size, 3 * 137 + summary.reverse);
}
writeFileSync(
  out + '.json',
  JSON.stringify({ source, relaySource, summary, games, experiments, withdrawals, pairs }, null, 2) + '\n',
);
const csv = (name, rows) =>
  writeFileSync(out + name + '.csv', rows.map((r) => r.join(',')).join('\n') + '\n');
csv('-levels', controlled);
csv('-alternatives', [
  ['game', 'level', 'withdrawn_A', 'withdrawn_B', 'without_A', 'without_B', 'divergence', 'shared'],
  ...levels,
]);
csv('', [
  [
    'game',
    'target',
    'credits',
    'reference',
    'actions',
    'probes',
    'votes',
    'first_change',
    'timed',
    'double_solutions',
  ],
  ...games.map((g) => [
    g.code,
    g.levels,
    g.active.credits,
    g.reference.credits,
    g.active.actions,
    g.active.probes,
    g.active.votes.length,
    g.firstChanged,
    g.timed,
    levels.filter((row) => row[0] === g.code).length,
  ]),
]);
