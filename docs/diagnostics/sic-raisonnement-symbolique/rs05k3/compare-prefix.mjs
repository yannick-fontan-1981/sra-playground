import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const rows = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f)));
const [base, r] = rows;
assert.equal(r.levels, 1);
assert.equal(r.reason, 'target_levels_completed');
assert.deepEqual(r.effects, base.effects.slice(0, r.actions));
assert.equal(r.levelStats[0].prefixHash, base.levelStats[0].prefixHash);
assert.deepEqual(r.levelStats[0].budget, base.levelStats[0].budget);
assert.equal(r.rivals.consumed, r.actions);
assert.equal(r.rivals.released, r.actions);
const [trial, use] = r.rivals.decisions;
assert.deepEqual(
  r.rivals.decisions.map((d) => d.seq),
  [3, 4],
);
assert.deepEqual(trial.choices.D, []);
assert.equal(use.models.length, 1);
assert.deepEqual(use.reuse.commands, [use.arms.A]);
for (const d of [trial, use]) assert.equal(new Set(Object.values(d.arms)).size, 1);
const { rule, source, foreign } = use.withdrawals;
assert.ok(source.removed && foreign.removed);
assert.deepEqual(rule.proposals, []);
assert.deepEqual(source.proposals, []);
assert.deepEqual(foreign.proposals, use.reuse.commands);
for (const cut of [rule, source, foreign]) assert.equal(cut.choice, use.arms.A);
assert.deepEqual(r.rivals.experiments[0].seals, base.rivals.experiments[0].seals);
assert.equal(r.rivals.experiments[1].review.results[0].verdict, 'suspended');
console.log(
  JSON.stringify(
    {
      actions: r.actions,
      credits: r.levels,
      prefixHash: r.trace,
      decisions: r.rivals.decisions,
      returns: r.rivals.experiments.map((e) => ({
        seq: e.seq,
        confirmed: e.review.confirmed,
        firstVerdict: e.review.results[0].verdict,
      })),
    },
    null,
    2,
  ),
);
