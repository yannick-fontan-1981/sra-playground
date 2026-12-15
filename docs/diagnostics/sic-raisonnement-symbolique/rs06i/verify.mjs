import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [gDir, iDir, out] = process.argv.slice(2);
function load(mode, mirror) {
  const read = (ext) =>
    JSON.parse(readFileSync(join(mode === 'full' ? gDir : iDir, mode + '.json' + ext), 'utf8'));
  const run = read('').find((r) => r.mirror === mirror);
  const actions = read('.actions.json').filter((a) => a.mirror === mirror);
  assert.equal(actions.length, run.n);
  const steps = read('.steps.json');
  const split = steps.findIndex((s, i) => i > 0 && s.level === 1 && steps[i - 1].level === 2);
  const trace = (split === -1 ? steps : mirror ? steps.slice(0, split) : steps.slice(split)).filter(
    (t) => t.level === 2,
  );
  assert.equal(trace[0].step, run.credits[0] + 1);
  for (const t of trace) assert.deepEqual(t.point, [actions[t.step - 1].x, actions[t.step - 1].y]);
  return { run, actions, trace };
}
const g = load('full', true),
  local = load('local', true);
assert.deepEqual(g.run.credits, [9]);
assert.deepEqual(local.run.credits, [9, 33]);
assert.deepEqual(local.actions.slice(0, 13), g.actions.slice(0, 13));
const facts = ({ open, ...data }) => data;
assert.deepEqual(g.trace.slice(0, 4).map(facts), local.trace.slice(0, 4).map(facts));
const unknown = local.trace[3];
assert.deepEqual(unknown.sizes, [1, 1, 1, 0]);
assert.equal(unknown.changed, 2);
assert.equal(unknown.match, null);
assert.equal(unknown.open, true);
assert.equal(g.trace[3].open, false);
assert.equal(g.actions[13].kind, 'sic_subset_experiment');
assert.equal(local.actions[13].kind, 'sic_verify_slot_permutation');
assert.equal(local.run.receipts.find((t) => t.n === 14).local, 4);
assert.equal(g.actions.filter((t) => !t.pixels).length, 46);
assert.ok(local.actions.every((t) => t.pixels > 0));
assert.ok(local.actions.slice(13).every((t) => t.x !== unknown.point[0] || t.y !== unknown.point[1]));
assert.ok(local.trace.every((t) => t.open && t.match !== false));
assert.equal(local.trace.filter((t) => t.match === true).length, 16);
const [other, selective, blind] = ['full', 'local', 'blind'].map((mode) => load(mode, false));
for (const trial of [selective, blind]) {
  assert.deepEqual(trial.actions, other.actions);
  assert.deepEqual(trial.run, other.run);
  assert.deepEqual(trial.trace.map(facts), other.trace.map(facts));
}
const contradicted = selective.trace.find((t) => t.match === false);
assert.equal(contradicted.step, 18);
assert.equal(contradicted.open, false);
assert.equal(blind.trace.find((t) => t.step === 18).open, true);
const compress = ({ run, actions }) => ({
  credits: run.credits,
  actions: actions.length,
  noEffect: actions.filter((t) => !t.pixels).length,
});
const decision = (t) => ({
  step: t.step,
  ref: t.hash,
  feedback: t.after,
  point: t.point,
  change: t.changed,
  sizes: t.sizes,
  match: t.match,
});
const result = {
  mirror: {
    base: compress(g),
    local: compress(local),
    unknown: decision(unknown),
    different: [g.actions[13], local.actions[13]],
    confirmed: 16,
  },
  shift: {
    base: compress(other),
    local: compress(selective),
    blind: compress(blind),
    contradicted: decision(contradicted),
    differentActions: 0,
  },
};
console.log(result);
if (out) writeFileSync(out, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(result, JSON.parse(readFileSync(new URL('results.json', import.meta.url))));
