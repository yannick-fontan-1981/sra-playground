// Aggregate only completed level rows. Reject stale/duplicated rows and changes of budget.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
export const arms = ['generic', 'count', 'appearance', 'case', 'schema', 'methods', 'combined', 'permuted'];
export function replay(directory) {
  const read = (file) => readFileSync(join(directory, file), 'utf8').trim();
  const rows = (file) => read(file).split('\n').map(JSON.parse);
  const receipt = createHash('sha256').update(read('cases.json')).digest('hex');
  const bank = JSON.parse(read('cases.json'));
  assert.equal(bank.cases.length, 1);
  let prefix, budget;
  const comparison = {};
  for (const arm of arms) {
    const file = arm + '-DIM2';
    const results = rows(file + '.levels');
    assert.deepEqual(
      results.map((t) => [t.code, t.level.level]),
      [
        ['DIM2', 1],
        ['DIM2', 2],
      ],
    );
    const [one, two] = results.map((r) => r.level);
    prefix ??= one.prefixHash;
    budget ??= two.budget;
    assert.match(prefix, /^[0-9a-f]{64}$/);
    assert.equal(one.prefixHash, prefix);
    assert.ok(one.won && one.actions === 15);
    assert.deepEqual(two.budget, budget);
    assert.ok(two.actions <= budget.actions && (two.won || two.actions === budget.actions));
    const methods = rows(file + '.method');
    const entry = methods.find((r) => r.ref?.includes(':epoch:2:'));
    assert.ok(entry?.usable && entry.proofs.length && entry.proofs.every((p) => p.includes(':epoch:1:')));
    const logged = methods.filter((m) => m.arm);
    assert.ok(logged.length && logged.every((m) => m.arm === arm));
    const { method, recalled } = logged[0];
    comparison[arm] = { method, recalled, won: two.won, actions: two.actions, hash: two.prefixHash };
  }
  const over = (key) => {
    const a = comparison.combined,
      b = comparison[key];
    return {
      credits: Number(a.won) - Number(b.won),
      saved: a.won && b.won ? b.actions - a.actions : null,
      samePath: a.hash === b.hash,
    };
  };
  return { prefix, budget, receipt, comparison, overCount: over('count'), overGeneric: over('generic') };
}
if (import.meta.main) {
  const [oldDir, currentDir, out] = process.argv.slice(2);
  const past = replay(oldDir),
    current = replay(currentDir);
  for (const key of ['prefix', 'budget', 'receipt']) assert.deepEqual(past[key], current[key], key);
  const read = (name) => JSON.parse(readFileSync(join(currentDir, name), 'utf8'));
  const panel = read('panel/suite.json'),
    target = read('start-DIM3');
  assert.deepEqual(
    panel.map((g) => g.code),
    ['HDLE', 'PRSM', 'SS18'],
  );
  assert.equal(target.code, 'DIM3');
  assert.equal(target.mode, 'sic');
  const labels = Object.entries(Object.groupBy(target.effects, (e) => e[7])).map(([key, t]) => [
    key,
    t.length,
  ]);
  const runs = panel.map(({ code, levels }) => ({
    code,
    won: levels[0].won,
    actions: levels[0].actions,
    prefix: levels[0].prefixHash,
  }));
  const test = {
    code: target.code,
    won: target.levelStats[0].won,
    actions: target.actions,
    reason: target.reason,
    series: target.series.length,
    labels,
    prefix: target.levelStats[0].prefixHash,
  };
  writeFileSync(out, JSON.stringify({ past, current, runs, test }, null, 2) + '\n');
  console.log(
    [past, current].map((r) => [r.overCount, r.overGeneric]),
    test,
  );
}
