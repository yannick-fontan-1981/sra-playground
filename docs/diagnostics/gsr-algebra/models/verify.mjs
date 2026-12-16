// Reproduce the measurements from the repository root with Node 24.
// No external I/O. Only per-case summaries are kept in a private temp dir.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, unlinkSync, rmdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'gsa-labs-'));
const files = [];
const expected = (file) => JSON.parse(readFileSync(join(root, file), 'utf8'));
function check(program, name, args) {
  const path = join(temp, name + '.json');
  files.push(path);
  execFileSync(process.execPath, [join(root, program + '.mjs'), ...args(path)], { windowsHide: true });
  return JSON.parse(readFileSync(path, 'utf8'));
}
try {
  const m04 = expected('m04.json');
  for (const arm of ['initial', 'greedy', 'branch']) {
    const { individuals, ...report } = check('blind-lab', arm, (path) => [arm, path]);
    report.sha256 = createHash('sha256').update(JSON.stringify(individuals)).digest('hex');
    assert.deepEqual(report, m04[arm]);
  }
  const moving = check('moving', 'moving', (p) => [p]);
  assert.deepEqual(moving.stats, m04.moving);
  console.log('M04: three ablations and moving grid verified');
  for (const budget of [1, 6, 7]) {
    const file = 'clocks-' + budget;
    const result = check('clocks', file, (p) => [p, String(budget)]);
    assert.deepEqual(result, expected(file + '.json'));
  }
  console.log('M05: clock budgets and native RLAI control verified');
  const replicas = expected('replications.json');
  const rows = [];
  for (let i = 1; i <= 5; i++) {
    const r = check('clocks', 'transfer-' + i, (p) => [p, '7', String(i)]);
    const sum = (fn) => Object.values(r.outcomes).reduce((n, x) => n + fn(x), 0);
    rows.push({
      replication: i,
      worlds: sum((a) => a.worlds),
      exact: sum((a) => a.exact),
      ambiguous: sum((a) => a.ambiguous),
      resolved: sum((a) => a.resolved),
      queries: sum((a) => a.queries),
      noPlan: r.ambiguous.filter((q) => q.decisions.at(-1)?.status === 'no-plan').length,
      exhausted: r.ambiguous.filter((q) => q.decisions.at(-1)?.status === 'incomplete').length,
      controls: sum((a) => a.confirmed),
      pulses: sum((a) => a.afterExperiment.positives),
      found: sum((a) => a.afterExperiment.hits),
      total: sum((a) => a.afterExperiment.total),
      visible: sum((a) => a.visible.correct),
      global: sum((a) => a.global.correct),
      initial: sum((a) => a.gated.correct),
      masked: sum((a) => a.masked.correct),
      active: sum((a) => a.afterExperiment.correct),
      unknown: sum((a) => a.afterExperiment.unknown),
    });
  }
  const all = Object.fromEntries(
    Object.keys(rows[0])
      .slice(1)
      .map((k) => [k, rows.reduce((n, a) => n + a[k], 0)]),
  );
  assert.deepEqual({ all, rows }, replicas);
  console.log('M05: all five independent schedules verified');
} finally {
  for (const file of files) if (existsSync(file)) unlinkSync(file);
  rmdirSync(temp);
}
