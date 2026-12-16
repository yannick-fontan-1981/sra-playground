// node verify.mjs <local replay folder> <output.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { measureSharedCrossing } from '../../../../scripts/sic-shared-crossing-continuity.mjs';
const [dir, out] = process.argv.slice(2);
const read = (name) => readFileSync(join(dir, name), 'utf8');
const data = (name) => JSON.parse(read(name));
const rows = (name) =>
  read(name)
    .trim()
    .split('\n')
    .map((s) => JSON.parse(s));
const level = (name, i = 0) => rows(name + '.levels')[i].level;
const audit = (name, kind) => rows(name + '.audit').filter((r) => r.kind === kind);
const ticket = (r) => JSON.stringify([r.actionRef, r.data, r.frame, r.after, r.credits]);
function common(a, b) {
  const first = audit(a, 'ticket'),
    second = audit(b, 'ticket');
  const mismatch = first.findIndex((t, i) => !second[i] || ticket(t) !== ticket(second[i]));
  return mismatch < 0 ? first.length : mismatch;
}
const controls = {};
for (const game of ['SS17', 'SS12', 'SS20', 'SS18', 'HDLE', 'PRSM']) {
  const base = level('base-' + game),
    monitor = level('c0-' + game),
    after = level('native-' + game);
  assert.equal(common('base-' + game, 'c0-' + game), base.actions);
  assert.equal(base.prefixHash, monitor.prefixHash);
  assert.equal(monitor.actions, base.actions);
  if (game !== 'SS17') assert.equal(after.prefixHash, base.prefixHash);
  const stalled = audit('c0-' + game, 'belief').find((r) => !r.proposals);
  const ids = (k) => ({ actions: k.actions, won: k.won, prefixHash: k.prefixHash });
  controls[game] = {
    before: ids(base),
    observed: ids(monitor),
    after: ids(after),
    ...(stalled
      ? {
          noMotionProposal: stalled.revision,
          roles: stalled.roles,
          remainingGateLaws: stalled.gates.map((g) => g.live?.length ?? null),
        }
      : {}),
  };
}
assert.equal(controls.SS17.before.won, false);
assert.equal(controls.SS17.after.won, true);
assert.equal(common('base-SS17', 'second-SS17'), 20);
assert.equal(level('second-SS17').prefixHash, controls.SS17.after.prefixHash);
const physical = data('ct/shared-crossing.jsonl');
const continued = physical.executedTickets.filter((t) => t.actionIndex > 0).length;
const events = measureSharedCrossing(physical.executedTickets, continued);
assert.equal(physical.sic, controls.SS17.after.actions);
const ui = data('ui.json');
assert.equal(ui.errors.length, 0);
assert.deepEqual([ui.first.game, ui.first.mode, ui.first.level, ui.first.actions], ['SS17', 'sic', '1', 0]);
assert.deepEqual(
  [ui.s.level, ui.s.completed, ui.s.actions, ui.s.message],
  ['2', 1, physical.sic, 'Level completed.'],
);
const summary = (tag, index = 0) => {
  const { level: l, actions, won, prefixHash } = level(tag, index);
  return { level: l, actions, won, prefixHash };
};
const variations = Object.fromEntries(
  ['palette-controls', 'palette', 'reflection'].map((v) => [v, summary(v + '-SS17')]),
);
const second = Object.fromEntries(['SS17', 'SS12'].map((game) => [game, summary('second-' + game, 1)]));
const ss12 = audit('second-SS12', 'belief').find((r) => r.epoch === 2 && !r.proposals);
const report = {
  controls,
  sharedPrefix: 20,
  events,
  continued,
  decisions: physical.sic - continued,
  verifiedUI: { first: ui.first, final: ui.s },
  variations,
  second,
  ss12BlockedAfter: ss12 && level('second-SS12', 1).budget.actions - ss12.remaining,
  withoutReadingLayers: { ...summary('without-SS17'), commonPrefix: common('without-SS17', 'second-SS17') },
};
writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
console.log('SS17', physical.sic, continued, events.length, 'events', Object.keys(controls).length, 'games');
