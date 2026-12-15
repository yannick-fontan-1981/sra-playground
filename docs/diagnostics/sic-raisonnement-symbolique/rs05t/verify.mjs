import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const [dir, pilot, previous] = process.argv.slice(2);
const read = (f) => readFileSync(f, 'utf8').trim();
const parse = (f) => read(f).split(/\r?\n/).map(JSON.parse);
const palette = parse(pilot + '/active.jsonl')[0];
const marks = readdirSync(previous)
  .filter((p) => p.startsWith('rs05b-'))
  .flatMap((p) => parse(previous + '/' + p + '/strict.jsonl'))
  .find((r) => r.code === 'TEQU');
const games = parse(dir + '/active.jsonl');
assert.equal(games.length, 2);
const rows = [];
for (const baseline of [palette, marks]) {
  const g = games.find((x) => x.code === baseline.code);
  assert.equal(g.reason, 'target_levels_completed');
  assert.equal(g.actions, g.authority);
  for (const k of [
    'trace',
    'levels',
    'actions',
    'effects',
    'series',
    'decisions',
    'usage',
    'relations',
    'pathKinds',
  ])
    assert.deepEqual(g[k], baseline[k], g.code + ' ' + k);
  const prefix = (r) =>
    r.levelStats.map(({ actions, budget, prefixHash }) => ({ actions, budget, prefixHash }));
  assert.deepEqual(prefix(g), prefix(baseline));
  const { ordering } = g.experiment;
  for (const { conditions, index } of ordering)
    assert.equal(
      index,
      Math.max(
        0,
        conditions.findIndex((c) => c.present),
      ),
    );
  rows.push({
    code: g.code,
    actions: g.actions,
    levels: g.levels,
    trace: g.trace,
    prefix: prefix(g),
    consulted: ordering.length,
    changedFromFirst: ordering.filter((x) => x.index > 0).length,
    preparations: ordering.filter((x) => x.needs.length).length,
  });
}
console.log(JSON.stringify({ version: read(dir + '/active.sha'), rows }, null, 2));
