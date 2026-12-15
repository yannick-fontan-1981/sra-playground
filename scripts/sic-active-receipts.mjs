// Execution identity for a standalone, chronological, single-worker SIC run.
// A commit or a report is not an input. The runtime, solver, backend, declarations,
// harness, execution profile and per-level budgets are.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { historicalReplayReferences, replayCampaignBudgets } from './sic-replay-budgets.mjs';

export const officialReferences = 'docs/architecture/sic-replay-reference-levels-20261126.json';
const original = 'docs/architecture/sic-v8-level6-campaign-7bb9f152.json';
export const registry = 'docs/diagnostics/sic-raisonnement-symbolique/rs10t/receipts';
const chronological = 'scripts/check-sic-chronological.mjs';
const selectors = [
  'src/logos-engine',
  'src/sic',
  'src/runtime',
  'src/games',
  'experiments/sic-g03-r04/arc3-v3',
  ...Array.from(
    { length: 24 },
    (_, i) => 'experiments/sinking-star-ss' + String(i + 2).padStart(2, '0') + '/src',
  ),
  'reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6',
  'public/python',
  'package.json',
  'package-lock.json',
  'scripts/python-runtime-assets.json',
  'scripts/prepare-python.mjs',
  chronological,
  'scripts/sic-replay-watchdog.mjs',
  'scripts/sic-replay-budgets.mjs',
];
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const list = (s) => s.split('\0').filter(Boolean);
export const sha256 = (x) => createHash('sha256').update(x).digest('hex');
const git = (...args) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
const dispatcher = 'src/runtime/native-game-dispatcher.ts';
const pack = 'src/sic/active-recovery.ts';
export function budgetList(code, target, refs = officialReferences) {
  return replayCampaignBudgets(
    code,
    target,
    historicalReplayReferences(read(original)),
    refs ? read(refs) : undefined,
  );
}
// Normalize *only* the two equivalent spellings of the explicit "active" request.
// Old default-SIC receipts have no active relation evidence and are rejected.
function activePack(text) {
  return text.replace(
    "...(pack.relationMode ? { relationMode: pack.relationMode as 'active' | 'observe' } : {}),",
    "...(pack.solver === 'sic' ? { relationMode: pack.relationMode === 'observe' ? 'observe' as const : 'active' as const } : {}),",
  );
}
function dispatchFor(code, source) {
  // An additional independent switch arm cannot affect a different game.
  // Only remove the exact self-contained dynamic-import shape, never shared code.
  return source.replace(
    /^          case '([A-Z0-9]{4})': \{\n            const \{ (create\w+Backend) \} = await import\('[-.\/\w]+'\);\n            backend = \2\(\);\n            break;\n          \}\n/gm,
    (text, id, fn, offset) =>
      id === code || /case '[A-Z0-9]{4}':\s*$/.test(source.slice(0, offset)) ? text : '',
  );
}
// A standalone four-character game belongs to its own code only if its
// exact dynamic import is confined to one self-contained switch arm.
// An alias, grouped cases or a shared route keeps the files in scope.
function dedicatedBackends(router) {
  const separate = new Map();
  for (const [, dir] of router.matchAll(/\.\.\/games\/([a-z0-9]{4})\/backend\.ts/g)) {
    const code = dir.toUpperCase();
    const root = '../games/' + dir + '/';
    if (
      router.split(root).length === 2 &&
      dispatchFor(code, router).includes(root) &&
      !dispatchFor('', router).includes(root)
    )
      separate.set(dir, code);
  }
  return separate;
}
function applies(file, code, separate) {
  if (file.endsWith('.md') || file === 'src/games/playground-catalog.ts') return false;
  const directory = /^src\/games\/([a-z0-9]{4})\//.exec(file)?.[1];
  if (directory && separate.has(directory)) return code === separate.get(directory);
  if (file.startsWith('src/games/signal/')) return ['RLAI', 'RSRV'].includes(code);
  if (file.startsWith('experiments/sic-g03-r04/arc3-v3/') || file === 'src/runtime/prismes-backend.ts')
    return code === 'PRSM';
  const isolated = file.match(
    /^(?:experiments\/sinking-star-|src\/games\/sinking-star-)(ss[0-9]{2})(?:\/|\.|-)/i,
  );
  if (isolated) return code === isolated[1].toUpperCase();
  if (file.startsWith('src/games/sinking-star/') || file === 'src/games/sinking-star.ts')
    return code === 'SS01';
  return true;
}
export function inputSnapshot(revision) {
  const ref = revision ?? 'HEAD';
  const map = new Map(
    list(git('ls-tree', '-rz', ref, '--', ...selectors)).map((line) => {
      const [info, path] = line.split('\t');
      return [path, info.split(' ')[2]];
    }),
  );
  const dirty = new Set();
  if (!revision) {
    const changes = list(git('diff', '--name-only', '--no-renames', '-z', 'HEAD', '--', ...selectors)).concat(
      list(git('ls-files', '-z', '--others', '--exclude-standard', '--', ...selectors)),
    );
    for (const file of changes) {
      dirty.add(file);
      if (!existsSync(file)) map.delete(file);
      else map.set(file, git('hash-object', '--', file).trim());
    }
  }
  for (const required of [
    chronological,
    pack,
    dispatcher,
    'experiments/sinking-star-ss10/src/core.ts',
    'public/python/game_bridge.py',
  ])
    assert.ok(map.has(required), 'missing execution input ' + required);
  const source = (file) =>
    (dirty.has(file) ? readFileSync(file, 'utf8') : git('show', ref + ':' + file)).replaceAll('\r', '');
  const runner = source(chronological);
  // Only the game execution is measured. Lookup, logging and serialization in
  // the supervising process may evolve without invalidating completed games.
  const end = runner.indexOf('const { appendFile }');
  assert.ok(end > 0 && runner.slice(0, end).includes('async function run('));
  // Three passive taps were added after RS-10T. Keep changes to the actual
  // runner significant, down to the calls, arguments and order of its commands.
  let execution = runner.slice(0, end).replace(/^\/\/.*\n/gm, '');
  for (const tap of [
    '      const observeReturn = recorder ? await recorder.before(board,agent.snapshot,action) : undefined;',
    '      if (observeReturn) await observeReturn(board);',
    '  if (recorder) transport.request = observeTransport(transport.request,recorder,()=>solver,recoveries);',
  ])
    execution = execution.replace(tap + '\n', '');
  map.set(chronological, sha256(execution));
  map.set(pack, sha256(activePack(source(pack))));
  const router = source(dispatcher);
  const separate = dedicatedBackends(router);
  const files = [...map].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return (code) => {
    assert.match(code, /^[A-Z0-9]{4}$/);
    const inputs = files
      .filter(([f]) => applies(f, code, separate))
      .map(([f, v]) => [f, f === dispatcher ? sha256(dispatchFor(code, router)) : v]);
    return sha256(JSON.stringify(['sic.active.v1', code, 1, 1, inputs]));
  };
}
let snapshot;
export const signature = (code) => (snapshot ??= inputSnapshot())(code);

