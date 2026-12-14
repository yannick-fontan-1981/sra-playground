import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { isDeepStrictEqual as equal } from 'node:util';
import { createHash } from 'node:crypto';
const [previous, next] = process.argv.slice(2);
const read = (path) =>
  readFileSync(path, 'utf8')
    .replace(/^\uFEFF/, '')
    .trim();
function load(dir, id, sha) {
  const run = JSON.parse(read(dir + '/run.json'));
  assert.equal(run.id, id);
  assert.equal(run.head_sha, sha);
  const parts = readdirSync(dir)
    .filter((n) => n.startsWith('rs05b-'))
    .sort();
  assert.equal(parts.length, 27);
  const games = new Map();
  for (const p of parts) {
    assert.equal(read(dir + '/' + p + '/source.sha'), sha);
    for (const line of read(dir + '/' + p + '/strict.jsonl').split(/\r?\n/)) {
      const g = JSON.parse(line);
      assert.ok(!games.has(g.code));
      games.set(g.code, g);
    }
  }
  assert.equal(games.size, 111);
  return { games, run };
}
const before = load(previous, 49296268226, 'a767274b1c3a5fc8e2ac69048aaec5e600c77d4e');
const after = load(next, 49304076197, '01e10686576fec02dc67e301bb9cb80c97046866');
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const rows = [],
  counts = {};
for (const code of [...before.games.keys()].sort()) {
  const b = before.games.get(code),
    g = after.games.get(code);
  assert.equal(g.parallelWorkers, 1);
  assert.equal(g.target, b.target);
  const keys = [
    'effects',
    'series',
    'pathKinds',
    'decisions',
    'usage',
    'trace',
    'solverFamilies',
    'relations',
    'viability',
  ];
  const changed = keys.filter((k) => !equal(g[k], b[k]));
  const mismatch = b.levelStats
    .filter((l, i) => {
      const a = g.levelStats[i];
      return !a || l.prefixHash !== a.prefixHash || l.actions !== a.actions || !equal(l.budget, a.budget);
    })
    .map((l) => l.level);
  const x = g.experiment;
  const valid =
    g.reason === 'target_levels_completed' &&
    g.actions === g.authority &&
    g.effects?.length === g.actions &&
    g.trace === g.levelStats.at(-1)?.prefixHash &&
    x?.reuse?.policy === 'complete' &&
    g.levelStats.length === g.levels;
  const late = x?.cues.filter((c) => !c.source.includes(':revision:1:')) ?? [];
  rows.push({
    code,
    prior: b.levels,
    levels: g.levels,
    actions: g.actions,
    delta: g.actions - b.actions,
    valid,
    reason: g.reason,
    mismatch,
    changed,
    hash: hash(keys.map((k) => g[k])),
    prefix: g.trace,
    reuse: x?.reuse?.episodes.length,
    cues: x?.cues.length,
    late,
    roles: x?.start.retours.length,
    experiments: x?.episodes.length,
    attempts: x?.interrupted.length,
  });
  for (const [id, n] of Object.entries(g.relations?.counts ?? {})) {
    const acc = (counts[id] ??= {});
    for (const [k, v] of Object.entries(n)) acc[k] = (acc[k] ?? 0) + v;
  }
}
const jobs = JSON.parse(read(next + '/jobs.json')).jobs;
const replay = jobs
  .filter((j) => j.name.startsWith('SIC / '))
  .map((j) => j.steps.find((s) => s.name === 'Rejeu'));
assert.equal(replay.length, 27);
const seconds = (t) => Date.parse(t) / 1000;
const timing = {
  wall: Math.max(...jobs.map((j) => seconds(j.completed_at))) - seconds(after.run.created_at),
  workerSeconds: replay.reduce((n, s) => n + seconds(s.completed_at) - seconds(s.started_at), 0),
  peak: Math.max(
    ...replay.map(
      (s) => replay.filter((t) => t.started_at <= s.started_at && t.completed_at > s.started_at).length,
    ),
  ),
  jobs: jobs.length,
  failed: jobs.filter((j) => j.conclusion !== 'success').map((j) => j.name),
};
const total = (k) => rows.reduce((n, r) => n + (r[k] ?? 0), 0);
const select = (f) => rows.filter(f).map((x) => x.code);
const summary = {
  games: rows.length,
  levels: total('levels'),
  actions: total('actions'),
  delta: total('delta'),
  failures: select((x) => !x.valid),
  changed: select((x) => x.changed.length || x.mismatch.length),
  gains: select((x) => x.levels > x.prior),
  losses: select((x) => x.levels < x.prior),
  late: select((x) => x.late.length),
  reuse: total('reuse'),
  reuseGames: select((x) => x.reuse > 0),
  cues: total('cues'),
  roles: total('roles'),
  experiments: total('experiments'),
  attempts: total('attempts'),
};
console.log(JSON.stringify({ before: before.run, after: after.run, timing, summary, counts, rows }, null, 2));
