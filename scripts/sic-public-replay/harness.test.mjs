/** No autonomous episode: physical author replays and import/provenance probes only. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { PublicActiveClock, probePublicNativeProvenance, Public_PUBLISHED_ENGINE } from './runner.mjs';
import { publicCaseCatalog, qualifyPublicCase } from './cases.mjs';
import { prepareExecutableManifest, acceptLoadedSources } from './provenance.mjs';
import { classifyNativeOutcome, matchStaticCandidate } from './evidence.mjs';
import { decisionDivergence } from './cli.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const git = (args, input, env = {}) => execFileSync('git', ['--no-replace-objects', ...args], { cwd: root, input,
  env: { ...process.env, GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1', ...env }, encoding: 'utf8' }).trim();
const checkout = git(['rev-parse', 'HEAD']);

test('continuous budget includes idle and service time; finish freezes one clock', () => {
  let t = 10; const clock = new PublicActiveClock(85_000, () => t);
  clock.start(); t += 25_000; assert.equal(clock.elapsed(), 25_000);
  t += 59_999; assert.equal(clock.expired(), false); t++; assert.equal(clock.expired(), true);
  assert.equal(clock.finish(), 85_000); t += 40_000; assert.equal(clock.elapsed(), 85_000);
  assert.throws(() => clock.start());
});

test('dynamic adapters replay all four authorized kernels, including F2 undo and F3 effects', async () => {
  const catalog = await publicCaseCatalog();
  for (const id of ['f4-resource-first-public-refusal', 'f4-local-pairs-compatible', 'f4-local-pairs-incompatible',
    'F2-02-T0-B', 'F2-03-T0-B', 'f3-actor-chain-0-s0-identity', 'f3-goal-control-1-s0-identity',
    'epistemic-same-glyph-receiver:0:identity:0', 'epistemic-reaction-refutes-generalization:0:identity:0']) {
    const fixture = await qualifyPublicCase(catalog.find(row => row.id === id), { actions: 96 });
    assert.equal(fixture.physicalQualification.replay.nativeWon, fixture.expectedPhysicalWin);
    assert.ok(fixture.authorOperations.length <= 96);
    assert.equal(fixture.physicalQualification.nativeSicExecuted, false);
  }
});

test('strict matching cannot cross population and known limits preserve native stop reasons', () => {
  const noMatch = matchStaticCandidate({ checkpoints: [{ observedRoles: ['thief', 'warrior'], pressureHeld: [] },
    { moved: [], resources: {}, pressureOn: [], pressureOff: [], rotated: 0 }] },
  { roster: ['wizard'], nativeWon: true, effectiveStates: [] }, 'population-control');
  assert.equal(noMatch.complete, null);
  const timed = classifyNativeOutcome({ stopReason: 'active_time_budget', activeMs: 85001,
    budget: { activeTimeMs: 85000 } }, { valid: true, nativeWinInBudget: false });
  assert.equal(timed.qualified, true); assert.equal(timed.scientificCensoring, true);
  const a = { operations: [], operationCount: 0, stopReason: 'native_abstention' };
  const b = { ...a, stopReason: 'active_time_budget' };
  const divergence = decisionDivergence(a, b);
  assert.equal(divergence.kind, 'native_stop'); assert.equal(divergence.operation, 1);
  assert.equal(divergence.baselineStopReason, 'native_abstention'); assert.equal(divergence.candidateStopReason, 'active_time_budget');
  assert.equal(divergence.baselineNativeStop.hostReason, 'native_abstention');
});

test('loaded-byte tampering is rejected against Git-bound manifest', () => {
  const prepared = prepareExecutableManifest(root, Public_PUBLISHED_ENGINE, checkout);
  const [path, expected] = Object.entries(prepared.manifest.files)[0];
  assert.throws(() => acceptLoadedSources(prepared.manifest, {}, { [path]: { ...expected,
    sha256: '0'.repeat(64), via: ['module_hook'] } }), /digest mismatch/);
});

test('baseline import probe attests actual bytes and performs zero operations', async () => {
  const result = await probePublicNativeProvenance(Public_PUBLISHED_ENGINE, checkout);
  assert.equal(result.status, 'verified', JSON.stringify(result.error));
  assert.equal(result.executed, false); assert.equal(result.operations, 0);
  assert.ok(result.provenance.loaded.loadedFileCount > 700);
});

test('arbitrary changed module plus virtual added module load from exact candidate Git objects', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'sic-public-import-probe-'));
  const env = { GIT_INDEX_FILE: join(directory, 'index') };
  try {
    const newPath = 'src/sic/public-harness-import-probe.ts';
    const changedPath = 'src/sic/active-recovery.ts';
    const original = git(['show', checkout + ':' + changedPath]) + '\n';
    const added = 'export const PUBLIC_HARNESS_IMPORT_PROBE = true;\n';
    const changed = "import { PUBLIC_HARNESS_IMPORT_PROBE } from './public-harness-import-probe.ts';\n"
      + "if (!PUBLIC_HARNESS_IMPORT_PROBE) throw new Error('probe import');\n" + original;
    const addedBlob = git(['hash-object', '-w', '--stdin'], added);
    const changedBlob = git(['hash-object', '-w', '--stdin'], changed);
    git(['read-tree', checkout], undefined, env);
    git(['update-index', '--add', '--cacheinfo', '100644,' + addedBlob + ',' + newPath], undefined, env);
    git(['update-index', '--add', '--cacheinfo', '100644,' + changedBlob + ',' + changedPath], undefined, env);
    const tree = git(['write-tree', '--missing-ok'], undefined, env);
    const candidate = git(['-c', 'user.name=SIC public harness', '-c', 'user.email=local-sic@example.invalid',
      'commit-tree', tree, '-p', checkout], 'Local import-only provenance test; zero SIC episodes\n');
    const result = await probePublicNativeProvenance(candidate, checkout);
    assert.equal(result.status, 'verified', JSON.stringify(result.error));
    assert.equal(result.operations, 0); assert.equal(result.executed, false);
    assert.equal(result.provenance.loaded.files[newPath].gitBlob, addedBlob);
    assert.equal(result.provenance.loaded.files[changedPath].gitBlob, changedBlob);
    assert.equal(result.provenance.manifest.sourceChanges.length, 2);
    assert.ok(result.provenance.manifest.differences.added.includes(newPath));
    assert.equal(await readFile(new URL('../../' + changedPath, import.meta.url), 'utf8'),
      execFileSync('git', ['--no-replace-objects', 'show', checkout + ':' + changedPath], { cwd: root, encoding: 'utf8' }));
  } finally { await rm(directory, { recursive: true, force: true }); }
});
