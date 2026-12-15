import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const [previous, dir] = process.argv.slice(2);
const read = (p) =>
  readFileSync(p, 'utf8')
    .replace(/^\uFEFF/, '')
    .trim();
const parse = (p) => read(p).split(/\r?\n/).map(JSON.parse);
const version = read(dir + '/active.sha');
assert.equal(version, '83b6da3138d7032374d64488faecca6ec10c8650');
const catalogue = JSON.parse(read(new URL('../rs05p/catalogue.json', import.meta.url)));
const parts = readdirSync(previous).filter((p) => p.startsWith('rs05b-'));
const games = parts.flatMap((p) => parse(previous + '/' + p + '/strict.jsonl'));
assert.equal(new Set(games.map((r) => r.code)).size, 111);
const selected = games.filter((r) =>
  r.effects.some((e) => /paired_passage|highlighted_route|carry_to_frame/.test(e[7])),
);
const after = parse(dir + '/active.jsonl');
const codes = (rs) => rs.map((r) => r.code).sort();
assert.deepEqual(codes(selected), codes(after));
const rows = [];
for (const before of selected) {
  const code = before.code;
  assert.equal(before.trace, catalogue.rows.find((g) => g.code === code).prefix);
  const r = after.find((r) => r.code === code);
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.experiment.reuse.policy, 'complete');
  assert.equal(r.experiment.arm, 'complete');
  assert.equal(r.actions, r.authority);
  for (const key of [
    'actions',
    'levels',
    'target',
    'trace',
    'effects',
    'decisions',
    'pathKinds',
    'series',
    'relations',
    'usage',
    'viability',
  ])
    assert.deepEqual(r[key], before[key], code + ' ' + key);
  const details = (g) =>
    g.levelStats.map(({ actions, prefixHash, budget }) => ({ actions, prefixHash, budget }));
  assert.deepEqual(details(r), details(before));
  rows.push({ code, actions: r.actions, levels: r.levels, trace: r.trace, details: details(r) });
}
console.log(JSON.stringify({ version, before: catalogue.after.head_sha, rows }, null, 2));
