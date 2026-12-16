import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkRun } from '../../../../scripts/verify-sic-continuity.mjs';
const [dir, out] = process.argv.slice(2);
const get = (f) => readFileSync(join(dir, f), 'utf8');
const game = JSON.parse(get('trial/DIM2.jsonl')),
  ui = JSON.parse(get('ui-DIM2.json'));
const physical = checkRun(game);
const adjustments = game.executedTickets
  .filter((t) => t.level === 3)
  .flatMap((t, i) => (t.outcome.reason === 'observed_contextual_substrate' ? [i + 1] : []));
assert.deepEqual(adjustments, [51]);
const series = {};
for (const name of ['first', 'reflection', 'palette-controls']) {
  const levels = get(name + '-DIM2.levels')
    .trim()
    .split('\n')
    .map((s) => JSON.parse(s).level)
    .map(({ level, actions, activeMs, won, budget, prefixHash }) => ({
      level,
      actions,
      activeMs,
      won,
      budget,
      prefixHash,
    }));
  assert.deepEqual(
    levels.map((l) => l.won),
    [true, true, true, true, false],
  );
  assert.deepEqual(
    levels.slice(0, 4).map((l) => l.actions),
    [name === 'palette-controls' ? 16 : 15, 66, 97, 114],
  );
  series[name] = { levels, stop: JSON.parse(get(name + '-DIM2')).reason };
}
assert.equal(ui.first.mode, 'sic');
assert.equal(ui.first.level, '1');
assert.equal(ui.first.actions, 0);
assert.equal(ui.s.actions, 292);
assert.equal(ui.s.completed, 4);
assert.equal(ui.errors.length, 0);
writeFileSync(
  out,
  JSON.stringify(
    {
      version: '8896828b4',
      series,
      adjustments,
      physical,
      ui: { first: ui.first, checkpoints: ui.history.filter((h) => h.state === 'paused') },
    },
    null,
    2,
  ) + '\n',
);
console.log('Four levels witnessed on all three interfaces');
