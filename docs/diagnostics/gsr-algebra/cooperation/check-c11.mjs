import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { checkRun } from '../../../../scripts/verify-sic-continuity.mjs';
const [dir, out] = process.argv.slice(2);
const read = (f) => readFileSync(join(dir, f), 'utf8'),
  data = (f) => JSON.parse(read(f)),
  rows = (f) => read(f).trim().split('\n').map(JSON.parse);
const baseline = data('initial/DIMS.jsonl'),
  active = data('cycle/DIMS.jsonl');
const trial = (t) => t.executedTickets.filter((t) => t.level === 2);
const before = trial(baseline),
  after = trial(active);
assert.equal(baseline.cap, active.cap);
assert.equal(baseline.levels[1].won, false);
assert.equal(active.levels[1].won, true);
assert.equal(after.length, 107);
const record = (t) => [t.action, t.data];
// Only the grouping of three earlier switch pairs changes before the divergence.
assert.deepEqual(
  before.slice(0, 77).flatMap((t, i) => (after[i].actionIndex !== t.actionIndex ? [i + 1] : [])),
  [38, 65, 72],
);
assert.deepEqual(before.slice(0, 77).map(record), after.slice(0, 77).map(record));
assert.equal(before[77].action, 'ACTION6');
assert.equal(after[76].action, 'ACTION5');
assert.equal(after[77].action, 'ACTION5');
assert.equal(after[77].decisionRevision, after[76].decisionRevision);
assert.ok(after.every((t) => t.outcome.matched));
const measures = checkRun(active);
const first = rows('cycle/DIMS.jsonl.logrole').find((o) => o.start && o.epoch === 2);
assert.ok(first.confirm && first.selected && new Set(Object.values(first.controls)).size === 4);
const ui = data('ui-cycle.json');
assert.equal(ui.first.mode, 'sic');
assert.equal(ui.first.level, '1');
assert.equal(ui.first.actions, 0);
assert.equal(ui.s.completed, 2);
assert.equal(ui.s.actions, 141);
assert.deepEqual(ui.errors, []);
const trials = {};
for (const arm of ['short', 'first', 'reflection', 'palette-controls']) {
  const levels = rows(arm + '-DIMS.levels').map(
    ({ level: { level, budget, actions, activeMs, prefixHash, won } }) => ({
      level,
      won,
      actions,
      budget,
      activeMs,
      prefixHash,
    }),
  );
  assert.ok(levels[0].won && levels[0].actions === 34);
  assert.equal(levels[1].won, arm !== 'short');
  assert.equal(levels[1].actions, arm === 'short' ? 80 : 107);
  trials[arm] = levels;
}
// The frame hashes vary with the independently drawn palettes.
const initialCommands = (arm) =>
  rows(arm + '-DIMS.audit')
    .filter((t) => t.kind === 'ticket' && t.level === 1)
    .map((t) => [t.actionRef, t.data]);
assert.equal(initialCommands('short').length, 34);
assert.deepEqual(initialCommands('short'), initialCommands('first'));
assert.equal(trials.first[2].won, false);
const result = {
  engine: 'd946ce835',
  ui: { first: ui.first, end: ui.s },
  trials,
  measures,
  transfer: {
    directions: Object.keys(first.controls).length,
    revision: first.revision,
    actors: first.positions.length,
  },
  contrast: {
    cap: active.cap,
    commonPrefix: 77,
    before: { ...baseline.levels[1], family: before[77].outcome.family },
    after: { ...active.levels[1], family: after[77].outcome.family },
    combinedSwitches: after.filter((t) => t.actionIndex > 0 && t.action === 'ACTION5').length,
  },
};
writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
console.log('Confirmed two completions and the control change at step 78');
