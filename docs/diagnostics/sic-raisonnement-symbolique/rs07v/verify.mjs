import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, prior, baseline] = process.argv.slice(2);
const read = (d, n) => JSON.parse(readFileSync(join(d, n + '.jsonl')));
const ref = read(baseline, 'CATL-grouped'),
  failure = read(prior, 'prediction'),
  full = read(dir, 'none'),
  recovery = read(dir, 'prediction');
for (const r of [full, recovery]) {
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.actions, r.authority);
  assert.equal(r.actions, 48);
  assert.equal(r.levels, 6);
  assert.equal(r.trace, ref.trace);
  assert.deepEqual(
    r.levelStats.map((l) => l.prefixHash),
    ref.levelStats.map((l) => l.prefixHash),
  );
  assert.ok(r.levelStats.every((l) => l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions));
  assert.deepEqual(
    r.effects.map((e) => e.slice(0, 6)),
    ref.effects.map((e) => e.slice(0, 6)),
  );
}
assert.deepEqual(full.effects, ref.effects);
assert.deepEqual(recovery.effects.slice(2), full.effects.slice(2));
assert.equal(failure.levels, 0);
assert.deepEqual(failure.experiment.withdrawals, recovery.experiment.withdrawals);
assert.deepEqual(failure.effects[0], recovery.effects[0]);
const events = recovery.experiment.events,
  issued = events.filter((e) => e.kind === 'executed');
assert.equal(issued.length, 47);
const first = issued[0],
  receipt = events.find((e) => e.kind === 'receipt' && e.family === first.family).proof;
assert.equal(receipt.before, recovery.experiment.withdrawals[0].source);
assert.equal(receipt.after, first.ref);
assert.equal(receipt.progress.filled, 1);
assert.equal(receipt.progress.marks, 8);
assert.deepEqual(first.proof.evidence, [receipt.after, receipt.before]);
assert.notDeepEqual(first.proof.action.data, recovery.effects[0][1]);
assert.equal(first.proof.recommendation.predicates, 2);
for (const [i, e] of issued.entries()) {
  assert.equal(e.proof.recommendation.history, e.ref);
  assert.equal(e.proof.recommendation.supports, 1);
  assert.equal(e.proof.recommendation.rule, undefined);
  assert.deepEqual(e.proof.action.data, recovery.effects[i + 1][1]);
}
console.log(
  JSON.stringify(
    {
      code: full.code,
      trace: full.trace,
      actions: full.actions,
      levels: full.levels,
      previously: failure.reason,
      firstReader: recovery.effects[0][7],
      receipt,
      recovered: first,
    },
    null,
    2,
  ),
);
