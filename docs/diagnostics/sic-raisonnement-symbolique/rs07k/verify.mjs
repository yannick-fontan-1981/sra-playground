import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const read = (lot, file) => JSON.parse(readFileSync(join(process.argv[2], lot, file + '.jsonl'), 'utf8'));
const result = [];
for (const [code, cut] of [
  ['SYME', 'C03'],
  ['DNOI', 'C27'],
]) {
  const file = code + '-' + cut;
  const normal = read('07K', code),
    ref = read('06T', code);
  const path = read('07K', file),
    control = read('07J', file);
  for (const [a, b] of [
    [normal, ref],
    [path, control],
  ]) {
    assert.equal(a.trace, b.trace);
    assert.equal(a.reason, 'target_levels_completed');
    assert.equal(a.actions, a.authority);
    assert.deepEqual(a.recoveries, b.recoveries);
    assert.deepEqual(a.effects, b.effects);
    assert.deepEqual(a.series, b.series);
    for (const [i, l] of a.levelStats.entries()) {
      assert.deepEqual(l.budget, b.levelStats[i].budget);
      assert.ok(l.won && l.actions <= l.budget.actions && l.activeMs <= l.budget.activeTimeMs);
      assert.equal(l.prefixHash, b.levelStats[i].prefixHash);
    }
  }
  assert.deepEqual(normal.experiment.corrections, ref.experiment.corrections);
  const reads = path.experiment.reflectionReads;
  const shared = [];
  for (const r of reads.filter((r) => r.reader === 'correspondence')) {
    const first = reads.find(
      (p) =>
        p.reader === 'repair' && p.source === r.source && JSON.stringify(p.field) === JSON.stringify(r.field),
    );
    assert.ok(first);
    assert.deepEqual(first.questions, r.questions);
    assert.ok(r.questions.length);
    assert.ok(
      r.questions.every(
        ({ question: q }) => q.source === r.source && q.status === 'possible' && q.id === 'C03',
      ),
    );
    assert.ok(r.transforms.includes('half_turn'));
    assert.ok(!r.questions.some((q) => q.axis === 'half_turn'));
    const step = Number(r.source.split(':revision:')[1].split(':')[0]);
    assert.equal(path.effects[step - 1][7], 'sic_learn_correspondence');
    shared.push({ step, source: r.source, axes: r.questions.map((q) => q.axis), sample: r.questions[0] });
  }
  assert.ok(shared.length > 0);
  result.push({
    code,
    levels: normal.levels,
    actions: normal.actions,
    hash: normal.trace,
    withdrawal: cut,
    controlledActions: path.actions,
    controlledHash: path.trace,
    shared,
  });
}
console.log(JSON.stringify(result, null, 2));
