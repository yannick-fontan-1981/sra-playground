/** Reproducible F4 laboratory. No official map or solution is imported. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { originalRuleKernel } from '../sic-source-rule-kernels.mjs';
import { sha256, replayF4Operations, matchStaticCandidate, validateNativeEnvelope, classifyNativeOutcome, firstCommandDivergence } from './evidence.mjs';
import { physicalMapIdentity } from './qualification.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const laboratory = 'docs/diagnostics/sic-plan-arbitration/f4';
const reference = '657157bb5349f34ae63247e64c3a6e03c6d838be';
const previous = 'df8a2916b4ddf2667bd13c10600a7a3cb2831d4b';
const archive = 'docs/diagnostics/sic-plan-arbitration/cycle-30-matrice-sources-ss10-ss25.json';
const frontier = 'docs/diagnostics/sic-plan-arbitration/cycle-51-frontiere-transfert.json';
const defaultBudget = { actions: 96, activeTimeMs: 85_000,
  source: 'User consolidated reprise and SIC-COORD-F2-F5-20261130-v1',
  f1Status: 'Confirmed common budget, local-only execution',
  counted: ['direction', 'reflection', 'selection', 'refusal', 'no_effect', 'undo', 'reset'],
  clock: 'Continuous host monotonic clock from first observation delivery after ready through terminal result; startup separate; no reset of clock' };
const parse = async path => JSON.parse(await readFile(path, 'utf8'));
const json = value => JSON.stringify(value, null, 2) + '\n';
async function save(path, value) {
  await mkdir(dirname(resolve(path)), { recursive: true });
  await writeFile(path, json(value));
}
const sourceFiles = async () => (await readdir(join(root, 'scripts/sic-f4')))
  .filter(name => name.endsWith('.mjs')).sort().map(name => 'scripts/sic-f4/' + name);

async function seal(output, budgetFile) {
  const { generateF4Cases } = await import('./generator.mjs');
  const generatedCases = generateF4Cases();
  const selection = budgetFile ? await parse(budgetFile) : {};
  const { caseIds, ...budgetOverrides } = selection;
  const cases = caseIds ? generatedCases.filter(fixture => caseIds.includes(fixture.id)) : generatedCases;
  if (caseIds) assert.equal(cases.length, new Set(caseIds).size, 'Unknown or duplicated selected case');
  assert.equal(new Set(cases.map(physicalMapIdentity)).size, cases.length,
    'Select one autonomous episode per physical map; author trace variants are not distinct maps');
  const budget = budgetFile ? { ...defaultBudget, ...budgetOverrides, sourceFile: budgetFile,
    sourceFileSha256: sha256(await readFile(budgetFile)) } : defaultBudget;
  assert.ok(Number.isSafeInteger(budget.actions) && budget.actions > 0);
  assert.ok(Number.isSafeInteger(budget.activeTimeMs) && budget.activeTimeMs > 0);
  const matrixBytes = await readFile(join(root, archive));
  const ledgerBytes = await readFile(join(root, frontier));
  const candidate = JSON.parse(matrixBytes).levels.find(row => row.game === 'SS10' && row.level === 7);
  assert.ok(candidate);
  const { digest, roles } = await originalRuleKernel(10);
  assert.deepEqual([...roles].sort(), ['thief', 'warrior']);
  for (const fixture of cases) assert.deepEqual([...fixture.roster].sort(), ['thief', 'warrior']);
  assert.equal(new Set(cases.map(row => row.id)).size, cases.length);
  execFileSync('git', ['diff', '--quiet', reference, '--', 'src'], { cwd: root });
  const implementation = await Promise.all([...(await sourceFiles()), 'scripts/sic-source-rule-kernels.mjs',
    'scripts/sic-ordered-checkpoints.mjs'].map(async path => ({ path,
    sha256: sha256(await readFile(join(root, path))) })));
  const manifest = {
    schema: 'sic-f4-full-course-v1', campaign: 'F4-20261130', reference,
    comparison: { previous, reference, f4ProductionChange: false,
      sourceTrees: Object.fromEntries([previous, reference].map(engine => [engine,
        execFileSync('git', ['rev-parse', engine + ':src'], { cwd: root, encoding: 'utf8' }).trim()])),
      engineTrees: Object.fromEntries([previous, reference].map(engine => [engine,
        execFileSync('git', ['--no-replace-objects', 'rev-parse', engine + '^{tree}'], { cwd: root, encoding: 'utf8' }).trim()])),
      purpose: 'Measure the earlier published engine against the requested published reference on the same new worlds.' },
    baseline: { strictAdjacentPairs: 22, adjacentPairs: 831, completeCourses: 0, targetCourses: 128 },
    inventory: {
      generatedAuthorScenarios: generatedCases.length,
      generatedPhysicalMaps: new Set(generatedCases.map(physicalMapIdentity)).size,
      generatedDeclaredCompositions: new Set(generatedCases.map(fixture => fixture.meta.compositionId)).size,
      selectedEpisodes: cases.length,
      selectedPhysicalMaps: new Set(cases.map(physicalMapIdentity)).size,
      selectedDeclaredCompositions: new Set(cases.map(fixture => fixture.meta.compositionId)).size,
      excludedScenarioIds: generatedCases.filter(fixture => !cases.includes(fixture)).map(fixture => fixture.id),
      qualification: 'Only the corrected resource course and separately qualified terminal compatibility controls enter this freeze.',
    },
    budget, implementation,
    ruleKernel: { path: 'experiments/sinking-star-ss10/src/core.ts', sha256: digest,
      importIsolation: 'Standalone core only; no official level definitions, author paths or solutions loaded' },
    sourceInventory: { path: archive, sha256: sha256(matrixBytes), frontier, frontierSha256: sha256(ledgerBytes) },
    candidate,
    historicalPairs: [
      { pair: 2, witness: 'e130b48d/combined-shared-door-distinct', states: [0, 25, 28] },
      { pair: 3, witness: 'e130b48d/combined-shared-door-same', states: [13, 29, 36] },
    ],
    agentView: { gameCode: 'LAB0', objective: 'G_official_completion: both destinations occupied; native WIN',
      inputs: ['public pixels including native transition frames', 'available actions', 'native public terminal', 'undo/reset availability'],
      excluded: ['fixture id', 'variant', 'map specification', 'physical state', 'dependency graph', 'author trace', 'static candidate'] },
    proofPolicy: {
      officialExecutions: 0, officialTransferAttested: false,
      autonomousWin: 'Native WIN reproduced, within the common cumulative budget, with terminal reconciliation',
      courseCoverage: 'All required obligations in one surviving causal trajectory; no union over resets or separate worlds',
      resourceIdentity: 'Track each physical stone through motions, conversion, destruction and recovery',
      localPairs: 'Signature witnesses are separate from whole-course compatibility and from official transfer',
      sourceCertificate: 'Static inventory is not exhaustive and matchedSicLevelCertificate remains absent',
    },
    cases: cases.map(fixture => ({ ...fixture, physicalMapSha256: physicalMapIdentity(fixture), specSha256: sha256(fixture.spec) })),
  };
  await save(output, manifest);
  console.log(json({ manifest: output, sha256: sha256(json(manifest)), cases: cases.length, budget }));
}

async function loadManifest(path) {
  const bytes = await readFile(path);
  const manifest = JSON.parse(bytes);
  assert.equal(manifest.schema, 'sic-f4-full-course-v1');
  assert.equal(manifest.reference, reference);
  for (const file of manifest.implementation) assert.equal(sha256(await readFile(join(root, file.path))), file.sha256,
    `Implementation changed after the seal: ${file.path}`);
  assert.equal(sha256(await readFile(join(root, manifest.ruleKernel.path))), manifest.ruleKernel.sha256, 'Rule kernel changed');
  for (const fixture of manifest.cases) assert.equal(sha256(fixture.spec), fixture.specSha256, 'Fixture changed');
  return { manifest, manifestHash: sha256(bytes) };
}

async function physical(manifestPath, output) {
  const { manifest, manifestHash } = await loadManifest(manifestPath);
  const { proveF4Case, evaluateF4Trajectory } = await import('./physical.mjs');
  const { core, Session } = await originalRuleKernel(10);
  const proofs = [];
  for (const fixture of manifest.cases) {
    const proof = await proveF4Case(core, fixture);
    const operations = proof.authorOperations ?? [];
    const replay = replayF4Operations(core, Session, fixture, operations);
    assert.ok(operations.length <= manifest.budget.actions, 'Authored trajectory exceeds the operation contract');
    const course = evaluateF4Trajectory(core, fixture, operations);
    const staticMatching = matchStaticCandidate(manifest.candidate, replay, fixture.id + '/authored');
    proofs.push({ id: fixture.id, specSha256: fixture.specSha256, proof, independentlyReplayed: {
      nativeWon: replay.nativeWon, operations: replay.operationCount, nativeTerminal: replay.nativeTerminal,
      roster: replay.roster, resourceLineage: replay.resourceLineage, chainHead: replay.chainHead,
      effectiveOperations: replay.effectiveOperations, receipts: replay.events,
    }, course, staticMatching });
    console.log(json({ physical: fixture.id, nativeWon: replay.nativeWon, operations: replay.operationCount }));
  }
  await save(output, { schema: 'sic-f4-physical-receipts-v1', manifestHash,
    authorship: 'These are author/evaluator traces, never autonomous SIC wins.', officialExecutions: 0, proofs });
}

async function native(manifestPath, id, arm, output) {
  const { manifest, manifestHash } = await loadManifest(manifestPath);
  const fixture = manifest.cases.find(row => row.id === id);
  assert.ok(fixture, 'Unknown predeclared fixture');
  assert.ok(arm === 'previous' || arm === 'reference', 'Use a predeclared comparison arm');
  try { await readFile(output); throw new Error('Refusing to overwrite an existing receipt: ' + output); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const { runF4Native } = await import('./runner.mjs');
  const receipt = await runF4Native({ fixture, budget: manifest.budget, engine: manifest.comparison[arm], manifestHash });
  await save(output, receipt);
  console.log(json({ id, arm, operationCount: receipt.operationCount, nativeWon: receipt.nativeWon,
    terminalAcknowledged: receipt.terminalAcknowledged, activeMs: receipt.activeMs, reason: receipt.stopReason }));
}

async function campaign(manifestPath, outputDirectory) {
  const { manifest, manifestHash } = await loadManifest(manifestPath);
  await mkdir(outputDirectory, { recursive: true });
  const { core, Session } = await originalRuleKernel(10);
  const processPath = join(outputDirectory, 'campaign-process.json');
  const processState = { schema: 'sic-f4-campaign-process-v1', pid: process.pid,
    manifestPath, manifestHash, startedAt: new Date().toISOString(), status: 'running', completed: [], current: null };
  await save(processPath, processState);
  // Serial worlds and arms: no competition for CPU during a budgeted measurement.
  try {
    for (const fixture of manifest.cases) for (const arm of ['previous', 'reference']) {
      const output = join(outputDirectory, `${fixture.id}.${arm}.json`);
      processState.current = { fixture: fixture.id, arm, engine: manifest.comparison[arm], output, startedAt: new Date().toISOString() };
      await save(processPath, processState);
      let existing;
      try { existing = await parse(output); } catch (error) { if (error.code !== 'ENOENT') throw error; }
      if (existing) {
        const replay = replayF4Operations(core, Session, fixture, existing.operations);
        const envelope = validateNativeEnvelope(manifest, fixture, existing, replay, manifestHash);
        assert.equal(existing.engine, manifest.comparison[arm]);
        assert.equal(envelope.valid, true, 'Existing receipt is not qualified; preserve it and investigate before a new attempt');
        console.log(json({ fixture: fixture.id, arm, resumed: 'existing_verified_receipt_no_rerun' }));
      } else await native(manifestPath, fixture.id, arm, output);
      processState.completed.push({ fixture: fixture.id, arm, output, sha256: sha256(await readFile(output)) });
      processState.current = null;
      await save(processPath, processState);
    }
    processState.status = 'completed';
  } catch (error) {
    processState.status = 'stopped_on_error'; processState.error = { name: error.name, message: error.message };
    throw error;
  } finally { processState.finishedAt = new Date().toISOString(); await save(processPath, processState); }
}

async function summarize(manifestPath, directory, physicalPath, output) {
  const { manifest, manifestHash } = await loadManifest(manifestPath);
  const physicalEvidence = await parse(physicalPath);
  assert.equal(physicalEvidence.manifestHash, manifestHash);
  const { core, Session } = await originalRuleKernel(10);
  const { evaluateF4Trajectory } = await import('./physical.mjs');
  const cases = [];
  for (const fixture of manifest.cases) {
    const authored = physicalEvidence.proofs.find(row => row.id === fixture.id);
    const arms = {};
    const raw = {};
    for (const arm of ['previous', 'reference']) {
      const receiptPath = join(directory, `${fixture.id}.${arm}.json`);
      let receipt;
      try { receipt = await parse(receiptPath); } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        arms[arm] = { status: 'non exécuté', reason: 'No replay receipt is available' };
        continue;
      }
      assert.equal(receipt.engine, manifest.comparison[arm], 'Receipt belongs to the other comparison arm');
      raw[arm] = receipt;
      const replay = replayF4Operations(core, Session, fixture, receipt.operations);
      const envelope = validateNativeEnvelope(manifest, fixture, receipt, replay, manifestHash);
      const outcome = classifyNativeOutcome(receipt, envelope);
      const course = evaluateF4Trajectory(core, fixture, receipt.operations.map(operation => operation.command ?? operation));
      const staticMatching = matchStaticCandidate(manifest.candidate, replay, fixture.id + '/' + arm);
      arms[arm] = { status: 'executed', receipt: receiptPath, receiptSha256: sha256(await readFile(receiptPath)),
        engine: receipt.engine, envelope, outcome, nativeWon: receipt.nativeWon, terminalAcknowledged: receipt.terminalAcknowledged,
        operationCount: receipt.operationCount, activeMs: receipt.activeMs, stopReason: receipt.stopReason,
        course, staticMatching, independentlyReplayedChainHead: replay.chainHead,
        divergenceFromAuthor: firstCommandDivergence(authored.proof.authorOperations ?? [], receipt.operations) };
    }
    const commandDivergence = raw.previous && raw.reference ? firstCommandDivergence(raw.previous.operations, raw.reference.operations) : null;
    const stopDivergence = raw.previous && raw.reference && raw.previous.stopReason !== raw.reference.stopReason
      ? { operation: Math.min(raw.previous.operationCount, raw.reference.operationCount) + 1,
        kind: 'native_stop', previousReason: raw.previous.stopReason, referenceReason: raw.reference.stopReason } : null;
    cases.push({ id: fixture.id, variant: fixture.variant, arms,
      firstCommandDivergence: commandDivergence,
      firstDecisionOrStopDivergence: commandDivergence ? { ...commandDivergence, kind: 'executed_command',
        previousPlan: raw.previous.operations[commandDivergence.operation - 1]?.authority?.plan ?? null,
        referencePlan: raw.reference.operations[commandDivergence.operation - 1]?.authority?.plan ?? null,
        previousReturn: raw.previous.operations[commandDivergence.operation - 1]?.publicFeedback ?? null,
        referenceReturn: raw.reference.operations[commandDivergence.operation - 1]?.publicFeedback ?? null,
        previousStopReason: raw.previous.stopReason, referenceStopReason: raw.reference.stopReason } : stopDivergence,
      physicalWin: authored.independentlyReplayed.nativeWon });
  }
  const counts = arm => ({ executed: cases.filter(row => row.arms[arm].status === 'executed').length,
    qualified: cases.filter(row => row.arms[arm].outcome?.qualified).length,
    unqualified: cases.filter(row => row.arms[arm].status === 'executed' && !row.arms[arm].outcome?.qualified).length,
    nativeWinsWithinBudget: cases.filter(row => row.arms[arm].envelope?.nativeWinInBudget).length,
    fullStaticSequenceMatches: cases.filter(row => row.arms[arm].envelope?.nativeWinInBudget && row.arms[arm].staticMatching.complete).length });
  const paired = cases.filter(row => row.arms.previous.outcome?.qualified && row.arms.reference.outcome?.qualified);
  const gain = paired.filter(row => row.arms.previous.outcome.kind !== 'win' && row.arms.reference.outcome.kind === 'win').map(row => row.id);
  const loss = paired.filter(row => row.arms.previous.outcome.kind === 'win' && row.arms.reference.outcome.kind !== 'win').map(row => row.id);
  const summary = { schema: 'sic-f4-summary-v1', manifestHash, comparison: manifest.comparison, budget: manifest.budget,
    counts: { previous: counts('previous'), reference: counts('reference'), qualifiedComparisons: paired.length }, gains: gain, losses: loss,
    cases, officialExecutions: 0, officialTransferAttested: false,
    baselineUnchangedWithoutIntegration: manifest.baseline };
  await save(output, summary);
  console.log(json({ counts: summary.counts, gains: gain, losses: loss, officialExecutions: 0 }));
}

const [mode, ...args] = process.argv.slice(2);
if (mode === 'seal') await seal(args[0] ?? join(root, laboratory, 'f4-manifest.json'), args[1]);
else if (mode === 'physical') { assert.ok(args[0] && args[1]); await physical(...args); }
else if (mode === 'native') { assert.ok(args.length === 4); await native(...args); }
else if (mode === 'campaign') { assert.ok(args.length === 2); await campaign(...args); }
else if (mode === 'summarize') { assert.ok(args.length === 4); await summarize(...args); }
else throw Error('Usage: cli.mjs seal [manifest] [F1-budget.json] | physical manifest output | native manifest case previous|reference output | campaign manifest receipts-dir | summarize manifest receipts-dir physical-receipts summary');
