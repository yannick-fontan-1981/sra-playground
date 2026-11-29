import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, resolve, basename, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';
import { auditNovelty } from './novelty.mjs';
import { generateCases, DEVELOPMENT_SEEDS, FAMILY_NAMES } from './generator.mjs';

// This validator post-processes the already executed receipts. Its delivery
// commit and source hash are reported separately; it does not rerun or amend
// the candidate frozen at this execution SHA.
export const EVALUATED_SHA = '6aca6b24da3799845cd74c407d73e5127938f898';
export const BASE_SHA = 'a4c62cc70ea41f1046983212e0ae4e61c54a7927';
const root = fileURLToPath(new URL('../../', import.meta.url));
const validatorPath = 'experiments/sic-p09-compositions/aggregate.mjs';
const stages = Object.freeze({ cycle1: 1, cycle2: 2, 'cycle1-replay': 1 });
const expected = new Map();
const expectedCases = cycle => {
  if (!expected.has(cycle)) expected.set(cycle, generateCases({ cycle, seed: DEVELOPMENT_SEEDS[cycle], perFamily: 10 }));
  return expected.get(cycle);
};
const identity = row => ({ id: row.id, family: row.family, cycle: row.cycle, seed: row.seed, signature: row.signature });
const sortedIdentities = rows => rows.map(identity).sort((a, b) => a.id.localeCompare(b.id));
const integer = (value, label) => assert.ok(Number.isSafeInteger(value) && value >= 0, `${label} must be a nonnegative integer.`);
const bounded = (value, limit, label) => { integer(value, label); assert.ok(value <= limit, `${label} exceeds its unchanged ceiling.`); };
const finite = (value, label) => assert.ok(typeof value === 'number' && Number.isFinite(value) && value >= 0, `${label} must be finite and nonnegative.`);

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
async function reportsUnder(path) {
  const files = [];
  for (const item of await readdir(path, { withFileTypes: true })) {
    if (item.isDirectory()) files.push(...await reportsUnder(join(path, item.name)));
    else if (item.name === 'report.json') files.push(join(path, item.name));
  }
  return files.sort();
}
const canonicalEpisode = episode => ({ solved: episode.solved, commands: episode.commands,
  gameTicks: episode.gameTicks, searchStates: episode.searchStates, confirmations: episode.confirmations,
  continuedCommands: episode.continuedCommands, maxOwnersInPlan: episode.maxOwnersInPlan,
  trace: episode.trace.map(row => ({ level: row.level, gameTick: row.gameTick, elapsed: row.elapsed,
    command: row.command, owner: row.owner, effect: row.effect, before: row.before, after: row.after,
    animationFacts: row.animationFacts, actionIndex: row.ticket.actionIndex })),
  plans: episode.plans.map(plan => ({ family: plan.family, actions: plan.actions, effects: plan.effects })) });

/** Recompute published metrics from measured receipts, never from summaries. */
export function summarizeReceipts(records) {
  const families = {};
  for (const row of records) {
    const metrics = families[row.family] ??= { cases: 0, oracle: 0, publicPolicies: 0, frozen: 0, candidate: 0,
      gains: 0, losses: 0, frozenCommands: 0, candidateCommands: 0, frozenTicks: 0, candidateTicks: 0,
      frozenWallMs: 0, candidateWallMs: 0, searchStates: 0, confirmations: 0, revisions: 0, composedCommands: 0,
      continuedCommands: 0, multiOwnerPlans: 0, ablatedGains: 0, audits: 0 };
    metrics.cases++;
    metrics.oracle += Number(row.oracle.solvable);
    metrics.publicPolicies += Number(row.publicCertificate.publicPolicyVerified);
    metrics.frozen += Number(row.frozen.solved); metrics.candidate += Number(row.candidate.solved);
    const gain = row.candidate.solved && !row.frozen.solved;
    metrics.gains += Number(gain); metrics.losses += Number(row.frozen.solved && !row.candidate.solved);
    metrics.frozenCommands += row.frozen.commands; metrics.candidateCommands += row.candidate.commands;
    metrics.frozenTicks += row.frozen.gameTicks; metrics.candidateTicks += row.candidate.gameTicks;
    metrics.frozenWallMs += row.frozen.wallMs; metrics.candidateWallMs += row.candidate.wallMs;
    metrics.searchStates += row.candidate.searchStates; metrics.confirmations += row.candidate.confirmations;
    metrics.revisions += row.candidate.revisions.length; metrics.composedCommands += row.candidate.composedCommands;
    metrics.continuedCommands += row.candidate.continuedCommands;
    metrics.multiOwnerPlans += row.candidate.plans.filter(plan => new Set(plan.effects.map(effect => effect.owner)).size > 1).length;
    metrics.ablatedGains += Number(gain && !!row.ablation?.verified);
    metrics.audits += Number(row.audit.frozen.valid && row.audit.candidate.valid);
  }
  const values = Object.values(families);
  assert.ok(values.length > 0, 'Cannot qualify an empty receipt set.');
  const total = Object.fromEntries(Object.keys(values[0]).map(key => [key, values.reduce((sum, value) => sum + value[key], 0)]));
  return { families, total, maxCommands: Math.max(...records.map(row => row.candidate.commands)),
    maxStates: Math.max(...records.map(row => row.candidate.searchStates)),
    failures: records.filter(row => !row.candidate.solved).map(row => ({ id: row.id, family: row.family,
      reason: row.candidate.stopReason, lastDecision: row.candidate.lastDecision, firstDifference: row.firstDifference })) };
}

