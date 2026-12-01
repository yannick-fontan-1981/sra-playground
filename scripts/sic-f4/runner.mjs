/** Host-owned F4 world, cumulative counters, native tickets and watchdog. */
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { fork } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { originalRuleKernel, openSyntheticWorld } from '../sic-source-rule-kernels.mjs';
import { prepareExecutableManifest, verifyExecutableSnapshot, acceptLoadedSources,
  assertReadySources, loadedSourcesSummary } from './provenance.mjs';

const rootUrl = new URL('../../', import.meta.url);
const root = fileURLToPath(rootUrl);
const workerPath = fileURLToPath(new URL('./worker.mjs', import.meta.url));
export const F4_PUBLISHED_ENGINE = '657157bb5349f34ae63247e64c3a6e03c6d838be';
export const F4_PREVIOUS_ENGINE = 'df8a2916b4ddf2667bd13c10600a7a3cb2831d4b';
const sha = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const sourceSha = text => createHash('sha256').update(text).digest('hex');
export const F4_TIME_CONVENTION = 'parent monotonic continuous time from first public observation sent after ready through terminal result; includes IPC, all service calls, selection, undo/reset, kernel execution, diagnostics and idle; only startup and post-terminal verification excluded';

export class F4ActiveClock {
  constructor(limitMs, now = () => performance.now()) {
    assert.ok(Number.isFinite(limitMs) && limitMs > 0);
    this.limitMs = limitMs; this.now = now; this.startedAt = null; this.stoppedAt = null;
  }
  start() { assert.equal(this.startedAt, null); this.startedAt = this.now(); return this.startedAt; }
  elapsed() { return this.startedAt === null ? 0 : Math.max(0, (this.stoppedAt ?? this.now()) - this.startedAt); }
  finish() { if (this.startedAt !== null && this.stoppedAt === null) this.stoppedAt = this.now(); return this.elapsed(); }
  expired() { return this.elapsed() >= this.limitMs; }
  remaining() { return Math.max(0, this.limitMs - this.elapsed()); }
}

function engineSources(engine) {
  assert.ok([F4_PUBLISHED_ENGINE, F4_PREVIOUS_ENGINE].includes(engine), 'Only the two frozen F4 engine revisions are accepted');
  return prepareExecutableManifest(root, engine, F4_PUBLISHED_ENGINE);
}

function sourceProvenance(sources, loaded) {
  const after = verifyExecutableSnapshot(root, sources.manifest);
  assert.equal(after.worktreeFilesHash, sources.before.worktreeFilesHash, 'Executable worktree changed during the episode');
  assert.equal(after.harnessHash, sources.before.harnessHash, 'Execution harness changed during the episode');
  return { schema: 'sic-f4-source-provenance-v1', manifest: sources.manifest,
    before: sources.before, after, loaded: loadedSourcesSummary(sources.manifest, loaded), verified: true };
}

function permissions() {
  const paths = [workerPath, fileURLToPath(new URL('package.json', rootUrl)),
    ...['src/sic/', 'src/logos-engine/', 'src/runtime/'].map(path => fileURLToPath(new URL(path, rootUrl))),
    ...['laya_proto/common_frontier_policy.drm.json', 'laya_proto/composition_target_tree.json', 'morphology_policy/strategy.drm'].map(path => fileURLToPath(new URL(
      'reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/' + path, rootUrl))),
  ];
  return ['--permission', ...paths.map(path => '--allow-fs-read=' + path)];
}