// Exact strict profile. Negative results can be memoized, but never promoted to wins.
export function validateActive(row, code, { target = row.target, budgets, allowDefeat = false } = {}) {
  assert.equal(row.code, code);
  assert.equal(row.mode, 'sic');
  assert.equal(row.relations?.mode, 'active');
  assert.equal(row.parallelWorkers, 1);
  assert.ok(Number.isSafeInteger(target) && target > 0 && target <= 10);
  assert.equal(row.target, target);
  const won = row.reason === 'target_levels_completed';
  assert.ok(won || (allowDefeat && row.reason === 'level_action_budget'));
  assert.equal(row.levelStats.length, won ? target : row.levels + 1);
  assert.equal(row.levels, won ? target : row.levelStats.length - 1);
  assert.ok(row.levelStats.length <= target);
  assert.equal(row.actions, row.authority);
  assert.equal(row.actions, row.effects.length);
  assert.equal(
    row.actions,
    row.levelStats.reduce((s, t) => s + t.actions, 0),
  );
  assert.match(row.trace, /^[a-f0-9]{64}$/);
  assert.equal(row.trace, row.levelStats.at(-1).prefixHash);
  for (const [i, t] of row.levelStats.entries()) {
    assert.equal(t.level, i + 1);
    assert.equal(t.won, i < row.levels);
    assert.match(t.prefixHash, /^[a-f0-9]{64}$/);
    if (budgets) assert.deepEqual(t.budget, budgets[i]);
    assert.ok(Number.isSafeInteger(t.actions) && t.actions >= 0 && t.actions <= t.budget.actions);
    if (!t.won) assert.equal(t.actions, t.budget.actions);
    for (const ms of [t.activeMs, ...(t.won ? [t.scoredMs] : [])]) {
      assert.ok(Number.isFinite(ms) && ms >= 0 && ms <= t.budget.activeTimeMs);
    }
  }
  return row;
}

