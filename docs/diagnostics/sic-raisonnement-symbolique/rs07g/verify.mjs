import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { opportunity } from '../../../../src/sic/access-questions.ts';
const root = process.argv[2];
const read = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'));
const a = read('07G/normal.jsonl'),
  b = read('07G/cut.jsonl'),
  old = read('07F/HOLE.jsonl'),
  prior = read('06U/HOLE.jsonl');
const shared = read('07G/cut.jsonl.audit.shared');
for (const g of [a, b, old]) {
  assert.equal(g.reason, 'target_levels_completed');
  assert.equal(g.levels, 1);
  assert.deepEqual(g.recoveries, { reset: 0, undo: 0 });
  assert.equal(g.actions, g.authority);
  assert.deepEqual(g.levelStats[0].budget, prior.levelStats[0].budget);
}
assert.equal(a.levelStats[0].prefixHash, prior.levelStats[0].prefixHash);
assert.equal(a.levelStats[0].prefixHash, b.levelStats[0].prefixHash);
assert.deepEqual(a.effects, prior.effects.slice(0, 5));
assert.equal(a.actions, 5);
assert.equal(b.actions, 5);
assert.equal(old.actions, 6);
assert.deepEqual(b.experiment.cuts, old.experiment.cuts);
assert.deepEqual(b.effects.slice(0, 4), old.effects.slice(0, 4));
// The original owner has one more historical reference from its first selection.
assert.deepEqual(b.effects[4].slice(0, 9), a.effects[4].slice(0, 9));
assert.deepEqual([b.effects[4][9], a.effects[4][9]], [3, 4]);
assert.equal(old.effects[4][2], 0);
assert.deepEqual(old.effects[4][1], old.effects[3][1]);
const selection = b.experiment.cuts.find((c) => c.source === shared.before);
const [need] = selection.conditions;
assert.equal(need.condition, 'selection/' + shared.to);
assert.notEqual(shared.from, shared.to);
const next = a.experiment.access.events.find((e) => e.source === shared.after);
assert.equal(next.kind, b.effects[4][7]);
assert.notEqual(next.kind, b.effects[3][7]);
const [q] = opportunity(shared.after, [need.condition], [[need.consumer, need.condition]]);
assert.equal(q.id, 'C09');
assert.ok(next.questions.some((r) => JSON.stringify(r) === JSON.stringify(q)));
assert.equal(next.input.data.x, b.effects[4][1].x);
assert.equal(next.input.data.y, b.effects[4][1].y);
console.log(
  JSON.stringify(
    {
      normal: a.actions,
      priorCut: old.actions,
      cut: b.actions,
      shared,
      producer: b.effects[3][7],
      consumer: b.effects[4][7],
      prefix: b.levelStats[0].prefixHash,
      opportunity: q,
    },
    null,
    2,
  ),
);
