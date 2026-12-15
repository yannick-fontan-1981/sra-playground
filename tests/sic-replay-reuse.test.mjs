import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compatible, verifyCohort, validateStrict } from '../scripts/sic-replay-reuse.mjs';
import { historicalReplayReferences, replayCampaignBudgets } from '../scripts/sic-replay-budgets.mjs';
const ref = (file) => JSON.parse(readFileSync('docs/architecture/' + file));
test('same solver, environment and reader can reuse across a report or merge, never across a runtime or budget change', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'sic-inputs-'));
  const root = process.cwd();
  t.after(() => {
    process.chdir(root);
    rmSync(dir, { recursive: true, force: true });
  });
  process.chdir(dir);
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  git('init', '-q');
  for (const d of ['.github/workflows', 'scripts', 'src', 'docs/diagnostics', 'docs/architecture', 'public'])
    mkdirSync(d, { recursive: true });
  function commit(path, value) {
    writeFileSync(path, value);
    git('add', '.');
    git('-c', 'user.name=test', '-c', 'user.email=test@localhost', 'commit', '-qm', 'fixture');
    return git('rev-parse', 'HEAD');
  }
  writeFileSync('.github/workflows/sic-continuity.yml', 'first');
  writeFileSync('scripts/sic-replay-reuse.mjs', 'reader');
  const first = commit('src/engine.ts', '1');
  commit('docs/diagnostics/results.json', '{}');
  assert.ok(compatible(first, 'continuity'));
  for (const path of [
    'src/engine.ts',
    'public/games.zip',
    'docs/architecture/budget.json',
    'scripts/sic-replay-reuse.mjs',
    '.github/workflows/sic-continuity.yml',
    'package-lock.json',
  ]) {
    const before = git('rev-parse', 'HEAD');
    commit(path, 'changed');
    assert.equal(compatible(before, 'continuity'), false, path);
  }
});
test('continuity requires the original run, cohort identity, budget, sequential L1 run and intact bytes', () => {
  const source = { id: 17, sha: 'a'.repeat(40) };
  const request = { name: 'example', cohort: 'source:ABCD', end: 2, cap: 80 };
  const raw = JSON.stringify({
    code: 'ABCD',
    relationMode:'active',
    start: 1,
    initialCompleted: 0,
    finish: 2,
    cap: 80,
    parallelWorkers: 1,
    solver: 'sic',
  });
  const manifest = {
    schema: 'sic.continuity-ci.v1',
    ...request,
    sha: source.sha,
    runId: '17',
    codes: ['ABCD'],
    start: 1,
    solver: 'sic',
    parallelWorkers: 1,
    file: 'example.jsonl',
    sha256: createHash('sha256').update(raw).digest('hex'),
  };
  assert.equal(verifyCohort(source, request, manifest, raw).length, 1);
  for (const bad of [
    { start: 2 },
    { parallelWorkers: 2 },
    { sha: 'b'.repeat(40) },
    { runId: '99' },
    { cap: 90 },
    { codes: ['EFGH'] },
  ]) {
    assert.throws(() => verifyCohort(source, request, { ...manifest, ...bad }, raw));
  }
  assert.throws(() => verifyCohort(source, request, manifest, raw + ' '));
});
test('a completed audit is insufficient if its budget, history, credited levels or worker count disagree', () => {
  const budgets = replayCampaignBudgets(
    'WA30',
    9,
    historicalReplayReferences(ref('sic-v8-level6-campaign-7bb9f152.json')),
    ref('sic-replay-reference-levels-20261126.json'),
  );
  const row = {
    code: 'WA30',
    actions: 9,
    authority: 9,
    recoveries: { reset: 0, undo: 0 },
    parallelWorkers: 1,
    mode: 'sic',
    relations: {mode:'active'},
    levels: 9,
    target: 9,
    reason: 'target_levels_completed',
    levelStats: budgets.map((budget, i) => ({
      budget,
      level: i + 1,
      won: true,
      actions: 1,
      scoredMs: 30,
      acquiredRecords: i + 1,
    })),
  };
  validateStrict(row, 'WA30');
  for (const fields of [
    { reason: 'level_wall_time_budget' },
    { parallelWorkers: 2 },
    { authority: 0 },
    { levels: 8 },
    { mode: 'sic-fallback' },
    { relations: undefined },
    { relations: {mode:'observe'} },
    { recoveries: { reset: 0, undo: 1 } },
  ])
    assert.throws(() => validateStrict({ ...row, ...fields }, 'WA30'));
  for (const fields of [
    { won: false },
    { scoredMs: Infinity },
    { budget: { ...budgets[0], actions: 999 } },
    { level: 2 },
  ]) {
    const bad = structuredClone(row);
    Object.assign(bad.levelStats[0], fields);
    assert.throws(() => validateStrict(bad, 'WA30'));
  }
});
