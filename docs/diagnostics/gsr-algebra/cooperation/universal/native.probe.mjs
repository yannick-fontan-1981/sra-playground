// Optional. Inspect fresh native executions, never a historical summary.
// GSA_NATIVE holds one cohort, a paired ablation and the interface controls.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkRun } from '../../../../../scripts/verify-sic-continuity.mjs';
import { measure } from '../../mesurer-imports.mjs';

function provenance() {
  const ref = process.env.GSA_NATIVE_SHA;
  assert.match(ref ?? '', /^[0-9a-f]{9,40}$/);
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const source = git('rev-parse', ref + '^{commit}');
  const head = git('rev-parse', 'HEAD');
  const reachable = new Set(measure(head, true).reached);
  // A detached research module may be added. Any edited player, game,
  // supervisor, continuity checker or reachable import invalidates the receipts.
  const changes = git('diff', '--name-only', source, head, '--', 'src', 'scripts');
  for (const p of changes.split('\n').filter(Boolean)) {
    assert.ok(p.startsWith('src/sic/algebra/') && !reachable.has(p), 'Stale native evidence: ' + p);
  }
  return source;
}
export async function run(probe) {
  const root = process.env.GSA_NATIVE;
  if (!root) return;
  const source = provenance();
  const read = (name) => {
    const raw = readFileSync(join(root, name), 'utf8');
    return { record: JSON.parse(raw), digest: createHash('sha256').update(raw).digest('hex') };
  };
  const { record: r, digest: hash } = read('living-support.jsonl');
  const levels = checkRun(r);
  assert.equal(r.code, 'DIM3');
  assert.deepEqual(
    levels.map((t) => t.level),
    [1, 2, 3],
  );
  const crossings = levels.map(
    (t) => t.physical.split(', ').filter((s) => s.startsWith('shared support ')).length,
  );
  probe(
    'C02 C08 S02',
    'Reobserve a covered agent on separation and match every native action outcome through three official boundaries',
    () => {
      assert.ok(crossings.every((n) => n >= 2));
      assert.ok(r.executedTickets.every((t) => t.outcome.matched && t.resets === 0));
      return {
        source,
        hash,
        crossings,
        commands: levels.map((t) => t.commands),
        continued: levels.map((t) => t.continued),
      };
    },
    'correctness',
    'native',
  );
  const publicRuns = {};
  for (const name of ['base', 'reflection', 'palette-controls']) {
    const { record: x, digest } = read(name + '-DIM3');
    assert.equal(x.code, 'DIM3');
    assert.equal(x.mode, 'sic');
    assert.equal(x.authority, x.actions);
    assert.equal(x.reason, 'target_levels_completed');
    assert.deepEqual(x.recoveries, { reset: 0, undo: 0 });
    assert.deepEqual(
      x.levelStats.map((t) => t.level),
      [1, 2, 3],
    );
    assert.ok(x.levelStats.every((t) => t.won && t.budget.actions === 80));
    assert.deepEqual(Object.keys(x.usage), ['sic_verify_coupled_route']);
    publicRuns[name] = {
      digest,
      commands: x.levelStats.map((t) => t.actions),
      continued: x.gaps.continued.count,
    };
  }
  probe(
    'R03 C05',
    'SIC spontaneously selects coupled routes again after both level changes, with observed shared supports',
    () => {
      assert.deepEqual(
        levels.map((t) => t.commands),
        publicRuns.base.commands,
      );
      assert.ok(levels.every((t) => t.continued > 0));
      return { source, crossings, ...publicRuns.base };
    },
    'autonomy',
    'native',
  );
  probe(
    'B03 C05 R03',
    'Reflect the public interface or recode both displayed palette and commands without changing SIC',
    () => {
      assert.ok(Object.values(publicRuns).every((v) => v.continued > 0));
      return { source, publicRuns };
    },
    'robustness',
    'native',
  );
  probe(
    'J03 R03',
    'Remove access to the occupied site on the same public board under equal budgets and locate the first divergent decision',
    () => {
      const { record: p, digest } = read('paired.json');
      assert.equal(p.code, r.code);
      const { ordinary: a, withdraw: b } = p.arms;
      assert.deepEqual(a.budget, b.budget);
      assert.equal(a.budget.actions, 80);
      for (const arm of [a, b]) {
        assert.ok(arm.log.length === arm.actions + 1 && arm.log[0].level === 1 && arm.log[0].credits === 0);
        assert.equal(arm.log.at(-1).credits, Number(arm.won));
        assert.equal(arm.reason, arm.won ? 'target_levels_completed' : 'session_action_budget');
        assert.ok(arm.won || arm.actions === arm.budget.actions);
      }
      const split = a.log.findIndex((row, i) => row.action !== b.log[i]?.action);
      assert.equal(split, p.split);
      assert.ok(split > 0 && b.log[split]);
      assert.deepEqual(a.log.slice(0, split), b.log.slice(0, split));
      const compact = (t) => ({
        won: t.won,
        commands: t.actions,
        choice: t.log[split].action,
        continued: t.continued,
        activeMs: t.activeMs,
      });
      return {
        source,
        digest,
        start: p.start,
        split,
        prefix: a.log.slice(0, split),
        budget: a.budget,
        ordinary: compact(a),
        withdraw: compact(b),
      };
    },
    'influence',
    'native',
    (r) => (r.ordinary.won === r.withdraw.won ? 'inconclusive' : r.ordinary.won ? 'positive' : 'negative'),
  );
}
if (import.meta.main) {
  assert.ok(process.env.GSA_NATIVE);
  const data = [];
  await run((ids, name, test, axis, scope, verdict) => {
    const result = test();
    data.push({ ids, name, axis, scope, result, state: verdict?.(result) ?? 'positive' });
  });
  writeFileSync(process.argv[2], JSON.stringify(data, null, 2) + '\n');
  console.log(data.map((x) => [x.ids, x.state]));
}
