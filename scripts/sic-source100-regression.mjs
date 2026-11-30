import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GAME_CATALOG } from '../src/games/catalog.ts';

const archive = 'docs/diagnostics/sic-107-4a546a13-20261126';
const manifest = JSON.parse(readFileSync(archive + '/manifest.json', 'utf8'));
const parseLines = bytes => bytes.toString().trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const referenceSource = '0aef4289e97ce094782dfd03f5a79ace6eae5fd2';
const codes = GAME_CATALOG.filter(game => game.availability === 'playable' && game.group !== 'custom_4').map(game => game.code);
assert.equal(codes.length, 100);
assert.equal(new Set(codes).size, 100);
assert.deepEqual([...codes].sort(), manifest.expectedCodes.filter(code => !code.startsWith('SS')).sort());
assert.equal(codes.reduce((sum, code) => sum + manifest.expectedLevelCounts[code], 0), 636);

const git = object => execFileSync('git', ['rev-parse', object], { encoding: 'utf8' }).trim();
const mode = process.argv[2];
const output = process.env.SIC_SOURCE100_DIR ?? 'source100';
const receiptPath = id => join(output, 'shard-' + id + '.json');
const physicalDigest = row => createHash('sha256')
  .update(JSON.stringify(row.effects?.map(effect => effect.slice(0, 6)) ?? null)).digest('hex');
function plan() {
  const rows = parseLines(readFileSync(process.env.SIC_SOURCE100_REFERENCE));
  assert.equal(rows.length, manifest.expectedCodes.length);
  assert.deepEqual(rows.map(row => row.code).sort(), [...manifest.expectedCodes].sort());
  const baseline = new Map(rows.map(row => [row.code, row]));
  const shards = Array.from({ length: 20 }, (_, index) => ({
    id: String(index + 1).padStart(2, '0'), games: [], estimated: 0,
  }));
  const estimate = code => Math.max(15_000, ...baseline.get(code).levelStats.map(level => level.ms ?? 0))
    + baseline.get(code).levelStats.reduce((sum, level) => sum + (level.ms ?? 0), 0);
  for (const code of [...codes].sort((a, b) => estimate(b) - estimate(a) || a.localeCompare(b))) {
    const next = shards.reduce((first, second) => first.estimated <= second.estimated ? first : second);
    next.games.push(code);
    next.estimated += estimate(code);
  }
  assert.deepEqual(shards.flatMap(shard => shard.games).sort(), [...codes].sort());
  const references = codes.map(code => {
    const { target, levels, actions, reason, recoveries, levelStats } = baseline.get(code);
    assert.equal(target, manifest.expectedLevelCounts[code]);
    assert.equal(levels, target);
    assert.equal(reason, 'target_levels_completed');
    assert.equal(levelStats.length, target);
    return { code, target, levels, actions, reason, recoveries, physical: physicalDigest(baseline.get(code)),
      levelStats: levelStats.map(({ level, won, actions, budget, prefixHash }) => ({ level, won, actions, budget, prefixHash })) };
  });
  return { source: git('HEAD'), srcTree: git('HEAD:src'), reference: referenceSource, codes, shards, references };
}

const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function compare(row, reference) {
  assert.ok(reference);
  const target = manifest.expectedLevelCounts[row.code];
  assert.equal(reference.target, target);
  assert.equal(reference.levels, target);
  const losses = [];
  if (row.target !== target || row.mode !== 'sic' || row.parallelWorkers !== 1) losses.push('unexpected_execution_protocol');
  const levels = row.levelStats ?? [];
  const details = reference.levelStats.map((before, index) => {
    const after = levels[index];
    const budgetMatches = after ? equal(after.budget, before.budget) : null;
    if (budgetMatches === false) losses.push('different_budget_L' + before.level);
    if (after && after.level !== before.level) losses.push('different_level_L' + before.level);
    return {
      level: before.level, referenceWon: before.won, won: after?.won ?? null,
      referenceActions: before.actions, actions: after?.actions ?? null, budget: before.budget,
      budgetMatches, prefixMatches: after ? after.prefixHash === before.prefixHash : null,
    };
  });
  if (row.reason !== 'target_levels_completed' || row.levels !== target || levels.length !== target
      || levels.some(level => level.won !== true) || row.status === 'harness_error' || row.status === 'error') {
    losses.push('target_not_completed');
  }
  if (row.authority !== row.actions || levels.at(-1)?.acquiredRecords !== row.actions) losses.push('execution_not_settled');
  const recoveryIncreased = ['reset', 'undo'].some(key => (row.recoveries?.[key] ?? 0) > (reference.recoveries?.[key] ?? 0));
  return {
    code: row.code, target, referenceLevels: reference.levels, levels: row.levels ?? null,
    referenceActions: reference.actions, actions: row.actions ?? null,
    referenceReason: reference.reason, reason: row.reason ?? row.status,
    recoveries: { reference: reference.recoveries, candidate: row.recoveries },
    recoveryIncreased, losses, details,
    physicalEffectsMatch: physicalDigest(row) === reference.physical,
  };
}

