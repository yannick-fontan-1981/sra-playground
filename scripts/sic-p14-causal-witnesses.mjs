// Native witness replay only. This wrapper never selects another game or runs a global suite.
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, openSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const TARGETS = Object.freeze({ EVAS: 6, G50T: 7 });
const REFERENCE_SOURCE = {
  revision: 'a4c62cc70ea41f1046983212e0ae4e61c54a7927',
  path: 'docs/architecture/sic-replay-reference-levels-20261126.json',
  scope: ['EVAS', 'G50T'],
};
// Exact authorized subset of the reference table. No other game data is read here.
const REFERENCES = {
  EVAS: [null, null, null, null, null, null],
  G50T: [
    [27, 20552], [31, 26635], [64, 60865], [31, 30080], [50, 53361],
    [49, 34220], [43, 33500],
  ].map(([actions, timeMs], index) => ({ actions, timeMs, source: index < 5
    ? 'docs/architecture/sic-v8-level6-campaign-7bb9f152.json :: source=7bb9f15298c4e7d93a5c55f6f71ffa2fbe6acdaa; game=G50T; level=' + (index + 1) + '; won=true'
    : index === 5
      ? 'docs/architecture/sic-v8-validation.md :: G50T niveau 6, synchroniser les enregistrements avec un porteur autonome'
      : 'docs/architecture/sic-v8-validation.md :: G50T niveau 7, synchroniser deux transferts distincts' })),
};
const ORIGINAL_LIMITS = {
  EVAS: Array.from({ length: 6 }, () => [80, 90000]),
  G50T: [[33, 28000], [38, 36000], [77, 83000], [38, 41000], [60, 73000], [59, 47000], [52, 46000]],
};
export const targetedTests = [
  'tests/sic-lit-route-timing.test.ts',
  'tests/sic-recorded-pulse.test.ts',
  'tests/sic-phase-cycle-child.test.ts',
  'tests/sic-observed-timed-access.test.ts',
  'tests/sic-p05-typed-child.test.ts',
  'tests/sic-replay-budgets.test.ts',
  'tests/sic-replay-watchdog.test.ts',
];

export function parseOptions(args) {
  const options = { repo: process.cwd(), games: [], label: 'native', ablation: 'observe', plan: false };
  for (let i = 0; i < args.length; i++) {
    const argument = args[i];
    if (argument === '--plan') { options.plan = true; continue; }
    if (argument === '--help') { options.help = true; continue; }
    if (!['--repo', '--game', '--out', '--label', '--expect-sha', '--temporal-ablation'].includes(argument)) {
      throw new Error('Unknown argument: ' + argument);
    }
    const value = args[++i];
    if (!value || value.startsWith('--')) throw new Error('Missing value for ' + argument);
    if (argument === '--game') {
      if (!Object.hasOwn(TARGETS, value)) throw new Error('Only EVAS and G50T are authorized witnesses.');
      if (options.games.includes(value)) throw new Error('Duplicate witness: ' + value);
      options.games.push(value);
    } else if (argument === '--temporal-ablation') options.ablation = value;
    else if (argument === '--expect-sha') options.expectedSha = value;
    else options[argument.slice(2)] = value;
  }
  if (!options.games.length) options.games = ['EVAS', 'G50T'];
  if (!['observe', 'off', 'drop'].includes(options.ablation)) throw new Error('Invalid temporal ablation mode.');
  if (!options.help && !options.plan && !options.out) throw new Error('--out is required for replay.');
  options.repo = resolve(options.repo);
  if (options.out) options.out = resolve(options.out);
  return options;
}