/** Import and attest both frozen engines without a board, native episode or kernel. */
export async function probeF4NativeProvenance(engine = F4_PUBLISHED_ENGINE) {
  const sources = engineSources(engine), loaded = {};
  let ready = null, result = null, failure = null, stderr = '', stdout = '';
  const started = performance.now();
  const child = fork(workerPath, [], { cwd: root, execArgv: permissions(),
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'], serialization: 'advanced',
    env: { PATH: process.env.PATH, LANG: 'C.UTF-8', NODE_NO_WARNINGS: '1' } });
  child.stderr.on('data', data => { stderr = (stderr + data).slice(-10000); });
  child.stdout.on('data', data => { stdout = (stdout + data).slice(-10000); });
  const stop = error => { failure ??= { message: error.message ?? String(error), stack: error.stack }; child.kill('SIGKILL'); };
  const watchdog = setTimeout(() => stop(new Error('provenance_probe_startup_timeout')), 15000);
  child.on('message', message => {
    try {
      acceptLoadedSources(sources.manifest, loaded, message.sourceUpdates);
      if (message.kind === 'ready') {
        assert.equal(ready, null);
        assert.equal(message.engine, engine);
        assert.equal(message.executableManifestHash, sources.manifest.manifestHash);
        assertReadySources(sources.manifest, loaded);
        ready = { confinement: message.confinement, policies: message.policies };
        child.send({ kind: 'reply', id: message.id, value: { provenanceOnly: true } }, error => { if (error) stop(error); });
      } else if (message.kind === 'result') {
        assert.equal(message.result.provenanceOnly, true);
        assert.equal(message.result.operations, 0);
        result = message.result;
      } else if (message.kind === 'worker-error') stop(new Error(message.error?.message ?? 'worker_error'));
      else throw new Error('A provenance-only worker attempted episode work: ' + message.kind);
    } catch (error) { stop(error); }
  });
  const closed = new Promise(resolve => {
    child.on('error', stop);
    child.on('close', (exitCode, signal) => resolve({ exitCode, signal }));
  });
  child.send({ kind: 'bootstrap', engine, overrides: sources.overrides, sourceManifest: sources.manifest }, error => { if (error) stop(error); });
  const processResult = await closed;
  clearTimeout(watchdog);
  let provenance;
  try { provenance = sourceProvenance(sources, loaded); }
  catch (error) { failure ??= { message: error.message, stack: error.stack }; }
  return { schema: 'sic-f4-provenance-probe-v1', engine, executed: false, operations: 0,
    ready: Boolean(ready), status: !failure && result && processResult.exitCode === 0 ? 'verified' : 'invalid',
    provenance, confinement: ready?.confinement ?? null, policies: ready?.policies ?? null,
    overrides: sources.overrides.map(({ path, sha256, gitBlob }) => ({ path, sha256, gitBlob })),
    error: failure, wallMs: performance.now() - started, process: { ...processResult, stderr, stdout } };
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
  const loadedSources = {};
  const usedTickets = new Set();
  let result = null, fatal = null, ready = null;
  let activeMs = 0, computeStart = null, computeType = null, computeRequestEvidence = null;
  const activeClock = new F4ActiveClock(budget.activeTimeMs);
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
  const refreshActive = () => { activeMs = activeClock.elapsed(); return activeMs; };
  const freezeActive = () => { activeMs = activeClock.finish(); };
  const stop = (reason, detail = null) => {
    if (fatal) return;
    freezeActive();
    computeStart = null;
    fatal = { reason, detail };
    clearTimeout(timer); clearTimeout(idleTimer);
    child.kill('SIGTERM');
    terminateTimer = setTimeout(() => child.kill('SIGKILL'), 1000);
  };
  const idle = () => {
    clearTimeout(idleTimer);
    if (readyAt === null) idleTimer = setTimeout(() => stop('startup_timeout'), 60000);
  };
  const watchdog = () => {
    clearTimeout(timer);
    const remaining = budget.activeTimeMs - refreshActive();
    if (remaining <= 0) { stop('active_time_budget'); return; }
    timer = setTimeout(watchdog, Math.max(1, Math.ceil(remaining)));
  };
  const reply = (id, value) => {
    if (child.connected && !fatal) child.send({ kind: 'reply', id, value }, error => { if (error) stop('ipc_error', error.message); });
  };
  idle();

  child.on('message', message => {
    if (fatal) return;
    try {
      idle();
      acceptLoadedSources(sources.manifest, loadedSources, message.sourceUpdates);
      if (activeClock.startedAt !== null && refreshActive() >= budget.activeTimeMs) { stop('active_time_budget'); return; }
      switch (message.kind) {
        case 'ready':
          assert.equal(ready, null);
          assert.equal(message.engine, engine);
          assert.equal(message.executableManifestHash, sources.manifest.manifestHash);
          assertReadySources(sources.manifest, loadedSources);
          ready = { confinement: message.confinement, policies: message.policies };
          readyAt = activeClock.start();
          clearTimeout(idleTimer);
          watchdog();
          reply(message.id, { observation, budget, activeMs,
            objective: { id: 'G_official_completion', targetLevels: 1, description: 'Reach the public WIN verdict.' } });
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
          refreshActive();
          reply(message.id, { activeMs });
          break;
        case 'compute-end': {
          assert.notEqual(computeStart, null);
          assert.equal(message.requestType, computeType);
          assert.deepEqual(message.requestEvidence, computeRequestEvidence);
          const measuredMs = performance.now() - computeStart;
          computeStart = null;
          refreshActive();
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
          if (refreshActive() >= budget.activeTimeMs) { stop('active_time_budget'); break; }
          const executionStart = performance.now();
          observation = publicBoard(message.method === 'action' ? world.step(message.action.id, message.action.data)
            : world[message.method]());
          const executionMs = performance.now() - executionStart;
          refreshActive();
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
          refreshActive();
          if (activeMs > budget.activeTimeMs) { stop('active_time_budget'); break; }
          reply(message.id, { observation, executionMs, operationCount: operations.length, activeMs });
          break;
        }
        case 'result':
          assert.equal(computeStart, null);
          result = message.result;
          assert.equal(result.operations, operations.length);
          freezeActive();
          clearTimeout(timer);
          if (activeMs > budget.activeTimeMs) { stop('active_time_budget'); break; }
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
  child.send({ kind: 'bootstrap', engine, overrides: sources.overrides, sourceManifest: sources.manifest },
    error => { if (error) stop('ipc_error', error.message); });
  const closed = await new Promise(resolve => {
    child.on('error', error => { stop('child_error', error.message); });
    child.on('close', (exitCode, signal) => resolve({ exitCode, signal }));
  });
  clearTimeout(timer); clearTimeout(idleTimer); clearTimeout(terminateTimer);
  freezeActive();
  if (!result && !fatal) fatal = { reason: 'worker_exit_without_result', detail: closed };
  let provenance = null;
  try { provenance = sourceProvenance(sources, loadedSources); }
  catch (error) { fatal = { reason: 'source_provenance_mismatch', detail: { message: error.message, stack: error.stack } }; }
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
    overrides: sources.overrides.map(({ path, sha256, gitBlob }) => ({ path, sha256, gitBlob })),
    executableManifestHash: sources.manifest.manifestHash, provenance,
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
    timeConvention: F4_TIME_CONVENTION,
    activeClock: { kind: 'continuous_parent_monotonic', firstObservationSentAfterReady: true,
      startedAfterWorkerLaunchMs: activeClock.startedAt === null ? null : activeClock.startedAt - started,
      stoppedAfterWorkerLaunchMs: activeClock.stoppedAt === null ? null : activeClock.stoppedAt - started,
      includesIdleAndDiagnostics: true, excludesOnlyStartupAndPostTerminalVerification: true },
    startupMs: readyAt === null ? performance.now() - started : readyAt - started,
    wallMs: performance.now() - started,
    budgetCompliant,
    stopReason: fatal?.reason ?? (result?.status === 'error' ? 'native_error'
      : result?.reason ?? (operations.length >= budget.actions && !acknowledged ? 'operation_budget' : result?.status)),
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
