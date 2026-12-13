// Compare entire local withdrawals against executed Actions receipts, including the first divergent command.
// node withdrawals.mjs <parts> <output JSON> <veto JSON> <paths to local withdrawal JSONL files...>
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const [dir, out, vetoPath, ...paths] = process.argv.slice(2);
const read = (p) =>
  readFileSync(p, 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((l) => JSON.parse(l));
const sha = '16918e2f347e6867402e1969d451fb6fcb2ab640';
const rows = readdirSync(dir)
  .filter((p) => p.startsWith('rs05b-'))
  .flatMap((p) => {
    assert.equal(readFileSync(join(dir, p, 'source.sha'), 'utf8').trim(), sha);
    return read(join(dir, p, 'strict.jsonl'));
  });
assert.equal(new Set(rows.map((r) => r.code)).size, 111);
const cmd = ([id, data]) => (id === 6 ? 'ACTION6:' + data.x + ',' + data.y : 'ACTION' + id);
const veto = JSON.parse(readFileSync(vetoPath));
assert.equal(veto.trace, rows.find((r) => r.code === veto.code).trace);
const reports = paths.flatMap(read).map((r) => {
  const ref = rows.find((g) => g.code === r.code);
  const key = r.withdrawn,
    actual = ref.effects.map(cmd),
    control = r.effects.map(cmd);
  assert.equal(r.authority, r.actions);
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.mode, 'sic');
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.levels, ref.levels);
  for (const [i, l] of r.levelStats.entries()) {
    assert.equal(l.level, i + 1);
    assert.deepEqual(l.budget, ref.levelStats[i].budget);
    assert.ok(l.won && l.actions <= l.budget.actions && l.scoredMs <= l.budget.activeTimeMs);
  }
  const index = actual.findIndex((v, i) => v !== control[i]);
  const expected = [...ref.audit.decisions, ...veto.decisions.filter((d) => d.code === r.code)].find((d) =>
    d.changes.includes(key),
  );
  if (expected) {
    assert.equal(index + 1, expected.order);
    assert.equal(actual[index], expected.actual);
    assert.equal(control[index], expected.without[key]);
  } else assert.equal(r.trace, ref.trace);
  return {
    code: r.code,
    removed: key,
    levels: r.levels,
    actions: ref.actions,
    without: r.actions,
    overhead: r.actions - ref.actions,
    first: index < 0 ? null : { order: index + 1, with: actual[index], without: control[index] },
    path: ref.levelStats.map((l) => l.actions),
    control: r.levelStats.map((l) => l.actions),
    trace: ref.trace,
    withoutTrace: r.trace,
  };
});
assert.equal(new Set(reports.map((r) => r.code + '/' + r.removed)).size, 9);
writeFileSync(out, JSON.stringify({ sha, reports }, null, 2) + '\n');
console.table(
  reports.map(({ code, removed, actions, without, overhead }) => ({
    code,
    removed,
    actions,
    without,
    overhead,
  })),
);
