import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const k = 'docs/diagnostics/sic-raisonnement-symbolique/rs05k3';
const path = k + '/freeze.json';
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const original = digest(path),
  m = JSON.parse(readFileSync(path));
const out = process.argv[2];
function check() {
  assert.equal(digest(path), original);
  assert.equal(process.version, m.runtime);
  for (const [f, h] of Object.entries(m.files)) assert.equal(digest(f), h, f);
  const changes = execFileSync('git', ['diff', '--name-only', m.revision, '--'], { encoding: 'utf8' }).trim();
  assert.ok(!changes || changes === path, changes);
}
const env = {
  ...process.env,
  SIC_REPLAY_REFERENCES: 'docs/architecture/sic-replay-reference-levels-20261126.json',
  FROZEN_RECEIVERS: '1',
  COMPARE_RECEPTION: '1',
};
const report = [];
for (const [i, code] of m.order.entries()) {
  check();
  const file = join(out, code + '-' + original.slice(0, 12) + '.jsonl');
  if (!existsSync(file)) {
    const r = spawnSync(
      process.execPath,
      [
        '--import',
        './' + k + '/native-rivals.mjs',
        'scripts/check-sic-chronological.mjs',
        code,
        String(m.target),
        file,
        String(m.workers),
        m.solver,
        m.relationMode,
      ],
      { env, stdio: 'inherit' },
    );
    if (r.status !== 0 && !existsSync(file)) {
      report.push({ code, error: r.error?.message ?? r.status });
      continue;
    }
  }
  check();
  const r = JSON.parse(readFileSync(file));
  assert.equal(r.code, code);
  const audit = r.rivals;
  if (!audit) {
    report.push({ code, reason: r.reason, status: r.status, actions: r.actions, levels: r.levels });
    continue;
  }
  assert.equal(audit.released, r.actions);
  assert.equal(audit.consumed, r.actions);
  assert.equal(audit.H.scanned, r.actions);
  for (const [n, l] of r.levelStats.entries()) assert.deepEqual(l.budget, m.budgets[i][n]);
  const divergent = audit.decisions.find((d) => new Set(Object.values(d.arms)).size > 1);
  const used = audit.decisions.filter((d) => d.reuse.commands.length);
  const causal = used.filter(
    (d) =>
      d.withdrawals.source.removed &&
      d.withdrawals.foreign?.removed &&
      d.arms.D !== d.withdrawals.source.choice &&
      d.arms.D === d.withdrawals.foreign.choice,
  );
  const t = m.thresholds,
    u = audit.usage;
  report.push({
    code,
    levels: r.levels,
    actions: r.actions,
    controls: r.recoveries,
    reason: r.reason,
    trace: r.trace,
    perLevel: r.levelStats.map((l) => ({ actions: l.actions, won: l.won, hash: l.prefixHash })),
    samePrefixUntil: divergent?.seq ?? null,
    reuses: used.length,
    causal: causal.length,
    withinCosts:
      u.wallMs <= t.maxWallMs &&
      u.cpuMs <= t.maxCpuMs &&
      u.peakBytes <= t.maxPeakBytes &&
      r.actions + r.recoveries.reset + r.recoveries.undo <= m.baseline.gestures[i] + t.maxGestureIncrease,
    audit,
  });
}
check();
writeFileSync(
  k + '/transfer.json',
  JSON.stringify({ manifest: original, revision: m.revision, report }, null, 2) + '\n',
  { flag: 'wx' },
);
console.log(report.map((r) => [r.code, r.levels, r.actions, r.reuses, r.causal, r.withinCosts]));