const session = /^sra-v6-[a-f0-9-]{36}(?=:epoch:)/;
const normalized = (text, id) => {
  assert.ok(id);
  assert.ok(text.startsWith(id + ':epoch:') || text.startsWith('sic-plan:' + id + ':epoch:'));
  return text.replace(id + ':epoch:', 'session:epoch:');
};
function identity(ticket, id) {
  const {
    level,
    decisionRevision,
    actionIndex,
    action,
    data,
    planId,
    outcomeCount,
    outcome,
    sealCount,
    sealed,
  } = ticket;
  assert.equal(outcome.sic_plan, planId);
  assert.equal(outcome.index, actionIndex);
  return {
    level,
    decisionRevision,
    actionIndex,
    action,
    data: data ?? {},
    planId: normalized(planId, id),
    outcomeCount,
    sealCount,
    sealed,
    outcome: {
      ...JSON.parse(JSON.stringify(outcome).replaceAll(id + ':epoch:', 'session:epoch:')),
      sic_plan: normalized(outcome.sic_plan, id),
      observation_ref: normalized(outcome.observation_ref, id),
    },
  };
}
// Retain the archived physical witnesses only when the active trajectory
// actually followed the same decisions, commands, frames, returns and seals.
// History and measured caps remain separate from today's requested contract.
export function reconcile(active, records, physical, end, cap) {
  const { code } = active;
  validateActive(active, code);
  assert.equal(physical.code, code);
  assert.equal(physical.solver, 'sic');
  assert.equal(physical.parallelWorkers, 1);
  assert.equal(physical.start, 1);
  assert.equal(physical.initialCompleted, 0);
  assert.equal(physical.levels.length, end);
  assert.equal(active.actions, records.length);
  assert.ok(end <= active.levels);
  assert.equal(
    physical.executedTickets.length,
    active.levelStats.slice(0, end).reduce((s, l) => s + l.actions, 0),
  );
  const currentId = records[0].ref.match(session)?.[0];
  const recordedId = physical.executedTickets[0].outcome.observation_ref.match(session)?.[0];
  let offset = 0;
  for (const [i, level] of physical.levels.entries()) {
    const measured = active.levelStats[i];
    assert.equal(level.level, i + 1);
    assert.equal(level.actions, measured.actions);
    assert.ok(level.won && measured.won && measured.actions <= cap);
    for (let n = 0; n < level.actions; n++, offset++) {
      const record = records[offset],
        ticket = physical.executedTickets[offset];
      const effect = active.effects[offset];
      assert.equal(record.order, offset + 1);
      assert.equal(record.level, i + 1);
      assert.ok(record.digest && record.index >= 0 && record.index < record.length);
      assert.equal(record.actionRef, 'ACTION' + effect[0]);
      if (effect[0] === 6) assert.deepEqual(record.data, effect[1]);
      assert.equal(record.family, effect[7]);
      assert.equal(record.family, record.actual.outcome.family);
      assert.ok(record.ref.startsWith(currentId + ':epoch:'));
      assert.equal(
        record.decisionRevision + record.index,
        Number(record.ref.split(':revision:')[1].split(':')[0]),
      );
      const resets = ticket.resets ?? 0,
        previous = physical.executedTickets[offset - 1]?.resets ?? 0;
      if (offset && records[offset - 1].actual.outcome.observation_ref !== record.ref) {
        assert.equal(record.index, 0);
        assert.equal(resets, previous + 1, code + ' unexpected observation gap');
      } else assert.equal(resets, previous);
      assert.deepEqual(
        identity(
          {
            level: record.level,
            decisionRevision: record.decisionRevision,
            actionIndex: record.index,
            action: record.actionRef,
            data: record.actionRef === 'ACTION6' ? record.data : {},
            ...record.actual,
          },
          currentId,
        ),
        identity(ticket, recordedId),
        code + ' L' + level.level + ' ticket ' + (offset + 1),
      );
    }
  }
  return {
    ...physical,
    finish: end,
    cap,
    relationMode: 'active',
    evidence: {
      kind: 'matched-physical-trajectory',
      activeTrace: active.trace,
      matched: offset,
      measuredBudgets: active.levelStats.slice(0, end).map((l) => l.budget),
      witnessCap: physical.cap ?? null,
      witnessFinish: physical.finish ?? null,
    },
  };
}
// Separate files keep independent worktrees and game contributions independent.
// The immutable RS-10T registry remains the historical reference.
export const developmentDirectory = 'docs/diagnostics/gsr/receipts';
export const controlReferences = 'docs/diagnostics/gsr/controls.json';
export const deliveryReferences = (code) =>
  Object.hasOwn(read(controlReferences), code) ? controlReferences : officialReferences;
