import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, out] = process.argv.slice(2);
const read = (name) => JSON.parse(readFileSync(join(dir, name), 'utf8'));
const { first, s, errors } = read('ui-DIM3.json');
assert.deepEqual([first.game, first.level, first.mode, first.actions], ['DIM3', '1', 'sic', 0]);
assert.deepEqual([s.level, s.completed, s.state, s.actions], ['2', 1, 'paused', 15]);
assert.deepEqual(errors, []);
const runs = {};
for (const [tag, expected] of Object.entries({
  base: 15,
  'reflection-DIM3': 15,
  'palette-controls-DIM3': 16,
  withdraw: 80,
})) {
  const r = read(tag),
    level = read(tag + '.levels').level;
  assert.equal(r.code, 'DIM3');
  assert.equal(r.mode, 'sic');
  assert.equal(level.level, 1);
  assert.equal(level.budget.actions, 80);
  assert.equal(level.actions, expected);
  assert.equal(level.won, tag !== 'withdraw');
  assert.deepEqual(r.recoveries, { reset: 0, undo: 0 });
  if (!level.won) assert.equal(r.reason, 'session_action_budget');
  const sources = Object.keys(Object.groupBy(r.effects, (e) => e[7]));
  if (level.won) assert.deepEqual(sources, ['sic_verify_coupled_route']);
  runs[tag] = {
    won: level.won,
    actions: level.actions,
    prefix: level.prefixHash,
    sources,
    continued: r.gaps.continued.count,
  };
}
writeFileSync(out, JSON.stringify({ reference: 'dbf57ab3a', first, s, errors, runs }, null, 2) + '\n');