function validateEpisode(episode, row, arm, limits) {
  assert.deepEqual(identity(episode), { ...identity(row), seed: undefined }, `${row.id}: ${arm} episode identity changed.`);
  assert.equal(episode.arm, arm);
  assert.equal(typeof episode.solved, 'boolean');
  assert.equal(episode.kind, 'constructed_native_two_levels');
  assert.equal(episode.strictPack, false);
  assert.deepEqual(episode.limits, limits, `${row.id}: ${arm} does not retain the original budgets.`);
  bounded(episode.commands, limits.commands, `${row.id}: ${arm} commands`);
  bounded(episode.gameTicks, limits.ticks, `${row.id}: ${arm} game ticks`);
  bounded(episode.searchStates, limits.states, `${row.id}: ${arm} search states`);
  assert.equal(episode.nativeTickets, episode.commands);
  assert.equal(episode.ownerRecords, episode.commands);
  assert.equal(episode.trace.length, episode.commands);
  bounded(episode.composedCommands, episode.commands, `${row.id}: ${arm} composed commands`);
  bounded(episode.confirmations, episode.composedCommands, `${row.id}: ${arm} confirmations`);
  integer(episode.continuedCommands, `${row.id}: ${arm} continued commands`);
  assert.equal(episode.continuedCommands, episode.trace.filter(action => action.ticket.actionIndex > 0).length);
  finite(episode.wallMs, `${row.id}: ${arm} wall time`);
  assert.ok(Array.isArray(episode.revisions) && Array.isArray(episode.plans));
}

