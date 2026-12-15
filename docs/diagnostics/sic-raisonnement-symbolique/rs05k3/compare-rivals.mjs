import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const rows = (file) => readFileSync(file, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const [source, observed] = process.argv.slice(2);
const [next] = rows(observed);
const old = rows(source).find((o) => o.code === next.code);
for (const field of [
  'target',
  'parallelWorkers',
  'mode',
  'levels',
  'actions',
  'reason',
  'trace',
  'effects',
  'authority',
  'recoveries',
]) {
  assert.deepEqual(next[field], old[field], field);
}
assert.equal(next.reason, 'target_levels_completed');
assert.equal(next.rivals.consumed, next.actions);
assert.equal(next.rivals.released, next.actions);
for (const [i, level] of next.levelStats.entries()) {
  assert.equal(level.prefixHash, old.levelStats[i].prefixHash);
  assert.deepEqual(level.budget, old.levelStats[i].budget);
}
const { code, trace, actions, levels, rivals, levelStats } = next;
console.log(
  JSON.stringify(
    { code, trace, actions, levels, perLevel: levelStats.map((l) => l.actions), rivals },
    null,
    2,
  ),
);