export const deliveryBudgets = (code, target) => budgetList(code, target, deliveryReferences(code));
let localRoot;
export const localDirectory = () =>
  (localRoot ??= join(
    git('rev-parse', '--path-format=absolute', '--git-common-dir').trim(),
    'gsr-receipts-v1',
  ));
export function saveDevelopment(packet, path) {
  const data = JSON.stringify(packet);
  const bytes = gzipSync(JSON.stringify({ schema: 'gsr.development.v1', digest: sha256(data), packet }), {
    level: 9,
  });
  mkdirSync(dirname(path), { recursive: true });
  const temporary = path + '.' + process.pid + '.tmp';
  writeFileSync(temporary, bytes);
  renameSync(temporary, path);
}
export function readDevelopment(code, input, path) {
  if (!existsSync(path)) return;
  const { schema, digest, packet } = JSON.parse(gunzipSync(readFileSync(path)));
  assert.equal(schema, 'gsr.development.v1');
  assert.equal(digest, sha256(JSON.stringify(packet)), code + ' incomplete measurement');
  if (packet.input !== input) return;
  const { origin, run, physical, physicalOrigin } = packet;
  assert.match(origin.sha, /^[0-9a-f]{40}$/);
  assert.ok(['commit', 'working-tree'].includes(origin.source));
  assert.equal(origin.sha256, sha256(JSON.stringify(run)));
  validateActive(run, code, { budgets: deliveryBudgets(code, run.target), allowDefeat: true });
  if (physical) {
    assert.equal(physicalOrigin.sha, origin.sha);
    assert.equal(physicalOrigin.sha256, sha256(JSON.stringify(physical)));
  }
  return packet;
}
export function developmentReceipt(code, input = signature(code), local = false) {
  assert.match(code, /^[A-Z0-9]{4}$/);
  assert.match(input, /^[a-f0-9]{64}$/);
  if (local && process.env.GITHUB_ACTIONS) return;
  return readDevelopment(
    code,
    input,
    local
      ? join(localDirectory(), code + '-' + input + '.gsr.json.gz')
      : join(developmentDirectory, code + '.json.gz'),
  );
}
export function openReceipt(code, expected = signature(code), directory = registry, { local = true } = {}) {
  assert.match(code, /^[A-Z0-9]{4}$/);
  if (directory === registry) {
    const restored =
      developmentReceipt(code, expected) ?? (local ? developmentReceipt(code, expected, true) : undefined);
    if (restored) return restored;
  }
  if (!existsSync(join(directory, 'index.json'))) return;
  const index = read(join(directory, 'index.json'));
  assert.equal(index.schema, 'sic.active-receipts.v1');
  const entry = index.games[code];
  if (!entry || entry.input !== expected) return;
  const bytes = readFileSync(join(directory, code + '.json.gz'));
  assert.equal(sha256(bytes), entry.sha256, code + ' receipt integrity');
  const data = JSON.parse(gunzipSync(bytes));
  assert.equal(data.input, expected);
  assert.deepEqual(data.origin, entry.origin);
  assert.match(data.origin.sha, /^[a-f0-9]{40}$/);
  if (data.origin.id !== undefined) {
    assert.ok(Number.isSafeInteger(data.origin.id) && data.origin.id > 0);
    assert.match(data.origin.archive, /^[a-f0-9]{64}$/);
  }
  validateActive(data.run, code, { allowDefeat: true });
  return data;
}
export function readCohort(code, end, cap, receipt = openReceipt(code)) {
  if (!receipt?.physical) return;
  assert.equal(receipt.run.code, code);
  return reconcile(receipt.run, receipt.records, receipt.physical, end, cap);
}

