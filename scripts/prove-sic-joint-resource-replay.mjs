/** Evaluator-only proof: replay received public commands, never launch SIC.
 * Arguments: harness-root first-manifest first-receipt second-manifest second-receipt output.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [harnessRoot, firstManifest, firstReceipt, secondManifest, secondReceipt, output] = process.argv.slice(2);
assert.equal(process.argv.length, 8, 'Expected six paths');
const { verifyPublicReceipt } = await import(pathToFileURL(resolve(harnessRoot, 'scripts/sic-public-replay/cli.mjs')).href);
const sha = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value)
  ? value : JSON.stringify(value)).digest('hex');
const results = [];
for (const [label, manifestPath, receiptPath] of [
  ['phase02', firstManifest, firstReceipt], ['json', secondManifest, secondReceipt],
]) {
  const bytes = await readFile(resolve(manifestPath)), manifest = JSON.parse(bytes);
  const received = JSON.parse(await readFile(resolve(receiptPath)));
  const fixture = manifest.cases.find(c => c.id === received.fixture);
  assert.equal(fixture?.id, 'f4-resource-first-public-refusal');
  const check = await verifyPublicReceipt(manifest, sha(bytes), fixture, 'candidate', resolve(receiptPath));
  assert.equal(check.envelope.valid, true, check.envelope.reasons.join(', '));
  assert.equal(check.outcome.kind, 'win');
  assert.equal(check.replay.operationCount, 69);
  results.push({ label, manifestPath: resolve(manifestPath), manifestHash: sha(bytes), fixture, check,
    receiptPath: resolve(receiptPath) });
}
const [first, second] = results;
const a = first.check, b = second.check;
assert.equal(a.receipt.worldHash, b.receipt.worldHash);
assert.deepEqual(a.receipt.budget, b.receipt.budget);
assert.equal(a.replay.chainHead, b.replay.chainHead);
for (let i = 0; i < 69; i++) {
  const x = a.receipt.operations[i], y = b.receipt.operations[i];
  assert.deepEqual(x.command, y.command);
  assert.equal(x.before, y.before);
  assert.equal(x.after, y.after);
  assert.equal(x.authority.plan.strategy, y.authority.plan.strategy);
  assert.deepEqual(a.replay.events[i], b.replay.events[i]);
}
const event = index => b.replay.events[index - 1];
const trace = index => b.replay.trace[index - 1];
const operation = index => b.receipt.operations[index - 1];
const gates = index => Object.fromEntries(second.fixture.spec.gates.map((gate, i) =>
  [gate.circuit, trace(index).state.gateClosed[i]]));
const actual = (receipt, index) => receipt.events.filter(e => e.atOperation === index
  && e.event.kind === 'actual_outcome').map(e => e.event);
const at = (index, role) => trace(index).state.heroes.find(hero => hero.kind === role).at;
const samePoint = (point, x, y) => point.x === x && point.y === y;

// These assertions are evaluator-only facts about this public synthetic case.
// They do not contribute a policy, coordinates or expected outcomes to SIC.
assert.ok(Array.from({ length: 26 }, (_, i) => i + 14).every(index =>
  event(index).projection.pressure.includes('destination') && samePoint(at(index, 'thief'), 9, 10)));
assert.ok(samePoint(at(21, 'warrior'), 12, 11));
assert.ok(samePoint(at(22, 'warrior'), 13, 11));
assert.ok(samePoint(at(38, 'warrior'), 13, 11));
assert.equal(gates(39).destination, false);
assert.equal(gates(40).destination, true);
assert.ok(samePoint(at(40, 'warrior'), 13, 11));
assert.ok(samePoint(at(40, 'thief'), 9, 11));
assert.equal(operation(39).command.id, 6);
assert.equal(operation(46).command.id, 5);
assert.equal(operation(39).authority.plan.need.id, operation(46).authority.plan.need.id);
assert.deepEqual(event(46).projection, event(45).projection);
assert.equal(trace(46).state.failed, true);
assert.deepEqual(event(56).phases, ['pull', 'piston']);
assert.equal(operation(49).authority.plan.id, operation(56).authority.plan.id);
assert.deepEqual(trace(56).detail.phases.flatMap(phase => phase.moves.filter(move => move.actor === 'stone')),
  [{ actor: 'stone', from: { x: 9, y: 8 }, to: { x: 9, y: 9 } },
    { actor: 'stone', from: { x: 9, y: 9 }, to: { x: 9, y: 10 } }]);
assert.ok(Array.from({ length: 14 }, (_, i) => i + 56).every(index =>
  event(index).projection.pressure.includes('destination')
  && event(index).lineageAfter.some(item => item.id === 'stone-0' && samePoint(item.at, 9, 10))));
assert.equal(gates(56).source, true);
assert.equal(gates(56).destination, false);
assert.ok(samePoint(at(61, 'thief'), 12, 11));
assert.equal(event(69).nativeState, 'WIN');

const selected = [14, 15, 21, 22, 38, 39, 40, 45, 46, 48, 49, 54, 55, 56, 59, 61, 64, 65, 68, 69];
const checkpoints = selected.map(index => {
  const op = operation(index), plan = op.authority.plan, physical = event(index);
  return { index, command: op.command, family: plan.family, strategy: plan.strategy,
    need: { kind: plan.need.kind, subjects: plan.need.subjects, satisfactionContract: plan.need.satisfactionContract,
      jsonReceiptNeedId: plan.need.id }, jsonReceiptPlanId: plan.id,
    public: { before: op.before, after: op.after, feedback: op.publicFeedback },
    nativeReceiptHashes: Object.fromEntries(results.map(row => [row.label, row.check.receipt.operations[index - 1].receiptHash])),
    nativeActualOutcomes: Object.fromEntries(results.map(row => [row.label, actual(row.check.receipt, index)])),
    physical: { before: physical.physicalBefore, after: physical.physicalAfter,
      projection: physical.projection, gateClosedByCircuit: gates(index), lineageAfter: physical.lineageAfter,
      stateFlags: { failed: trace(index).state.failed, dead: trace(index).state.dead, complete: trace(index).state.complete },
      phases: trace(index).detail?.phases.map(phase => ({ kind: phase.kind, moves: phase.moves })) ?? [],
      parentReceiptHash: physical.parentReceiptHash, receiptHash: physical.receiptHash } };
});
const proof = {
  schema: 'sic-public-joint-maintenance-contact-proof-v1', fixture: second.fixture.id,
  verdict: 'joint_native_exercise_and_physical_returns_attested',
  method: 'verifyPublicReceipt with the existing authorized standalone kernel; replay only the received commands, with every public before/after hash checked. No SIC episode or planning execution.',
  versions: results.map(row => ({ label: row.label, engine: row.check.receipt.engine,
    manifestPath: row.manifestPath, manifestHash: row.manifestHash, receiptPath: row.receiptPath,
    receiptSha256: row.check.receiptSha256, finalNativeReceiptHash: row.check.receipt.finalReceiptHash,
    worldHash: row.check.receipt.worldHash, kernelHash: row.check.receipt.kernelHash,
    operations: row.check.receipt.operationCount, activeMs: row.check.receipt.activeMs,
    recoveryCount: row.check.receipt.recoveryCount, terminalAcknowledged: row.check.receipt.terminalAcknowledged,
    envelope: row.check.envelope, outcome: row.check.outcome })),
  commonBudget: b.receipt.budget,
  equality: { commands: 69, strategies: 69, publicBeforeHashes: 69, publicAfterHashes: 69,
    physicalEvents: 69, physicalChainHead: b.replay.chainHead },
  claims: [
    { id: 'maintain_then_consume', operations: [14, 15, 21, 22],
      finding: 'The thief remains on the destination control while the warrior is selected, crosses the gate and reaches its far side. The gate check at21 stays unconfirmed because the gate is occluded; physical replay proves the crossing.' },
    { id: 'release_after_consumer', operations: [38, 39, 40],
      finding: 'The thief is selected then leaves the destination control at40. Its gate closes with the warrior already beyond it, without an occupant remaining inside the gate.' },
    { id: 'selection_to_terminal_contact', operations: [39, 40, 41, 42, 43, 44, 45, 46],
      finding: 'The same object-interaction need survives selection and six preparatory moves through the terminal ACTION5 at46. Actor/material positions, pressure and public pixels stay unchanged; the kernel sets failed=true and the native prediction is refuted. Neither the selection nor the route is counted as a successful material contact.' },
    { id: 'material_contact_and_handoff', operations: [48, 49, 50, 51, 52, 53, 54, 55, 56],
      finding: 'A subsequent eight-action object-interaction prefix reaches its directional contact at56: pull followed by piston moves the same stone from the source control to the destination control. The source gate closes; the destination gate opens.' },
    { id: 'consume_material_maintenance', operations: [56, 59, 60, 61, 65, 69],
      finding: 'Stone-0 maintains destination pressure throughout56–69; the thief crosses the gate at61 and joins the warrior on the destinations at69, with official WIN acknowledged.' },
  ],
  checkpoints,
  physicalEvents: b.replay.events,
  limits: { isolatedPatchCausality: 'Not established: no maintenance-only and contact-only native arms compared here.',
    independentBlindVerdict: 'Not established; this is public evaluator verification of trusted worker receipts.',
    officialCourseTransfer: 'Not attested; no sealed official level was read or executed.',
    newSyntheticMaps: 0, newCompositions: 0, newNativeEpisodes: 0, strictPairCreditAdded: 0, fullTransferCreditAdded: 0 },
  execution: { sicEpisodes: 0, commandOnlyKernelReplays: 2, sealedOfficialLevels: 0, privateReserveAccessed: false },
};
await writeFile(resolve(output), JSON.stringify(proof, null, 2) + '\n');
console.log(JSON.stringify({ output: resolve(output), sha256: sha(await readFile(resolve(output))),
  verdict: proof.verdict, comparedCommands: 69, physicalChainHead: b.replay.chainHead,
  versions: proof.versions.map(v => ({ engine: v.engine, operations: v.operations, valid: v.envelope.valid })) }));
