import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
import { contrastQuestion, discriminatingTests } from '../../../../src/sic/coherence-probe.ts';
const [dir, out, ...codes] = process.argv.slice(2);
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const reference = read(new URL('../rs06m/resultats.json', import.meta.url));
const csv = readFileSync(new URL('../rs06m/jeux.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/);
const rows = readdirSync(dir)
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => {
    assert.equal(readFileSync(join(dir, f, 'source.sha'), 'utf8').trim(), reference.sha);
    return readFileSync(join(dir, f, 'strict.jsonl'), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  });
assert.equal(new Set(rows.map((r) => r.code)).size, 111);
const step = (ref) => Number(ref.split(':revision:')[1].split(':')[0]);
const verifyQuestion = (ref, q) => {
  assert.equal(q.source, ref);
  assert.equal(q.status, 'possible');
  assert.ok([...expectedCoherences(ref, q.evidence)].some((x) => JSON.stringify(x) === JSON.stringify(q)));
  for (const [i] of q.evidence.entries()) {
    const facts = q.evidence.filter((_, j) => i !== j);
    assert.ok(![...expectedCoherences(ref, facts)].some((x) => x.id === q.id));
  }
};

assert.equal(rows.length, 111);
const decisions = [];
for (const g of rows) {
  assert.equal(
    g.trace,
    csv
      .find((l) => l.startsWith(g.code + ','))
      .split(',')
      .at(-1),
  );
  const { impact, proofs } = g.relations;
  for (const d of impact.decisions.filter((d) => d.rules.includes('C13'))) {
    const [p, ...more] = proofs.filter((p) => p.revision === d.revision && p.command === d.command);
    assert.ok(p && !more.length);
    assert.equal(step(p.at), d.revision);
    const action = p.command;
    const [id, xy] = g.effects[d.revision - 1];
    assert.equal(action, id === 6 ? 'ACTION6:' + xy.x + ',' + xy.y : 'ACTION' + id);
    const selected = p.contrast?.selected;
    const predictions = selected
      ? selected.models.map((m, i) => ({ action, model: String(m), outcome: selected.outcomes[i] }))
      : p.inputTrial?.predictions?.map((t) => ({ ...t, action }));
    const base = { code: g.code, level: d.level, n: d.revision, action };
    if (!predictions) {
      assert.ok(p.experiments.some((e) => e.attributed && e.action === action));
      assert.ok(!d.compared.includes('C13'));
      decisions.push({ ...base, status: 'no_pair' });
      continue;
    }
    assert.equal(predictions.length, 2);
    if (selected) {
      assert.equal(selected.action, action);
      assert.ok(p.contrast.available > 0);
    } else {
      assert.equal(p.inputTrial.at, p.at);
      assert.equal(p.inputTrial.action, action);
      assert.ok(p.inputTrial.candidates > 0);
    }
    const [a, b] = predictions;
    const q = contrastQuestion(p.at, action, a, b);
    assert.equal(q.id, 'C13');
    verifyQuestion(p.at, q);
    const tests = discriminatingTests([action], predictions, p.at);
    assert.deepEqual(tests, [{ rule: 'C13', action, predictions }]);
    assert.deepEqual(discriminatingTests([], predictions, p.at), []);
    assert.deepEqual(discriminatingTests([action], [a, { ...b, model: a.model }], p.at), []);
    assert.deepEqual(discriminatingTests([action], [a, { ...b, outcome: a.outcome }], p.at), []);
    const compared = d.compared.includes('C13');
    const without = compared ? (p.inputTrial?.without.C13 ?? p.contrast?.comparison?.action) : null;
    if (compared) {
      assert.equal(typeof without, 'string');
      assert.equal(d.decisive.includes('C13'), without !== action);
    }
    decisions.push({
      ...base,
      status: 'pair',
      models: [a.model, b.model],
      outcomes: [a.outcome, b.outcome],
      without,
    });
  }
}
assert.equal(decisions.length, 137);
assert.equal(decisions.filter((d) => d.status === 'pair').length, 53);
assert.equal(decisions.filter((d) => d.without).length, 43);
assert.equal(decisions.filter((d) => d.without && d.without !== d.action).length, 42);
console.log(JSON.stringify({ reference: reference.sha, decisions }, null, 2));
