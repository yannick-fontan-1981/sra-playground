import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { read, save, loadRun } from './cadres.mjs';
import { sceneFrom, decide } from './lecteur.mjs';

const frames = read('entrees');
const alternatives = [];
for (const frame of frames) {
  for (const variant of [0, 1, 2]) {
    const reference = await decide(sceneFrom(frame, variant));
    globalThis.unconstrained = true;
    let candidate;
    try {
      candidate = await decide(sceneFrom(frame, variant));
    } finally {
      delete globalThis.unconstrained;
    }
    alternatives.push({
      level: frame.o.level_epoch,
      variant,
      joint: reference.cost,
      separate: candidate?.cost ?? null,
      assignments: candidate?.proof.branch?.assignments ?? null,
      expansions: [reference.proof.expanded, candidate?.proof.expanded ?? null],
    });
  }
}
const expected = read('passages');
if (process.argv[2]) {
  const root = process.argv[2];
  const { summary, tickets, records } = loadRun(join(root, 'independant'));
  const main = readFileSync(join(root, 'joint', 'SS11.actions'), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
  assert.deepEqual(main.slice(0, 180), tickets.slice(0, 180));
  const diff = tickets.findIndex((t, i) => JSON.stringify(t.action) !== JSON.stringify(main[i].action));
  const at = records.find((t) => t.kind === 'reason');
  assert.equal(at.ref, main[180].ref);
  assert.deepEqual(at.reason.branch.assignments, alternatives[0].assignments);
  const entry = (x) => ({ ref: x.ref, action: x.action });
  save('joint', {
    summary,
    alternatives,
    first: diff + 1,
    pivot: [entry(main[diff]), entry(tickets[diff])],
    initial: tickets[180],
    matched: 180,
    planned: at.reason.gestures,
    l6: tickets.slice(180).map((t) => [t.ref, t.action, t.index]),
  });
}
const result = read('joint');
assert.deepEqual(result.alternatives, alternatives);
const [before, after] = result.pivot;
assert.equal(before.ref, after.ref);
assert.notDeepEqual(before.action, after.action);
assert.deepEqual(new Set(result.initial.questions), new Set(expected.proof.rules));
const control = result.summary.levels[5];
assert.equal(expected.summary.levels[5].actions, alternatives[0].joint);
assert.equal(result.planned, alternatives[0].separate);
assert.equal(result.l6.length, control.actions);
console.log(
  'Comparaison',
  result.first,
  control.won,
  control.actions,
  alternatives.map((q) => q.separate),
);