if (mode === 'plan') {
  const result = plan();
  mkdirSync(output, { recursive: true });
  writeFileSync(join(output, 'plan.json'), JSON.stringify(result, null, 2) + '\n');
  const matrix = { include: result.shards.map(({ id, games }) => ({ id, games: games.join(',') })) };
  appendFileSync(process.env.GITHUB_OUTPUT, 'matrix=' + JSON.stringify(matrix) + '\n');
} else if (mode === 'shard' || mode === 'verify-shard') {
  const [id, games, raw] = process.argv.slice(3);
  const expected = games.split(',');
  assert.ok(expected.every(code => codes.includes(code)), 'Unexpected or sealed game');
  const base = JSON.parse(readFileSync(join(output, 'plan.json'), 'utf8'));
  assert.equal(base.source, git('HEAD'));
  assert.equal(base.srcTree, git('HEAD:src'));
  assert.deepEqual(base.shards.find(shard => shard.id === id)?.games, expected);
  if (mode === 'shard') {
    const baseline = new Map(base.references.map(row => [row.code, row]));
    const rows = parseLines(readFileSync(raw));
    assert.deepEqual(rows.map(row => row.code).sort(), expected.sort());
    const receipt = { id, source: base.source, srcTree: base.srcTree, games: rows.map(row => compare(row, baseline.get(row.code))) };
    writeFileSync(receiptPath(id), JSON.stringify(receipt, null, 2) + '\n');
  }
} else if (mode === 'aggregate') {
  const base = JSON.parse(readFileSync(join(output, 'plan.json'), 'utf8'));
  assert.equal(base.source, git('HEAD'));
  assert.equal(base.srcTree, git('HEAD:src'));
  assert.deepEqual(base.codes, codes);
  assert.deepEqual(readdirSync(output).sort(), ['plan.json', ...base.shards.map(shard => 'shard-' + shard.id + '.json')].sort());
  const rows = base.shards.flatMap(({ id, games }) => {
    const receipt = JSON.parse(readFileSync(receiptPath(id), 'utf8'));
    assert.equal(receipt.id, id);
    assert.equal(receipt.source, base.source);
    assert.equal(receipt.srcTree, base.srcTree);
    assert.deepEqual(receipt.games.map(game => game.code).sort(), [...games].sort());
    return receipt.games;
  });
  const summary = {
    source: base.source, srcTree: base.srcTree, reference: base.reference, games: rows.length,
    referenceLevels: rows.reduce((sum, row) => sum + row.referenceLevels, 0),
    levels: rows.reduce((sum, row) => sum + (row.levels ?? 0), 0),
    referenceActions: rows.reduce((sum, row) => sum + row.referenceActions, 0),
    actions: rows.reduce((sum, row) => sum + (row.actions ?? 0), 0),
    regressions: rows.filter(row => row.losses.length).map(({ code, losses }) => ({ code, losses })),
    moreActions: rows.filter(row => row.actions > row.referenceActions).map(({ code }) => code),
    moreRecoveries: rows.filter(row => row.recoveryIncreased).map(({ code }) => code),
    changedPhysicalEffects: rows.filter(row => !row.physicalEffectsMatch).map(({ code }) => code),
  };
  writeFileSync(join(output, 'summary.json'), JSON.stringify({ ...summary, rows }, null, 2) + '\n');
  console.log(JSON.stringify(summary));
  if (summary.regressions.length) process.exitCode = 1;
} else {
  throw Error('Expected plan, shard, or aggregate');
}
