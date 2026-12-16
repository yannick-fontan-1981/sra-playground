import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { replayAssignedDelivery } from '../../../../scripts/sic-context-roles-continuity.mjs';

const [dir, out] = process.argv.slice(2);
const get = (f) => readFileSync(join(dir, f), 'utf8');
const parseLines = (f) =>
  get(f)
    .trim()
    .split('\n')
    .map((s) => JSON.parse(s));
const game = JSON.parse(get('ct/DIM2.jsonl'));
const ui = JSON.parse(get('ui-DIM2.json'));
const starts = parseLines('ct/DIM2.jsonl.logrole').filter((a) => a.start);
const lengths = [15, 66, 89, 88, 63, 75, 91, 118];
assert.equal(game.start, 1);
assert.equal(game.levels.at(-1).state, 'WIN');
assert.equal(game.executedTickets.length, 605);
assert.equal(starts.length, lengths.length);
const physical = lengths.map((actions, i) => {
  const level = i + 1;
  const issued = game.executedTickets.filter((t) => t.level === level);
  assert.equal(issued.length, actions);
  assert.equal(game.levels[i].won, true);
  const start = starts[i];
  assert.ok(start.confirm && start.epoch === level);
  assert.equal(start.revision, issued[0].decisionRevision);
  if (i > 0) {
    assert.equal(start.selected, 'ACTION5');
    assert.deepEqual(
      Object.values(start.controls).sort((a, b) => a - b),
      [-64, -1, 1, 64],
    );
  }
  const events = replayAssignedDelivery(issued, level, game.executedTickets);
  const pushes = events.filter((e) => e.kind === 'consecutive load motion');
  return {
    level,
    actions,
    roles: start.positions.length,
    continued: issued.filter((t) => t.actionIndex > 0).length,
    changes: events.filter((e) => e.kind === 'transfer control').length,
    revised: events.filter((e) => e.kind === 'revealed material').map((e) => e.first),
    pairs: pushes.length,
    continuousPairs: pushes.filter((e) => e.continuous).length,
  };
});
assert.deepEqual(
  physical.map((p) => p.revised),
  [[], [], [39], [75], [], [], [], [15]],
);
const series = {};
for (const name of ['first', 'reflection', 'palette-controls']) {
  const levels = parseLines(name + '-DIM2.levels').map(({ level: l }) => {
    const { level, actions, activeMs, won, budget, prefixHash } = l;
    assert.ok(won && actions <= budget.actions && activeMs <= budget.activeTimeMs);
    return { level, actions, activeMs, won, budget, prefixHash };
  });
  assert.deepEqual(
    levels.map((l) => l.actions),
    [name === 'palette-controls' ? 16 : 15, ...lengths.slice(1)],
  );
  series[name] = levels;
}
assert.equal(ui.first.mode, 'sic');
assert.equal(ui.first.game, 'DIM2');
assert.equal(ui.first.level, '1');
assert.equal(ui.first.actions, 0);
assert.equal(ui.errors.length, 0);
assert.equal(ui.s.message, 'The game reports WIN.');
const checkpoints = [...ui.history.filter((h) => h.state === 'paused'), ui.s];
assert.deepEqual(
  checkpoints.map((h) => h.completed),
  lengths.map((_, i) => i + 1),
);
assert.deepEqual(
  checkpoints.map((h, i) => h.actions - (checkpoints[i - 1]?.actions ?? 0)),
  lengths,
);
writeFileSync(
  out,
  JSON.stringify({ version: 'cf3419ab9', physical, series, ui: { first: ui.first, checkpoints } }, null, 2) +
    '\n',
);
console.log('Eight levels, three interfaces, physical replay and native WIN');
