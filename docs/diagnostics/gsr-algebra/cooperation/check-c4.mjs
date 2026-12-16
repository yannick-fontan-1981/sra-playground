import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { compareHistory } from './compare-history.mjs';
import { measureReviewedRelease } from '../../../../scripts/sic-projection-inquiry-continuity.mjs';

const [dir, engine, out, full] = process.argv.slice(2);
const read = (f) => readFileSync(join(dir, f), 'utf8');
const rows = (f) => read(f).trim().split('\n').map(JSON.parse);
const levels = (tag, game = 'SS12') =>
  rows(tag + '-' + game + '.levels').map(({ level: { level, actions, won, prefixHash } }) => ({
    level,
    actions,
    won,
    prefixHash,
  }));
const previous = JSON.parse(readFileSync(new URL('mesures-c3.json', import.meta.url), 'utf8'));
const native = levels('native');
assert.deepEqual(native.slice(0, 3), previous.native);
assert.deepEqual(levels('real'), native);
const comparisons = {};
for (const name of ['base', 'short', 'long', 'palette-controls']) {
  const run = levels(name);
  if (name !== 'palette-controls') assert.deepEqual(run.slice(0, 3), previous.native);
  if (name === 'long') assert.deepEqual(run.slice(0, 4), native);
  comparisons[name] = run.slice(3);
}
const controls = {};
for (const [code, prior] of Object.entries(previous.controls)) {
  [controls[code]] = levels('native', code);
  assert.deepEqual(controls[code], prior);
}
const dims = ['before', 'native'].map((tag) => levels(tag, 'DIMS')[0]);
const commands = (tag) => JSON.parse(read(tag + '-DIMS')).effects.map((t) => t.slice(0, 2));
const sameCommands = JSON.stringify(commands('before')) === JSON.stringify(commands('native'));
const ui = JSON.parse(read('ui.json'));
assert.deepEqual([ui.first.game, ui.first.mode, ui.first.level, ui.first.actions], ['SS12', 'sic', '1', 0]);
assert.deepEqual(ui.errors, []);
assert.deepEqual(
  [ui.s.message, ui.s.completed, ui.s.level, ui.s.actions],
  ['Level completed.', 4, '5', native.reduce((n, t) => n + t.actions, 0)],
);
const issued = rows('ct/projection-inquiry.jsonl')[0].executedTickets.filter((t) => t.level === 4);
const continued = issued.filter((t) => t.actionIndex > 0).length;
assert.equal(issued.length, native[3].actions);
const audits = Object.fromEntries(
  ['long', 'short', 'base'].map((name) => [name, rows(name + '-SS12.audit')]),
);
const decisions = {};
for (const [name, events] of Object.entries(audits)) {
  const tickets = events.filter((t) => t.kind === 'ticket' && t.level === 4);
  const first = events.find((t) => t.kind === 'deliberation' && t.epoch === 4);
  const before = events.find((t) => t.kind === 'belief' && t.revision === 198);
  assert.ok(before);
  const prefix = audits.long.filter((t) => t.kind === 'ticket' && t.level === 4);
  const divergence = tickets.findIndex(
    (t, i) =>
      t.actionRef !== prefix[i]?.actionRef || t.frame !== prefix[i]?.frame || t.after !== prefix[i]?.after,
  );
  decisions[name] = {
    proposals: before.proposals,
    firstDifference: divergence < 0 ? null : divergence + 1,
    ...(first
      ? {
          stop: first.stop,
          commonStop: first.commonStop,
          expanded: first.expanded,
          comparison: first.comparison,
        }
      : {}),
  };
}
assert.equal(decisions.long.stop, 'experiment');
assert.equal(decisions.short.stop, 'nodes');
const result = {
  engine,
  native,
  comparisons,
  decisions,
  controls,
  dims: { before: dims[0], after: dims[1], sameCommands },
  ui: { start: ui.first, end: ui.s },
  physical: {
    continued,
    decisions: issued.length - continued,
    events: measureReviewedRelease(issued),
    unmatched: issued.filter((t) => t.outcome?.matched === false).length,
  },
};
writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
console.log(decisions, result.physical);
if (full) compareHistory({ dir, engine, full, rows }, 'continuite-c3.json');
