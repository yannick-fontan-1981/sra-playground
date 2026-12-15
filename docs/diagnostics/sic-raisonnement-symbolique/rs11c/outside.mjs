// Discriminate effects using SS15's archived commands, without replaying the game.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const calls = [];
globalThis.captureTrial = (test, result) => {
  calls.push({ test, result });
  return globalThis.disableP26;
};
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/inner-voice-refutations.ts')) return mod;
    const tag = 'const { source, input, subject, predictions } = test;';
    assert.ok(String(mod.source).includes(tag));
    return {
      ...mod,
      source: String(mod.source).replace(tag, 'if(globalThis.captureTrial(test,result))return; ' + tag),
    };
  },
});
const { groupFor, pressureTest, revisePressure, crossingRoles } = await import(
  '../../../../src/sic/pressure-hypotheses.ts'
);
hook.deregister();
const [, run] = JSON.parse(readFileSync(new URL('../rs09u/parcours.json', import.meta.url)));
assert.equal(run.code, 'SS15');
const rows = run.changes.filter((t) => t.level === 5);
const state = (t) => ({ actors: [], loads: [], reflectors: [], supports: [], subjects: t.active });
const evidence = [];
for (const { cell, sites, initial } of rows[0].groups) {
  let current = initial;
  let group = groupFor(sites, state(initial), initial.gate === 'open', initial.ref);
  for (const row of rows) {
    const record = row.groups.find((g) => g.cell === cell);
    const result = record.result;
    const step = { action: row.command, before: state(current), after: state(result) };
    const trial = pressureTest(group, cell, row.ref, step);
    assert.deepEqual(
      trial.forecasts,
      [row.test, ...(row.test.peers ?? [])].find((t) => t.cell === cell).forecasts,
    );
    const examine = (value, ref = row.ref) =>
      revisePressure(group, trial, ref, result.ref, state(result), value);
    const opened = result.gate === 'open';
    assert.equal(examine(undefined), undefined);
    assert.equal(examine(opened, 'stale'), undefined);
    const active = examine(opened);
    const { test, result: answer } = calls.at(-1);
    assert.equal(test.input, trial.input);
    assert.equal(test.source, row.ref);
    assert.equal(answer.after, result.ref);
    assert.equal(answer.value, result.gate);
    assert.deepEqual(
      active.live.map((t) => t.id),
      record.live,
    );
    globalThis.disableP26 = true;
    assert.equal(examine(opened), undefined);
    delete globalThis.disableP26;
    const opposite = examine(!opened);
    const reverse = trial.forecasts.filter((t) => t.outcome !== result.gate).map((t) => t.model);
    assert.deepEqual(
      opposite.live.map((t) => t.id),
      reverse,
    );
    evidence.push({
      cell,
      turn: row.step,
      action: trial.input,
      observed: answer.value,
      kept: record.live,
      ifReversed: reverse,
    });
    group = active;
    current = result;
  }
  assert.deepEqual(crossingRoles(group, cell, state(current), current.ref), sites);
}
delete globalThis.captureTrial;
assert.equal(evidence.length, 8);
console.log(JSON.stringify(evidence, null, 2));
