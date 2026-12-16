import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { measureContextRoles } from '../../../../scripts/sic-context-roles-continuity.mjs';
const [dir, version, out] = process.argv.slice(2);
const get = (file) => readFileSync(join(dir, file), 'utf8');
const parse = (file) =>
  get(file)
    .trim()
    .split('\n')
    .map((s) => JSON.parse(s));
const ui = JSON.parse(get('ui-DIMS.json'));
const run = JSON.parse(get('ct/DIMS.jsonl'));
assert.equal(ui.first.game, 'DIMS');
assert.equal(ui.first.mode, 'sic');
assert.equal(ui.first.level, '1');
assert.equal(ui.first.actions, 0);
assert.equal(ui.errors.length, 0);
assert.equal(run.start, 1);
assert.equal(run.finish, ui.s.completed);
assert.equal(run.levels.length, run.finish);
const points = ui.history.filter((s) => s.state === 'paused');
if (ui.s.message === 'The game reports WIN.') points.push(ui.s);
assert.equal(points.length, run.finish);
const starts = parse('ct/DIMS.jsonl.logrole').filter((t) => t.start);
const physical = run.levels.map((row, i) => {
  const { level, won, actions } = row;
  assert.equal(won, true);
  assert.equal(level, i + 1);
  const issued = run.executedTickets.filter((t) => t.level === level);
  assert.equal(actions, issued.length);
  assert.equal(points[i].completed, level);
  assert.equal(points[i].actions - (points[i - 1]?.actions ?? 0), actions);
  const start = starts[i];
  assert.ok(start.confirm && start.epoch === level && start.revision === issued[0].decisionRevision);
  if (i > 0) {
    assert.equal(start.selected, 'ACTION5');
    assert.deepEqual(
      Object.values(start.controls).sort((a, b) => a - b),
      [-64, -1, 1, 64],
    );
  }
  const continued = issued.filter((t) => t.actionIndex > 0).length;
  const events = measureContextRoles(issued, continued, level, run.executedTickets);
  const pairs = events.filter((e) => e.kind === 'consecutive load motion');
  return {
    level,
    actions,
    continued,
    roles: start.positions.length,
    switches: events[0].switches,
    cycles: events.filter((e) => e.kind === 'continued control cycle').length,
    pairs: pairs.length,
    continuousPairs: pairs.filter((e) => e.continuous).length,
  };
});
const interfaces = {};
for (const name of ['first', 'reflection', 'palette-controls']) {
  const series = parse(name + '-DIMS.levels').map(({ level: l }) => {
    const { level, won, actions, activeMs, budget, prefixHash } = l;
    assert.ok(won && actions <= budget.actions && activeMs <= budget.activeTimeMs);
    return { level, won, actions, activeMs, budget, prefixHash };
  });
  assert.deepEqual(
    series.map((t) => t.level),
    physical.map((t) => t.level),
  );
  interfaces[name] = series;
}
writeFileSync(
  out,
  JSON.stringify({ version, physical, interfaces, ui: { first: ui.first, points } }, null, 2) + '\n',
);
console.log('Controlled', physical.length, 'levels', ui.s.actions, 'commands');
