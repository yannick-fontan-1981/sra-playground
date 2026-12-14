import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { judge } from './judge.mjs';
const read = (path) => JSON.parse(readFileSync(path));
const local = (file) => read(new URL(file, import.meta.url));
const raw = process.argv[2],
  inputs = local('inputs.json');
const rows = raw ? [] : local('results.json').rows;
let i = 0;
for (const { code, known, principle, pairs } of inputs) {
  const prepare = judge();
  for (const [j, actions] of pairs.entries()) {
    const level = j + 1;
    if (raw) rows.push(read(join(raw, code + '-' + level + '.json')));
    const row = rows[i++];
    assert.deepEqual(
      [row.code, row.known, row.principle, row.level, row.actions],
      [code, known, principle, level, actions],
    );
    if (row.reason) continue;
    assert.ok(row.sizes.every((n) => n > 0));
    for (const b of [row.initial, ...row.first, ...row.after]) {
      assert.equal(b.state, 'NOT_FINISHED');
      assert.equal(b.level, level);
      assert.ok(b.hash);
    }
    const trial = prepare(...row.sizes, actions);
    assert.deepEqual(row.before, trial.before);
    for (const ref of row.before.refs) {
      const [from, k] = ref.split('/');
      assert.equal(from, code);
      assert.ok(Number(k) < level);
    }
    const marks = row.after.map((t, i) => ({
      before: [code, level, 'start', row.initial.hash].join('/'),
      after: [code, level, i, t.hash].join('/'),
    }));
    assert.ok(row.retained.every((r) => r.length === 2 && r.every((v, k) => v >= 0 && v <= row.sizes[k])));
    const revised = trial.receive(
      row.retained.map((r) => r.every((v, k) => v === row.sizes[k])),
      marks,
    );
    assert.deepEqual(revised, row.result);
  }
}
assert.equal(rows.length, 107);
assert.equal(inputs.length, 16);
function stats(sample) {
  const eligible = sample.filter((r) => !r.reason);
  const picks = eligible.filter((r) => r.before.choice !== null);
  const groups = {};
  for (const r of sample.filter((r) => r.reason)) groups[r.reason] = (groups[r.reason] ?? 0) + 1;
  const cases = (f) => eligible.filter(f).map((r) => r.code + '-' + r.level);
  const success = (r, key) => r.result.outcomes[r.before[key]];
  const vs = (key) => ({
    changed: picks.filter((r) => r.before.choice !== r.before[key]).length,
    wins: picks.filter((r) => success(r, 'choice') && !success(r, key)).length,
    losses: picks.filter((r) => !success(r, 'choice') && success(r, key)).length,
    missed: eligible.filter((r) => !r.before.choice && success(r, key)).length,
  });
  return {
    levels: sample.length,
    excluded: groups,
    eligible: eligible.length,
    asymmetric: cases((r) => r.result.outcomes.small !== r.result.outcomes.large),
    conflicts: cases((r) => r.result.conflict),
    abstentions: cases((r) => !r.before.choice),
    picks: picks.length,
    successes: picks.filter((r) => success(r, 'choice')).length,
    direct: vs('direct'),
    informed: vs('informed'),
  };
}
const summary = {
  all: stats(rows),
  reserved: stats(rows.filter((r) => !r.known)),
  known: stats(rows.filter((r) => r.known)),
};
if (raw) console.log(JSON.stringify({ summary, rows }));
else {
  assert.deepEqual(local('results.json').summary, summary);
  console.log(JSON.stringify(summary, null, 2));
}
