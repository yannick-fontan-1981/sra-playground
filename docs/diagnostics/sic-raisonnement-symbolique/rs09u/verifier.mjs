import assert from 'node:assert/strict';
import { read, save } from './archive.mjs';
import { measureRelease, isolatedControl } from '../../../../src/sic/control-questions.ts';
import { explainJointCondition } from '../../../../src/sic/inner-voice-joint-condition.ts';
import { expectationFor } from '../../../../src/sic/expected-coherences.ts';
import { valueInformation } from '../../../../src/sic/inner-voice-information.ts';

const [door, remote] = read('parcours');
for (const run of [door, remote]) {
  assert.deepEqual(run.current, run.prior);
  assert.ok(run.current.levels.every((l) => l.won && l.actions <= l.limit));
  assert.equal(run.actions, run.commands.length);
}
const first = door.circuit.find((c) => c.information);
assert.equal(first.step, 47);
assert.equal(first.kind, 'exit');
assert.equal(first.information.exitSteps, door.current.levels[1].actions - first.step + 1);
const { probeSteps } = first.information;
assert.deepEqual(
  first.information.value,
  valueInformation(2, { wins: 2, cost: 0 }, { wins: 2, cost: 2 * probeSteps }),
);
assert.equal(first.information.value.decision, 'common');
assert.ok(!door.circuit.some((d) => d.kind === 'contrast'));
function check(q) {
  const facts = q.evidence.map((e) => e.terms);
  assert.deepEqual(expectationFor(q.id, q.source, ...facts), q);
  for (let i = 0; i < facts.length; i++)
    assert.equal(expectationFor(q.id, q.source, ...facts.filter((_, j) => j !== i)), undefined);
}
for (const q of first.dependencies) check(q);
for (const t of first.releases) check(t.question);

// Replay the recorded proof alone. Replace all candidate holders on one
// of its constant inputs. Keep the pressure vector and output identical.
const tables = [];
for (const run of [door, remote])
  for (const j of run.judgments) {
    const calculate = (s, cut = []) => explainJointCondition(j.effect, j.roles, s, undefined, cut);
    const base = calculate(j.samples);
    assert.equal(base.status, j.status);
    assert.deepEqual(base.required, j.required);
    if (
      !base.required.length ||
      tables.some(
        (t) => t.code === run.code && t.level === j.level && t.effect === j.effect && t.status === j.status,
      )
    )
      continue;
    const cuts = [];
    for (const p of base.required) {
      const role = p.role;
      const full = j.samples.find((s) => s.ref === p.refs[0]);
      const less = j.samples.find((s) => s.ref === p.refs[1]);
      assert.ok(full && less && !less.active.includes(role));
      assert.equal(full.gate, 'open');
      assert.equal(less.gate, 'closed');
      const isolated = [full, less];
      const claims = (s) => calculate(s).required.map((p) => p.role);
      assert.deepEqual(claims(isolated), [role]);
      assert.deepEqual(claims([...isolated].reverse()), [role]);
      for (const id of p.refs) assert.equal(calculate(isolated, [id]).required.length, 0);
      const changed = less.active[0];
      const wrong = less.held
        ? { ...less, held: less.held.filter((h) => h !== changed) }
        : { ...less, occupants: { ...less.occupants, [changed]: 'different' } };
      const missing = { ...less, occupants: { ...less.occupants, [changed]: null } };
      assert.deepEqual(claims([full, wrong]), []);
      assert.deepEqual(claims([full, missing]), []);
      assert.deepEqual(claims([full, wrong, { ...less, ref: 'another' }]), [role]);
      assert.equal(calculate([full, { ...less, gate: 'open' }]).status, 'contradicted');
      const refStep = (ref) =>
        Number(ref.split(':revision:')[1].split(':')[0]) -
        run.current.levels.slice(0, j.level - 1).reduce((s, l) => s + l.actions, 0) -
        1;
      cuts.push({ role, fixed: changed, afterGestures: p.refs.map(refStep) });
    }
    tables.push({ code: run.code, level: j.level, effect: j.effect, status: j.status, cuts });
  }
const samples = new Map(),
  releases = [];
for (const c of remote.changes) {
  assert.equal(c.command, remote.commands[c.order - 1]);
  const group = c.groups[0];
  for (const g of c.groups) {
    assert.equal(g.result.ref, c.after);
    assert.ok(g.live.length > 0);
    const id = c.level + '/' + g.cell,
      prev = samples.get(id) ?? g.initial;
    const at = (p, site) => (p.active.includes(site) ? p.occupants[site] : 'empty');
    const sites = g.sites.map((n) => ({ site: String(n), before: at(prev, n), after: at(g.result, n) }));
    if (c.trial && g === group) {
      const { question } = c.trial;
      check(question);
      assert.equal(question.id, 'C25');
      assert.equal(c.trial.operation, c.command);
      const control = question.probe[1],
        effect = question.forecasts[0][1];
      assert.equal(String(g.cell), effect);
      const fact = {
        before: c.ref,
        after: c.after,
        effect,
        active: g.result.gate === 'open',
        activated: [],
        released: [control],
        sites,
      };
      const observed = measureRelease(c.trial, fact);
      assert.ok(observed);
      const other = sites.find((s) => s.site !== control);
      assert.ok(other);
      assert.equal(
        measureRelease(c.trial, {
          ...fact,
          sites: sites.map((s) => (s === other ? { ...s, after: 'other' } : s)),
        }),
        undefined,
      );
      releases.push({ level: c.level, step: c.step, signal: g.cell, control, outcome: observed[0] });
    }
    if (!c.test.joint && isolatedControl(String(c.test.site), String(g.cell), sites, c.test.active)) {
      assert.equal(at(prev, c.test.site) === 'empty', c.test.active);
    }
    samples.set(id, g.result);
  }
}
// Reuse only the proof schema across the different configurations.
// This recomputation is distinct from the judgments captured in the run.
const learned = explainJointCondition('circuit', [0, 1], first.checks);
assert.equal(learned.required.length, 1);
const transfer = [];
const twins = remote.changes.filter((t) => t.level === 5);
assert.deepEqual(
  twins.map((t) => t.step),
  [2, 3, 4, 6],
);
for (const { cell, sites, initial } of twins[0].groups) {
  const history = [initial, ...twins.map((c) => c.groups.find((g) => g.cell === cell).result)];
  const evaluate = (withdrawn = []) =>
    explainJointCondition(String(cell), sites, history, learned.schema, withdrawn);
  assert.equal(evaluate().status, 'verified');
  const cuts = history.map((t) => evaluate([t.ref]).required.length);
  assert.deepEqual(cuts, [2, 1, 2, 1, 0]);
  for (const from of learned.required[0].refs) assert.equal(evaluate([from]).required.length, 0);
  for (const p of evaluate().required) assert.ok(p.refs.every((ref) => history.some((h) => h.ref === ref)));
  transfer.push({ cell, sites, necessary: evaluate().required.length, cuts });
}
assert.deepEqual(
  remote.changes.filter((t) => !t.prebound).map((t) => [t.level, t.step]),
  [[4, 56]],
);
const measures = {
  tables,
  transfer,
  releases,
  choice: {
    step: first.step,
    links: first.dependencies.length,
    possible: first.releases.length,
    probeSteps,
    exit: first.information.exitSteps,
  },
  changes: remote.changes.length,
  readings: remote.changes.flatMap((x) => x.groups).length,
};
if (process.argv.includes('--write')) save('mesures', measures);
else assert.deepEqual(measures, read('mesures'));
console.log(JSON.stringify(measures));
