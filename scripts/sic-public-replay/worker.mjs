/** Public native SIC worker. This process never receives a LevelSpec or author metadata. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { readFileSync, realpathSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { relative, resolve } from 'node:path';

const root = new URL('../../', import.meta.url);
const sha = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const sourceSha = text => createHash('sha256').update(text).digest('hex');
const sourceRoot = resolve(fileURLToPath(root));
let expectedSources = null;
const loadedSources = new Map(), sourceUpdates = new Map();
let nextId = 0;
const pending = new Map();
const send = message => {
  const updates = Object.fromEntries(sourceUpdates);
  sourceUpdates.clear();
  return new Promise((resolve, reject) => process.send({ ...message, sourceUpdates: updates }, error => error ? reject(error) : resolve()));
};

function attest(path, source, via) {
  assert.ok(expectedSources && Object.hasOwn(expectedSources, path), 'Unidentified loaded source: ' + path);
  const expected = expectedSources[path];
  const bytes = typeof source === 'string' ? Buffer.from(source) : Buffer.from(source);
  const sha256 = sourceSha(bytes);
  assert.equal(sha256, expected.sha256, 'Loaded bytes differ from the selected engine commit: ' + path);
  assert.equal(bytes.byteLength, expected.bytes, 'Loaded source size differs: ' + path);
  assert.equal(createHash('sha1').update('blob ' + bytes.byteLength + '\0').update(bytes).digest('hex'), expected.gitBlob,
    'Loaded bytes differ from the immutable Git blob: ' + path);
  const entry = { sha256, bytes: bytes.byteLength, gitBlob: expected.gitBlob, delivery: expected.delivery,
    via: [...new Set([...(loadedSources.get(path)?.via ?? []), via])].sort() };
  loadedSources.set(path, entry);
  sourceUpdates.set(path, entry);
  return source;
}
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
  if (denied(name)) throw new Error('Public worker network API denied');
  return originalGetBuiltinModule(name);
};
globalThis.fetch = () => { throw new Error('Public worker fetch denied'); };
globalThis.WebSocket = undefined;

async function main(configuration) {
  const { overrides = [], engine, sourceManifest } = configuration;
  assert.match(engine, /^[0-9a-f]{40}$/);
  assert.equal(sourceManifest?.engine, engine);
  const { manifestHash, ...manifestBody } = sourceManifest;
  assert.equal(sourceSha(JSON.stringify(manifestBody)), manifestHash, 'Source manifest changed before bootstrap');
  expectedSources = sourceManifest.files;
  attest('package.json', readFileSync(new URL('package.json', root)), 'package_read');
  const sources = new Map();
  for (const entry of overrides) {
    assert.ok(['src/sic/', 'src/runtime/', 'src/logos-engine/'].some(prefix => entry.path.startsWith(prefix)));
    assert.equal(sourceSha(entry.source), entry.sha256);
    assert.equal(entry.sha256, expectedSources[entry.path]?.sha256);
    assert.equal(entry.gitBlob, expectedSources[entry.path]?.gitBlob);
    assert.equal(expectedSources[entry.path].delivery, 'verified_commit_override');
    sources.set(new URL(entry.path, root).href, entry.source);
  }
  for (const [path, expected] of Object.entries(expectedSources))
    assert.equal(sources.has(new URL(path, root).href), expected.delivery === 'verified_commit_override', 'Incomplete override manifest: ' + path);
  registerHooks({
    resolve(specifier, context, next) {
      if (denied(specifier)) throw new Error('Public worker network module denied');
      if (specifier.startsWith('.') || specifier.startsWith('/') || specifier.startsWith('file:')) {
        const url = new URL(specifier, context.parentURL ?? root).href;
        if (sources.has(url)) return { url, shortCircuit: true };
      }
      return next(specifier, context);
    },
    load(url, context, next) {
      assert.ok(url.startsWith('file:') || url.startsWith('node:'), 'Module URL is outside the pinned source');
      if (url.startsWith('node:')) return next(url, context);
      const file = fileURLToPath(url), path = relative(sourceRoot, file);
      assert.ok(path !== '..' && !path.startsWith('../') && Object.hasOwn(expectedSources, path), 'Module escaped the source manifest: ' + path);
      if (expectedSources[path].worktreeGitBlob !== null)
        assert.equal(realpathSync(file), resolve(sourceRoot, path), 'Module traverses a symbolic link: ' + path);
      const selected = sources.has(url) ? {
        format: path.endsWith('.ts') ? 'module-typescript' : path.endsWith('.json') ? 'json' : 'module',
        source: sources.get(url), shortCircuit: true,
      } : next(url, context);
      assert.ok(selected.source !== null && selected.source !== undefined, 'Module source cannot be attested: ' + path);
      attest(path, selected.source, 'module_hook');
      return selected;
    },
  });
  const base = new URL('reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/', root);
  const json = async path => {
    const url = new URL(path, base);
    return JSON.parse(attest(relative(sourceRoot, fileURLToPath(url)), await readFile(url), 'policy_read'));
  };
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
    generatorReadable: process.permission?.has('fs.read', fileURLToPath(new URL('scripts/sic-public-replay/generator.mjs', root))),
    filesystemWritable: process.permission?.has('fs.write'),
    childProcessAllowed: process.permission?.has('child'),
    workerThreadsAllowed: process.permission?.has('worker'),
    network: 'ordinary_network_apis_blocked; no_os_network_sandbox_claim',
  };
  assert.equal(confinement.nodePermissions, true);
  for (const key of ['experimentsReadable', 'manifestReadable', 'generatorReadable', 'filesystemWritable', 'childProcessAllowed', 'workerThreadsAllowed'])
    assert.equal(confinement[key], false, key);
  // The first board is deliberately withheld until imports and source attestation
  // complete. All subsequent elapsed time belongs to the external episode clock.
  const activation = await rpc('ready', { engine, executableManifestHash: manifestHash, confinement,
    policies: { common: sha(common), strategy: sha(strategy), targetTree: sha(targetTree) } });
  if (activation.provenanceOnly === true) {
    await send({ kind: 'result', result: { provenanceOnly: true, operations: 0, status: 'provenance_ready', engine } });
    return;
  }
  const { observation, budget, objective } = activation;
  assert.equal(objective.id, 'G_official_completion');
  assert.equal(observation.gameCode, 'LAB0');
  assert.equal(observation.level, 1);
  assert.equal(observation.levelsCompleted, 0);
  assert.ok(Number.isSafeInteger(budget.actions) && budget.actions > 0);
  assert.ok(Number.isSafeInteger(budget.activeTimeMs) && budget.activeTimeMs > 0);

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
  if (configuration.kind !== 'bootstrap') throw new Error('Expected Public bootstrap');
  main(configuration).then(() => process.disconnect()).catch(async error => {
    await send({ kind: 'worker-error', error: { name: error.name, message: error.message, stack: error.stack } });
    process.disconnect();
    process.exitCode = 1;
  });
});
