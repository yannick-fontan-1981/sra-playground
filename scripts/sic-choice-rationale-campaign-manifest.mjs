// Freeze the requested cohort, unchanged replay limits and a balanced Actions matrix.
// node scripts/sic-choice-rationale-campaign-manifest.mjs OUT.json [BASELINE_SHA]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { GAME_CATALOG } from '../src/games/catalog.ts';
import { historicalReplayReferences, replayCampaignBudgets } from './sic-replay-budgets.mjs';

export const DEFAULT_BASELINE = '0fd59fb43e7c613a619e1eee74c2c8197c44210c';
const budgetPaths = {
  catalogue: 'src/games/catalog.ts',
  formula: 'scripts/sic-replay-budgets.mjs',
  references: 'docs/architecture/sic-replay-reference-levels-20261126.json',
  historical: 'docs/architecture/sic-v8-level6-campaign-7bb9f152.json',
};
const durationPath = 'docs/diagnostics/sic-107-4a546a13-20261126/results.jsonl.gz';
const requestPath = 'docs/diagnostics/sic-choice-rationale-109/campaign-request.json';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (...args) => execFileSync('git', args, { maxBuffer: 32 * 1024 * 1024 });
const ref = value => git('rev-parse', `${value}^{commit}`).toString().trim();
const at = (sha, path) => git('show', `${sha}:${path}`);
const canonical = value => JSON.stringify(value);

