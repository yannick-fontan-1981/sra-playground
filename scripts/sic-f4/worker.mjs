/** F4 native SIC worker. This process never receives a LevelSpec or author metadata. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = new URL('../../', import.meta.url);
const sha = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const sourceSha = text => createHash('sha256').update(text).digest('hex');
let nextId = 0;
const pending = new Map();
const send = message => new Promise((resolve, reject) => process.send(message, error => error ? reject(error) : resolve()));
const rpc = async (kind, data = {}) => {
  const id = ++nextId;
  const result = new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  await send({ kind, id, ...data });
  return result;
};
process.on('message', message => {
  if (message.kind !== 'reply') return;
  const waiter = pending.get(message.id);
  if (!waiter) return;
  pending.delete(message.id);
  if (message.error) waiter.reject(new Error(message.error));
  else waiter.resolve(message.value);
});

// Node 24 permissions cover file/process/worker access, not networking. These
// extra guards prevent ordinary network APIs in this trusted, pinned runtime.
// They are not claimed as an operating-system sandbox against hostile code.
const deniedModules = new Set(['net', 'http', 'https', 'http2', 'tls', 'dns', 'dgram', 'undici']);
const denied = specifier => deniedModules.has(specifier.replace(/^node:/, '').split('/')[0]);
const originalGetBuiltinModule = process.getBuiltinModule.bind(process);
process.getBuiltinModule = name => {
  if (denied(name)) throw new Error('F4 worker network API denied');
  return originalGetBuiltinModule(name);
};
globalThis.fetch = () => { throw new Error('F4 worker fetch denied'); };
globalThis.WebSocket = undefined;

async function main(configuration) {
  const { observation, budget, overrides = [], engine, objective } = configuration;
  assert.equal(objective.id, 'G_official_completion');
  assert.equal(observation.gameCode, 'LAB0');
  assert.equal(observation.level, 1);
  assert.equal(observation.levelsCompleted, 0);
  assert.ok(Number.isSafeInteger(budget.actions) && budget.actions > 0);
  assert.ok(Number.isSafeInteger(budget.activeTimeMs) && budget.activeTimeMs > 0);
  const sources = new Map();
  for (const entry of overrides) {
    assert.equal(entry.path, 'src/sic/observed-actor-composition.ts');
    assert.equal(sourceSha(entry.source), entry.sha256);
    sources.set(new URL(entry.path, root).href, entry.source);
  }
  registerHooks({
    resolve(specifier, context, next) {
      if (denied(specifier)) throw new Error('F4 worker network module denied');
      return next(specifier, context);
    },
    load(url, context, next) {
      const loaded = next(url, context);
      return sources.has(url) ? { ...loaded, source: sources.get(url) } : loaded;
    },
  });
  const base = new URL('reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/', root);
  const json = async path => JSON.parse(await readFile(new URL(path, base), 'utf8'));
  const [runtime, browser, serviceModule, recovery, common, strategy, targetTree] = await Promise.all([
    import('../../src/logos-engine/v6-native-runtime.ts'),
    import('../../src/runtime/v6-agent.ts'),
    import('../../src/runtime/v6-agent-service.ts'),
    import('../../src/sic/active-recovery.ts'),
    json('laya_proto/common_frontier_policy.drm.json'),
    json('morphology_policy/strategy.drm'),
    json('laya_proto/composition_target_tree.json'),
  ]);
  const confinement = {
    nodePermissions: Boolean(process.permission),
    experimentsReadable: process.permission?.has('fs.read', fileURLToPath(new URL('experiments/', root))),
    manifestReadable: process.permission?.has('fs.read', fileURLToPath(new URL('docs/diagnostics/sic-plan-arbitration/', root))),
    generatorReadable: process.permission?.has('fs.read', fileURLToPath(new URL('scripts/sic-f4/generator.mjs', root))),
    filesystemWritable: process.permission?.has('fs.write'),
    childProcessAllowed: process.permission?.has('child'),
    workerThreadsAllowed: process.permission?.has('worker'),
    network: 'ordinary_network_apis_blocked; no_os_network_sandbox_claim',
  };
  assert.equal(confinement.nodePermissions, true);
  for (const key of ['experimentsReadable', 'manifestReadable', 'generatorReadable', 'filesystemWritable', 'childProcessAllowed', 'workerThreadsAllowed'])
    assert.equal(confinement[key], false, key);
  await rpc('ready', { engine, confinement, policies: { common: sha(common), strategy: sha(strategy), targetTree: sha(targetTree) } });

  let board = observation;
  let used = 0;
  let currentResult = null;
  let terminalAcknowledged = false;
  let activeMs = 0;
  let lastTrace = [];
  const events = [];
  const nativeRequests = [];
  const service = new serviceModule.V6AgentService(async configuration =>
    runtime.createNativeV6Runtime({ common, strategy }, { recovery: configuration }));
  const collect = snapshot => {
    const serial = snapshot.trace.map(event => JSON.stringify(event));
    let overlap = Math.min(lastTrace.length, serial.length);
    while (overlap && !serial.slice(0, overlap).every((event, index) => event === lastTrace[lastTrace.length - overlap + index])) overlap--;
    for (const event of snapshot.trace.slice(overlap)) events.push({ atOperation: used, event });
    lastTrace = serial;
  };
  const transport = {
    async request(operation) {
      const requestEvidence = { type: operation.type, sequence: operation.sequence,
        ...(operation.ticketId ? { ticketId: operation.ticketId } : {}),
        ...(operation.observation ? { observationState: operation.observation.state,
          observationFrameHash: sha(operation.observation.frame) } : {}),
      };
      const grant = await rpc('compute-start', { requestType: operation.type, sequence: operation.sequence, requestEvidence });
      activeMs = grant.activeMs;
      const started = performance.now();
      let result;
      let error;
      try { result = await service.handle(operation); }
      catch (caught) { error = caught; }
      const childComputeMs = performance.now() - started;
      const ack = await rpc('compute-end', {
        requestType: operation.type, sequence: operation.sequence, requestEvidence, childComputeMs,
        result: result ? {
          kind: result.kind, reason: result.reason, phase: result.phase,
          ticket: result.ticket, command: result.command,
          snapshot: { actions: result.snapshot.actions, activeSeconds: result.snapshot.activeSeconds,
            levelsCompleted: result.snapshot.levelsCompleted, graphRevision: result.snapshot.graphRevision,
            canUndoAction: result.snapshot.canUndoAction, canResetLevel: result.snapshot.canResetLevel,
            graphChain: result.snapshot.graphChain, nativeExecutionDigest: result.snapshot.nativeExecutionDigest },
        } : null,
        error: error ? String(error.message ?? error) : null,
      });
      activeMs = ack.activeMs;
      if (error) throw error;
      currentResult = result;
      collect(result.snapshot);
      nativeRequests.push({ type: operation.type, sequence: operation.sequence, kind: result.kind,
        reason: result.reason, nativeActiveMs: result.snapshot.activeSeconds * 1000, externalActiveMs: activeMs });
      if (operation.type === 'advance' && operation.observation.state === 'WIN'
        && result.snapshot.levelsCompleted === 1) terminalAcknowledged = true;
      return result;
    },
    reset() {}, dispose() {},
  };
  let agent;
  const available = () => used < budget.actions && activeMs < budget.activeTimeMs;
  const authority = () => {
    const plan = agent.snapshot.trace.findLast(event => event.kind === 'sic_native_plan') ?? null;
    return { plan, ticket: currentResult?.ticket ?? null, reason: currentResult?.reason ?? null,
      graphChain: currentResult?.snapshot.graphChain ?? null };
  };
  const apply = async (method, action = null) => {
    assert.ok(available());
    const result = await rpc('operation', { method, action, authority: authority(), before: sha(board.frame) });
    board = result.observation;
    used = result.operationCount;
    activeMs = result.activeMs;
    if (!available()) agent.pause();
    return result;
  };
  agent = new browser.BrowserV6Agent({
    transport, targetLevels: 1, levelBudgets: [budget], maxSessionActions: budget.actions, parallelWorkers: 1,
    getObservation: () => board,
    canDispatch: available,
    canUndoAction: () => Boolean(board.canUndo) && available(),
    canResetLevel: available,
    undoAction: async () => (await apply('undo')).observation,
    resetLevel: async () => (await apply('reset')).observation,
    recoveryConfiguration: () => ({ ...recovery.defaultRecoveryPack, solver: 'sic' }),
    onState: collect,
    dispatch: async action => {
      assert.ok(currentResult?.ticket, 'A command lacks a current native ticket');
      assert.ok(authority().plan, 'A command lacks native SIC authority');
      const result = await apply('action', action);
      return { observation: result.observation, executionMs: result.executionMs };
    },
  });
  try {
    await agent.run(budget.actions);
    const snapshot = agent.snapshot;
    await send({ kind: 'result', result: {
      nativeWon: board.levelsCompleted === 1 && board.state === 'WIN', terminalAcknowledged,
      status: snapshot.status, reason: snapshot.reason, message: snapshot.message,
      operations: used, nativeActiveMs: snapshot.activeSeconds * 1000,
      nativeRequests, events,
      finalSnapshot: { actions: snapshot.actions, levelsCompleted: snapshot.levelsCompleted,
        sourceCommit: snapshot.sourceCommit, sourceDigest: snapshot.sourceDigest,
        graphRevision: snapshot.graphRevision, graphChain: snapshot.graphChain,
        nativeExecutionDigest: snapshot.nativeExecutionDigest },
    } });
  } finally {
    agent.dispose();
  }
}

process.once('message', configuration => {
  if (configuration.kind !== 'bootstrap') throw new Error('Expected F4 bootstrap');
  main(configuration).then(() => process.disconnect()).catch(async error => {
    await send({ kind: 'worker-error', error: { name: error.name, message: error.message, stack: error.stack } });
    process.disconnect();
    process.exitCode = 1;
  });
});
