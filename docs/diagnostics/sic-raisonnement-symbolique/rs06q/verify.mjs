import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { observablePolicies } from '../../../../src/sic/inner-voice-policy.ts';
import { valueInformation } from '../../../../src/sic/inner-voice-information.ts';
const [dir, out] = process.argv.slice(2);
const load = (name) => JSON.parse(readFileSync(join(dir, name + '.json'), 'utf8'));
const current = load('current'),
  legacy = load('legacy'),
  withdrawn = load('withdrawn'),
  unresolved = load('unresolved');
const evidence = (t) => [t.record[0].digest, t.record[0].input, t.record[1].digest];
const commands = (t) => t.record.slice(0, -1).map((s) => s.input);
const path = (t) => ({ commands: commands(t), credit: t.credits });
for (const r of [...current, ...legacy, ...withdrawn, ...unresolved]) {
  assert.equal(r.path.length + 1, r.record.length);
  assert.ok(r.path.length <= r.budget);
  assert.equal(r.record[0].input, 0);
  assert.equal(r.credits, Number(new Set(r.record.at(-1).values).size === 1));
}
// Both controls get the same ordered sites and the complete first transition.
// Neither uses the stored law parameters to calculate the next input.
function controls(t) {
  const [before, now] = t.record;
  const target = now.values.findIndex((v) => now.values.filter((w) => v === w).length === 1);
  const changed = before.values.flatMap((v, i) => (v === now.values[i] ? [] : [i]));
  assert.equal(changed.length, 1);
  assert.ok(target >= 0);
  const informed = before.input + (target - changed[0]);
  const result = (input) => ({ input, credit: Number(t.gain * input + t.offset === target) });
  return { visual: result(target), informed: result(informed) };
}
assert.equal(current.length, 4);
assert.equal(legacy.length, current.length);
assert.equal(withdrawn.length, current.length);
const rows = current.map((t, i) => {
  const b = legacy[i],
    cut = withdrawn[i];
  for (const alt of [b, cut]) {
    assert.deepEqual(
      [alt.vertical, alt.offset, alt.gain, alt.budget],
      [t.vertical, t.offset, t.gain, t.budget],
    );
    assert.deepEqual(evidence(alt), evidence(t));
  }
  const c = controls(t);
  assert.equal(t.credits, 1);
  assert.equal(t.budget, 2);
  assert.equal(b.credits, Number(t.offset === 0));
  assert.equal(c.visual.credit, Number(t.offset === 0));
  assert.equal(c.informed.credit, 1);
  assert.equal(cut.credits, 0);
  assert.equal(cut.proofs.length, 0);
  assert.equal(t.proofs.length, 1);
  const [p] = t.proofs;
  assert.equal(p.order, 2);
  const [d] = p.dependencies;
  assert.equal(d.from, 1);
  assert.equal(d.source.command, 'ACTION6:' + t.path[0].join(','));
  assert.equal(d.source.after, p.at);
  assert.equal(d.withProof, 'ACTION6:' + t.path[1].join(','));
  assert.equal(d.withProof, p.command);
  assert.equal(d.withoutProof, null);
  assert.ok(t.receipts.length === 1 && t.receipts[0].applied && t.receipts[0].result === 'credit');
  const { input, effect, offset, nextInput, target } = d.projection;
  assert.deepEqual(
    [input, effect, offset, nextInput, target],
    [0, t.offset, t.offset, c.informed.input, c.visual.input],
  );
  assert.equal(d.predicts.axis, target);
  assert.equal(d.predicts.protect, effect);
  assert.equal(t.record[2].values[target], d.predicts.value);
  assert.equal(t.record[2].values[effect], d.predicts.retained);
  return {
    vertical: t.vertical,
    first: evidence(t)[0],
    at: evidence(t)[2],
    path: t.path,
    projection: d.projection,
    common: path(t),
    legacy: path(b),
    withoutTicket: path(cut),
    ...c,
  };
});
for (const i of [0, 2]) {
  const [a, b] = rows.slice(i, i + 2);
  assert.equal(a.at, b.at);
  assert.notEqual(a.first, b.first);
  assert.notDeepEqual(a.path[1], b.path[1]);
  assert.deepEqual(a.path[0], b.path[0]);
}
assert.equal(unresolved.length, 3);
const indistinguishable = [current[1], ...unresolved];
for (const t of indistinguishable) {
  assert.deepEqual(evidence(t), evidence(current[1]));
  assert.deepEqual(t.path.slice(0, 2), current[1].path);
  if (t.gain === 2) assert.equal(t.receipts[0].result, 'suspended');
}
assert.deepEqual(
  indistinguishable.map((r) => r.credits),
  [1, 0, 1, 1],
);
// Only for this finite benchmark: two hidden laws, four public commands.
// Every failure to finish after the first probe gives the same visible return.
// Consequently any adaptive choice has a fixed open-loop equivalent.
const addresses = [0, 1, 2, 3];
const fixed = (steps) =>
  steps === 0 ? [[]] : addresses.flatMap((i) => fixed(steps - 1).map((xs) => [i, ...xs]));
const wins = (i, gain) => gain * i + 1 === 3;
function options(gain, steps) {
  return addresses.map((i) => ({
    command: String(i),
    cost: 1,
    observation: 'unchanged',
    outcome: wins(i, gain) ? 'credit' : steps === 1 ? 'lost' : options(gain, steps - 1),
  }));
}
const limits = [1, 2].map((steps) => {
  const worlds = [1, 2];
  const scored = fixed(steps)
    .map((script) => {
      const first = worlds.map((g) => script.findIndex((i) => wins(i, g)));
      return {
        script,
        wins: first.filter((k) => k >= 0).length,
        cost: first.reduce((s, k) => s + (k < 0 ? steps : k + 1), 0),
      };
    })
    .sort((a, b) => b.wins - a.wins || a.cost - b.cost);
  const policies = observablePolicies(
    worlds.map((g) => options(g, steps)),
    { steps, nodes: 100, resource: 0, closed: true },
  );
  assert.equal(policies.truncated, false);
  assert.equal(policies.status, steps === 1 ? 'no-policy-in-closed-scope' : 'witness');
  const native = indistinguishable.filter((t) => t.budget === steps + 1);
  const taken = {
    wins: native.reduce((s, t) => s + t.credits, 0),
    cost: native.reduce((s, t) => s + t.path.length - 1, 0),
  };
  const value = valueInformation(worlds.length, scored[0], taken);
  assert.equal(value.decision, 'common');
  assert.equal(value.saved, 0);
  assert.equal(value.rescued, 0);
  return {
    remaining: steps,
    guarantee: policies.status,
    fixed: scored[0],
    native: taken,
    decision: value.decision,
    paths: native.map(path),
  };
});
const results = { rows, limits };
console.log(
  rows.map((r) => [
    r.vertical,
    r.projection.offset,
    r.common.commands,
    r.common.credit,
    r.legacy.credit,
    r.visual.credit,
    r.informed.credit,
  ]),
);
console.log(limits.map((t) => [t.remaining, t.guarantee, t.fixed, t.decision]));
if (out) {
  const data = JSON.stringify(results, null, 2) + '\n';
  if (existsSync(out)) assert.equal(readFileSync(out, 'utf8').replaceAll('\r', ''), data);
  else writeFileSync(out, data, { flag: 'wx' });
}
