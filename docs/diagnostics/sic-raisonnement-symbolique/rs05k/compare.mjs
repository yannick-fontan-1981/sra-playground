// Compare two existing receipts. This command never starts a game.
// node compare.mjs CODE baseline.jsonl experimental.jsonl [prefixLevel]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

function readRun(file, code) {
  const matches = readFileSync(file, 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((s) => JSON.parse(s))
    .filter((r) => r.code === code);
  assert.equal(matches.length, 1, 'Expected one receipt for ' + code + ' in ' + file);
  return matches[0];
}
export function compare(base, candidate, prefix) {
  assert.equal(base.code, candidate.code);
  const levels = prefix ?? base.target;
  assert.ok(Number.isInteger(levels) && levels >= 1);
  assert.ok(
    !base.relations || base.relations.mode === 'observe',
    'Expected SIC or an observation-only baseline',
  );
  assert.ok(['active', 'observe'].includes(candidate.relations?.mode));
  for (const r of [base, candidate]) {
    assert.ok(prefix ? r.target >= levels : r.target === levels, 'Different level targets');
    assert.equal(r.mode, 'sic');
    assert.equal(r.parallelWorkers, 1);
    assert.equal(r.authority, r.actions);
    assert.equal(r.reason, 'target_levels_completed', r.message ?? r.reason);
    assert.equal(r.target, r.levels);
    assert.equal(r.levelStats.length, r.target);
    assert.equal(r.levelStats.at(-1).prefixHash, r.trace);
    assert.equal(r.actions, r.effects.length);
    assert.equal(
      r.actions,
      r.levelStats.reduce((s, v) => s + v.actions, 0),
    );
  }
  const rows = [];
  let i = 0,
    j = 0;
  for (let n = 0; n < levels; n++) {
    const a = base.levelStats[n],
      b = candidate.levelStats[n];
    assert.ok(a.won && b.won && a.level === n + 1 && b.level === n + 1);
    assert.deepEqual(a.budget, b.budget, 'Different budgets on level ' + (n + 1));
    assert.match(a.prefixHash, /^[a-f0-9]{64}$/);
    assert.match(b.prefixHash, /^[a-f0-9]{64}$/);
    const row = {
      level: n + 1,
      previous: a.actions,
      current: b.actions,
      delta: b.actions - a.actions,
      identicalPrefix: a.prefixHash === b.prefixHash,
    };
    rows.push(row);
    i += a.actions;
    j += b.actions;
  }
  const command = (e) => e?.slice(0, 2) ?? null;
  let first;
  for (let n = 0; n < Math.max(i, j); n++) {
    const a = n < i ? command(base.effects[n]) : null,
      b = n < j ? command(candidate.effects[n]) : null;
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      first = { order: n + 1, previous: a, current: b };
      break;
    }
  }
  const same = rows.every((row) => row.identicalPrefix);
  if (same) assert.equal(first, undefined);
  if (candidate.relations.mode === 'observe') assert.ok(same, 'The observer changed the trajectory');
  const receipts = candidate.relations.receipts.filter((r) => r.level <= levels);
  return {
    game: base.code,
    policy: candidate.relations.mode,
    levels,
    previous: i,
    current: j,
    delta: j - i,
    same,
    firstCommandDifference: first ?? null,
    experiments: receipts.length,
    applied: receipts.filter((r) => r.applied).length,
    confirmed: receipts.filter((r) => r.result === 'confirmed').length,
    contradicted: receipts.filter((r) => r.result === 'contradicted').length,
    rows,
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [code, oldFile, newFile, prefix] = process.argv.slice(2);
  console.log(
    JSON.stringify(
      compare(readRun(oldFile, code), readRun(newFile, code), prefix ? Number(prefix) : undefined),
      null,
      2,
    ),
  );
}
