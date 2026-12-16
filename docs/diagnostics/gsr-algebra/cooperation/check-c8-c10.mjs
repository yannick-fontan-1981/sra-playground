// Reconstruct the contrast without any raw frame or solution in the report.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkRun } from '../../../../scripts/verify-sic-continuity.mjs';

const [dir, out] = process.argv.slice(2);
const read = (f) => readFileSync(join(dir, f), 'utf8');
const rows = (f) => read(f).trim().split('\n').map(JSON.parse);
const levelData = (f) =>
  rows(f + '-DIM2.levels').map(({ level: l }) => ({
    level: l.level,
    won: l.won,
    actions: l.actions,
    activeMs: l.activeMs,
    prefixHash: l.prefixHash,
  }));
const replay = JSON.parse(read('ct/assigned-delivery.jsonl'));
const verified = checkRun(replay);
const ui = JSON.parse(read('ui-DIM2.json'));
assert.equal(ui.first.mode, 'sic');
assert.equal(ui.first.level, '1');
assert.equal(ui.first.actions, 0);
assert.deepEqual(ui.errors, []);
assert.equal(ui.s.completed, 2);
assert.equal(ui.s.actions, 81);
const normal = levelData('first');
assert.deepEqual(
  normal.map((t) => t.won),
  [true, true, false],
);
const variants = {};
for (const name of ['reflection', 'palette-controls']) {
  const levels = levelData(name);
  assert.equal(levels[1].actions, 66);
  assert.ok(levels.every((t) => t.won));
  variants[name] = levels;
}
const arms = {};
let initial, firstRef;
for (const name of ['generic', 'count', 'appearance', 'case', 'schema', 'methods', 'combined', 'permuted']) {
  const [previous, current] = levelData(name);
  const log = rows(name + '-DIM2.method');
  const entry = log.find((v) => v.ref?.includes(':epoch:2:'));
  assert.ok(
    entry.usable &&
      entry.keys === 4 &&
      entry.proofs.length &&
      entry.proofs.every((v) => v.includes(':epoch:1:')),
  );
  const frame = entry.ref.split(':frame:').at(-1);
  initial ??= previous.prefixHash;
  firstRef ??= frame;
  assert.equal(initial, previous.prefixHash);
  assert.equal(frame, firstRef);
  const controls = log.filter((v) => v.arm);
  assert.equal(current.won, !['count', 'appearance', 'permuted'].includes(name));
  assert.equal(current.actions, current.won ? 66 : 80);
  if (name !== 'generic' && name !== 'count')
    assert.equal(current.prefixHash, arms[current.won ? 'generic' : 'count'].result.prefixHash);
  arms[name] = {
    result: current,
    queries: controls.length,
    first: controls[0],
    next: controls[1],
    inherited: { controls: entry.keys, evidence: entry.proofs.length },
  };
}
const cases = JSON.parse(read('cases.json')).cases;
assert.equal(cases.length, 1);
const source = JSON.parse(read('archive/destination-set.jsonl'));
checkRun(source);
const tickets = source.executedTickets.filter(
  (t) => t.actorPlan?.strategy === 'load_the_platforms_for_permanent_crossing',
);
assert.equal(tickets.length, 52);
const summary = {
  normal,
  variants,
  verified,
  ui: { first: ui.first, end: ui.s },
  origin: { code: source.code, level: tickets[0].level, actions: tickets.length },
  cases,
  initial,
  firstRef,
  arms,
};
writeFileSync(out, JSON.stringify(summary, null, 2) + '\n');
console.log('Passed', Object.keys(arms).length, 'arms');
