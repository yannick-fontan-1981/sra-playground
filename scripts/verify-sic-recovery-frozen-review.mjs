/** Verify native recovery clauses against their pre-operation facts and the
 * immediate public return. This writes evidence, never a semantic approval.
 * Usage: node scripts/verify-sic-recovery-frozen-review.mjs ARCHIVES SHA OUTPUT
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { artifactEntries, artifactJson, artifactDigest } from './sic-choice-rationale-artifact.mjs';
import { indexedArtifactLines } from './sic-choice-rationale-campaign-extract.mjs';
import { officialLossRationale, selectRecoveryRationale } from '../src/sic/choice-recovery-rationale.ts';
import { actorStopRationale } from '../src/sic/choice-actor-rationales.ts';
import { createPreparedEffects } from '../src/sic/test-prepared-effects.ts';
import { describeRecoveryReturn } from '../src/sic/recovery-return.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { choiceClauseShapeSha256 } from './sic-choice-rationale-review.mjs';
import { frozenSourceFingerprint, verifyMeasuredSource } from './sic-frozen-source-identity.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const same = (a, b, message) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), message);
const hash = value => createHash('sha256').update(value).digest('hex');
const key = row => `${row.game}:${row.level}:${row.sequence}:${row.operation}`;
const referencePath = join(root, 'tests/fixtures/sic-recovery-public-returns.json.gz');

export function recomposeRecoveryDecision(row) {
  const choice = row.choice, facts = choice?.facts, cause = facts?.cause;
  assert.ok(choice?.capturedAt && cause, 'The native pre-operation choice must exist');
  assert.equal(facts.method, row.operation); assert.equal(facts.reason, row.reason);
  assert.equal(facts.automatic, true); assert.equal(facts.canReset, true);
  assert.equal(facts.canUndo, false); assert.equal(row.operation, 'reset');
  let source;
  if (choice.criterion === 'recovery.reset.official_loss') {
    source = officialLossRationale(cause, choice.evidence);
  } else if (choice.criterion === 'recovery.reset.transport_deadlock') {
    assert.ok(Number.isSafeInteger(cause.configurations) && cause.configurations > 0);
    assert.ok(cause.previous && cause.edge);
    const family = createPreparedEffects(), memory = family.state();
    memory.contactFrontier = { deadlock: { ref: choice.capturedAt.observationRef,
      previous: cause.previous, edge: cause.edge, configurations: cause.configurations,
      ...(cause.repair ? { repair: { project: { steps: Array(cause.repair.commands).fill(null) },
        priorPushes: cause.repair.priorPushes, remainingPushes: cause.repair.remainingPushes } } : {}) } };
    family.restore(memory);
    const observation = { observation_ref: choice.capturedAt.observationRef };
    assert.equal(family.requestedStopReason(observation), row.reason);
    source = family.requestedStopRationale(observation, row.reason);
  } else if (choice.criterion === 'recovery.reset.actor_revision_restart') {
    assert.equal(cause.reason, 'revision_restart'); assert.ok(cause.checked >= 2);
    assert.notEqual(cause.previousMirrors, cause.currentMirrors); assert.ok(cause.laws > 0);
    source = actorStopRationale(cause, choice.evidence);
  } else if (choice.criterion === 'recovery.reset.actor_support_recovery') {
    assert.equal(cause.reason, 'support_recovery'); assert.equal(cause.currentSearchExhausted, true);
    assert.ok(cause.entry && cause.route.length > 0 && cause.cost >= cause.route.length && cause.cost <= cause.budget);
    source = actorStopRationale(cause, choice.evidence);
  } else throw new Error(`Unreviewed recovery source: ${choice.criterion}`);
  assert.ok(source, 'The retained cause must still authorize the source rationale');
  const recomposed = selectRecoveryRationale(source, row.operation,
    { reason: row.reason, automatic: facts.automatic, canReset: facts.canReset, canUndo: facts.canUndo }, choice.capturedAt);
  assert.ok(recomposed); return recomposed;
}

export function verifyRecoveryRecord(row, reference, entry) {
  assert.equal(key(row), key(reference), 'Exact native recovery position');
  same(row.before, reference.before, 'The public state before recovery matches C/reference');
  same(row.after, reference.after, 'The immediate public return matches C/reference');
  assert.equal(row.choice.capturedAt.sequence, row.sequence);
  assert.equal(row.choice.capturedAt.level, row.level);
  const known = new Set(row.knownEvidence ?? []);
  for (const ref of [row.choice.capturedAt.observationRef, ...row.choice.evidence])
    assert.ok(known.has(ref), `Recovery evidence must exist before the operation: ${ref}`);
  const recomposed = recomposeRecoveryDecision(row);
  same(row.choice, recomposed, 'The pre-operation facts compose the exact native choice');
  assert.ok(row.choice.expected, 'The historical absence of an expectation cannot be filled by a later result');
  assert.equal(entry.game, row.game); assert.equal(entry.level, row.level);
  assert.ok(entry.sequence <= row.sequence); assert.equal(row.targetAction, entry.sequence);
  same(entry.before, reference.entry, 'The retained target is the independently located initial public state');
  same(row.targetBoard, entry.before.frame, 'The reset target was retained before the operation');
  const returned = describeRecoveryReturn(row.operation, row.level, row.before.frame, row.after, row.targetBoard);
  assert.ok(returned); same(row.resultClause, returned.clause, 'Result composed from the immediate public return');
  same(row.resultFacts, returned.facts, 'Retained result facts match the public pixels');
  assert.equal(returned.facts.targetMatched, true); assert.equal(returned.facts.sameLevel, true);
  assert.equal(row.after.state, 'NOT_FINISHED', 'Restoration is not an official victory');
  const phrases = { reason: resolutionSentence(row.choice.clause, row.before.palette, row.choice),
    expectation: resolutionSentence(row.choice.expected, row.before.palette, row.choice),
    result: resolutionSentence(row.resultClause, row.before.palette, row.choice) };
  same(row.choice.facts, reference.choice.facts, 'The original recovery cause and capability facts are unchanged');
  for (const text of Object.values(phrases)) assert.ok(text?.trim());
  return { game: row.game, level: row.level, sequence: row.sequence, operation: row.operation,
    choice: row.choice, expectedClause: row.choice.expected, resultClause: row.resultClause,
    resultFacts: row.resultFacts, targetAction: row.targetAction, palette: row.before.palette, phrases,
    historicalReason: reference.audit.why, reasonTextChanged: phrases.reason !== reference.audit.why,
    clauseShapes: { reason: choiceClauseShapeSha256(row.choice.clause),
      expectation: choiceClauseShapeSha256(row.choice.expected), result: choiceClauseShapeSha256(row.resultClause) },
    verified: { identicalRecoveryPositionAndPublicReturns: true, preOperationEvidence: true,
      independentlyLocatedInitialBoard: true, expectationCapturedBeforeReset: true, immediateReturn: true,
      noVictoryInferredFromPixels: true } };
}

export async function verifyFrozenRecoveries(archives, sourceSha, output) {
  assert.match(sourceSha, /^[0-9a-f]{40}$/);
  const frozenIdentity = frozenSourceFingerprint(sourceSha, root);
  const reference = JSON.parse(gunzipSync(readFileSync(referencePath)));
  assert.equal(reference.schema, 'sic.recovery-public-reference.v1');
  const paths = [...new Set([...JSON.parse(readFileSync(join(root,
    'docs/diagnostics/sic-choice-rationale-109/review-recovery.json'))).sourceFingerprints.map(row => row.path),
    'src/sic/recovery-return.ts', 'src/sic/resolution-summary.ts', 'src/sic/reasoning-english.ts',
    'src/sic/resolution-language-en.ts', 'scripts/sic-choice-rationale-audit.mjs'])];
  const sourceFingerprints = paths.map(path => {
    const frozen = execFileSync('git', ['show', `${sourceSha}:${path}`], { cwd: root, maxBuffer: 32 * 1024 * 1024 });
    assert.equal(hash(readFileSync(join(root, path))), hash(frozen), `${path}: review the actual frozen producer`);
    return { path, sha256: hash(frozen) };
  });
  const wanted = new Map(reference.examples.map(row => [key(row), row]));
  const lots = new Set(reference.examples.map(row => row.locations.recovery.artifact.match(/-lot-(\d\d)-/)[1]));
  const names = artifactEntries(archives), examples = [], receipts = [], nativeResults = [];
  for (const lot of [...lots].sort()) {
    const name = `choice-rationale-lot-${lot}-${sourceSha}-attempt-1`;
    assert.ok(names.has(name), `Missing verified native lot ${lot}`);
    const archive = join(archives, names.get(name)), archiveIntegrity = await artifactDigest(archive);
    const receipt = await artifactJson(join(archive, 'receipt.json'));
    assert.equal(receipt.candidateSha, sourceSha); assert.equal(receipt.sides.candidate.sourceSha, sourceSha);
    assert.equal(receipt.sides.candidate.exitCode, 0);
    const location = (member, record) => ({ artifact: name, artifactSha256: archiveIntegrity.sha256,
      member, offset: record.offset, bytes: record.bytes, sha256: record.sha256 });
    const entries = new Map(), events = new Map(), member = 'candidate.jsonl.audit-events.jsonl';
    for await (const record of indexedArtifactLines(join(archive, member), receipt.sides.candidate.files[member])) {
      const row = record.row, levelKey = `${row.game}:${row.level}`;
      if (row.kind === 'executed' && !entries.has(levelKey)) entries.set(levelKey, { ...row, location: location(member, record) });
      if (row.kind !== 'recovery') continue;
      assert.ok(wanted.has(key(row)), `Unexpected recovery ${key(row)}`);
      const entry = entries.get(levelKey); assert.ok(entry);
      const example = verifyRecoveryRecord(row, wanted.get(key(row)), entry);
      const loc = location(member, record); events.set(key(row), loc);
      examples.push({ ...example, reference: wanted.get(key(row)).locations,
        locations: { recovery: loc, entry: entry.location } });
    }
    const detail = 'candidate.jsonl.audit.jsonl';
    for await (const record of indexedArtifactLines(join(archive, detail), receipt.sides.candidate.files[detail])) {
      if (record.row.kind !== 'recovery') continue;
      assert.equal(record.sha256, events.get(key(record.row))?.sha256, 'Detail recovery equals the immediate event record');
      examples.find(row => key(row) === key(record.row)).locations.detail = location(detail, record);
    }
    const results = 'candidate.jsonl';
    for await (const record of indexedArtifactLines(join(archive, results), receipt.sides.candidate.files[results])) {
      const row = record.row;
      if (!reference.examples.some(example => example.game === row.code)) continue;
      const identity = verifyMeasuredSource(row, frozenIdentity);
      assert.equal(row.startLevel, 1); assert.equal(row.parallelWorkers, 1); assert.equal(row.mode, 'sic');
      assert.equal(row.reason, 'target_levels_completed');
      nativeResults.push({ code: row.code, actions: row.actions, levels: row.levels,
        trace: row.trace, sourceDirty: row.sourceDirty,
        sourceIdentitySchema: row.sourceIdentitySchema ?? 'historical-global-dirty-flag',
        ...identity, location: location(results, record) });
    }
    receipts.push({ lot, archiveIntegrity, receiptSha256: hash(JSON.stringify(receipt)), games: receipt.games });
  }
  assert.deepEqual(examples.map(key).sort(), [...wanted.keys()].sort());
  assert.equal(nativeResults.length, new Set(reference.examples.map(row => row.game)).size);
  const packet = { schema: 'sic.recovery-frozen-source-review.v1', sourceSha,
    sourceDirty: nativeResults.some(row => row.sourceDirty),
    checkoutDirty: nativeResults.some(row => row.checkoutDirty), frozenIdentity,
    measuredSourceMatchesFrozenTree: true,
    historicalSourceSha: reference.sourceSha, historicalRunId: reference.runId,
    scope: 'Five native resets, four causal criteria. Source/counterexample review is separate from this factual verifier.',
    sourceFingerprints, receipts, nativeResults, examples };
  writeFileSync(output, JSON.stringify(packet, null, 2) + '\n');
  return { sourceSha, recoveries: examples.length, games: nativeResults.length, output };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [archives, sourceSha, output] = process.argv.slice(2);
  if (!archives || !sourceSha || !output) throw new Error('Expected archives, frozen SHA and output path.');
  console.log(JSON.stringify(await verifyFrozenRecoveries(resolve(archives), sourceSha, resolve(output)), null, 2));
}
