import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const read = (file) => JSON.parse(readFileSync(join(process.argv[2], file), 'utf8'));
const reference = readFileSync(new URL('../rs06t/resultats.jsonl', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .map(JSON.parse);
const initial = read('07J/initial.json');
const tria = reference.find((r) => r.code === 'TRIA');
assert.deepEqual(tria.affected, []);
assert.equal(tria.scope, 'initial-proposal-only');
const cases = [];
for (const file of ['SYME-C03', 'DNOI-C03', 'SYME-C10', 'DNOI-C10', 'DNOI-C27', 'SYME-both']) {
  const [code, rule] = file.split('-');
  const prior = read('06T/' + code + '.jsonl'),
    current = read('07J/' + file + '.jsonl');
  assert.equal(reference.find((r) => r.code === code).trace, prior.trace);
  assert.equal(current.code, code);
  const normal = prior.levelStats.slice(0, current.target),
    actions = normal.reduce((n, l) => n + l.actions, 0);
  const resume = (levels) => levels.reduce((n, l) => n + l.costs.resume.count, 0);
  assert.equal(current.actions, current.authority);
  assert.deepEqual(current.recoveries, { reset: 0, undo: 0 });
  assert.equal(current.experiment.repairWithdrawal.rule, rule === 'both' ? 'C03' : rule);
  assert.ok(current.experiment.repairWithdrawal.scenes.length);
  for (const [i, l] of current.levelStats.entries()) assert.deepEqual(normal[i].budget, l.budget);
  const changed = current.effects.findIndex(
    (e, i) => JSON.stringify(e.slice(0, 2)) !== JSON.stringify(prior.effects[i]?.slice(0, 2)),
  );
  const readers = current.effects.flatMap((e, i) => (e[7] !== prior.effects[i]?.[7] ? [i + 1] : []));
  if (file !== 'SYME-both') {
    assert.equal(current.reason, 'target_levels_completed');
    assert.equal(current.actions, actions);
    assert.equal(current.levels, normal.length);
    if (file === 'DNOI-C03') {
      assert.equal(changed, 1);
      assert.deepEqual(current.effects[1][1], prior.experiment.corrections[1].noMirror);
      assert.deepEqual(current.effects[2][1], prior.effects[1][1]);
    } else {
      assert.equal(changed, -1);
      assert.equal(current.trace, normal.at(-1).prefixHash);
    }
  }
  if (file === 'SYME-both') {
    assert.equal(current.reason, 'session_action_budget');
    assert.equal(current.actions, normal[0].budget.actions);
    assert.equal(current.levels, 0);
    assert.equal(changed, 0);
  }
  if (file === 'SYME-C03') {
    assert.ok(prior.experiment.corrections[0].source.endsWith(':frame:' + initial.hash));
    assert.deepEqual(initial.actions[0], current.effects[0][1]);
    assert.deepEqual(initial.site.hypotheses, ['horizontal']);
    assert.ok(current.effects.every((e) => e[7] === 'sic_learn_correspondence'));
  }
  if (rule === 'C10') {
    assert.deepEqual(current.series, []);
    assert.equal(
      resume(current.levelStats) - resume(normal),
      prior.experiment.corrections.filter((e) => e.level <= normal.length && e.projected > 0).length,
    );
  }
  if (rule === 'C27') assert.deepEqual(readers, [8]);
  cases.push({
    file,
    actions,
    without: current.actions,
    levels: current.levels,
    reason: current.reason,
    before: normal.at(-1).prefixHash,
    after: current.trace,
    resume: resume(normal),
    withoutResume: resume(current.levelStats),
    firstChange: changed < 0 ? null : changed + 1,
    firstReaderChange: readers[0] ?? null,
    readers: [...new Set(current.effects.map((e) => e[7]))],
  });
}
console.log(JSON.stringify({ initial, tria, cases }, null, 2));
