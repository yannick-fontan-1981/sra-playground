import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { measureInheritedSupport } from '../../../../scripts/sic-projection-inquiry-continuity.mjs';

const [dir, engine, out, full] = process.argv.slice(2);
const read = (f) => readFileSync(join(dir, f), 'utf8');
const rows = (f) =>
  read(f)
    .trim()
    .split('\n')
    .map((x) => JSON.parse(x));
const levels = (tag, code = 'SS12') =>
  rows(tag + '-' + code + '.levels').map(({ level: { level, won, actions, prefixHash } }) => ({
    level,
    won,
    actions,
    prefixHash,
  }));
const baseline = JSON.parse(readFileSync(new URL('mesures-c2.json', import.meta.url), 'utf8'));
const native = levels('native');
assert.deepEqual(native.slice(0, 2), baseline.native);
assert.equal(baseline.third.won, false);
assert.equal(native[2].won, true);
const ui = JSON.parse(read('ui.json'));
assert.deepEqual([ui.first.game, ui.first.mode, ui.first.level, ui.first.actions], ['SS12', 'sic', '1', 0]);
assert.deepEqual(ui.errors, []);
assert.deepEqual(
  [ui.s.message, ui.s.completed, ui.s.level, ui.s.actions],
  ['Level completed.', 3, '4', native.reduce((n, t) => n + t.actions, 0)],
);
const controls = {};
for (const code of Object.keys(baseline.controls)) {
  [controls[code]] = levels('native', code);
  assert.deepEqual(controls[code], baseline.controls[code]);
}
const variants = {};
for (const tag of ['omit', 'reader', 'literal', 'palette-controls']) {
  const run = levels(tag);
  if (tag !== 'palette-controls') assert.deepEqual(run.slice(0, 2), baseline.native);
  variants[tag] = run;
}
assert.deepEqual(variants.literal, native);
const tickets = (tag) => rows(tag + '-SS12.audit').filter((t) => t.kind === 'ticket');
const control = tickets('literal');
const command = (t) => [t.actionRef, t.data, t.credits];
const changed = {};
for (const tag of ['surface', 'surface-literal', 'repaint', 'repaint-literal']) {
  const run = levels(tag),
    trial = tickets(tag);
  assert.equal(run.length, 3);
  const first = trial.findIndex((t, i) => t.after !== control[i]?.after);
  assert.equal(first, tag.startsWith('surface') ? 123 : 124);
  assert.deepEqual(trial.slice(0, first + 1).map(command), control.slice(0, first + 1).map(command));
  if (tag === 'surface') assert.deepEqual(trial.map(command), control.map(command));
  changed[tag] = {
    from: first + 1,
    initial: trial[first].after,
    result: run[2],
    reason: JSON.parse(read(tag + '-SS12')).reason,
  };
}
for (const tag of ['surface', 'repaint'])
  assert.equal(changed[tag].initial, changed[tag + '-literal'].initial);
const ct = 'ct/projection-inquiry.jsonl';
const issued = rows(ct)[0].executedTickets.filter((t) => t.level === 3);
const continued = issued.filter((t) => t.actionIndex > 0).length;
assert.equal(issued.length, native[2].actions);
const report = {
  engine,
  before: baseline.third,
  native,
  variants,
  changed,
  controls,
  physical: {
    continued,
    decisions: issued.length - continued,
    events: measureInheritedSupport(issued),
    unmatched: issued.filter((t) => t.outcome?.matched === false).length,
  },
  ui: { start: ui.first, end: ui.s },
};
writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
console.log(
  'Verified',
  native.map((t) => t.actions),
  report.physical,
);
if (full) {
  const previous = JSON.parse(readFileSync(new URL('continuite-c2.json', import.meta.url), 'utf8'));
  const hash = (ts) =>
    createHash('sha256')
      .update(JSON.stringify(ts.map((t) => [t.level, t.action, t.data, t.actionIndex])))
      .digest('hex');
  const files = readdirSync(join(dir, 'ct')).filter((f) => f.endsWith('.jsonl'));
  const runs = files.flatMap((f) => rows('ct/' + f));
  assert.equal(files.length, previous.cohorts);
  assert.equal(runs.length, previous.games);
  const byGame = previous.byGame.map((prev) => {
    const { code } = prev;
    const run = runs.find((r) => r.code === code);
    const levels = run.levels.length,
      wins = run.levels.filter((t) => t.won).length;
    assert.equal(levels, prev.levels + Number(code === 'SS12'));
    assert.equal(wins, levels);
    assert.equal(hash(run.executedTickets.filter((t) => t.level <= prev.levels)), prev.tickets, code);
    return { code, levels, wins, actions: run.executedTickets.length, tickets: hash(run.executedTickets) };
  });
  const won = byGame.reduce((n, r) => n + r.wins, 0);
  writeFileSync(
    full,
    JSON.stringify(
      { engine, node: process.version, cohorts: files.length, games: runs.length, levels: won, won, byGame },
      null,
      2,
    ) + '\n',
  );
  console.log('Protected', won);
}
