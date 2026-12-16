import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkRun } from '../../../../scripts/verify-sic-continuity.mjs';
import { compareHistory } from './compare-history.mjs';

const [dir, out, full] = process.argv.slice(2);
const read = (f) => readFileSync(join(dir, f), 'utf8');
const rows = (f) => read(f).trim().split('\n').map(JSON.parse);
const levels = (f) =>
  rows(f + '.levels').map(({ level: { level, actions, won, prefixHash } }) => ({
    level,
    actions,
    won,
    ...(prefixHash ? { prefixHash } : {}),
  }));
const previous = JSON.parse(readFileSync(new URL('mesures-c5.json', import.meta.url)));
const ss12 = levels('c06/first-SS12');
assert.deepEqual(levels('c06/before-SS12'), previous.ss12);
assert.deepEqual(ss12.slice(0, 4), previous.ss12.slice(0, 4));
assert.deepEqual(
  ss12.slice(4).map((t) => [t.won, t.actions]),
  [
    [true, 43],
    [false, 240],
  ],
);
const dim2 = levels('c07/native-DIM2')[0];
assert.ok(dim2.won && dim2.actions === 15);
const results = {
  c6: { engine: 'faf7601f197a42efc0cafe4583aa30a61bf630b9', ss12 },
  c7: { engine: 'e12543e9475fa326e1998d4d5cd0ee6a73ab2113', dim2 },
};
for (const [g, name, sub, actions, done] of [
  ['SS12', 'c6', 'c06/', 286, 5],
  ['DIM2', 'c7', 'c07/', 15, 1],
]) {
  const ui = JSON.parse(read(sub + 'ui-' + g + '.json'));
  assert.deepEqual(ui.errors, []);
  assert.deepEqual(
    [ui.first.game, ui.first.mode, ui.first.level, ui.first.actions, ui.first.completed],
    [g, 'sic', '1', 0, 0],
  );
  assert.deepEqual([ui.s.completed, ui.s.actions, ui.s.level], [done, actions, String(done + 1)]);
  const variants = {};
  for (const v of ['reflection', 'palette-controls']) {
    const f = sub + v + '-' + g;
    const last = levels(f).at(-1);
    assert.ok(last.won && last.level === done);
    const tickets = rows(f + '.audit').filter((r) => r.kind === 'ticket' && r.level === done);
    assert.equal(tickets.length, last.actions);
    variants[v] = { ...last, start: tickets.slice(0, 5).map((t) => t.actionRef) };
  }
  const run = rows(
    sub + (g === 'SS12' ? 'ct/projection-inquiry' : 'final-ct/assigned-delivery') + '.jsonl',
  )[0];
  const validation = checkRun(run).at(-1);
  const controls = {};
  for (const code of ['DIMS', 'HDLE', 'PRSM', 'SS18']) {
    const l = levels(sub + 'native-' + code)[0];
    if (code === 'DIMS') assert.ok(l.won && l.actions === 34);
    else assert.deepEqual(l, previous.controls[code]);
    controls[code] = l;
  }
  Object.assign(results[name], { variants, ui: { start: ui.first, end: ui.s }, validation, controls });
}
const arms = {};
for (const arm of ['direct', 'repair']) {
  const f = 'c07/' + arm + '-DIM2';
  const trial = levels(f)[0];
  const [first] = rows(f + '.access');
  assert.equal(trial.won, arm === 'repair');
  arms[arm] = { ...trial, frame: first.ref.split(':frame:').at(-1), initial: first.diagnosis };
}
assert.equal(arms.repair.frame, arms.direct.frame);
assert.equal(arms.repair.initial.kind, 'interference');
assert.equal(arms.direct.actions, 80);
results.c7.arms = arms;
results.c7.following = levels('c07/first-DIM2')[1];
writeFileSync(out, JSON.stringify(results, null, 2) + '\n');
if (full)
  compareHistory(
    { dir, engine: results.c7.engine, full, rows, folder: 'c07/qualified' },
    'continuite-c5.json',
    { SS12: 1, DIM2: 1 },
  );
