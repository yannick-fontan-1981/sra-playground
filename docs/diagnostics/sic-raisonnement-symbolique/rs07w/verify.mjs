import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { captureChoiceRationale } from '../../../../src/sic/choice-rationale.ts';
import { renderSentence } from '../../../../src/sic/reasoning-english.ts';
const [file, reference] = process.argv.slice(2);
const read = (p) => JSON.parse(readFileSync(p));
const run = read(file),
  before = read(reference);
assert.equal(run.actions, 48);
assert.equal(run.actions, run.authority);
assert.equal(run.levels, 6);
assert.equal(run.trace, before.trace);
assert.equal(run.reason, 'target_levels_completed');
assert.deepEqual(
  run.levelStats.map((l) => l.prefixHash),
  before.levelStats.map((l) => l.prefixHash),
);
assert.ok(
  run.levelStats.every((l) => l.won && l.actions <= l.budget.actions && l.activeMs <= l.budget.activeTimeMs),
);
assert.deepEqual(
  run.effects.map((e) => e.slice(0, 8)),
  before.effects.map((e) => e.slice(0, 8)),
);
const trials = run.experiment.explanations;
assert.equal(trials.length, 48);
const samples = [],
  counts = { aliases: 0, single: 0, measured: 0 };
for (const [i, e] of trials.entries()) {
  const { source, level, legacy, situation, recommendation: r, palette } = e;
  const choice = captureChoiceRationale(legacy.choice, {
    observationRef: source,
    level,
    sequence: i,
    stepIndex: 0,
  });
  assert.ok(choice);
  assert.equal(r.history, source);
  assert.equal(r.supports, 1);
  assert.equal(r.rule, undefined);
  const why = renderSentence(choice.clause, palette);
  assert.equal(why, legacy.why);
  const expected = renderSentence(choice.expected ?? choice.goal, palette);
  assert.equal(expected, legacy.expected);
  for (const text of [why, situation]) {
    assert.doesNotMatch(text, /rules agree|two compatible|2 compatible/i);
    assert.match(text, /1 compatible rule/);
  }
  const facts = choice.facts;
  assert.equal(facts.supports ?? facts.models, r.supports);
  if (facts.ruleWitness) {
    counts.measured++;
    assert.equal(facts.predictions.length, r.predicates);
    assert.equal(facts.models, r.predicates);
    assert.deepEqual(facts.predicateGroups, [facts.compatible.map((m) => m.predicate_ref)]);
  }
  if (r.predicates > 1) counts.aliases++;
  else counts.single++;
  if ([0, 1, 8, 16, 24, 32, 40].includes(i))
    samples.push({ step: i + 1, level, predicates: r.predicates, supports: r.supports, why, expected });
}
assert.equal(counts.aliases, 40);
assert.equal(counts.single, 8);
console.log(
  JSON.stringify(
    { code: run.code, trace: run.trace, actions: run.actions, levels: run.levels, counts, samples },
    null,
    2,
  ),
);
