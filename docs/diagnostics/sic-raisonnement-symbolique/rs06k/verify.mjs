import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const [log, patch, output] = process.argv.slice(2);
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const prior = read('../rs05p/catalogue.json');
const history = read('../rs05i/audit.json');
const samples = readFileSync(log, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const summary = [];
assert.deepEqual(
  samples.map((t) => t.code),
  ['ONDE', 'CONN', 'UPST', 'RECR', 'CATR', 'COMB', 'TEQU'],
);
const correction = JSON.parse(readFileSync(patch, 'utf8'));
const previous = samples.find((t) => t.code === 'RECR');
assert.equal(correction.code, previous.code);
assert.equal(correction.trace, previous.trace);
assert.deepEqual(correction.effects, previous.effects);
assert.equal(previous.relations.impact.executed, 9);
const old = previous.relations.impact.decisions.map((d) => d.revision);
assert.deepEqual(
  correction.relations.impact.decisions.filter((d) => !old.includes(d.revision)).map((d) => d.revision),
  [5, 40, 43],
);
for (const initial of samples) {
  const r = initial.code === correction.code ? correction : initial;
  const { code, trace, actions, levels, reason, mode, parallelWorkers, authority, effects, relations } = r;
  const original = prior.rows.find((t) => t.code === code);
  assert.equal(trace, original.prefix, code);
  assert.equal(actions, original.actions);
  assert.equal(levels, original.levels);
  assert.equal(authority, actions);
  assert.equal(reason, 'target_levels_completed');
  assert.equal(mode, 'sic');
  assert.equal(parallelWorkers, 1);
  assert.equal(relations.mode, 'active');
  const { impact, receipts, proofs } = relations;
  const shared = receipts.filter((t) => t.applied);
  const inputs = proofs.filter((t) => t.inputTrial);
  const decided = impact.decisions.filter((t) => t.decisive.length);
  const archive = history.report.find((t) => t.code === code);
  assert.equal(new Set(impact.decisions.map((t) => t.revision)).size, impact.executed);
  assert.equal(impact.decisive, decided.length);
  assert.equal(Object.keys(impact.counts).length, 28);
  for (const c of Object.values(impact.counts)) {
    assert.ok(
      c.read >= c.proposed &&
        c.proposed >= c.executed &&
        c.executed >= c.compared &&
        c.compared >= c.decisive,
    );
  }
  const nativeKey = ([id, p]) => (id === 6 ? 'ACTION6:' + p.x + ',' + p.y : 'ACTION' + id);
  for (const t of inputs) {
    assert.equal(nativeKey(effects[t.order - 1]), t.command);
    const probe = t.inputTrial;
    assert.equal(probe.at, t.at);
    assert.equal(probe.action, t.command);
    assert.ok(t.dependencies.length >= 1);
    for (const d of t.dependencies) {
      assert.ok(d.from < t.order);
      assert.equal(nativeKey(effects[d.from - 1]), d.source.command);
      assert.equal(effects[d.from - 1][7], d.producer);
    }
    assert.ok(probe.predictions[0].outcome !== probe.predictions[1].outcome);
  }
  const common = ['COMB', 'TEQU'].includes(code);
  if (common) {
    assert.equal(shared.length, code === 'COMB' ? 79 : 5);
    assert.equal(inputs.length, 0);
    assert.equal(impact.executed, shared.length);
    for (const [id, c] of Object.entries(relations.counts))
      assert.equal(impact.counts[id].executed, c.applied);
  } else {
    assert.equal(archive.trace, trace);
    const expected = archive.decisions.filter((t) => t.changes.length);
    assert.equal(decided.length, expected.length, code);
    for (const d of expected) {
      const p = inputs.find((t) => t.order === d.order);
      assert.equal(p?.command, d.actual, code + '/' + d.order);
      const current = decided.find((t) => t.revision === p.revision);
      assert.deepEqual(current.decisive.toSorted(), d.changes.toSorted());
      for (const rule of d.changes) assert.equal(p.inputTrial.without[rule], d.without[rule]);
    }
  }
  if (code === 'ONDE') {
    assert.deepEqual(
      inputs[0].dependencies.map((d) => d.from),
      [7, 10],
    );
    assert.equal(inputs[0].inputTrial.candidates, 29);
    assert.equal(inputs[0].credit, true);
    assert.equal(inputs[0].order, 11);
    assert.equal(impact.counts.C25.read, 2);
    assert.equal(impact.executed, 1);
  }
  summary.push({
    code,
    trace,
    levels,
    actions,
    shared: shared.length,
    executed: impact.executed,
    compared: impact.compared,
    decisive: impact.decisive,
    rules: Object.fromEntries(Object.entries(impact.counts).filter(([, c]) => c.read)),
    choices: inputs.map((p) => ({
      order: p.order,
      level: p.level,
      command: p.command,
      credit: p.credit,
      from: p.dependencies.map((d) => d.from),
      candidates: p.inputTrial.candidates,
      without: p.inputTrial.without,
      models: p.inputTrial.predictions,
    })),
  });
}
console.table(summary.map(({ trace, rules, choices, ...r }) => r));
if (output) writeFileSync(output, JSON.stringify(summary, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(summary, read('results.json'));
