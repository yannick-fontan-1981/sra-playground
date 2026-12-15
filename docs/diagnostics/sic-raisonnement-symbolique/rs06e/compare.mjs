import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const [base, file, out] = process.argv.slice(2);
const parse = (f) => readFileSync(f, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const before = parse(base);
const after = parse(file);
const codes = (a) => a.map((t) => t.code).sort();
assert.deepEqual(codes(before), ['DICO', 'LP85']);
assert.deepEqual(codes(after), codes(before));
const compact = [];
for (const g of after) {
  const p = before.find((t) => t.code === g.code);
  assert.equal(g.actions, g.authority);
  assert.equal(g.reason, 'target_levels_completed');
  assert.equal(g.parallelWorkers, 1);
  assert.equal(g.levels, p.levels);
  assert.deepEqual(
    g.levelStats.map((t) => t.budget),
    p.levelStats.map((t) => t.budget),
  );
  const scopes = g.experiment.scopes;
  assert.equal(scopes.length, g.effects.filter((e) => e[7] === 'sic_subset_experiment').length);
  if (g.code === 'LP85') {
    for (const k of ['effects', 'decisions', 'series', 'trace', 'actions']) assert.deepEqual(g[k], p[k]);
    assert.deepEqual(scopes, p.experiment.scopes);
    assert.equal(g.experiment.comparisons.length, 0);
  }
  compact.push({
    code: g.code,
    levels: g.levels,
    actions: g.actions,
    authority: g.authority,
    trace: g.trace,
    previousTrace: p.trace,
    decisions: g.decisions,
    levelStats: g.levelStats.map(({ level, actions, prefixHash }) => ({ level, actions, prefixHash })),
    experiment: {
      scopes,
      comparisons: g.experiment.comparisons.map((c) =>
        JSON.parse(JSON.stringify(c).replaceAll(c.at.split(':epoch:')[0] + ':epoch:', 'run:epoch:')),
      ),
    },
  });
}
if (out) writeFileSync(out, JSON.stringify(compact, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(compact, JSON.parse(readFileSync(new URL('active.json', import.meta.url))));
