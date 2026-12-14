import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { join } from 'node:path';
const dir = process.argv[2];
const read = (lot, code) => JSON.parse(readFileSync(join(dir, lot, code + '.jsonl'), 'utf8'));
const action = ([id, p]) => (id === 6 ? 'ACTION6:' + p.x + ',' + p.y : 'ACTION' + id);
const index = JSON.parse(readFileSync(new URL('../rs07d/temoins.json', import.meta.url))).controls;
const output = [];
for (const code of ['CONN', 'UPST']) {
  const a = read('07D', code),
    b = read('07E', code);
  const baseline = index.find((t) => t.code === code);
  assert.equal(a.levelStats[0].prefixHash, baseline.prefix);
  for (const g of [a, b]) {
    assert.equal(g.levels, 1);
    assert.equal(g.reason, 'target_levels_completed');
    assert.equal(g.actions, g.effects.length);
    assert.equal(g.authority, g.actions);
    assert.deepEqual(g.recoveries, { reset: 0, undo: 0 });
    const l = g.levelStats[0];
    assert.deepEqual(l.budget, a.levelStats[0].budget);
    assert.ok(l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions);
  }
  const i = a.effects.findIndex((e, j) => action(e) !== action(b.effects[j]));
  assert.ok(i >= 0);
  assert.deepEqual(a.effects.slice(0, i), b.effects.slice(0, i));
  assert.equal(b.experiment.cuts.length, 1);
  const [cut] = b.experiment.cuts;
  const trial = a.relations.proofs.find((p) => p.revision === i + 1).inputTrial;
  assert.equal(trial.at.split(':frame:')[1], cut.at.split(':frame:')[1]);
  assert.equal(+cut.at.split(':revision:')[1].split(':')[0], i + 1);
  assert.equal(cut.chosen, action(a.effects[i]));
  assert.equal(cut.fallback, action(b.effects[i]));
  assert.deepEqual(cut.rules, [b.experiment.specific, 'C13']);
  assert.equal(b.relations.impact.decisions.length, 0);
  assert.deepEqual(cut.rules, trial.rules);
  for (const id of cut.rules) assert.equal(trial.without[id], cut.fallback);
  output.push({
    code,
    rules: cut.rules,
    full: a.actions,
    without: b.actions,
    saved: b.actions - a.actions,
    first: i + 1,
    selected: cut.chosen,
    fallback: cut.fallback,
    withTrace: a.trace,
    withoutTrace: b.trace,
  });
}
console.log(JSON.stringify(output, null, 2));
