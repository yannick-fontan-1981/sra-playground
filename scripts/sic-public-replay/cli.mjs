/** Public synthetic replay campaign. Seal first, then run serial equal-budget arms. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile, rename } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_CASE_IDS, publicCaseCatalog, qualifyPublicCase, physicalMapIdentity } from './cases.mjs';
import { loadAuthorizedKernel } from './kernels.mjs';
import { sha256, replayPublicOperations, matchStaticCandidate, validateNativeEnvelope,
  classifyNativeOutcome, firstCommandDivergence } from './evidence.mjs';
import { prepareExecutableManifest } from './provenance.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const baseline = '657157bb5349f34ae63247e64c3a6e03c6d838be';
const archive = 'docs/diagnostics/sic-plan-arbitration/cycle-30-matrice-sources-ss10-ss25.json';
const json = value => JSON.stringify(value, null, 2) + '\n';
const parse = async path => JSON.parse(await readFile(path, 'utf8'));
const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], { cwd: root, encoding: 'utf8',
  env: { ...process.env, GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0' } }).trim();
const defaultBudget = { actions: 96, activeTimeMs: 85_000,
  source: 'User consolidated SIC reprise',
  counted: ['direction', 'reflection', 'selection', 'refusal', 'no_effect', 'undo', 'reset'],
  clock: 'Continuous parent monotonic from first public observation sent after ready through terminal result; startup excluded' };
async function save(path, value, exclusive = false) {
  await mkdir(dirname(resolve(path)), { recursive: true });
  await writeFile(path, json(value), exclusive ? { flag: 'wx' } : {});
}
async function optional(path) { try { return await parse(path); } catch (error) { if (error.code !== 'ENOENT') throw error; return null; } }
async function implementationFiles() {
  const paths = [];
  async function walk(path) {
    for (const entry of await readdir(join(root, path), { withFileTypes: true })) {
      const next = path + '/' + entry.name;
      if (entry.isDirectory()) await walk(next);
      else if (/\.(?:mjs|json)$/.test(entry.name) && !entry.name.endsWith('.test.mjs')) paths.push(next);
    }
  }
  await walk('scripts/sic-public-replay');
  paths.push('scripts/sic-f4/generator.mjs', 'scripts/sic-f4/physical.mjs',
    'scripts/sic-source-rule-kernels.mjs', 'scripts/sic-ordered-checkpoints.mjs');
  return Promise.all(paths.sort().map(async path => ({ path, sha256: sha256(await readFile(join(root, path))) })));
}

export async function sealPublicCampaign(configPath, output) {
  const configBytes = await readFile(configPath), config = JSON.parse(configBytes);
  const engines = { baseline: config.baseline ?? baseline, candidate: config.candidate };
  const checkoutReference = config.checkoutReference ?? git('rev-parse', 'HEAD');
  for (const revision of [...Object.values(engines), checkoutReference]) assert.match(revision, /^[0-9a-f]{40}$/);
  const budget = { ...defaultBudget, ...(config.budget ?? {}) };
  if (budget.actions !== 96 || budget.activeTimeMs !== 85_000)
    assert.ok(config.budgetException?.rationale && config.budgetException?.declaredBeforeReplay === true,
      'Non-common budget requires a predeclared reason; before and after retain this same budget');
  assert.ok(Number.isSafeInteger(budget.actions) && budget.actions > 0);
  assert.ok(Number.isSafeInteger(budget.activeTimeMs) && budget.activeTimeMs > 0);
  const catalog = await publicCaseCatalog(config), ids = config.caseIds ?? DEFAULT_CASE_IDS;
  assert.equal(new Set(ids).size, ids.length, 'Duplicated case selector');
  const mandatoryIds = new Set(config.mandatoryCaseIds ?? []);
  assert.ok([...mandatoryIds].every(id => ids.includes(id)), 'Mandatory control must be selected before replay');
  const selected = ids.map(id => { const fixture = catalog.find(row => row.id === id); assert.ok(fixture, 'Unknown case: ' + id); return fixture; });
  assert.equal(new Set(selected.map(physicalMapIdentity)).size, selected.length,
    'Select one autonomous episode per physical map; author traces are not additional maps');
  const sourceTrees = {}, engineTrees = {}, executableManifests = {};
  for (const engine of new Set(Object.values(engines))) {
    const prepared = prepareExecutableManifest(root, engine, checkoutReference);
    sourceTrees[engine] = prepared.sourceTree; engineTrees[engine] = prepared.manifest.engineTree;
    executableManifests[engine] = { hash: prepared.manifest.manifestHash,
      differences: prepared.manifest.differences, files: Object.keys(prepared.manifest.files).length };
  }
  const cases = [];
  for (const fixture of selected) cases.push(await qualifyPublicCase(mandatoryIds.has(fixture.id)
    ? { ...fixture, mandatoryControl: true,
      mandatoryControlReason: 'Previously won public control, designated before this comparison' }
    : fixture, budget));
  const bytes = await readFile(join(root, archive));
  const manifest = { schema: 'sic-public-campaign-v1', campaign: config.campaign ?? 'SIC-phase02-public',
    frozenAt: new Date().toISOString(), engines, checkoutReference,
    comparison: { sourceTrees, engineTrees, executableManifests }, budget,
    budgetException: config.budgetException ?? null,
    configSource: { path: resolve(configPath), sha256: sha256(configBytes) },
    implementation: await implementationFiles(), sourceInventory: { path: archive, sha256: sha256(bytes) },
    historicalBaseline: { strictPairs: 22, targetPairs: 831, completeIndependentTransfers: 0, targetCourses: 128 },
    inventory: { generatedAuthorScenarios: catalog.length, generatedPhysicalMaps: new Set(catalog.map(physicalMapIdentity)).size,
      selectedCases: cases.length, selectedPhysicalMaps: new Set(cases.map(row => row.physicalMapSha256)).size,
      selectedDeclaredCompositionIds: new Set(cases.map(row => row.compositionId)).size,
      selectedCompositionFamilies: new Set(cases.map(row => row.compositionFamilyId ?? row.compositionId)).size,
      compositionCountUnit: 'Declared design identifiers and declared families only; F2 templates are one maintain-relay-release family',
      newlyAttestedAutonomousCompositions: 0,
      selectedAuthorTraces: cases.length },
    agentView: { gameCode: 'LAB0', inputs: ['public observations and frames', 'available commands', 'objective', 'undo/reset availability'],
      excluded: ['map', 'case ID', 'kernel ID', 'roster labels', 'author commands', 'static signatures', 'expected verdict'] },
    evidencePolicy: { physicalAuthorWitnesses: 'Separate from autonomous victories',
      strictPairs: 'Only verified native wins; exact roster; deduplicate registry SHA256/game/level/pair ordinal',
      fullSignatures: 'One surviving winning trajectory; no union across resets/worlds',
      independentTransfer: 'Not executed; static signature chains are not full official course certificates',
      reserve: 'Not loaded or used' }, cases };
  await save(output, manifest, true);
  return { manifest: output, sha256: sha256(json(manifest)), inventory: manifest.inventory, engines, budget };
}

export async function loadPublicManifest(path) {
  const bytes = await readFile(path), manifest = JSON.parse(bytes);
  assert.equal(manifest.schema, 'sic-public-campaign-v1');
  for (const file of manifest.implementation)
    assert.equal(sha256(await readFile(join(root, file.path))), file.sha256, 'Implementation changed after seal: ' + file.path);
  assert.equal(sha256(await readFile(join(root, manifest.sourceInventory.path))), manifest.sourceInventory.sha256, 'Static registry changed');
  for (const fixture of manifest.cases) {
    assert.equal(sha256(fixture.spec), fixture.specSha256, 'Frozen case changed');
    assert.equal(physicalMapIdentity(fixture), fixture.physicalMapSha256, 'Frozen physical map changed');
    await loadAuthorizedKernel(fixture.kernel, fixture.ruleKernel);
  }
  return { manifest, manifestHash: sha256(bytes) };
}

async function processIdentity(pid) {
  try {
    const stat = await readFile(`/proc/${pid}/stat`, 'utf8');
    return { pid, startTicks: stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19] };
  } catch (error) { if (error.code !== 'ENOENT') throw error; return null; }
}
async function beginProcess(path, body) {
  const previous = await optional(path);
  if (previous?.status === 'running') {
    const active = await processIdentity(previous.process?.pid);
    assert.ok(!active || active.startTicks !== previous.process.startTicks,
      'An earlier process is still alive; inspect it before resuming: ' + path);
    await rename(path, path + '.interrupted-' + Date.now());
  }
  const state = { ...body, process: await processIdentity(process.pid), startedAt: new Date().toISOString(), status: 'running' };
  await save(path, state);
  return state;
}

export async function runPublicCase(manifestPath, id, arm, output) {
  const { manifest, manifestHash } = await loadPublicManifest(manifestPath);
  const fixture = manifest.cases.find(row => row.id === id);
  assert.ok(fixture, 'Case was not selected before replay');
  assert.ok(Object.hasOwn(manifest.engines, arm), 'Unknown frozen arm');
  assert.equal(await optional(output), null, 'Refusing to overwrite an existing receipt');
  await mkdir(dirname(resolve(output)), { recursive: true });
  const processPath = output + '.process.json';
  const state = await beginProcess(processPath, { schema: 'sic-public-process-v1', manifestPath: resolve(manifestPath),
    manifestHash, case: id, arm, engine: manifest.engines[arm], output: resolve(output),
    journal: resolve(output + '.operations-' + Date.now() + '.jsonl') });
  try {
    const { runPublicNative } = await import('./runner.mjs');
    const receipt = await runPublicNative({ fixture, budget: manifest.budget, engine: manifest.engines[arm],
      checkoutReference: manifest.checkoutReference, manifestHash,
      onOperation: row => appendFileSync(state.journal, JSON.stringify(row) + '\n') });
    await save(output, receipt, true);
    state.status = 'receipt_saved'; state.receiptSha256 = sha256(await readFile(output));
    return { id, arm, receipt: output, operations: receipt.operationCount, activeMs: receipt.activeMs,
      won: receipt.won, reason: receipt.stopReason };
  } catch (error) { state.status = 'stopped_on_error'; state.error = { name: error.name, message: error.message }; throw error; }
  finally { state.finishedAt = new Date().toISOString(); await save(processPath, state); }
}

export async function verifyPublicReceipt(manifest, manifestHash, fixture, arm, path) {
  const bytes = await readFile(path), receipt = JSON.parse(bytes);
  assert.equal(receipt.engine, manifest.engines[arm], 'Receipt has a different engine arm');
  const { core, Session } = await loadAuthorizedKernel(fixture.kernel, fixture.ruleKernel);
  const replay = replayPublicOperations(core, Session, fixture, receipt.operations);
  const envelope = validateNativeEnvelope(manifest, fixture, receipt, replay, manifestHash);
  const expected = manifest.comparison.executableManifests[receipt.engine].hash;
  if (receipt.executableManifestHash !== expected) { envelope.valid = false; envelope.nativeWinInBudget = false; envelope.reasons.push('frozen_executable_manifest'); }
  const outcome = classifyNativeOutcome(receipt, envelope);
  return { receipt, replay, envelope, outcome, receiptSha256: sha256(bytes) };
}

export async function runPublicCampaign(manifestPath, directory) {
  const { manifest, manifestHash } = await loadPublicManifest(manifestPath);
  await mkdir(directory, { recursive: true });
  const processPath = join(directory, 'campaign-process.json');
  const state = await beginProcess(processPath, { schema: 'sic-public-campaign-process-v1', manifestPath: resolve(manifestPath),
    manifestHash, completed: [], current: null });
  try {
    // Deliberately serial: active-time budgets must not compete for this CPU.
    for (const fixture of manifest.cases) for (const arm of Object.keys(manifest.engines)) {
      const output = join(directory, `${fixture.id}.${arm}.json`);
      state.current = { case: fixture.id, arm, output }; await save(processPath, state);
      if (await optional(output)) {
        const check = await verifyPublicReceipt(manifest, manifestHash, fixture, arm, output);
        assert.ok(check.envelope.valid && check.outcome.qualified,
          'Preserved receipt is unqualified; investigate before any rerun: ' + output);
        console.log(json({ id: fixture.id, arm, resumed: 'verified_existing_receipt_no_rerun' }));
      } else console.log(json(await runPublicCase(manifestPath, fixture.id, arm, output)));
      state.completed.push({ fixture: fixture.id, arm, output, sha256: sha256(await readFile(output)) });
      state.current = null; await save(processPath, state);
    }
    state.status = 'completed';
  } catch (error) { state.status = 'stopped_on_error'; state.error = { name: error.name, message: error.message }; throw error; }
  finally { state.finishedAt = new Date().toISOString(); await save(processPath, state); }
}

export function decisionDivergence(a, b) {
  if (!a || !b) return null;
  const command = firstCommandDivergence(a.operations, b.operations);
  const index = command?.operation;
  const nativeStop = receipt => ({ hostReason: receipt.stopReason, nativeStatus: receipt.nativeStatus ?? null,
    nativeMessage: receipt.nativeMessage ?? null,
    nativeReason: receipt.nativeRequests?.findLast(row => row.kind === 'stopped')?.reason ?? receipt.finalSnapshot?.reason ?? null,
    lastNativeReturn: receipt.nativeRequests?.at(-1) ?? receipt.computations?.at(-1)?.result ?? null });
  const reasons = { baselineStopReason: a.stopReason, candidateStopReason: b.stopReason,
    baselineNativeStop: nativeStop(a), candidateNativeStop: nativeStop(b) };
  if (command) return { kind: 'executed_command', operation: command.operation,
    baselineCommand: command.previous, candidateCommand: command.reference,
    baselinePublicBefore: command.publicBeforePrevious, candidatePublicBefore: command.publicBeforeReference,
    samePublicPredecessor: command.samePublicPredecessor, ...reasons,
    baselinePlan: a.operations[index - 1]?.authority?.plan ?? null,
    candidatePlan: b.operations[index - 1]?.authority?.plan ?? null,
    baselineReturn: a.operations[index - 1]?.publicFeedback ?? null,
    candidateReturn: b.operations[index - 1]?.publicFeedback ?? null };
  if (a.stopReason !== b.stopReason || reasons.baselineNativeStop.nativeReason !== reasons.candidateNativeStop.nativeReason)
    return { kind: 'native_stop', operation: Math.min(a.operationCount, b.operationCount) + 1, ...reasons };
  return null;
}

export async function summarizePublicCampaign(manifestPath, directory, output) {
  const { manifest, manifestHash } = await loadPublicManifest(manifestPath);
  const matrix = await parse(join(root, manifest.sourceInventory.path)), cases = [];
  const pairs = Object.fromEntries(Object.keys(manifest.engines).map(arm => [arm, new Map()]));
  const chains = Object.fromEntries(Object.keys(manifest.engines).map(arm => [arm, new Map()]));
  for (const fixture of manifest.cases) {
    const arms = {}, raw = {};
    for (const arm of Object.keys(manifest.engines)) {
      const path = join(directory, `${fixture.id}.${arm}.json`);
      if (!await optional(path)) { arms[arm] = { status: 'not_executed' }; continue; }
      const check = await verifyPublicReceipt(manifest, manifestHash, fixture, arm, path);
      raw[arm] = check.receipt;
      const matches = [];
      if (check.envelope.nativeWinInBudget) for (const candidate of matrix.levels) {
        const match = matchStaticCandidate(candidate, check.replay, fixture.id + '/' + arm);
        if (!match.adjacent.some(Boolean) && !match.complete) continue;
        matches.push({ game: candidate.game, level: candidate.level, ...match });
        match.adjacent.forEach((witness, index) => {
          if (!witness) return;
          const key = `${manifest.sourceInventory.sha256}/${candidate.game}/${candidate.level}/${index + 1}`;
          const entry = pairs[arm].get(key) ?? { key, registrySha256: manifest.sourceInventory.sha256,
            game: candidate.game, level: candidate.level, pair: index + 1, proofs: [] };
          entry.proofs.push({ fixture: fixture.id, receipt: path, receiptSha256: check.receiptSha256, witness }); pairs[arm].set(key, entry);
        });
        if (match.complete) {
          const key = `${manifest.sourceInventory.sha256}/${candidate.game}/${candidate.level}`;
          const entry = chains[arm].get(key) ?? { key, game: candidate.game, level: candidate.level, proofs: [] };
          entry.proofs.push({ fixture: fixture.id, receipt: path, receiptSha256: check.receiptSha256, witness: match.complete }); chains[arm].set(key, entry);
        }
      }
      arms[arm] = { status: 'executed', receipt: path, receiptSha256: check.receiptSha256, engine: check.receipt.engine,
        envelope: check.envelope, outcome: check.outcome, operationCount: check.receipt.operationCount,
        activeMs: check.receipt.activeMs, stopReason: check.receipt.stopReason,
        undo: check.receipt.recoveries.filter(row => row.method === 'undo').length,
        reset: check.receipt.recoveries.filter(row => row.method === 'reset').length,
        independentlyReplayedChainHead: check.replay.chainHead, staticMatches: matches,
        divergenceFromAuthor: { firstIsAuthor: true, secondIsAutonomous: true,
          difference: firstCommandDivergence(fixture.authorOperations, check.receipt.operations) } };
    }
    cases.push({ id: fixture.id, workstream: fixture.workstream, compositionId: fixture.compositionId,
      compositionFamilyId: fixture.compositionFamilyId ?? fixture.compositionId, templateId: fixture.templateId ?? null,
      mandatoryControl: fixture.mandatoryControl === true,
      physicalMapSha256: fixture.physicalMapSha256, physicalAuthorWin: fixture.physicalQualification.replay.nativeWon,
      arms, firstDecisionOrStopDivergence: decisionDivergence(raw.baseline, raw.candidate) });
  }
  const counts = Object.fromEntries(Object.keys(manifest.engines).map(arm => [arm, {
    executed: cases.filter(row => row.arms[arm].status === 'executed').length,
    qualified: cases.filter(row => row.arms[arm].outcome?.qualified).length,
    unqualified: cases.filter(row => row.arms[arm].status === 'executed' && !row.arms[arm].outcome?.qualified).length,
    autonomousVictories: cases.filter(row => row.arms[arm].envelope?.nativeWinInBudget).length,
    strictPairs: pairs[arm].size, completeSignatureChains: chains[arm].size, independentWholeCourseTransfers: 0 }]));
  const compared = cases.filter(row => row.arms.baseline.outcome?.qualified && row.arms.candidate.outcome?.qualified);
  const gains = compared.filter(row => row.arms.baseline.outcome.kind !== 'win' && row.arms.candidate.outcome.kind === 'win').map(row => row.id);
  const losses = compared.filter(row => row.arms.baseline.outcome.kind === 'win' && row.arms.candidate.outcome.kind !== 'win').map(row => row.id);
  const failedMandatoryControls = cases.filter(row => row.mandatoryControl && row.arms.candidate.outcome?.qualified
    && row.arms.candidate.outcome.kind !== 'win').map(row => row.id);
  const unverifiedMandatoryControls = cases.filter(row => row.mandatoryControl && !row.arms.candidate.outcome?.qualified).map(row => row.id);
  const summary = { schema: 'sic-public-summary-v1', manifestHash, engines: manifest.engines, budget: manifest.budget,
    inventory: manifest.inventory, counts, qualifiedComparisons: compared.length, gains, losses,
    failedMandatoryControls, unverifiedMandatoryControls,
    promotion: 'Not decided by this harness; any mandatory-control lost victory blocks promotion',
    pairs: Object.fromEntries(Object.entries(pairs).map(([arm, values]) => [arm, [...values.values()]])),
    completeSignatureChains: Object.fromEntries(Object.entries(chains).map(([arm, values]) => [arm, [...values.values()]])),
    cases, officialLevelsExecuted: 0, independentVerdict: 'not_executed', reserveUsed: false,
    historicalBaseline: manifest.historicalBaseline };
  await save(output, summary);
  return { counts, qualifiedComparisons: compared.length, gains, losses, output };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [mode, ...args] = process.argv.slice(2);
  if (mode === 'catalog') console.log(json((await publicCaseCatalog(args[0] ? await parse(args[0]) : {}))
    .map(({ id, kernel, workstream, compositionId, adapter }) => ({ id, kernel, workstream, compositionId, adapter }))));
  else if (mode === 'seal') { assert.equal(args.length, 2); console.log(json(await sealPublicCampaign(...args))); }
  else if (mode === 'native') { assert.equal(args.length, 4); console.log(json(await runPublicCase(...args))); }
  else if (mode === 'campaign') { assert.equal(args.length, 2); await runPublicCampaign(...args); }
  else if (mode === 'summarize') { assert.equal(args.length, 3); console.log(json(await summarizePublicCampaign(...args))); }
  else if (mode === 'probe') {
    const { probePublicNativeProvenance } = await import('./runner.mjs');
    const config = await parse(args[0]), output = args[1];
    const result = [];
    for (const engine of new Set([config.baseline ?? baseline, config.candidate]))
      result.push(await probePublicNativeProvenance(engine, config.checkoutReference ?? git('rev-parse', 'HEAD')));
    await save(output, { schema: 'sic-public-probes-v1', episodesExecuted: 0, probes: result }, true);
    console.log(json(result.map(({ engine, status, error, provenance }) => ({ engine, status, error,
      loadedFiles: provenance?.loaded?.loadedFileCount }))));
  } else throw new Error('Usage: cli.mjs catalog [config] | seal config manifest | probe config output | native manifest case baseline|candidate receipt | campaign manifest receipts-dir | summarize manifest receipts-dir output');
}
