import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const root = process.argv[2];
const read = (folder, code) => JSON.parse(readFileSync(join(root, folder, code + '.jsonl')));
const step = (s) => Number(s.split(':revision:')[1].split(':')[0]);
const games = [];
for (const [game, code, base, levels, actions, checks, supports] of [
  ['SYME', 'SYME-C03', '07J', 1, 9, 45, 1],
  ['DNOI', 'silence', '07X', 6, 59, 1, 4],
]) {
  const run = read('07Y', code),
    ref = read(base, code);
  for (const k of ['trace', 'effects', 'series', 'recoveries', 'actions', 'levels', 'authority'])
    assert.deepEqual(run[k], ref[k]);
  assert.equal(run.reason, 'target_levels_completed');
  assert.equal(run.authority, actions);
  assert.equal(run.actions, actions);
  assert.equal(run.levels, levels);
  assert.equal(run.levelStats.length, levels);
  assert.ok(
    run.levelStats.every(
      (l, i) =>
        l.won &&
        l.activeMs <= l.budget.activeTimeMs &&
        l.actions <= l.budget.actions &&
        l.prefixHash === ref.levelStats[i].prefixHash,
    ),
  );
  const a = run.experiment;
  assert.deepEqual(a.checks, { total: checks, partial: 0, rejected: 0 });
  const steps = run.effects.flatMap((effect, i) => (effect[7] === 'sic_learn_correspondence' ? [i + 1] : []));
  assert.deepEqual(
    a.observed.map((e) => step(e.source)),
    steps,
  );
  assert.equal(steps.length, game === 'SYME' ? 9 : 1);
  let projections = 0;
  for (const [i, { source, candidate, index }] of a.observed.entries()) {
    const { agreement, expected, hypotheses } = candidate;
    assert.equal(agreement.history, a.observed[i - index].source);
    assert.equal(agreement.predicted, String(expected));
    assert.equal(agreement.supports, supports);
    assert.equal(new Set(hypotheses).size, supports);
    assert.deepEqual(agreement.missing, []);
    assert.equal(agreement.rule, supports > 1 ? 'C15' : undefined);
    if (index > 0) projections++;
  }
  assert.equal(projections, game === 'SYME' ? 7 : 0);
  games.push({
    game,
    intervention: code,
    reference: base,
    levels,
    actions,
    checks,
    correspondence: steps.length,
    projections,
    supports,
    trace: run.trace,
  });
}
console.log(JSON.stringify({ games }, null, 2));
