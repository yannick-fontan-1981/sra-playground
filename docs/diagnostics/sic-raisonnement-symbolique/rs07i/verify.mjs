import assert from 'node:assert/strict';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { reviewContrast } from '../../../../src/sic/configuration-trial-explanation.ts';
import { expectationFor } from '../../../../src/sic/expected-coherences.ts';

const read = (p) => readFileSync(join(process.argv[2], p), 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const [old] = read('07H/solo-SPOR.jsonl');
const path = '07I/SPOR.jsonl';
const [g] = read(path);
const [first, second] = read(path + '.audit.review');
const review = second.review.resolutionObservation;
const previous = first.review.resolutionObservation;
const [question, change] = second.trial.questions;
const recorded = read(path + '.audit');
const event = recorded.find((e) => e.at === second.source);
assert.equal(first.after, second.source);
assert.equal(previous.combinationVerified, false);
assert.ok(previous.sites.every((s) => s.actual === s.from));
assert.equal(event.step, 11);
assert.ok(event.config.failures.includes(first.trial.from + '/' + first.trial.action));
assert.equal(event.opportunity, false);
assert.deepEqual(event.comparison, second.trial);
assert.equal(event.plan.action, second.trial.action);
assert.ok(first.trial.evidence.every((e) => second.trial.evidence.includes(e)));
assert.ok(second.trial.evidence.includes(first.after));
assert.equal(question.id, 'C13');
assert.equal(change.id, 'C11');
for (const q of [question, change]) {
  assert.equal(q.source, second.source);
  const terms = q.evidence.map((e) => e.terms);
  assert.deepEqual(expectationFor(q.id, second.source, ...terms), q);
  for (let i = 0; i < terms.length; i++)
    assert.equal(expectationFor(q.id, second.source, ...terms.filter((_, j) => j !== i)), undefined);
}
assert.equal(review.observedIn, 'old_board_animation');
assert.equal(review.beforeRef, second.source);
assert.equal(review.afterRef, second.after);
assert.ok(review.unchangedFrames > 0 && review.changedElsewhere.pixels > 0);
const contrast = reviewContrast(second.trial, second.source, review.sites);
assert.equal(contrast.supported, 'persistent-marks');
assert.deepEqual(contrast.refuted, ['independent-toggle']);
assert.equal(g.levels, 6);
assert.equal(g.reason, 'target_levels_completed');
assert.equal(g.actions, g.authority);
assert.deepEqual(g.recoveries, { reset: 0, undo: 0 });
assert.deepEqual(g.effects.slice(0, 11), old.effects.slice(0, 11));
assert.equal(old.effects[11][2], 0);
const physical = (e) => e.slice(0, 6);
assert.deepEqual(g.effects.slice(11).map(physical), old.effects.slice(12).map(physical));
const [id, p] = g.effects[11];
assert.equal('ACTION' + id + ':' + p.x + ',' + p.y, second.trial.action);
assert.equal(g.effects[11][5], 1);
for (const [i, l] of g.levelStats.entries()) {
  assert.deepEqual(l.budget, old.levelStats[i].budget);
  assert.ok(l.won && l.actions <= l.budget.actions && l.activeMs <= l.budget.activeTimeMs);
}
const unchanged = [];
for (const file of ['07H/GLOB', '07H/final-CATR']) {
  const audit = read(file + '.jsonl.audit');
  assert.ok(audit.every((row) => !row.trial?.questions));
  unchanged.push({ file, events: audit.length });
}
console.log(
  JSON.stringify(
    {
      before: old.levelStats.map((l) => l.actions),
      after: g.levelStats.map((l) => l.actions),
      beforeHash: old.trace,
      afterHash: g.trace,
      first: previous,
      trial: second.trial,
      observed: review,
      contrast,
      direct: event.plan.action,
      unchanged,
    },
    null,
    2,
  ),
);
