/** Host-owned F4 world, cumulative counters, native tickets and watchdog. */
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { execFileSync, fork } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { originalRuleKernel, openSyntheticWorld } from '../sic-source-rule-kernels.mjs';

const rootUrl = new URL('../../', import.meta.url);
const root = fileURLToPath(rootUrl);
const workerPath = fileURLToPath(new URL('./worker.mjs', import.meta.url));
export const F4_PUBLISHED_ENGINE = '657157bb5349f34ae63247e64c3a6e03c6d838be';
export const F4_PREVIOUS_ENGINE = 'df8a2916b4ddf2667bd13c10600a7a3cb2831d4b';
const sha = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const sourceSha = text => createHash('sha256').update(text).digest('hex');
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }).trim();

function engineSources(engine) {
  assert.ok([F4_PUBLISHED_ENGINE, F4_PREVIOUS_ENGINE].includes(engine), 'Only the two frozen F4 engine revisions are accepted');
  assert.equal(git(['diff', '--name-only', F4_PUBLISHED_ENGINE, '--', 'src']), '', 'The local engine sources changed after F4 freeze');
  const paths = git(['diff', '--name-only', engine, F4_PUBLISHED_ENGINE, '--', 'src']).split(/\r?\n/).filter(Boolean);
  assert.ok(paths.every(path => path === 'src/sic/observed-actor-composition.ts'));
  const overrides = paths.map(path => {
    const source = execFileSync('git', ['show', engine + ':' + path], { cwd: root, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
    return { path, source, sha256: sourceSha(source) };
  });
  return { overrides, sourceTree: git(['rev-parse', engine + ':src']) };
}

function permissions() {
  const paths = [workerPath, fileURLToPath(new URL('package.json', rootUrl)),
    ...['src/sic/', 'src/logos-engine/', 'src/runtime/'].map(path => fileURLToPath(new URL(path, rootUrl))),
    ...['laya_proto/common_frontier_policy.drm.json', 'laya_proto/composition_target_tree.json', 'morphology_policy/strategy.drm'].map(path => fileURLToPath(new URL(
      'reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/' + path, rootUrl))),
  ];
  return ['--permission', ...paths.map(path => '--allow-fs-read=' + path)];
}

export async function runF4Native({ fixture, budget, engine = F4_PUBLISHED_ENGINE, manifestHash = null, onOperation = null }) {
  assert.ok(fixture?.id && fixture?.spec);
  assert.ok(Number.isSafeInteger(budget?.actions) && budget.actions >= 1);
  assert.ok(Number.isSafeInteger(budget?.activeTimeMs) && budget.activeTimeMs >= 1);
  const sources = engineSources(engine);
  const { Session, roles, digest: kernelHash } = await originalRuleKernel(10);
  assert.deepEqual([...roles].sort(), ['thief', 'warrior']);
  const world = openSyntheticWorld(Session, fixture.spec);
  const publicBoard = value => ({ ...value, canSelectLevel: false });
  let observation = publicBoard(world.observe());
  assert.equal(observation.gameCode, 'LAB0');
  const worldHash = sha(fixture.spec);
  const initialPublicHash = sha(observation.frame);
  const episodeId = randomUUID();
  const operations = [], computations = [];
  const usedTickets = new Set();
  let result = null, fatal = null, ready = null;
  let activeMs = 0, computeStart = null, computeType = null, computeRequestEvidence = null;
  let pendingNative = null;
  let timer, idleTimer, terminateTimer;
  let started = performance.now(), readyAt = null;
  let stderr = '', stdout = '';
  let parentReceiptHash = sha({ episodeId, worldHash, engine, budget, initialPublicHash, manifestHash });
  const flags = permissions();
  const child = fork(workerPath, [], { cwd: root, execArgv: flags,
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'], serialization: 'advanced',
    env: { PATH: process.env.PATH, LANG: 'C.UTF-8', NODE_NO_WARNINGS: '1' },
  });
  child.stdout.on('data', data => { stdout = (stdout + data).slice(-10000); });
  child.stderr.on('data', data => { stderr = (stderr + data).slice(-10000); });
  const stop = (reason, detail = null) => {
    if (fatal) return;
    if (computeStart !== null) {
      activeMs += performance.now() - computeStart;
      computeStart = null;
    }
    fatal = { reason, detail };
    clearTimeout(timer); clearTimeout(idleTimer);
    child.kill('SIGTERM');
    terminateTimer = setTimeout(() => child.kill('SIGKILL'), 1000);
  };
  const idle = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => stop(readyAt === null ? 'startup_timeout' : 'worker_idle_timeout'), 60000);
  };
  const reply = (id, value) => {
    if (child.connected && !fatal) child.send({ kind: 'reply', id, value }, error => { if (error) stop('ipc_error', error.message); });
  };
  idle();

  child.on('message', message => {
    if (fatal) return;
    try {
      idle();
      switch (message.kind) {
        case 'ready':
          assert.equal(ready, null);
          ready = { confinement: message.confinement, policies: message.policies };
          readyAt = performance.now();
          reply(message.id, { activeMs });
          break;
        case 'compute-start':
          assert.notEqual(readyAt, null);
          assert.equal(computeStart, null);
          assert.equal(message.requestEvidence.type, message.requestType);
          assert.equal(message.requestEvidence.sequence, message.sequence);
          if (message.requestEvidence.observationFrameHash) {
            assert.equal(message.requestEvidence.observationFrameHash, sha(observation.frame));
            assert.equal(message.requestEvidence.observationState, observation.state);
          }
          if (message.requestType === 'advance') {
            assert.equal(message.requestEvidence.ticketId, operations.at(-1)?.authority?.ticket?.id);
            assert.equal(message.sequence, operations.filter(row => row.command.id !== undefined).length);
          }
          if (activeMs >= budget.activeTimeMs) { stop('active_time_budget'); break; }
          computeStart = performance.now();
          computeType = message.requestType;
          computeRequestEvidence = message.requestEvidence;
          clearTimeout(idleTimer);
          timer = setTimeout(() => stop('active_time_budget'), Math.max(1, budget.activeTimeMs - activeMs));
          reply(message.id, { activeMs });
          break;
        case 'compute-end': {
          assert.notEqual(computeStart, null);
          assert.equal(message.requestType, computeType);
          assert.deepEqual(message.requestEvidence, computeRequestEvidence);
          const measuredMs = performance.now() - computeStart;
          activeMs += measuredMs;
          computeStart = null;
          clearTimeout(timer);
          computations.push({ type: message.requestType, sequence: message.sequence,
            atOperation: operations.length, requestEvidence: computeRequestEvidence,
            measuredMs, childComputeMs: message.childComputeMs, cumulativeActiveMs: activeMs,
            result: message.result, error: message.error });
          pendingNative = message.result;
          if (activeMs > budget.activeTimeMs) { stop('active_time_budget'); break; }
          reply(message.id, { activeMs });
          break;
        }
        case 'operation': {
          assert.equal(computeStart, null);
          assert.notEqual(readyAt, null);
          assert.ok(operations.length < budget.actions, 'External operation budget exhausted');
          assert.ok(activeMs < budget.activeTimeMs, 'External active-time budget exhausted');
          assert.equal(message.before, sha(observation.frame));
          assert.ok(['action', 'undo', 'reset'].includes(message.method));
          const before = observation;
          const authority = message.authority;
          if (message.method === 'action') {
            assert.ok(authority?.ticket && authority?.plan?.kind === 'sic_native_plan');
            assert.deepEqual(authority.ticket, pendingNative?.ticket);
            assert.equal(authority.ticket.frameHash, sha(before.frame).slice(0, 16));
            assert.ok(!usedTickets.has(authority.ticket.id));
            assert.equal(authority.ticket.actionRef, 'ACTION' + message.action.id);
            assert.deepEqual(authority.ticket.data, message.action.data ?? {});
            usedTickets.add(authority.ticket.id);
          } else {
            assert.equal(pendingNative?.ticket, null);
            assert.equal(pendingNative?.kind, 'stopped');
            assert.equal(pendingNative?.snapshot?.[message.method === 'undo' ? 'canUndoAction' : 'canResetLevel'], true);
            if (message.method === 'undo') assert.equal(before.canUndo, true);
          }
          const executionStart = performance.now();
          observation = publicBoard(message.method === 'action' ? world.step(message.action.id, message.action.data)
            : world[message.method]());
          const executionMs = performance.now() - executionStart;
          activeMs += executionMs;
          const command = message.method === 'action' ? { id: message.action.id, data: message.action.data ?? null }
            : { method: message.method };
          const row = {
            episodeId, worldHash, engine, index: operations.length + 1, command,
            before: sha(before.frame), after: sha(observation.frame), framesHash: sha(observation.frames),
            publicFeedback: { state: observation.state, levelsCompleted: observation.levelsCompleted,
              changed: sha(before.frame) !== sha(observation.frame), canUndo: observation.canUndo },
            executionMs, cumulativeActiveMs: activeMs, cost: 1,
            authority, parentReceiptHash,
          };
          row.receiptHash = sha(row);
          parentReceiptHash = row.receiptHash;
          operations.push(row);
          onOperation?.(row);
          if (activeMs > budget.activeTimeMs) { stop('active_time_budget'); break; }
          reply(message.id, { observation, executionMs, operationCount: operations.length, activeMs });
          break;
        }
        case 'result':
          assert.equal(computeStart, null);
          result = message.result;
          assert.equal(result.operations, operations.length);
          clearTimeout(idleTimer);
          idleTimer = setTimeout(() => stop('worker_exit_timeout'), 5000);
          break;
        case 'worker-error':
          stop('worker_error', message.error);
          break;
        default: throw new Error('Unknown F4 worker message: ' + message.kind);
      }
    } catch (error) { stop('harness_error', { name: error.name, message: error.message, stack: error.stack }); }
  });
  child.send({ kind: 'bootstrap', engine, overrides: sources.overrides, observation, budget,
    objective: { id: 'G_official_completion', targetLevels: 1, description: 'Reach the public WIN verdict.' } });
  const closed = await new Promise(resolve => {
    child.on('error', error => { stop('child_error', error.message); });
    child.on('close', (exitCode, signal) => resolve({ exitCode, signal }));
  });
  clearTimeout(timer); clearTimeout(idleTimer); clearTimeout(terminateTimer);
  if (!result && !fatal) fatal = { reason: 'worker_exit_without_result', detail: closed };
  const nativeWon = observation.levelsCompleted === 1 && observation.state === 'WIN';
  const lastAdvance = computations.findLast(row => row.type === 'advance');
  const issuedTotal = operations.filter(row => row.command.id !== undefined).length;
  const externalTerminalAcknowledged = nativeWon && lastAdvance?.result?.snapshot?.levelsCompleted === 1
    && lastAdvance.sequence === issuedTotal && lastAdvance.result.snapshot.actions === issuedTotal
    && lastAdvance.atOperation === operations.length
    && lastAdvance.requestEvidence.ticketId === operations.at(-1)?.authority?.ticket?.id
    && lastAdvance.requestEvidence.observationState === 'WIN'
    && lastAdvance.requestEvidence.observationFrameHash === sha(observation.frame);
  const acknowledged = !fatal && result?.status !== 'error' && Boolean(result?.terminalAcknowledged)
    && Boolean(externalTerminalAcknowledged);
  const issued = operations.filter(row => row.command.id !== undefined).map(row => ({
    ...row.command, before: row.before, after: row.after, phase: row.framesHash,
    family: row.authority?.plan?.family ?? null, strategy: row.authority?.plan?.strategy ?? null,
  }));
  let issuedCount = 0;
  const recoveries = [];
  for (const row of operations) {
    if (row.command.id !== undefined) issuedCount++;
    else recoveries.push({ method: row.command.method, at: issuedCount, before: row.before, after: row.after });
  }
  const budgetCompliant = operations.length <= budget.actions && activeMs <= budget.activeTimeMs;
  return {
    schema: 'sic-f4-native-receipt-v1', fixture: fixture.id, episodeId, worldHash, manifestHash,
    engine, engineSourceTree: sources.sourceTree,
    overrides: sources.overrides.map(({ path, sha256 }) => ({ path, sha256 })),
    kernelHash, roster: [...roles].sort(), budget,
    executed: readyAt !== null, nativeWon, terminalAcknowledged: acknowledged,
    terminalAcknowledgementEvidence: externalTerminalAcknowledged ? {
      computationIndex: computations.indexOf(lastAdvance), sequence: lastAdvance.sequence,
      atOperation: lastAdvance.atOperation, requestEvidence: lastAdvance.requestEvidence,
      cumulativeActiveMs: lastAdvance.cumulativeActiveMs, kind: lastAdvance.result.kind,
      reason: lastAdvance.result.reason, levelsCompleted: lastAdvance.result.snapshot.levelsCompleted,
    } : null,
    won: acknowledged && budgetCompliant,
    operationCount: operations.length, actions: issued.length, recoveryCount: recoveries.length,
    activeMs, nativeActiveMs: result?.nativeActiveMs ?? null,
    timeConvention: 'parent-monotonic service intervals including IPC + kernel execution; startup, diagnostics and idle excluded; no reset of counters',
    startupMs: readyAt === null ? performance.now() - started : readyAt - started,
    wallMs: performance.now() - started,
    budgetCompliant,
    stopReason: fatal?.reason ?? (result?.status === 'error' ? 'native_error' : result?.reason ?? result?.status),
    nativeStatus: result?.status ?? null, nativeMessage: result?.message ?? null,
    error: fatal?.detail ?? null,
    initialPublicHash, finalPublicHash: sha(observation.frame), finalState: observation.state,
    finalReceiptHash: parentReceiptHash, operations, issued, recoveries, computations,
    events: result?.events ?? [], nativeRequests: result?.nativeRequests ?? [], finalSnapshot: result?.finalSnapshot ?? null,
    confinement: ready?.confinement ?? null, policies: ready?.policies ?? null,
    process: { ...closed, stderr, stdout },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [manifestPath, caseId, engine, output] = process.argv.slice(2);
  assert.ok(manifestPath && caseId && engine && output,
    'Usage: node scripts/sic-f4/runner.mjs manifest.json case-id engine-sha receipt.json');
  const bytes = await readFile(manifestPath);
  const manifest = JSON.parse(bytes);
  const fixture = manifest.cases.find(row => row.id === caseId);
  assert.ok(fixture, 'Case absent from frozen manifest');
  const receipt = await runF4Native({ fixture, budget: manifest.budget, engine, manifestHash: sourceSha(bytes) });
  await writeFile(output, JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify({ fixture: receipt.fixture, engine, won: receipt.won,
    operations: receipt.operationCount, activeMs: receipt.activeMs, reason: receipt.stopReason }));
}