function git(repo, ...args) {
  return execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
const hash = value => createHash('sha256').update(value).digest('hex');
const integer = value => Number.isSafeInteger(value) && value >= 0;

export async function originalPlan(options) {
  const sha = git(options.repo, 'rev-parse', 'HEAD');
  if (options.expectedSha && sha !== options.expectedSha) throw new Error('The replay checkout does not match --expect-sha.');
  const { replayLevelBudget } = await import(pathToFileURL(join(options.repo, 'scripts/sic-replay-budgets.mjs')));
  const { getGameByCode } = await import(pathToFileURL(join(options.repo, 'src/games/catalog.ts')));
  const witnesses = options.games.map(code => {
    const catalog = getGameByCode(code);
    if (!catalog || catalog.levels !== TARGETS[code]) throw new Error('The catalog changed the witness target for ' + code);
    const budgets = REFERENCES[code].map(replayLevelBudget);
    if (JSON.stringify(budgets.map(b => [b.actions, b.activeTimeMs])) !== JSON.stringify(ORIGINAL_LIMITS[code])) {
      throw new Error('The budget implementation changed the original witness limits for ' + code);
    }
    return { code, catalog: { id: catalog.id, levels: catalog.levels, group: catalog.group, sourcePath: catalog.sourcePath },
      startLevel: 1, target: TARGETS[code], workers: 1, mode: 'sic',
      originalReferences: REFERENCES[code], originalBudgets: budgets };
  });
  return { schema: 'sic-p14-native-witnesses/v1', label: options.label, sha, repo: options.repo,
    harness: { sha256: hash(await readFile(fileURLToPath(import.meta.url))), nodeVersion: process.version },
    scope: 'native EVAS/G50T scoreboard; separate from simulated component results',
    referenceSource: REFERENCE_SOURCE, temporalAblation: options.ablation,
    environment: { inheritedSicVariables: 'removed', sourceComposerArm: 'default',
      SIC_SOURCE_COMPOSER_EVIDENCE: '1',
      SIC_STUDY_TEMPORAL_ABLATION: { observe: '1', drop: 'drop', off: null }[options.ablation] },
    execution: 'serial witnesses, chronological from L1, one worker per witness', witnesses,
    targetedTestCommand: ['node', '--test', ...targetedTests],
    continuityScope: 'targeted tests only; the global verifier imports a reserved game and is excluded' };
}

export function summarizeNative(result, witness) {
  const errors = [];
  if (result.code !== witness.code) errors.push('wrong_game');
  if (result.target !== witness.target) errors.push('wrong_target');
  if (result.mode !== undefined && result.mode !== 'sic') errors.push('wrong_mode');
  if (result.parallelWorkers !== undefined && result.parallelWorkers !== 1) errors.push('wrong_worker_count');
  if (!integer(result.actions) || !integer(result.levels) || result.levels > witness.target) errors.push('invalid_scoreboard');
  if (!integer(result.authority) || result.authority !== result.actions) errors.push('unverified_sic_authority');
  const rows = Array.isArray(result.levelStats) ? result.levelStats : [];
  const levels = rows.map((row, index) => {
    const budget = witness.originalBudgets[index];
    if (row.level !== index + 1 || !budget) errors.push('nonchronological_levels');
    const sameBudget = budget && row.budget?.actions === budget.actions && row.budget?.activeTimeMs === budget.activeTimeMs;
    if (!sameBudget) errors.push('changed_level_budget');
    if (!integer(row.actions) || typeof row.won !== 'boolean') errors.push('invalid_level_scoreboard');
    if (index && rows[index - 1].won !== true) errors.push('continued_after_unwon_level');
    const scoreTimeKnown = Number.isFinite(row.scoredMs) && row.scoredMs >= 0;
    const withinOriginalBudget = Boolean(sameBudget && integer(row.actions) && row.actions <= budget.actions
      && scoreTimeKnown && row.scoredMs <= budget.activeTimeMs);
    return { level: row.level, nativeWon: row.won, actions: row.actions, originalBudget: budget,
      scoredMs: row.scoredMs ?? null, activeMs: row.activeMs ?? null, wallMs: row.ms ?? null,
      settlementMs: row.settlementMs ?? null, withinOriginalBudget: row.won ? withinOriginalBudget : null,
      prefixHash: row.prefixHash ?? null, acquiredRecords: row.acquiredRecords ?? null };
  });
  const wonLevels = rows.filter(row => row.won === true).length;
  if (wonLevels !== result.levels) errors.push('scoreboard_level_mismatch');
  if (rows.reduce((sum, row) => sum + (integer(row.actions) ? row.actions : 0), 0) !== result.actions) {
    errors.push('action_total_mismatch');
  }
  return { code: witness.code, runtimeStatus: result.status, terminalReason: result.reason ?? null,
    protocolValid: errors.length === 0, protocolErrors: [...new Set(errors)],
    nativeScoreboard: { levelsCompleted: result.levels, target: witness.target, actions: result.actions,
      wonAllLevels: result.levels === witness.target, wonLevelsWithinOriginalBudget: levels.filter(row => row.nativeWon && row.withinOriginalBudget).length },
    levels, publicTrajectoryHash: result.trace ?? null,
    continuousSeries: result.series ?? [],
    temporalDiagnostics: { mode: 'native lit-route phase-proof counterfactual',
      appliesToG50tReplayPulses: false, observations: result.temporalAblations ?? [] },
    terminalDecisions: result.terminalDecisions ?? [],
    sourceDecisions: result.sourceDecisions ?? [] };
}

function runWitness(repo, args, env, logPath) {
  return new Promise((resolveRun, reject) => {
    const descriptor = openSync(logPath, 'wx');
    let closed = false;
    const closeLog = () => { if (!closed) { closeSync(descriptor); closed = true; } };
    const child = spawn(process.execPath, args, { cwd: repo, env, stdio: ['ignore', descriptor, descriptor] });
    child.on('error', error => { closeLog(); reject(error); });
    child.on('close', (code, signal) => {
      closeLog();
      if (code !== 0) reject(new Error('Chronological runner failed: ' + (signal ?? code)));
      else resolveRun();
    });
  });
}

async function main() {
  const options = parseOptions(process.argv.slice(2));
  if (options.help) {
    console.log('node scripts/sic-p14-causal-witnesses.mjs [--repo PATH] [--game EVAS|G50T] --out DIR [--label base|candidate] [--expect-sha FULL_SHA] [--temporal-ablation observe|off|drop] [--plan]');
    return;
  }
  const plan = await originalPlan(options);
  if (options.plan) { console.log(JSON.stringify(plan, null, 2)); return; }
  // A real replay must identify committed code. Output files may remain untracked.
  git(options.repo, 'diff-index', '--quiet', 'HEAD', '--');
  await mkdir(options.out, { recursive: true });
  const manifestPath = join(options.out, 'manifest.json');
  const manifest = { ...plan, startedAt: new Date().toISOString(), status: 'running', results: [] };
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
  const referencePath = join(options.out, 'authorized-references.json');
  await writeFile(referencePath, JSON.stringify(Object.fromEntries(options.games.map(code => [code, REFERENCES[code]])), null, 2) + '\n', { flag: 'wx' });
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('SIC_')));
  env.SIC_REPLAY_REFERENCES = referencePath;
  env.SIC_SOURCE_COMPOSER_EVIDENCE = '1';
  if (options.ablation !== 'off') env.SIC_STUDY_TEMPORAL_ABLATION = options.ablation === 'observe' ? '1' : 'drop';
  const started = performance.now();
  try {
    for (const witness of plan.witnesses) {
      const resultPath = join(options.out, witness.code + '.jsonl');
      const logPath = join(options.out, witness.code + '.log');
      // The original runner appends; reserve a new empty file to prohibit accidental reuse.
      await writeFile(resultPath, '', { flag: 'wx' });
      const args = ['scripts/check-sic-chronological.mjs', witness.code, String(witness.target), resultPath, '1', 'sic'];
      const gameStart = performance.now();
      console.log(JSON.stringify({ game: witness.code, status: 'started', sha: plan.sha }));
      await runWitness(options.repo, args, env, logPath);
      const raw = await readFile(resultPath, 'utf8');
      const packets = raw.trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
      if (packets.length !== 1) throw new Error('Expected exactly one native result for ' + witness.code);
      const summary = summarizeNative(packets[0], witness);
      manifest.results.push({ ...summary, wallMs: Math.round(performance.now() - gameStart), command: [process.execPath, ...args],
        artifacts: { result: resultPath, log: logPath, resultSha256: hash(raw), logSha256: hash(await readFile(logPath)) } });
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
      console.log(JSON.stringify({ game: witness.code, status: 'finished', ...summary.nativeScoreboard, protocolValid: summary.protocolValid }));
    }
    if (git(options.repo, 'rev-parse', 'HEAD') !== plan.sha) throw new Error('The checkout SHA changed during replay.');
    git(options.repo, 'diff-index', '--quiet', 'HEAD', '--');
    manifest.status = manifest.results.every(result => result.protocolValid && !['error', 'harness_error'].includes(result.runtimeStatus))
      ? 'completed' : 'invalid';
    if (manifest.status === 'invalid') process.exitCode = 1;
  } catch (error) {
    manifest.status = 'harness_error';
    manifest.error = String(error);
    process.exitCode = 1;
  } finally {
    manifest.wallMs = Math.round(performance.now() - started);
    manifest.completedAt = new Date().toISOString();
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch(error => { console.error(String(error)); process.exitCode = 1; });
}
