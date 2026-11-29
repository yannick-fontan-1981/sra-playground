import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { generateCases } from '../experiments/sic-p09-compositions/generator.mjs';
import { validateFragment, summarizeReceipts, EVALUATED_SHA, BASE_SHA } from '../experiments/sic-p09-compositions/aggregate.mjs';

// Synthetic accounting receipts only. No game, oracle or candidate is run by
// these tests, and these fixtures are never reported as measured victories.
function fixture() {
  const specs = generateCases({ cycle: 1, perFamily: 10 }).filter(spec => spec.family === 'untimed_dependencies');
  const records = specs.map(spec => {
    const episode = arm => ({ id: spec.id, family: spec.family, cycle: spec.cycle, signature: spec.signature, arm,
      solved: true, commands: 1, gameTicks: 1, searchStates: arm === 'candidate' ? 1 : 0,
      nativeTickets: 1, ownerRecords: 1, composedCommands: 0, confirmations: 0, continuedCommands: 0,
      wallMs: 1.25, revisions: [], plans: [], trace: [{ ticket: { actionIndex: 0 } }],
      limits: structuredClone(spec.budget), kind: 'constructed_native_two_levels', strictPack: false });
    return { id: spec.id, family: spec.family, cycle: spec.cycle, seed: spec.seed, signature: spec.signature,
      oracle: { solvable: true, commands: 1, gameTicks: 1 },
      publicCertificate: { observationBased: true, publicPolicyVerified: true, solved: true,
        reachedOfficialSubmit: true, commands: 1, gameTicks: 1, examined: 1 },
      frozen: episode('frozen'), candidate: episode('candidate'),
      audit: { frozen: { valid: true }, candidate: { valid: true } }, ablation: null, firstDifference: null };
  });
  const metrics = { cases: 10, oracle: 10, publicPolicies: 10, frozen: 10, candidate: 10,
    gains: 0, losses: 0, frozenCommands: 10, candidateCommands: 10, frozenTicks: 10, candidateTicks: 10,
    frozenWallMs: 12.5, candidateWallMs: 12.5, searchStates: 10, confirmations: 0, revisions: 0, composedCommands: 0,
    continuedCommands: 0, multiOwnerPlans: 0, ablatedGains: 0, audits: 10 };
  const sources = { 'synthetic-validator-test': 'not-an-execution-source' };
  const report = { schema: 'sic-p09-native-compositions-v1', base: BASE_SHA, cycle: 1, seed: 26112809,
    perFamily: 10, kind: 'constructed_native_two_levels', strictPack: false,
    source: { commit: EVALUATED_SHA, sources, digest: createHash('sha256').update(JSON.stringify(sources)).digest('hex') },
    signatures: specs.map(spec => ({ id: spec.id, family: spec.family, signature: spec.signature })),
    families: { untimed_dependencies: structuredClone(metrics) }, total: structuredClone(metrics),
    maxCommands: 1, maxStates: 1, failures: [], firstGain: null };
  return { report, records };
}
const validate = ({ report, records }) => validateFragment(report, records, { stage: 'cycle1' });

test('qualification reconstructs the declared seeded family and all counters from receipts', () => {
  const input = fixture(), result = validate(input);
  assert.equal(result.family, 'untimed_dependencies');
  assert.equal(result.measured.total.cases, 10);
  assert.deepEqual(result.measured, summarizeReceipts(input.records));
  assert.deepEqual(result.measured.total, input.report.total);
});

test('a valid count cannot replace the exact ten seeded identities or their causal signatures', () => {
  for (const change of [
    input => { input.records.pop(); },
    input => { input.records[9] = structuredClone(input.records[0]); },
    input => { input.records[9].id = 'unrequested-case'; },
    input => { input.records[9].signature = '0'.repeat(64); },
    input => { input.records[9].seed++; },
    input => { input.records[9].cycle = 2; },
    input => { input.records[9].family = 'alternative_prerequisite'; },
    input => { input.report.signatures[9].signature = '0'.repeat(64); },
  ]) {
    const input = fixture(); change(input);
    assert.throws(() => validate(input));
  }
});

test('stage, seed, quota, frozen base and source identity are mandatory report metadata', () => {
  for (const change of [
    input => { input.report.cycle = 2; },
    input => { input.report.seed++; },
    input => { input.report.perFamily = 9; },
    input => { input.report.base = '0'.repeat(40); },
    input => { input.report.source.commit = '0'.repeat(40); },
    input => { input.report.source.digest = '0'.repeat(64); },
    input => { input.report.families.exclusive_modes = {}; },
  ]) {
    const input = fixture(); change(input);
    assert.throws(() => validate(input));
  }
  const input = fixture();
  assert.throws(() => validateFragment(input.report, input.records, { stage: 'cycle2' }));
});

test('neither arm may cross a command, game-clock or search ceiling even with a positive audit flag', () => {
  for (const arm of ['frozen', 'candidate']) for (const [field, exceeded] of [
    ['commands', 97], ['gameTicks', 161], ['searchStates', 12_001],
  ]) {
    const input = fixture(); input.records[0][arm][field] = exceeded;
    assert.throws(() => validate(input), /ceiling/);
  }
  const changed = fixture(); changed.records[0].candidate.limits.ticks = 200;
  assert.throws(() => validate(changed), /original budgets/);
});

test('a public observation policy must itself finish within every original ceiling', () => {
  for (const [field, exceeded] of [['commands', 97], ['gameTicks', 161], ['examined', 12_001]]) {
    const input = fixture(); input.records[0].publicCertificate[field] = exceeded;
    assert.throws(() => validate(input), /ceiling/);
  }
  for (const flag of ['observationBased', 'publicPolicyVerified', 'solved', 'reachedOfficialSubmit']) {
    const input = fixture(); input.records[0].publicCertificate[flag] = false;
    assert.throws(() => validate(input));
  }
});

test('summary counters, maxima and omissions cannot override measured receipts', () => {
  for (const change of [
    input => { input.report.total.candidate = 9; },
    input => { input.report.families.untimed_dependencies.searchStates = 11; },
    input => { input.report.total.candidateWallMs += 0.25; },
    input => { input.report.maxCommands = 2; },
    input => { input.report.maxStates = 2; },
    input => { input.records[0].candidate.ownerRecords = 0; },
    input => { input.records[0].candidate.nativeTickets = 0; },
    input => { input.records[0].candidate.trace = []; },
  ]) {
    const input = fixture(); change(input);
    assert.throws(() => validate(input));
  }
});

test('a gain cannot be qualified by a bare verified flag without an actual proof ablation', () => {
  const input = fixture(); input.records[0].frozen.solved = false;
  input.records[0].ablation = { verified: true };
  assert.throws(() => validate(input), /missing ablation/);
});