export function createCampaignManifest(baseline = DEFAULT_BASELINE, count = 26) {
  assert.ok(Number.isInteger(count) && count >= 1 && count <= 109, 'valid lot count');
  const sourceSha = ref('HEAD'), baselineSha = ref(baseline);
  let request = { phases: ['before', 'after'] };
  try { request = JSON.parse(at(sourceSha, requestPath)); } catch (error) {
    if (error instanceof SyntaxError) throw error;
    // Historical sources predate the explicit launch request; the default is paired.
  }
  assert.ok(Array.isArray(request.phases) && request.phases.length > 0
    && request.phases.every(phase => ['before', 'after'].includes(phase))
    && new Set(request.phases).size === request.phases.length, 'explicit campaign phases');
  if (request.phases.includes('after') && !request.phases.includes('before')) {
    assert.match(request.baselineCampaignSha ?? '', /^[0-9a-f]{40}$/, 'frozen baseline campaign SHA');
    assert.match(String(request.baselineRunId ?? ''), /^[1-9]\d*$/, 'baseline workflow run');
  }
  const phases = ['before', 'after'].filter(phase => request.phases.includes(phase))
    .map(phase => phase === 'before' ? 'baseline' : 'candidate');
  if (request.retainedBaseline) {
    assert.match(request.retainedBaseline.campaignSha ?? '', /^[0-9a-f]{40}$/, 'retained baseline campaign SHA');
    assert.match(String(request.retainedBaseline.runId ?? ''), /^[1-9]\d*$/, 'retained baseline workflow run');
    assert.ok(Number.isSafeInteger(request.retainedBaseline.attempt) && request.retainedBaseline.attempt >= 1,
      'retained baseline attempt is frozen');
  }
  const sources = Object.fromEntries(Object.entries(budgetPaths).map(([key, path]) => {
    const bytes = at(sourceSha, path), original = at(baselineSha, path);
    assert.equal(digest(bytes), digest(original), `${path}: original catalogue or budgets changed`);
    // Imported modules must describe the committed source, including in a sparse checkout.
    if (key === 'catalogue' || key === 'formula') {
      assert.equal(digest(readFileSync(resolve(path))), digest(bytes), `${path}: uncommitted imported module`);
    }
    return [key, { path, sha256: digest(bytes) }];
  }));
  const original = JSON.parse(at(sourceSha, budgetPaths.references));
  const historical = historicalReplayReferences(JSON.parse(at(sourceSha, budgetPaths.historical)));
  const durationBytes = at(baselineSha, durationPath);
  const durationRows = gunzipSync(durationBytes).toString().trim().split(/\r?\n/).map(JSON.parse);
  const durations = new Map(durationRows.map(row => [row.code,
    row.levelStats?.reduce((ms, level) => ms + (level.ms ?? 0), 0)]));
  assert.equal(GAME_CATALOG.length, 125, 'complete catalogue size');
  assert.equal(new Set(GAME_CATALOG.map(game => game.code)).size, 125, 'unique catalogue codes');
  assert.equal(GAME_CATALOG.reduce((sum, game) => sum + game.levels, 0), 836, 'complete catalogue levels');
  const excluded = code => /^SS(?:1[0-9]|2[0-5])$/.test(code);
  const excludedGames = GAME_CATALOG.filter(game => excluded(game.code)).map(game => game.code).sort();
  const games = GAME_CATALOG.filter(game => !excluded(game.code)).map(({ code, group, name, levels }) => {
    const budgets = replayCampaignBudgets(code, levels, historical, original);
    const witnessedMs = durations.get(code);
    const entry = { code, group, name, startLevel: 1, levels, budgets };
    return { ...entry, entrySha256: digest(canonical(entry)),
      estimateMs: Number.isFinite(witnessedMs) && witnessedMs > 0 ? witnessedMs : 25_000 * levels,
      estimateSource: Number.isFinite(witnessedMs) && witnessedMs > 0 ? durationPath : '25_seconds_per_catalogue_level' };
  }).sort((a, b) => a.code.localeCompare(b.code));
  assert.equal(games.length, 109, 'requested cohort size');
  assert.equal(games.reduce((sum, game) => sum + game.levels, 0), 708, 'requested cohort levels');
  assert.equal(excludedGames.length, 16, 'excluded Custom 4 games');
  const groups = Array.from({ length: count }, (_, index) => ({ label: String(index + 1).padStart(2, '0'), games: [], estimateMs: 0 }));
  for (const game of [...games].sort((a, b) => b.estimateMs - a.estimateMs || a.code.localeCompare(b.code))) {
    const lightest = groups.reduce((best, next) => next.estimateMs < best.estimateMs ? next : best);
    lightest.games.push(game.code);
    lightest.estimateMs += game.estimateMs;
  }
  assert.deepEqual(groups.flatMap(group => group.games).sort(), games.map(game => game.code), 'each game belongs to exactly one lot');
  const replayLots = request.replayLots ?? groups.map(group => group.label);
  assert.ok(Array.isArray(replayLots) && replayLots.length && new Set(replayLots).size === replayLots.length,
    'nonempty explicit replay lot selection');
  assert.ok(replayLots.every(label => groups.some(group => group.label === label)), 'every selected lot belongs to the frozen partition');
  if (replayLots.length < groups.length) {
    assert.deepEqual(phases, ['baseline'], 'partial launches only repair baseline instrumentation');
    assert.ok(request.retainedBaseline, 'unreplayed baseline lots need a frozen retained reference');
    assert.ok(!request.baselineCampaignSha, 'partial baseline uses its own inventory plus explicit retained lots');
  }
  const instrumentationFiles = ['scripts/check-sic-choice-rationale.mjs', 'scripts/sic-choice-rationale-audit.mjs',
    'scripts/sic-choice-rationale-review.mjs', 'scripts/sic-choice-rationale-reviewed.json',
    'scripts/sic-frozen-source-identity.mjs'];
  return {
    schema: 'sic.choice-rationale-campaign.v1',
    generatedAt: new Date().toISOString(), sourceSha, baselineSha,
    phases, request, replayLots,
    retainedBaseline: request.retainedBaseline ?? null,
    baselineCampaignSha: request.baselineCampaignSha ?? sourceSha,
    baselineRunId: request.baselineRunId ?? null,
    sourceTree: git('rev-parse', `${sourceSha}^{tree}`).toString().trim(),
    baselineTree: git('rev-parse', `${baselineSha}^{tree}`).toString().trim(),
    mode: 'sic', startLevel: 1, parallelWorkers: 1,
    expectedGames: 109, expectedLevels: 708,
    referenceMeaning: 'Archived witnessed counts and timings set the original per-level limits. Fresh baseline runs supply the comparable command and return trajectories.',
    sources, durationSource: { path: durationPath, sourceSha: baselineSha, sha256: digest(durationBytes) },
    games, groups, excludedGames,
    extraWitness: { code: 'SS10', startLevel: 1, target: 5, countedInCohort: false },
    instrumentationFiles,
    instrumentation: instrumentationFiles.map(path => ({ path, sha256: digest(at(sourceSha, path)) })),
    maximumParallelLots: 20,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [output, baseline] = process.argv.slice(2);
  if (!output) throw new Error('Expected manifest output path and optional baseline SHA.');
  const manifest = createCampaignManifest(baseline);
  mkdirSync(dirname(resolve(output)), { recursive: true });
  writeFileSync(output, JSON.stringify(manifest, null, 2) + '\n');
  console.log(JSON.stringify(manifest.groups.filter(group => manifest.replayLots.includes(group.label))
    .map(group => ({ label: group.label, codes: group.games.join(',') }))));
}