/** Checks one of the eighteen original family fragments without executing SIC. */
export function validateFragment(report, records, { stage, expectedSha = EVALUATED_SHA } = {}) {
  assert.ok(Object.hasOwn(stages, stage), `Unexpected campaign stage ${stage}`);
  const cycle = stages[stage], familyNames = Object.keys(report.families ?? {});
  assert.equal(report.schema, 'sic-p09-native-compositions-v1');
  assert.equal(report.base, BASE_SHA);
  assert.equal(report.cycle, cycle);
  assert.equal(report.seed, DEVELOPMENT_SEEDS[cycle]);
  assert.equal(report.perFamily, 10);
  assert.equal(report.kind, 'constructed_native_two_levels');
  assert.equal(report.strictPack, false);
  assert.equal(familyNames.length, 1, 'Every fragment must contain exactly one family.');
  const family = familyNames[0];
  assert.ok(FAMILY_NAMES[cycle].includes(family), `${stage}: unexpected family ${family}.`);
  assert.equal(report.source.commit, expectedSha, 'Every runner must evaluate the declared frozen execution commit.');
  assert.equal(report.source.digest, hash(JSON.stringify(report.source.sources)), 'The source manifest digest is inconsistent.');
  const wanted = expectedCases(cycle).filter(spec => spec.family === family);
  assert.equal(records.length, 10, `${family}: exactly ten measured cases are required.`);
  assert.deepEqual(sortedIdentities(records), sortedIdentities(wanted), `${stage}/${family}: the exact seeded corpus is incomplete or changed.`);
  assert.deepEqual([...report.signatures].sort((a, b) => a.id.localeCompare(b.id)), wanted.map(spec => ({
    id: spec.id, family: spec.family, signature: spec.signature })).sort((a, b) => a.id.localeCompare(b.id)));
  const specs = new Map(wanted.map(spec => [spec.id, spec]));
  for (const row of records) {
    const limits = specs.get(row.id).budget;
    assert.equal(row.audit.frozen.valid, true); assert.equal(row.audit.candidate.valid, true);
    assert.equal(row.oracle.solvable, true);
    bounded(row.oracle.commands, limits.commands, `${row.id}: oracle commands`);
    bounded(row.oracle.gameTicks, limits.ticks, `${row.id}: oracle game ticks`);
    assert.equal(row.publicCertificate.observationBased, true);
    assert.equal(row.publicCertificate.publicPolicyVerified, true);
    assert.equal(row.publicCertificate.solved, true);
    assert.equal(row.publicCertificate.reachedOfficialSubmit, true);
    bounded(row.publicCertificate.commands, limits.commands, `${row.id}: public policy commands`);
    bounded(row.publicCertificate.gameTicks, limits.ticks, `${row.id}: public policy game ticks`);
    bounded(row.publicCertificate.examined, limits.states, `${row.id}: public policy search states`);
    validateEpisode(row.frozen, row, 'frozen', limits);
    validateEpisode(row.candidate, row, 'candidate', limits);
    if (stage !== 'cycle1-replay' && row.candidate.solved && !row.frozen.solved) {
      const ablation = row.ablation;
      for (const flag of ['verified', 'exactReference', 'samePublicPacket', 'sameProviderCheckpoint', 'sameInitialBudget',
        'originalTicketUnchanged', 'p05Tested', 'planChanged', 'restored']) assert.equal(ablation?.[flag], true, `${row.id}: missing ablation ${flag}.`);
      assert.equal(ablation.executedCommands, 0);
      assert.ok(ablation.results.length > 0 && ablation.results.every(result => result.evidenceConsumed
        && result.planChanged && result.restored && result.actualConsumers.length > 0));
    }
  }
  const measured = summarizeReceipts(records);
  assert.deepEqual(report.families, measured.families, `${stage}/${family}: family counters disagree with receipts.`);
  assert.deepEqual(report.total, measured.total, `${stage}/${family}: total counters disagree with receipts.`);
  assert.equal(report.maxCommands, measured.maxCommands);
  assert.equal(report.maxStates, measured.maxStates);
  assert.deepEqual(report.failures, measured.failures);
  assert.deepEqual(report.firstGain, records.find(row => row.candidate.solved && !row.frozen.solved)?.firstDifference ?? null);
  return { family, cycle, measured };
}

async function validatorIdentity() {
  const checkoutCommit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
  const bytes = await readFile(fileURLToPath(import.meta.url));
  const committed = execFileSync('git', ['show', `${checkoutCommit}:${validatorPath}`], { cwd: root });
  const sha256 = hash(bytes), matchesCheckoutCommit = sha256 === hash(committed);
  return { path: validatorPath, sha256, checkoutCommit, sourceCommit: matchesCheckoutCommit ? checkoutCommit : null,
    matchesCheckoutCommit, mode: 'post_process_existing_receipts',
    qualification: 'The execution SHA identifies the frozen subject and original measurements. This separate source identity identifies only the delivery-time validator; no native episode is rerun here.' };
}

