// node veto-report.mjs <output.json> <observer.jsonl> <one JSONL per suppressed decision...>
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const [out, ...paths] = process.argv.slice(2);
const [base, ...runs] = paths.map((p) => JSON.parse(readFileSync(p)));
const cmd = ([id, data]) => (id === 6 ? 'ACTION6:' + data.x + ',' + data.y : 'ACTION' + id);
assert.equal(base.mask, 0);
assert.deepEqual(runs.map((r) => r.mask).sort(), base.vetoes.map((r) => r.order).sort());
const decisions = base.vetoes.map((v) => {
  const { first, order } = v,
    prior = order - 1;
  const r = runs.find((r) => r.mask === order);
  assert.equal(r.code, base.code);
  assert.equal(r.levels, base.levels);
  assert.equal(r.authority, r.actions);
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.mode, 'sic');
  for (const [i, l] of r.levelStats.entries()) {
    assert.deepEqual(l.budget, base.levelStats[i].budget);
    assert.ok(
      l.won && l.level === i + 1 && l.actions <= l.budget.actions && l.scoredMs <= l.budget.activeTimeMs,
    );
  }
  assert.deepEqual(r.effects.slice(0, prior), base.effects.slice(0, prior));
  const alt = r.effects[prior],
    current = base.effects[prior];
  assert.equal(first.rule, 'C13');
  assert.equal(first.action, cmd(alt));
  assert.equal(alt[7], v.family);
  assert.notEqual(cmd(current), cmd(alt));
  const offset = base.levelStats.slice(0, v.level - 1).reduce((n, l) => n + l.actions, 0);
  return {
    code: r.code,
    order,
    level: v.level,
    gesture: order - offset,
    actual: cmd(current),
    family: current[7],
    without: { C13: cmd(alt) },
    changes: ['C13'],
    rules: ['C13'],
    detail: { veto: v, alternateTrace: r.trace, alternateActions: r.actions },
  };
});
const result = { code: base.code, trace: base.trace, decisions };
writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
console.table(
  decisions.map(({ gesture, actual, without, detail }) => ({
    gesture,
    actual,
    without: without.C13,
    actions: detail.alternateActions,
  })),
);
