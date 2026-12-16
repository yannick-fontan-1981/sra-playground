import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { compareHistory } from './compare-history.mjs';
import { measureContextRoles } from '../../../../scripts/sic-context-roles-continuity.mjs';
import { motionBoard } from '../../../../src/sic/visible-motion-experiments.ts';

const [dir, engine, out, full] = process.argv.slice(2);
const read = (f) => readFileSync(join(dir, f), 'utf8');
const rows = (f) => read(f).trim().split('\n').map(JSON.parse);
const commands = (f) => JSON.parse(read(f)).effects.map((t) => t.slice(0, 2));
const previous = JSON.parse(readFileSync(new URL('mesures-c4.json', import.meta.url)));
const levels = (f) =>
  rows(f + '.levels').map(({ level: { level, won, actions, prefixHash } }) => ({
    level,
    actions,
    won,
    prefixHash,
  }));
const [native, second] = [levels('native-DIMS')[0], levels('second-DIMS')[1]];
assert.ok(native.won && !second.won);
const arms = {};
for (const name of [
  'full',
  'study',
  'joint',
  'key',
  'local',
  'key-local',
  'joint-key',
  'joint-local',
  'joint-key-local',
]) {
  const file = 'fixed-' + name + '-DIMS';
  const [
    {
      level: { budget, won, actions, prefixHash },
    },
  ] = rows(file + '.levels');
  assert.equal(budget.actions, 80);
  assert.equal(budget.activeTimeMs, 90000);
  const expected =
    { study: 80, 'key-local': 80, joint: 70, 'joint-local': 70, 'joint-key': 80, 'joint-key-local': 80 }[
      name
    ] ?? 34;
  assert.deepEqual([actions, won], [expected, expected < 80], name);
  if (won && actions === 34) assert.deepEqual(commands(file), commands('native-DIMS'));
  arms[name] = { won, actions, prefixHash };
}
assert.deepEqual(commands('fixed-study-DIMS'), commands('../c04/native-DIMS'));
assert.deepEqual(commands('fixed-study-DIMS'), commands('fixed-key-local-DIMS'));
assert.deepEqual(commands('fixed-full-DIMS').slice(0, 4), commands('fixed-study-DIMS').slice(0, 4));
assert.deepEqual(commands('fixed-study-DIMS'), commands('fixed-joint-key-local-DIMS'));
const variants = {};
for (const v of ['reflection', 'palette-controls']) {
  const [result] = levels(v + '-DIMS');
  variants[v] = result;
  assert.equal(result.won, true);
}
const ss12 = levels('real-SS12');
// Sensitivity of recognition only. Neither alternative is played or assumed correct.
const { s, g } = JSON.parse(read('real-SS12.probe'));
s.tiles = new Map(s.tiles);
assert.equal(motionBoard(s, g), undefined);
const objects = [...s.tiles.values()].filter((t) => t.object);
const subsets = Object.values(Object.groupBy(objects, (t) => t.pixels.join())).map((group) => {
  const tiles = new Map([...s.tiles].map(([k, v]) => [k, { ...v, object: group.includes(v) }]));
  const board = motionBoard({ ...s, tiles }, g);
  return { kept: group.length, decoded: !!board, plain: board?.plain };
});
const interactions = JSON.parse(read('real-SS12'))
  .effects.slice(previous.native.reduce((n, r) => n + r.actions, 0))
  .filter((t) => t[8] === 'test observed object interaction').length;
assert.deepEqual(subsets.map((r) => r.kept).sort(), [1, 2]);
assert.ok(subsets.every((r) => r.decoded && !r.plain));
assert.deepEqual(ss12, [...previous.native, previous.comparisons.long.at(-1)]);
const controls = {};
for (const [game, expected] of Object.entries(previous.controls)) {
  const [result] = levels('native-' + game);
  assert.deepEqual(result, expected);
  controls[game] = result;
}
const reserved = {};
for (const game of ['HDL2', 'HDL3']) {
  const [result] = levels('native-' + game);
  assert.deepEqual(result, levels('held-' + game)[0]);
  reserved[game] = result;
}
const ui = JSON.parse(read('ui.json'));
assert.deepEqual(ui.errors, []);
assert.deepEqual(
  [ui.first.game, ui.first.level, ui.first.mode, ui.first.completed, ui.first.actions],
  ['DIMS', '1', 'sic', 0, 0],
);
assert.deepEqual([ui.s.level, ui.s.completed, ui.s.actions], ['2', 1, 34]);
const [{ executedTickets: ts }] = rows('ct/context-roles.jsonl');
const continued = ts.length - new Set(ts.map((t) => t.decisionRevision)).size;
const physical = measureContextRoles(ts, continued);
const result = {
  engine,
  native,
  second,
  draw: 1,
  arms,
  variants,
  physical,
  ui: { start: ui.first, end: ui.s },
  ss12,
  recognition: { objects: objects.length, subsets, interactions },
  controls,
  reserved,
};
writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
if (full) compareHistory({ dir, engine, full, rows }, 'continuite-c4.json', { DIMS: 1 });
