import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, mkdtempSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  registry,
  openReceipt,
  validateActive,
  reconcile,
  readCohort,
  requireExecutionAllowed,
} from '../scripts/sic-active-receipts.mjs';
import { materialize } from '../scripts/sic-replay-reuse.mjs';

const catalog = JSON.parse(readFileSync(join(registry, 'index.json'))).games;
// The fixture is immutable. Subsequent changes to a backend should invalidate
// the live lookup without preventing these offline checks from testing it.
const fixture = (code) => openReceipt(code, catalog[code].input);
test('frozen active evidence covers 111 official runs plus four controls, without replaying a backend', () => {
  const records = Object.keys(catalog).map(fixture);
  assert.equal(records.length, 115);
  const official = records.filter((r) => r.origin.id);
  assert.equal(official.length, 111);
  assert.equal(new Set(official.map((s) => s.origin.archive)).size, 27);
  assert.ok(
    official.every((s) => s.run.relations.mode === 'active' && s.run.reason === 'target_levels_completed'),
  );
  assert.equal(
    official.reduce((s, t) => s + t.run.levels, 0),
    720,
  );
  assert.equal(
    official.reduce((s, t) => s + t.run.actions, 0),
    19532,
  );
  assert.equal(
    records.reduce((s, t) => s + (t.physical?.issued ?? 0), 0),
    9225,
  );
  const loss = fixture('HDLE').run;
  assert.equal(loss.levels, 3);
  assert.throws(() => validateActive(loss, 'HDLE'));
  assert.equal(validateActive(loss, 'HDLE', { allowDefeat: true }).reason, 'level_action_budget');
});
test('another runtime, classic, observer, stale budgets, incomplete levels or a foreign game cannot qualify', () => {
  assert.equal(openReceipt('GARE', 'different'), undefined);
  const run = fixture('GARE').run;
  for (const patch of [
    { code: 'PRSM' },
    { parallelWorkers: 2 },
    { mode: 'sic-fallback' },
    { relations: undefined },
    { relations: { mode: 'observe' } },
    { authority: run.actions - 1 },
    { levels: run.levels - 1 },
    { reason: 'harness_error' },
    { trace: '0'.repeat(64) },
  ]) {
    assert.throws(() => validateActive({ ...run, ...patch }, 'GARE'));
  }
  const budgets = structuredClone(run.levelStats.map((l) => l.budget));
  budgets[0].actions++;
  assert.throws(() => validateActive(run, 'GARE', { budgets }));
  assert.throws(() => validateActive(run, 'GARE', { target: run.target - 1 }));
});
test('a longer active run proves only the requested continuous prefix, including the real reset', () => {
  const saved = fixture('SS10');
  const row = readCohort('SS10', 7, 150, saved);
  assert.equal(saved.run.levels, 8);
  assert.equal(row.finish, 7);
  assert.equal(row.evidence.matched, 409);
  assert.equal(row.executedTickets.at(-1).resets, 1);
  assert.equal(row.evidence.measuredBudgets[0].actions, 160);
  assert.equal(row.cap, 150);
  assert.throws(() => readCohort('SS10', 8, 150, saved));
  assert.throws(() => readCohort('SS10', 7, 59, saved));
});
test('physical history cannot be joined on score alone, including a changed seal, command, frame or reset', () => {
  const { run, records, physical } = fixture('SS10');
  for (const mutate of [
    (t) => (t.action = 'ACTION7'),
    (t) => t.decisionRevision++,
    (t) => (t.outcome.matched = !t.outcome.matched),
    (t) => (t.outcome.observation_ref += '0'),
    (t) => (t.planId += '0'),
    (t) => t.outcomeCount++,
    (t) => t.sealCount++,
    (t) => (t.outcome.experimentReturn.effect = 'other'),
    (t) => t.data.x++,
    (t) => (t.resets = 0),
  ]) {
    const altered = structuredClone(physical);
    mutate(altered.executedTickets[201]);
    assert.throws(() => reconcile(run, records, altered, 7, 150));
  }
});
test('batch gates materialize qualified files only when all evidence is present', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'gsr-qualified-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const args = [root, '1'.repeat(40), '12345', '1'];
  const failed = await materialize('strict', ...args, (code) =>
    code === 'WA30' ? undefined : fixture(code),
  );
  assert.equal(failed.complete, false);
  assert.deepEqual(failed.missing, ['WA30']);
  assert.equal(existsSync(join(root, 'parts')), false);
  const ok = await materialize('strict', ...args, fixture);
  assert.equal(ok.complete, true);
  assert.equal(readdirSync(join(root, 'parts')).length, 10);
  const continuity = await materialize('continuity', ...args, fixture);
  assert.equal(continuity.complete, true);
  assert.equal(continuity.summary.length, 33);
  assert.equal(readdirSync(join(root, 'continuity')).length, 60);
  assert.deepEqual(readdirSync(join(root, 'actors')).sort(), ['SS08', 'SS09']);
});
test('the read-only gate refuses a miss before a process can issue a game command', (t) => {
  const prior = process.env.SIC_REUSE_ONLY;
  t.after(() => {
    if (prior === undefined) delete process.env.SIC_REUSE_ONLY;
    else process.env.SIC_REUSE_ONLY = prior;
  });
  process.env.SIC_REUSE_ONLY = '1';
  assert.throws(() => requireExecutionAllowed('missing'), /SIC_REUSE_ONLY/);
});
