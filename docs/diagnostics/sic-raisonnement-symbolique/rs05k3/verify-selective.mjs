// Reuse completed observer receipts from K.2. Compare the native plan,
// commands and public outcomes as well as each individual selective forecast.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const [before, after] = process.argv.slice(2);
const rows = (file) => readFileSync(file, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const digest = (data) => createHash('sha256').update(JSON.stringify(data)).digest('hex');
const fresh = rows(join(after, 'selective.jsonl'));
const games = [];
for (const [code, reference] of [
  ['COMB', 'comb.jsonl'],
  ['TEQU', 'observe1.jsonl'],
]) {
  const base = rows(join(before, reference)).find(
    (r) => r.code === code && r.reason === 'target_levels_completed',
  );
  const r = fresh.find((r) => r.code === code && r.reason === 'target_levels_completed');
  assert.ok(base && r, code);
  for (const k of ['parallelWorkers', 'authority', 'trace', 'levels', 'actions', 'mode', 'effects'])
    assert.deepEqual(r[k], base[k]);
  assert.equal(r.authority, r.actions);
  assert.deepEqual(r.audit.tickets, base.audit.tickets);
  assert.deepEqual(
    r.levelStats.map((s) => s.budget),
    base.levelStats.map((s) => s.budget),
  );
  const { coverage, ...legacy } = r.relations;
  assert.deepEqual(legacy, base.relations);
  assert.deepEqual(r.audit.voices, base.audit.voices);
  assert.ok(coverage.readings === legacy.scanned && coverage.counts.C02 > 0);
  games.push({
    code,
    levels: r.levels,
    actions: r.actions,
    trace: r.trace,
    plans: digest(r.audit.tickets),
    selective: digest(legacy),
    proposals: legacy.receipts.length,
    scanned: legacy.scanned,
    counts: coverage.counts,
  });
}
console.log(JSON.stringify(games, null, 2));
