import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { sharedSources } from '../rs06m/sources.mjs';
import { explainProofDraft, identity } from '../../../../src/sic/inner-voice-proofs.ts';
const [archive, log, out] = process.argv.slice(2);
const jsonl = (path) => readFileSync(path, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const m = JSON.parse(readFileSync(new URL('../rs06m/resultats.json', import.meta.url)));
const n = JSON.parse(readFileSync(new URL('../rs06n/resultats.json', import.meta.url)));
const witness = readdirSync(archive)
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => {
    const dir = join(archive, f);
    assert.equal(readFileSync(join(dir, 'source.sha'), 'utf8').trim(), m.sha);
    return jsonl(join(dir, 'strict.jsonl'));
  })
  .filter((t) => t.relations.receipts.some((r) => r.applied));
const games = jsonl(log);
assert.deepEqual(
  games.map((t) => t.code),
  witness.map((t) => t.code).sort(),
);
assert.deepEqual(
  games.map((t) => t.code),
  ['COMB', 'TEQU'],
);
const results = games.map((r) => {
  const b = witness.find((t) => t.code === r.code);
  const prior = n.find((t) => t.code === r.code);
  assert.equal(r.trace, b.trace);
  assert.equal(r.trace, prior.traces.full);
  assert.equal(r.mode, 'sic');
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.actions, r.authority);
  assert.equal(r.levels, r.target);
  assert.equal(r.actions, b.actions);
  assert.equal(r.relations.mode, 'active');
  assert.equal(r.experiment.reuse.policy, 'complete');
  assert.equal(r.experiment.arm, 'complete');
  assert.equal(r.experiment.early, 'complet');
  assert.equal(r.viability.removed, false);
  assert.deepEqual(r.recoveries, b.recoveries);
  assert.deepEqual(r.effects, b.effects);
  assert.equal(r.levelStats.length, b.levelStats.length);
  const levels = r.levelStats.map((level, i) => {
    const old = b.levelStats[i];
    assert.deepEqual(level.budget, old.budget);
    assert.ok(
      level.won &&
        level.level === i + 1 &&
        level.actions <= level.budget.actions &&
        level.scoredMs <= level.budget.activeTimeMs,
    );
    assert.equal(level.actions, old.actions);
    assert.equal(level.prefixHash, old.prefixHash);
    return level.actions;
  });
  const sources = sharedSources(r);
  assert.deepEqual(sources, sharedSources(b));
  const reduced = structuredClone(r.relations);
  const decisions = [];
  for (const p of reduced.proofs) {
    const { graph, readers } = explainProofDraft(p);
    assert.equal(readers.length, 1);
    const [key] = readers;
    assert.equal(graph.explain(key).status, 'supported');
    assert.equal(graph.provenance(key).experiments, 1);
    assert.equal(p.dependencies.length, 1);
    const [d] = p.dependencies;
    const root = identity(d.source);
    const cut = graph.withdraw(root);
    assert.equal(cut.explain(key).status, 'unknown');
    for (const id of d.rules) {
      const node = JSON.stringify([key, root, id]);
      assert.equal(graph.explain(node).status, 'supported');
      assert.equal(cut.explain(node).status, d.independent.includes(id) ? 'supported' : 'unknown');
    }
    const basis = d.premises.basis.map((c) => c.id);
    assert.deepEqual(basis, ['C02', 'C11', 'C13', 'C25']);
    assert.deepEqual(d.premises.derived, [
      { id: 'C01', from: ['C02'] },
      { id: 'C08', from: ['C11'] },
      { id: 'C24', from: ['C11', 'C25'] },
    ]);
    decisions.push({ order: p.order, source: d.from, credit: p.credit });
    delete d.premises;
  }
  assert.equal(decisions.length, sources.length);
  // Delete only the new justification. All prior counters, alternatives, source
  // links, predictions, outcomes and actual executions must match exactly.
  assert.deepEqual(reduced, b.relations);
  return {
    code: r.code,
    trace: r.trace,
    levels,
    total: r.actions,
    proposals: decisions.length,
    confirmed: sources.filter((d) => d.result === 'confirmed').length,
    credits: decisions.filter((d) => d.credit).length,
    sample: r.relations.proofs[0].dependencies[0],
  };
});
console.log(results.map(({ sample, ...rest }) => rest));
if (out) {
  const data = JSON.stringify(results, null, 2) + '\n';
  if (existsSync(out)) assert.equal(readFileSync(out, 'utf8').replaceAll('\r', ''), data);
  else writeFileSync(out, data, { flag: 'wx' });
}