export async function aggregate(directory, { output, expectedSha = EVALUATED_SHA } = {}) {
  const groups = { cycle1: [], cycle2: [], 'cycle1-replay': [] };
  const rows = { cycle1: [], cycle2: [], 'cycle1-replay': [] }, fragments = [];
  for (const path of await reportsUnder(directory)) {
    const stage = basename(dirname(path));
    const report = JSON.parse(await readFile(path, 'utf8'));
    assert.equal(report.receipts.file, 'receipts.jsonl.gz');
    const compressed = await readFile(join(dirname(path), report.receipts.file));
    assert.equal(hash(compressed), report.receipts.sha256);
    assert.equal(compressed.length, report.receipts.bytes);
    const records = gunzipSync(compressed).toString().trim().split('\n').map(JSON.parse);
    const checked = validateFragment(report, records, { stage, expectedSha });
    groups[stage].push(report); rows[stage].push(...records);
    fragments.push({ stage, family: checked.family, sha: report.source.commit,
      sourceDigest: report.source.digest, receiptsSha256: report.receipts.sha256 });
  }
  for (const stage of Object.keys(groups)) {
    assert.equal(groups[stage].length, 6, `${stage} must contain exactly six family fragments.`);
    assert.deepEqual(groups[stage].flatMap(report => Object.keys(report.families)).sort(), [...FAMILY_NAMES[stages[stage]]].sort());
    assert.deepEqual(sortedIdentities(rows[stage]), sortedIdentities(expectedCases(stages[stage])), `${stage}: exact sixty-case coverage is required.`);
  }
  assert.equal(new Set([...rows.cycle1, ...rows.cycle2].map(row => row.signature)).size, 120);
  assert.equal(new Set(fragments.map(row => row.sha)).size, 1);
  assert.equal(new Set(fragments.map(row => row.sourceDigest)).size, 1);
  const replay = new Map(rows['cycle1-replay'].map(row => [row.id, row]));
  let successfulReplay = 0;
  for (const row of rows.cycle1) {
    const later = replay.get(row.id);
    for (const arm of ['frozen', 'candidate']) assert.deepEqual(canonicalEpisode(later[arm]), canonicalEpisode(row[arm]),
      `${row.id}: the same frozen code must reproduce every actual decision in ${arm}.`);
    if (row.candidate.solved) { assert.ok(later.candidate.solved); successfulReplay++; }
  }
  const combined = [...rows.cycle1, ...rows.cycle2];
  const report = { schema: 'sic-p09-qualified-v1', sha: fragments[0].sha,
    executionSha: fragments[0].sha, validator: await validatorIdentity(),
    source: groups.cycle1[0].source, base: groups.cycle1[0].base,
    seeds: { cycle1: 26112809, cycle2: 26112909 }, budgets: { commands: 96, states: 12_000, ticks: 160 },
    cycle1: summarizeReceipts(rows.cycle1), cycle2: summarizeReceipts(rows.cycle2), replay: summarizeReceipts(rows['cycle1-replay']),
    regression: { cases: 60, successfulReplay, commandForCommandEqual: true, failures: [] },
    firstGain: rows.cycle1.find(row => row.candidate.solved && !row.frozen.solved)?.firstDifference ?? null,
    novelty: auditNovelty(combined), fragments,
    qualification: { kind: 'constructed_native_two_levels', strictPack: false,
      measuredExecutionSha: fragments[0].sha, exactSeededCorpus: true, countersRecomputedFromReceipts: true,
      nativeMeasurementsRepeatedByValidator: false,
      workflowValidationIncluded: false, workflowGate: 'This report qualifies the received composition measurements only. Overall workflow qualification additionally requires successful contracts and executed-series continuity on the same execution SHA.',
      p05: 'Controlled public trial and stationary countertrial are executed and charged at level one.',
      otherEffects: 'Complete public local inscriptions; no hidden-mechanic learning claim.',
      reserved: 'SS09–SS25 and independent operator data not consumed.' } };
  if (output) {
    await mkdir(output, { recursive: true });
    for (const stage of Object.keys(rows)) {
      const bytes = gzipSync(Buffer.from(rows[stage].sort((a, b) => a.id.localeCompare(b.id)).map(row => JSON.stringify(row)).join('\n') + '\n'), { level: 9 });
      await writeFile(join(output, `${stage}-receipts.jsonl.gz`), bytes);
      report[stage === 'cycle1-replay' ? 'replay' : stage].receipts = { file: `${stage}-receipts.jsonl.gz`, sha256: hash(bytes), bytes: bytes.length };
    }
    await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  }
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const report = await aggregate(args[0], { output: args.includes('--out') ? args[args.indexOf('--out') + 1] : undefined,
    expectedSha: args.includes('--execution-sha') ? args[args.indexOf('--execution-sha') + 1] : EVALUATED_SHA });
  console.log(JSON.stringify({ sha: report.sha, cycle1: report.cycle1.total, cycle2: report.cycle2.total,
    replay: report.regression, novelty: report.novelty.measured }));
}
