import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { GAME_CATALOG } from '../src/games/catalog.ts';
import { historicalReplayReferences, replayCampaignBudgets } from './sic-replay-budgets.mjs';

const source = '248676509540ce95b1a80472f73090d3c71d1200';
const referenceFile = 'docs/architecture/sic-replay-reference-levels-20261126.json';
const historicalFile = 'docs/architecture/sic-v8-level6-campaign-7bb9f152.json';
const durationsFile = 'docs/diagnostics/sic-107-4a546a13-20261126/results.jsonl.gz';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const head = git('rev-parse', 'HEAD');
if (git('diff', '--name-only', source, head, '--', 'src', 'reference', 'public', 'experiments', 'package.json', 'package-lock.json',
  'scripts/sic-replay-budgets.mjs', 'scripts/sic-replay-watchdog.mjs', referenceFile, historicalFile)) {
  throw new Error('The production solver and original replay limits must match the frozen revision.');
}
const original = JSON.parse(readFileSync(referenceFile, 'utf8'));
const historical = historicalReplayReferences(JSON.parse(readFileSync(historicalFile, 'utf8')));
const durations = new Map(gunzipSync(readFileSync(durationsFile)).toString().trim().split(/\r?\n/)
  .map(line => JSON.parse(line)).map(row => [row.code, row.levelStats?.reduce((ms, level) => ms + (level.ms ?? 0), 0)]));
if (GAME_CATALOG.length !== 125 || new Set(GAME_CATALOG.map(game => game.code)).size !== GAME_CATALOG.length
  || GAME_CATALOG.reduce((n, game) => n + game.levels, 0) !== 836) throw new Error('The pinned catalogue has changed.');
const excluded = (code) => /^SS(?:1[0-9]|2[0-5])$/.test(code);
const excludedGames = GAME_CATALOG.filter(game => excluded(game.code)).map(game => game.code);
const games = GAME_CATALOG.filter(game => !excluded(game.code)).map(({ code, group, name, levels }) => ({ code, group, name, levels,
  estimateMs: durations.get(code) ?? 25_000 * levels, budgets: replayCampaignBudgets(code, levels, historical, original) }));
if (games.length !== 109 || games.reduce((n, game) => n + game.levels, 0) !== 708) throw new Error('The scoped catalogue has changed.');
const groups = Array.from({ length: 26 }, (_, i) => ({ label: String(i + 1).padStart(2, '0'), estimateMs: 0, games: [] }));
for (const game of [...games].sort((a, b) => b.estimateMs - a.estimateMs || a.code.localeCompare(b.code))) {
  const group = groups.reduce((lightest, candidate) => candidate.estimateMs < lightest.estimateMs ? candidate : lightest);
  group.games.push(game.code);
  group.estimateMs += game.estimateMs;
}
const manifest = { source, auditCommit: head, referenceHash: digest(readFileSync(referenceFile)),
  historicalHash: digest(readFileSync(historicalFile)), solver: 'sic', startLevel: 1, parallelWorkers: 1, games, groups, excludedGames };
writeFileSync(process.argv[2], JSON.stringify(manifest) + '\n');
console.log(JSON.stringify(groups.map(group => ({ label: group.label, codes: group.games.join(',') }))));
