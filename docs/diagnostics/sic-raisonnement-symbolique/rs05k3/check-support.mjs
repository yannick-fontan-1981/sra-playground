// Replay only the detached proof calculation. No control is sent to a game.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { explainProofDraft, identity, proofSummary } from '../../../../src/sic/inner-voice-proofs.ts';
const [k2, k3] = process.argv.slice(2);
const runs = [join(k2, 'final.jsonl'), join(k3, 'selective.jsonl')].flatMap((file) =>
  readFileSync(file, 'utf8').trim().split(/\r?\n/).map(JSON.parse),
);
const reports = [];
for (const run of runs) {
  assert.equal(run.reason, 'target_levels_completed');
  let withdrawals = 0;
  const roots = new Set();
  for (const row of run.relations.proofs) {
    const { readers, graph } = explainProofDraft(row);
    assert.ok(!graph.truncated && readers.length > 0);
    assert.equal(graph.scope, row.at);
    const [summary] = proofSummary(row);
    assert.equal(summary.status, 'supported');
    const expected = run.code === 'LP85' ? 35 : 1;
    assert.equal(summary.experiments, expected);
    for (const d of row.dependencies) {
      const source = identity(d.source);
      roots.add(source);
      const cut = graph.withdraw(source);
      const key = JSON.stringify([d.reader, d.withProof]);
      assert.equal(cut.explain(key).status, 'unknown');
      assert.equal(graph.explain(key).status, 'supported');
      withdrawals++;
    }
  }
  reports.push({
    code: run.code,
    trajectory: run.trace,
    readings: run.relations.proofs.length,
    uniqueTransitions: roots.size,
    withdrawals,
  });
}
assert.deepEqual(
  reports.map((r) => r.readings).sort((a, b) => a - b),
  [3, 5, 79],
);
console.log(JSON.stringify(reports, null, 2));
