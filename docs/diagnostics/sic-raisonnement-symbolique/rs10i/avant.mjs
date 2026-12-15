import { join } from 'node:path';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { inspect } from '../rs10g/controle.mjs';
import { planFieldCarry, observeFieldCarry } from '../../../../src/sic/observed-field-carry.ts';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
const file = (n) => join(process.argv[2], n);
const path = (n) => new URL(n, import.meta.url);
const text = (n) => readFileSync(n, 'utf8').trim();
const code = 'SS05';
const game = async (n) => {
  const name = file(n);
  const row = text(name)
    .split(/\r?\n/)
    .map(JSON.parse)
    .find((t) => t.code === code);
  return { row, ...(await inspect(name, row)) };
};
const baseline = await game('10G/catalogue/rs05b-21/strict.jsonl');
const prior = await game('10I/sans-garde.jsonl');
const revision = text(file('10I/sans-garde.jsonl.sha'));
assert.equal(prior.row.levels, 0);
const first = prior.row.effects.findIndex(
  (e, i) => JSON.stringify(e.slice(0, 6)) !== JSON.stringify(baseline.row.effects[i].slice(0, 6)),
);
assert.equal(first + 1, 23);
const root = await createGameDispatcher(() => {
  throw Error();
}).dispatch({ type: 'load', code });
const ids = root.availableActionIds.map((id) => 'ACTION' + id),
  inputs = ids.map((action_ref) => ({ action_ref, data: {} }));
const { frames, records } = baseline;
let model, marks, plan;
const decisions = [],
  evidence = [];
const cap = baseline.row.levelStats[0].budget.actions;
for (const [i, t] of records.entries()) {
  if (t.level !== 1) break;
  const frame = frames[i];
  if (!t.index) {
    plan = planFieldCarry(model, frame, inputs, t.ref, cap - i, marks);
    assert.ok(plan);
    decisions.push({
      order: i + 1,
      state: model ?? null,
      marks: marks ?? null,
      frame,
      ref: t.ref,
      left: cap - i,
      steps: plan.steps.map((s) => s.action.action_ref),
      purpose: plan.localRoute?.purpose ?? null,
    });
  }
  const action = plan.steps[t.index].action;
  assert.equal(action.action_ref, t.actionRef);
  marks = plan.marks;
  if (records[i + 1].level === 1)
    model = observeFieldCarry(model, frame, frames[i + 1], action, records[i + 1].ref, ids, marks);
}
for (const [i, t] of prior.records.entries()) {
  if (i <= first) assert.deepEqual(prior.frames[i], frames[i]);
  evidence.push({
    ref: t.ref,
    index: t.index,
    action: t.actionRef,
    after: t.actual.outcome.observation_ref,
    reason: t.actual.outcome.reason,
    frame: prior.frames[i],
  });
}
const start = first - prior.records[first].index;
const alternative = prior.records.slice(start, start + prior.records[start].length).map((t) => t.actionRef);
const from = decisions.find((d) => d.order === start + 1);
const result = {
  revision,
  first: first + 1,
  decision: from.order,
  cap,
  prior: baseline.row.levelStats[0].actions,
  original: from.steps,
  alternative,
  reason: prior.row.reason,
  trace: prior.row.trace,
};
console.log(result);
if (process.argv.includes('--save')) {
  writeFileSync(path('avant.json'), JSON.stringify(result, null, 2) + '\n');
  writeFileSync(
    path('decisions.json.gz'),
    gzipSync(JSON.stringify({ inputs, decisions, evidence }), { level: 9 }),
  );
}
