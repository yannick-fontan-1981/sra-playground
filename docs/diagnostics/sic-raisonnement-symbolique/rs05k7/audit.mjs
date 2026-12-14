import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual as equal } from 'node:util';
import { createHash } from 'node:crypto';
const local = (name) => new URL(name, import.meta.url);
const read = (f) =>
  readFileSync(f, 'utf8')
    .replace(/^\uFEFF/, '')
    .trim();
const [oldDir, newDir, jobsFile, runFile] = process.argv.slice(2);
const { summary, rows } = JSON.parse(read(local('results.json')));
const load = (dir, sha) => {
  const parts = readdirSync(dir)
    .filter((x) => x.startsWith('rs05b-'))
    .sort();
  assert.equal(parts.length, 27);
  const games = new Map();
  for (const part of parts) {
    assert.equal(read(join(dir, part, 'source.sha')), sha);
    for (const line of read(join(dir, part, 'strict.jsonl')).split(/\r?\n/)) {
      const g = JSON.parse(line);
      assert.ok(!games.has(g.code));
      assert.equal(g.actions, g.authority);
      assert.equal(g.effects.length, g.actions);
      assert.equal(g.trace, g.levelStats.at(-1).prefixHash);
      games.set(g.code, g);
    }
  }
  assert.equal(games.size, 111);
  return games;
};
const base = load(oldDir, summary.base),
  next = load(newDir, summary.sha);
const hash = (g) =>
  createHash('sha256')
    .update(
      JSON.stringify([
        g.effects,
        g.series,
        g.pathKinds,
        g.decisions,
        g.usage,
        g.levelStats.map((l) => [l.level, l.actions, l.prefixHash]),
      ]),
    )
    .digest('hex');
const previous = JSON.parse(read(local('../rs05k/report.json'))).games;
const receipts = rows.map((r) => {
  const b = base.get(r.code),
    g = next.get(r.code);
  assert.equal(g.trace, r.trace);
  assert.equal(g.actions, r.actions);
  assert.equal(b.actions, r.base);
  const reference = previous.find((x) => x.code === r.code);
  assert.equal(reference.trace, b.trace);
  assert.deepEqual(reference.relations, b.relations);
  assert.deepEqual(g.relations.counts, r.counts);
  assert.deepEqual(g.relations.coverage.counts, r.coverage);
  assert.deepEqual(g.viability.audit, r.searches);
  assert.equal(equal(g.relations.receipts, b.relations.receipts), r.sameDecisions);
  assert.deepEqual(
    g.levelStats.map((l) => l.actions),
    r.perLevel,
  );
  assert.equal(g.levelStats.length, b.levelStats.length);
  const badLevels = g.levelStats
    .filter(
      (l, i) =>
        l.prefixHash !== b.levelStats[i].prefixHash ||
        l.actions !== b.levelStats[i].actions ||
        !equal(l.budget, b.levelStats[i].budget),
    )
    .map((l) => l.level);
  const changed = ['effects', 'series', 'pathKinds', 'decisions', 'usage'].filter((k) => !equal(b[k], g[k]));
  return { code: r.code, old: hash(b), next: hash(g), badLevels, changed };
});
const jobs = JSON.parse(read(jobsFile)).jobs,
  run = JSON.parse(read(runFile));
assert.equal(run.id, 49213394541);
assert.equal(run.head_sha, summary.sha);
assert.equal(run.conclusion, 'success');
assert.equal(jobs.length, 29);
assert.ok(jobs.every((j) => j.conclusion === 'success'));
const batches = jobs.filter((j) => j.name.startsWith('SIC / '));
assert.equal(batches.length, 27);
const replay = batches.map((j) => j.steps.find((s) => s.name === 'Rejeu'));
const times = (xs) => {
  const stamps = xs.map((s) => [Date.parse(s.started_at), Date.parse(s.completed_at)]);
  for (const [a, b] of stamps) assert.ok(b > a);
  return {
    peak: Math.max(...stamps.map(([t]) => stamps.filter(([a, b]) => a <= t && t < b).length)),
    seconds: stamps.reduce((n, [a, b]) => n + (b - a) / 1000, 0),
  };
};
const timings = {
  run: run.id,
  from: run.created_at,
  to: jobs
    .map((j) => j.completed_at)
    .sort()
    .at(-1),
  batches: times(batches),
  replay: times(replay),
};
timings.wallSeconds = (Date.parse(timings.to) - Date.parse(timings.from)) / 1000;
const diffs = receipts
  .filter((r) => r.changed.length || r.badLevels.length || r.old !== r.next)
  .map((r) => r.code);
console.log({ timings, diffs });
writeFileSync(local('audit.json'), JSON.stringify({ timings, diffs, receipts }, null, 2) + '\n');