// The shared Git directory is local to this clone, including its worktrees.
// Only plain active campaigns are memoized here. An instrumented run needs its
// own side files, so must explicitly provide a compatible evidence package.
export function ordinary(mode, relationMode, parallelWorkers) {
  return (
    mode === 'sic' &&
    relationMode === 'active' &&
    parallelWorkers === 1 &&
    !process.env.NODE_OPTIONS &&
    process.execArgv.every((a) => /^--(no-warnings|experimental-strip-types|max-old-space-size=\d+)$/.test(a))
  );
}
export function campaignCache(code, target, mode, relationMode, workers) {
  if (!ordinary(mode, relationMode, workers)) return {};
  const input = signature(code);
  const refs = process.env.SIC_REPLAY_REFERENCES || null;
  const frozen = openReceipt(code, input);
  const eligible = (row) => {
    const end = target ?? row.target;
    if (row.target !== end) return false;
    const budgets = budgetList(code, end, refs);
    if (!row.levelStats.every((l, i) => JSON.stringify(l.budget) === JSON.stringify(budgets[i])))
      return false;
    validateActive(row, code, { target: end, budgets, allowDefeat: true });
    return true;
  };
  if (frozen && (target !== undefined || frozen.completeTarget !== false) && eligible(frozen.run))
    return { row: frozen.run, origin: frozen.origin };
  if (process.env.GITHUB_ACTIONS && !process.env.GSR_EXPORT_RECEIPTS) return {};
  const dir = localDirectory();
  const profile = sha256(JSON.stringify([input, target ?? 'auto', budgetList(code, target ?? 10, refs)]));
  const filename = join(dir, code + '-' + profile + '.json.gz');
  if (!process.env.GITHUB_ACTIONS && existsSync(filename)) {
    const saved = JSON.parse(gunzipSync(readFileSync(filename)));
    assert.equal(saved.profile, profile);
    assert.equal(saved.sha256, sha256(JSON.stringify(saved.row)));
    if (eligible(saved.row)) return { row: saved.row, origin: { name: 'local', sha: saved.sha, input } };
  }
  return {
    remember: async (row, measured, file) => {
      if (!['target_levels_completed', 'level_action_budget'].includes(row.reason)) return;
      if (!eligible(row) || inputSnapshot()(code) !== input) return;
      const sha = git('rev-parse', 'HEAD').trim();
      const { retainMeasurement } = await import('./gsr-development.mjs');
      retainMeasurement(
        row,
        measured,
        input,
        sha,
        process.env.GSR_EXPORT_RECEIPTS === '1' ? file : undefined,
        target === undefined,
      );
      if (process.env.GITHUB_ACTIONS) return;
      mkdirSync(dir, { recursive: true });
      const temporary = filename + '.' + process.pid + '.tmp';
      writeFileSync(
        temporary,
        gzipSync(JSON.stringify({ row, profile, sha, sha256: sha256(JSON.stringify(row)) })),
      );
      renameSync(temporary, filename);
    },
  };
}
export function requireExecutionAllowed(code) {
  if (process.env.SIC_REUSE_ONLY === '1')
    throw Error('No compatible evidence for ' + code + ' (SIC_REUSE_ONLY)');
}
