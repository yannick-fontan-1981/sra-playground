import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const read = (lot, file) => JSON.parse(readFileSync(join(process.argv[2], lot, file + '.jsonl'), 'utf8'));
const full = read('07M', 'HANO'),
  cut = read('07M', 'cut');
for (const [g, prior] of [
  [full, read('06V', 'HANO')],
  [cut, read('07L', 'cut')],
]) {
  assert.equal(g.reason, 'target_levels_completed');
  assert.equal(g.actions, g.authority);
  assert.equal(g.trace, prior.trace);
  assert.deepEqual(g.effects, prior.effects);
  assert.deepEqual(g.series, prior.series);
  assert.deepEqual(g.recoveries, prior.recoveries);
  for (const [i, l] of g.levelStats.entries()) {
    assert.deepEqual(l.budget, prior.levelStats[i].budget);
    assert.ok(l.won && l.actions <= l.budget.actions && l.activeMs <= l.budget.activeTimeMs);
    assert.equal(l.prefixHash, prior.levelStats[i].prefixHash);
  }
}
assert.deepEqual(full.experiment.resources, read('06V', 'HANO').experiment.resources);
const checks = [];
for (const [i, step] of cut.experiment.choices.entries()) {
  const reference = full.experiment.resources[Math.floor(i / 2)];
  const q = reference.questions.find((q) => q.id === 'C04' && q.probe[1] === 'transfer/' + reference.from);
  assert.equal(step.move.source, reference.from);
  assert.equal(step.move.destination, reference.to);
  assert.deepEqual(step.move.expected, reference.config);
  assert.equal(step.question.id, 'C04');
  assert.equal(step.question.status, 'possible');
  assert.deepEqual(step.question.probe, q.probe);
  assert.deepEqual(step.question.forecasts, q.forecasts);
  assert.equal(step.question.source, cut.experiment.choices[i - step.index].source);
  checks.push({
    step: i + 1,
    phase: step.phase,
    index: step.index,
    source: step.source,
    question: step.question,
  });
}
assert.equal(checks.length, cut.actions);
console.log(
  JSON.stringify(
    { levels: full.levelStats.map((l) => l.actions), trace: full.trace, cut: cut.trace, checks },
    null,
    2,
  ),
);
