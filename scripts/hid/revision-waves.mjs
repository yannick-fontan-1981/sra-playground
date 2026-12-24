// Replay-free comparison of every successful iteration. Rejected or
// incomplete runs are never counted as defeats in the catalogue.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const [folder, out, latest = 'docs/hid/HID-13/results.json', extension] = process.argv.slice(2);
const read = (p) => JSON.parse(readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const digest = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const { games, summary } = read(latest),
  index = new Map(games.map((g) => [g.code, g]));
const priority = games.filter((g) => g.priority),
  blocked = games.filter((g) => g.blocked && !g.priority);
const ids = [51440087845, 51442715832, 51445345627, 51453386625, 51456108910, 51460786369];
const prior = new Map(games.map((g) => [g.code, g.runs.base]));
const waves = [];
function wave(url, source, measurements, extra = {}) {
  assert.equal(measurements.size, games.length);
  let levels = 0,
    complete = 0,
    steps = 0,
    zero = 0,
    untouched = 0;
  const changes = [];
  for (const { code, levels: max } of games) {
    const { won, steps: n, hash } = measurements.get(code);
    levels += won;
    steps += n;
    if (won === max) complete++;
    if (!won) zero++;
    const before = prior.get(code);
    if (before.hash === hash) {
      assert.equal(before.won, won);
      untouched++;
    } else changes.push({ code, previous: before.won, won, max, steps: n, delta: won - before.won });
    prior.set(code, { won, steps: n, hash });
  }
  waves.push({ url, source, levels, complete, zero, steps, untouched, changes, ...extra });
}
for (const id of ids) {
  const root = join(folder, 'revision-' + id);
  const run = read(join(root, 'run.json')),
    jobs = read(join(root, 'jobs.json'));
  assert.equal(run.conclusion, 'success');
  assert.equal(run.url.split('/').at(-1), String(id));
  assert(jobs.every((j) => j.conclusion === 'success'));
  const records = {};
  for (const path of readdirSync(root, { recursive: true }).filter(
    (p) => p.startsWith('revision-') && p.endsWith('.json'),
  )) {
    const { receipt: r, sha256 } = read(join(root, path));
    const g = index.get(r.code);
    assert.equal(digest(r), sha256);
    assert.equal(r.source, run.headSha);
    assert.equal(r.runner, r.source);
    assert.equal(r.summary.code, 'anonymous');
    assert.equal(r.summary.mode, 'gsa-only');
    assert.equal(r.summary.authority, 0);
    assert.equal(r.summary.parallelWorkers, 1);
    assert.equal(r.steps.length, r.summary.actions);
    assert.equal(r.state === 'WIN', g.levels === r.summary.levels);
    assert.equal(g.opening, r.opening);
    assert.deepEqual(g.budgets, r.budgets);
    assert.equal(g.seed, r.seed);
    assert.equal(g.fold, r.fold);
    assert.equal(r.group, g.group);
    assert.equal(r.levels, g.levels);
    const group = (records[r.arm] ??= new Map());
    assert(!group.has(r.code));
    group.set(r.code, { hash: digest(r.steps), won: r.summary.levels, steps: r.summary.actions });
  }
  const extra = {};
  if (id === ids[0]) {
    for (const [arm, rows] of [
      ['first', priority],
      ['blocked', blocked],
    ]) {
      assert.equal(records[arm].size, rows.length);
      for (const g of rows) assert.deepEqual(records[arm].get(g.code), records.full.get(g.code));
    }
    extra.rechecks = priority.length + blocked.length;
  }
  if (records.fresh) {
    assert.equal(records.fresh.size, games.length);
    extra.fresh = games.reduce(
      (v, g) => {
        const r = records.fresh.get(g.code);
        v.levels += r.won;
        v.complete += Number(r.won === g.levels);
        return v;
      },
      { levels: 0, complete: 0 },
    );
  }
  wave(run.url, run.headSha, records.full, extra);
}
wave(summary.url, summary.source, new Map(games.map((g) => [g.code, g.runs.full])), {
  rechecks: priority.length + blocked.length,
});
if (extension) {
  const { summary: paired, games: panel } = read(extension);
  wave(paired.url, paired.source, new Map(panel.map((g) => [g.code, g.runs.full])), {
    rechecks: priority.length + blocked.length,
  });
}
for (const w of waves)
  console.log(
    w.source.slice(0, 9),
    w.complete,
    w.levels,
    w.steps,
    w.untouched,
    w.changes.map((v) => v.code + '/' + v.delta).join(','),
  );
writeFileSync(out, JSON.stringify(waves, null, 2) + '\n');
