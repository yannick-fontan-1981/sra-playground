import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { predictPlacement, reviewPlacement } from '../../../../src/sic/ordered-placement.ts';
const [dir, file] = process.argv.slice(2);
const baseline = JSON.parse(readFileSync(new URL('../rs06m/resultats.json', import.meta.url)));
const trace = readFileSync(new URL('../rs06m/jeux.csv', import.meta.url), 'utf8')
  .split(/\r?\n/)
  .find((l) => l.startsWith('MIND,'))
  .split(',')
  .at(-1);
const refs = readdirSync(dir)
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => {
    assert.equal(readFileSync(join(dir, f, 'source.sha'), 'utf8').trim(), baseline.sha);
    return readFileSync(join(dir, f, 'strict.jsonl'), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse)
      .filter((r) => r.code === 'MIND');
  });
assert.equal(refs.length, 1);
const [b] = refs;
const g = JSON.parse(readFileSync(file, 'utf8'));
assert.equal(b.trace, trace);
assert.equal(g.reason, 'target_levels_completed');
for (const k of ['code', 'levels', 'actions', 'authority', 'effects', 'trace', 'recoveries', 'usage'])
  assert.deepEqual(g[k], b[k], k);
const audit = g.experiment.placements.slice();
const levels = [];
for (const [index, l] of g.levelStats.entries()) {
  assert.ok(l.won && l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions);
  assert.equal(l.prefixHash, b.levelStats[index].prefixHash);
  const level = index + 1;
  const count = { level, actions: l.actions, agreement: 0, unavailable: 0, separation: 0, afterProof: 0 };
  let prior;
  for (const [step, [id, point, , , , completed]] of g.effects.entries()) {
    if (completed !== index || id !== 6) continue;
    const t = audit.shift();
    assert.equal(t.level, level);
    const { plan, measured, proof, previous, before, after } = t;
    assert.ok(!t.stopped);
    assert.equal(plan.source.before, before);
    assert.deepEqual(JSON.parse(plan.source.action), ['ACTION6', point.x, point.y]);
    assert.deepEqual(previous, prior);
    const empty = plan.initial.at(-1);
    assert.deepEqual(
      JSON.parse(JSON.stringify(predictPlacement(plan.source, plan.initial, empty, prior))),
      plan,
    );
    const verdict = reviewPlacement(plan, plan.source, after, plan.initial, measured);
    assert.equal(verdict.verdicts.sequence, 'confirmed');
    assert.deepEqual(proof, prior ?? verdict.proof);
    if (prior) count.afterProof++;
    else if (plan.choices.length === 1) count.unavailable++;
    else if (!plan.contrast) count.agreement++;
    else {
      assert.equal(proof.law, 'sequence');
      assert.equal(plan.contrast.rule, 'C13');
      assert.equal(verdict.verdicts.column, 'contradicted');
      count.separation++;
      count.witness = {
        step: step + 1,
        point,
        before,
        after,
        initial: plan.initial,
        choices: plan.choices,
        measured,
      };
      prior = proof;
    }
  }
  levels.push(count);
}
assert.equal(audit.length, 0);
assert.equal(g.experiment.placements.length, 75);
assert.equal(levels[3].witness.step, 37);
console.log(
  JSON.stringify(
    {
      reference: baseline.sha,
      trace,
      commands: g.actions,
      authority: g.authority,
      placements: g.experiment.placements.length,
      levels,
    },
    null,
    2,
  ),
);
