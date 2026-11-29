import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';
import { generateCases, DEVELOPMENT_SEEDS } from './generator.mjs';
import { createNextFailure } from './next-failure.mjs';
import { createWorld } from './environment.mjs';
import { solveOracle, certifyPublicPolicy, auditNativeEpisode } from './oracle.mjs';
import { runEpisode, firstDifference, ROOT, BASE_SHA } from './runner.mjs';
import { captureAblationDecision, verifyAblation } from './ablation.mjs';
import { auditNovelty } from './novelty.mjs';

const files = [
  'src/sic/native-effect-composer.ts', 'src/sic/effect-composer.ts', 'src/sic/p05-acquisition.ts',
  'src/logos-engine/v6-native-runtime.ts', 'src/logos-engine/v6-native-types.ts',
  ...['generator', 'environment', 'codec', 'providers', 'runner', 'oracle', 'ablation', 'novelty', 'next-failure', 'campaign', 'aggregate'].map(name =>
    `experiments/sic-p09-compositions/${name}.mjs`),
];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export async function sourceManifest() {
  const sources = Object.fromEntries(await Promise.all(files.map(async path => [path, hash(await readFile(join(ROOT, path)))])));
  return { commit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim(),
    sources, digest: hash(JSON.stringify(sources)) };
}
function addFamily(acc, row) {
  const value = acc[row.family] ??= { cases: 0, oracle: 0, publicPolicies: 0, frozen: 0, candidate: 0,
    gains: 0, losses: 0, frozenCommands: 0, candidateCommands: 0, frozenTicks: 0, candidateTicks: 0,
    frozenWallMs: 0, candidateWallMs: 0, searchStates: 0, confirmations: 0, revisions: 0, composedCommands: 0,
    continuedCommands: 0, multiOwnerPlans: 0, ablatedGains: 0, audits: 0 };
  value.cases++; value.oracle += Number(row.oracle.solvable); value.publicPolicies += Number(row.publicCertificate.publicPolicyVerified);
  value.frozen += Number(row.frozen.solved); value.candidate += Number(row.candidate.solved);
  value.gains += Number(row.candidate.solved && !row.frozen.solved); value.losses += Number(!row.candidate.solved && row.frozen.solved);
  value.frozenCommands += row.frozen.commands; value.candidateCommands += row.candidate.commands;
  value.frozenTicks += row.frozen.gameTicks; value.candidateTicks += row.candidate.gameTicks;
  value.frozenWallMs += row.frozen.wallMs; value.candidateWallMs += row.candidate.wallMs;
  value.searchStates += row.candidate.searchStates; value.confirmations += row.candidate.confirmations;
  value.revisions += row.candidate.revisions.length; value.composedCommands += row.candidate.composedCommands;
  value.continuedCommands += row.candidate.continuedCommands;
  value.multiOwnerPlans += row.candidate.plans.filter(plan => new Set(plan.effects.map(effect => effect.owner)).size > 1).length;
  value.ablatedGains += Number(!!row.ablation?.verified && row.candidate.solved && !row.frozen.solved);
  value.audits += Number(row.audit.frozen.valid && row.audit.candidate.valid);
}
export async function runCampaign({ cycle = 1, seed = DEVELOPMENT_SEEDS[cycle], perFamily = 10, frozenRoot,
  output, family, caseId, nextFailure = false, ablations = true } = {}) {
  assert.ok(frozenRoot, 'A checkout of the actual frozen SHA is required.');
  const frozenSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: resolve(frozenRoot), encoding: 'utf8' }).trim();
  assert.equal(frozenSha, BASE_SHA);
  const manifest = await sourceManifest(), began = performance.now();
  let cases = nextFailure ? [createNextFailure()] : generateCases({ cycle, seed, perFamily });
  if (family) cases = cases.filter(item => item.family === family);
  if (caseId) cases = cases.filter(item => item.id === caseId);
  assert.ok(cases.length, 'No requested development case.');
  const records = [];
  for (const [index, spec] of cases.entries()) {
    const oracle = solveOracle(spec), publicCertificate = certifyPublicPolicy(spec, { createWorld });
    assert.ok(oracle.solvable, `Unreachable development case ${spec.id}`);
    assert.ok(publicCertificate.publicPolicyVerified, `No verified observable policy for ${spec.id}: ${JSON.stringify(publicCertificate.firstMismatch)}`);
    const frozen = await runEpisode(spec, { arm: 'frozen', frozenRoot });
    let capture = null;
    const proofControl = spec.id === 'p09-c1-f1-v01';
    const candidate = await runEpisode(spec, { arm: 'candidate',
      onDecision: ablations && (!frozen.solved || proofControl) ? input => { capture ??= captureAblationDecision(input, spec.budget); } : undefined });
    const audit = { frozen: auditNativeEpisode(spec, frozen), candidate: auditNativeEpisode(spec, candidate) };
    assert.ok(audit.frozen.valid, `Frozen audit failed: ${JSON.stringify(audit.frozen.firstMismatch)}`);
    assert.ok(audit.candidate.valid, `Candidate audit failed: ${JSON.stringify(audit.candidate.firstMismatch)}`);
    const rawAblation = capture && candidate.solved && (!frozen.solved || proofControl) ? await verifyAblation(capture) : null;
    const ablation = rawAblation ? { ...rawAblation, verified: rawAblation.exactReference && rawAblation.sameInitialBudget
      && rawAblation.p05Tested && rawAblation.planChanged && rawAblation.restored && rawAblation.executedCommands === 0 } : null;
    if (ablations && candidate.solved && !frozen.solved) assert.ok(ablation?.verified, `Unverified consumed proof on gain ${spec.id}`);
    const row = { id: spec.id, family: spec.family, cycle: spec.cycle, seed: spec.seed, signature: spec.signature,
      oracle, publicCertificate, frozen, candidate, audit, ablation, firstDifference: firstDifference(frozen, candidate) };
    records.push(row);
    process.stdout.write(JSON.stringify({ case: spec.id, progress: `${index + 1}/${cases.length}`,
      frozen: frozen.solved, candidate: candidate.solved, moves: [frozen.commands, candidate.commands],
      states: candidate.searchStates, audit: true, ablation: ablation?.verified ?? null }) + '\n');
  }
  const finalManifest = await sourceManifest();
  assert.deepEqual(finalManifest.sources, manifest.sources, 'Source changed during the campaign.');
  const families = {}; for (const row of records) addFamily(families, row);
  const total = Object.fromEntries(Object.keys(Object.values(families)[0]).map(key =>
    [key, Object.values(families).reduce((sum, item) => sum + item[key], 0)]));
  const novelty = await auditNovelty(records);
  const result = { schema: 'sic-p09-native-compositions-v1', base: BASE_SHA, source: manifest, cycle, seed,
    perFamily, kind: 'constructed_native_two_levels', strictPack: false,
    reserved: 'SS09–SS25 and operator data not consumed', families, total,
    maxCommands: Math.max(...records.map(row => row.candidate.commands)),
    maxStates: Math.max(...records.map(row => row.candidate.searchStates)),
    wallMs: performance.now() - began, firstGain: records.find(row => row.candidate.solved && !row.frozen.solved)?.firstDifference ?? null,
    failures: records.filter(row => !row.candidate.solved).map(row => ({ id: row.id, family: row.family,
      reason: row.candidate.stopReason, lastDecision: row.candidate.lastDecision, firstDifference: row.firstDifference })),
    signatures: cases.map(item => ({ id: item.id, family: item.family, signature: item.signature })), novelty };
  if (output) {
    await mkdir(output, { recursive: true });
    const bytes = gzipSync(Buffer.from(records.map(row => JSON.stringify(row)).join('\n') + '\n'), { level: 9 });
    result.receipts = { file: 'receipts.jsonl.gz', sha256: hash(bytes), bytes: bytes.length };
    await writeFile(join(output, 'receipts.jsonl.gz'), bytes);
    await writeFile(join(output, 'report.json'), JSON.stringify(result, null, 2) + '\n');
  }
  return { report: result, records };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2), value = name => args[args.indexOf(name) + 1];
  const cycle = args.includes('--cycle') ? Number(value('--cycle')) : 1;
  const { report } = await runCampaign({ cycle, seed: args.includes('--seed') ? Number(value('--seed')) : DEVELOPMENT_SEEDS[cycle],
    perFamily: args.includes('--per-family') ? Number(value('--per-family')) : 10,
    frozenRoot: args.includes('--frozen-root') ? value('--frozen-root') : process.env.SIC_P09_FROZEN_ROOT,
    output: args.includes('--out') ? resolve(value('--out')) : undefined,
    family: args.includes('--family') ? value('--family') : undefined,
    caseId: args.includes('--case') ? value('--case') : undefined,
    nextFailure: args.includes('--next-failure'), ablations: !args.includes('--no-ablation') });
  process.stdout.write(JSON.stringify({ total: report.total, failures: report.failures, source: report.source.digest }) + '\n');
}
