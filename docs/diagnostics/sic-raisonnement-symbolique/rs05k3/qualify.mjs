import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
const file = (s) => new URL(s, import.meta.url);
const text = (s) => readFileSync(file(s), 'utf8');
const json = (s) => JSON.parse(text(s));
const hash = (s) =>
  createHash('sha256')
    .update(readFileSync(file(s)))
    .digest('hex');
const plan = json('conception/RS05K3-tests.json').cases;
const lines = text('SUIVI.md')
  .split(/\r?\n/)
  .filter((s) => /^\| T\d\d \|/.test(s));
assert.equal(lines.length, 57);
assert.deepEqual(
  lines.map((s) => s.split(' | ')[0].slice(2)),
  plan.map((c) => c.id),
);
const proofs = lines.map((s) => {
  const [key, , , status, test, out] = s.split(' | '),
    id = key.slice(2);
  const link = (s) => s.match(/\((.+)\)/)?.[1];
  assert.equal(status, 'Réussi', id);
  const script = link(test),
    receipt = link(out);
  assert.ok(script && receipt && existsSync(file(script)) && existsSync(file(receipt)), id);
  if (script.endsWith('.test.ts')) {
    assert.ok(text(script).includes(id), id);
    assert.ok(
      json(receipt).tests.some((name) => name.includes(id)),
      id,
    );
  }
  return { id, script, receipt };
});
const transfers = json('transfer.json');
assert.equal(transfers.manifest, hash('freeze.json'));
assert.equal(transfers.revision, json('freeze.json').revision);
assert.deepEqual(
  transfers.report.map((r) => r.code),
  json('freeze.json').order,
);
for (const r of transfers.report) {
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.audit.H.scanned, r.actions);
  assert.equal(r.audit.consumed, r.actions);
  assert.equal(r.audit.released, r.actions);
  assert.ok(r.audit.usage.cpuMs > 0 && r.audit.usage.peakBytes > 0);
  assert.equal(r.perLevel.length, r.levels);
}
const levels = json('levels.json').records;
assert.deepEqual(
  levels.map((r) => r.code),
  ['SS10', 'SS11', 'SS12', 'SS13', 'SS14', 'SS15', 'PRSM'],
);
assert.ok(levels.every((r) => r.same && r.delta === 0));
const receipts = [...new Set(proofs.map((p) => p.receipt))];
console.log(
  JSON.stringify(
    {
      cases: proofs.length,
      unitContracts: proofs.filter((p) => p.script.endsWith('.test.ts')).length,
      receipts: receipts.map((name) => ({
        name,
        sha256: hash(name),
        cases: proofs.filter((p) => p.receipt === name).map((p) => p.id),
      })),
    },
    null,
    2,
  ),
);
