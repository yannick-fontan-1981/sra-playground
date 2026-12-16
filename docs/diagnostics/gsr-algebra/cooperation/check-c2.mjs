import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { measureRegressedCrossing } from '../../../../scripts/sic-projection-inquiry-continuity.mjs';

const [baseline, dir, out] = process.argv.slice(2);
const read = (base, f) => readFileSync(join(base, f), 'utf8');
const lines = (base, f) =>
  read(base, f)
    .trim()
    .split('\n')
    .map((row) => JSON.parse(row));
const levels = (base, f) =>
  lines(base, f + '.levels').map(({ level: { level, won, actions, prefixHash } }) => ({
    level,
    won,
    actions,
    prefixHash,
  }));
const before = levels(baseline, 'second-SS12');
const native = levels(dir, 'native-SS12');
const direct = levels(dir, 'direct-SS12');
const trial = levels(dir, 'real-SS12');
assert.deepEqual(trial.slice(0, 2), native);
assert.equal(before[1].won, false);
assert.equal(native[1].won, true);
for (const arm of [before, direct]) assert.deepEqual(arm[0], native[0]);
const ui = JSON.parse(read(dir, 'ui.json'));
assert.deepEqual([ui.first.game, ui.first.mode, ui.first.actions, ui.first.level], ['SS12', 'sic', 0, '1']);
assert.deepEqual(ui.errors, []);
assert.equal(ui.s.completed, 2);
assert.equal(ui.s.message, 'Level completed.');
assert.equal(ui.s.actions, native[0].actions + native[1].actions);
const tickets = (base, tag) =>
  lines(base, tag + '-SS12.audit')
    .filter((x) => x.kind === 'ticket')
    .map((x) => JSON.stringify([x.actionRef, x.data, x.frame, x.after, x.credits]));
const measured = tickets(dir, 'real');
const common = (base, tag) => {
  const a = tickets(base, tag);
  const index = a.findIndex((x, i) => x !== measured[i]);
  return (index < 0 ? a.length : index) - native[0].actions;
};
const controls = {};
for (const game of ['SS18', 'HDLE', 'PRSM']) {
  const reference = levels(baseline, 'native-' + game);
  const replay = levels(dir, 'native-' + game);
  assert.deepEqual(replay, reference);
  controls[game] = replay[0];
}
const issued = JSON.parse(read(dir, 'ct/projection-inquiry.jsonl')).executedTickets.filter(
  (t) => t.level === 2,
);
const continued = issued.filter((t) => t.actionIndex > 0).length;
assert.equal(issued.length, native[1].actions);
const events = measureRegressedCrossing(issued, continued);
const variant = Object.fromEntries(
  ['palette', 'palette-controls'].map((tag) => [tag, levels(dir, tag + '-SS12')]),
);
const report = {
  before,
  direct,
  native,
  third: trial[2],
  controls,
  variant,
  firstDifferentAt: { before: common(baseline, 'second') + 1, direct: common(dir, 'direct') + 1 },
  physical: {
    continued,
    decisions: issued.length - continued,
    events,
    unmatched: issued.filter((t) => t.outcome?.matched === false).length,
  },
  ui: { start: ui.first, end: ui.s },
};
writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
console.log(
  'verified',
  native.map((t) => t.actions),
  report.physical.continued,
  report.firstDifferentAt,
);
