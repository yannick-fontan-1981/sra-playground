import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
import { contrastQuestion } from '../../../../src/sic/coherence-probe.ts';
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
const verifyQuestion = (ref, q) => {
  assert.equal(q.source, ref);
  assert.equal(q.status, 'possible');
  assert.ok([...expectedCoherences(ref, q.evidence)].some((x) => JSON.stringify(x) === JSON.stringify(q)));
  for (const [i] of q.evidence.entries()) {
    const facts = q.evidence.filter((_, j) => i !== j);
    assert.ok(![...expectedCoherences(ref, facts)].some((x) => x.id === q.id));
  }
};
for (const code of codes.length ? codes : ['COMB', 'TEQU', 'ONDE']) {
  const b = rows.find((r) => r.code === code);
  const file = join(out, code + '.jsonl');
  const g = read(file);
  const result = {
    code,
    levels: g.levels,
    actions: g.actions,
    reason: g.reason,
    reference: reference.sha,
    trace: g.trace ?? null,
  };
  const complete = g.reason === 'target_levels_completed';
  if (complete) {
    assert.equal(
      csv
        .find((l) => l.startsWith(code + ','))
        .split(',')
        .at(-1),
      g.trace,
    );
    for (const key of ['code', 'levels', 'actions', 'authority', 'effects', 'trace', 'recoveries', 'usage'])
      assert.deepEqual(g[key], b[key], key);
  }
  for (const [i, l] of g.levelStats.entries()) {
    if (!l.won) continue;
    assert.equal(l.prefixHash, b.levelStats[i].prefixHash);
    assert.ok(l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions);
  }

  assert.ok(complete);
  const { proofs, receipts, impact } = g.relations;
  assert.equal(proofs.length, b.relations.proofs.length);
  assert.equal(receipts.length, b.relations.receipts.length);
  const signals = {};
  const returns = {};
  for (const [i, p] of proofs.entries()) {
    const past = b.relations.proofs[i];
    for (const k of ['command', 'level', 'revision', 'family', 'credit', 'order'])
      assert.equal(p[k], past[k], k);
    const read = p.inputTrial ?? receipts[i];
    const qs = read.questions.slice();
    const { predictions, action } = read;
    assert.equal(action, p.command);
    assert.equal(predictions.length, 2);
    const pair = predictions.map((f) => ({ action, ...f }));
    const contrast = contrastQuestion(p.at, action, ...pair);
    assert.equal(contrast?.id, 'C13');
    if (p.inputTrial) {
      qs.push(contrast);
      assert.deepEqual(past.inputTrial.rules, ['C25', 'C08', 'C13']);
      assert.deepEqual(read.rules, ['C24', 'C11', 'C13']);
      assert.deepEqual(impact.decisions[i].decisive, read.rules);
      assert.equal(p.dependencies.length, 2);
      for (const id of read.rules) {
        assert.equal(read.without[id], past.inputTrial.original);
        assert.notEqual(read.without[id], action);
      }
      assert.equal(qs[0].evidence[0].terms[2], p.dependencies[0].source.before);
    } else {
      const old = b.relations.receipts[i];
      for (const k of ['level', 'revision', 'action', 'actual', 'applied', 'result', 'alternatives'])
        assert.deepEqual(read[k], old[k], k);
      assert.deepEqual(old.rules, ['C01', 'C02', 'C08', 'C11', 'C13', 'C24', 'C25']);
      assert.ok(read.applied);
      assert.deepEqual(read.rules, ['C11', 'C13', 'C24']);
      assert.deepEqual(
        qs.find((q) => q.id === 'C13'),
        contrast,
      );
      const d = p.dependencies[0];
      assert.equal(d.withoutProof, null);
      assert.deepEqual(d.predicts, past.dependencies[0].predicts);
      assert.equal(d.predicts.protect, read.protect);
      assert.equal(d.predicts.retained, read.retained);
      assert.deepEqual(d.supported, read.rules);
      assert.deepEqual(d.independent, []);
      assert.deepEqual(
        d.premises.basis,
        qs
          .filter((q) => read.rules.includes(q.id))
          .map((q) => ({ id: q.id, facts: q.evidence.map((f) => JSON.stringify(f.terms)) })),
      );
      assert.equal(impact.decisions[i].compared.length, 0);
      const origin = qs.find((q) => q.id === 'C24').evidence[0].terms;
      assert.deepEqual(origin, [
        'origine',
        JSON.stringify(['axis', read.protect, read.retained]),
        d.source.after,
      ]);
    }
    const src = p.dependencies.at(-1).source;
    assert.deepEqual(qs.find((q) => q.id === 'C11').evidence[0].terms, [
      'intervention',
      src.command,
      JSON.stringify([src.before, src.after]),
    ]);
    assert.equal(qs.find((q) => q.id === 'C24').probe[1], action);
    for (const q of qs) {
      verifyQuestion(p.at, q);
      signals[q.id] = (signals[q.id] ?? 0) + 1;
    }
    const outcome = impact.decisions[i].result;
    returns[outcome] = (returns[outcome] ?? 0) + 1;
  }
  console.log(JSON.stringify({ ...result, signals, returns, localChanges: impact.decisive }));
}
