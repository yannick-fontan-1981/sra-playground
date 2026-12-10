/** Bind separately written recovery judgments to the actual immediate returns.
 * This compiler verifies a reading; it never creates an editorial acceptance.
 * node scripts/build-sic-recovery-editorial-catalogue.mjs PROOF_GZ NOTES_JSON
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync, gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { choiceClauseShapeSha256, validReviewMatch } from './sic-choice-rationale-review.mjs';
import { suspendConflictingEditorialAdmissions } from './sic-editorial-admission-conflicts.mjs';
import { choiceReasonClause, captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { describeRecoveryReturn } from '../src/sic/recovery-return.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'docs/diagnostics/sic-choice-rationale-109';
const json = value => JSON.stringify(value, null, 2) + '\n';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const sourcePaths = ['src/runtime/v6-agent.ts', 'src/sic/active-recovery.ts',
  'src/sic/choice-recovery-rationale.ts', 'src/sic/choice-actor-revision-recovery.ts',
  'src/sic/actor-revision-recovery-evidence.ts', 'src/sic/choice-actor-rationales.ts',
  'src/sic/observed-actor-composition.ts', 'src/sic/test-prepared-effects.ts',
  'src/sic/choice-rationale.ts', 'src/sic/reasoning-english.ts',
  'src/sic/resolution-language-en.ts', 'src/sic/resolution-summary.ts', 'src/sic/recovery-return.ts'];

export function recoveryEditorialGuard(facts) {
  const match = { all: ['method', 'reason', 'automatic', 'canUndo', 'canReset'].map(path => ({ path, eq: facts[path] })) };
  // Pre-command cause branches only. Game, level and absolute coordinates do
  // not choose admission. Returned pixels are checked by the result producer.
  for (const key of ['reason', 'state', 'newFatalChoice', 'currentSearchExhausted']) {
    const value = facts.cause[key];
    match.all.push(value === undefined ? { path: `cause.${key}`, exists: false } : { path: `cause.${key}`, eq: value });
  }
  match.all.push({ path: 'cause.revisionDetail', exists: Boolean(facts.cause.revisionDetail) });
  assert.ok(validReviewMatch(match));
  return match;
}

export function verifyRecoverySourceProof(proof, cwd = root) {
  assert.match(proof.sourceSha, /^[0-9a-f]{40}$/);
  assert.ok(Array.isArray(proof.nativeReceipts) && proof.nativeReceipts.length);
  const receipts = new Map();
  for (const source of proof.nativeReceipts) {
    assert.equal(source.sourceSha, proof.sourceSha); assert.equal(source.runId, proof.runId);
    assert.equal(digest(source.rawText), source.sha256);
    assert.equal(Buffer.byteLength(source.rawText), source.bytes);
    const receipt = JSON.parse(source.rawText);
    assert.deepEqual(receipt, source.receipt); assert.equal(receipt.sourceDirty, false);
    assert.equal(receipt.sourceTreeFingerprint, receipt.frozenSourceTreeFingerprint);
    assert.equal(receipt.sourceSha, proof.sourceSha); assert.equal(receipt.code, source.game);
    assert.equal(receipt.startLevel, 1); assert.equal(receipt.parallelWorkers, 1);
    receipts.set(source.game, receipt);
  }
  assert.equal(proof.recoveries.length, [...receipts.values()].reduce((sum, receipt) => sum + receipt.rationaleAudit.recoveryEvents, 0));
  for (const entry of proof.recoveries) {
    const row = entry.compact, raw = entry.raw, target = entry.targetCapture?.raw;
    const receipt = receipts.get(row.game);
    assert.ok(receipt); assert.equal(raw.sourceSha, proof.sourceSha); assert.equal(row.sourceSha, proof.sourceSha);
    assert.equal(raw.kind, 'recovery'); assert.equal(row.kind, 'recovery');
    assert.deepEqual(raw.choice, row.choice);
    assert.ok(captureChoiceRationale(row.choice, row.choice.capturedAt));
    assert.ok(raw.audit.reasons.every(reason => reason === 'criterion_semantics_not_reviewed'));
    assert.equal(raw.targetAction, 1 + receipt.levelStats.filter(level => level.level < row.level).reduce((sum, level) => sum + level.actions, 0),
      'This reviewed Reset target must be the first pre-command board of its level');
    assert.ok(target, 'The first pre-command pixels must have their own retained capture');
    assert.equal(target.kind, 'executed'); assert.equal(target.sourceSha, proof.sourceSha);
    assert.equal(target.sequence, raw.targetAction); assert.equal(target.level, raw.level);
    assert.deepEqual(target.before.frame, raw.targetBoard, 'Initial target must match the original first-action capture');
    const result = describeRecoveryReturn(raw.operation, raw.level, raw.before.frame, raw.after, raw.targetBoard);
    assert.deepEqual(result?.facts, raw.resultFacts); assert.deepEqual(result?.clause, raw.resultClause);
    assert.deepEqual(raw.resultClause, row.resultClause);
  }
  return sourcePaths.map(path => {
    const sha256 = digest(execFileSync('git', ['show', `${proof.sourceSha}:${path}`], { cwd, maxBuffer: 16 * 1024 * 1024 }));
    assert.equal(digest(readFileSync(join(cwd, path))), sha256, path + ': producer changed since the native capture');
    return { path, sha256 };
  });
}

export function compileRecoveryEditorialCatalogue(proof, notes, cwd = root) {
  const sources = verifyRecoverySourceProof(proof, cwd), byId = new Map(notes.entries.map(note => [note.id, note]));
  assert.equal(notes.sourceSha, proof.sourceSha);
  assert.equal(byId.size, proof.recoveries.length * 3, 'Every recovery field requires its own explicit reading');
  const proofDocument = `${directory}/recovery-f-editorial-source-proof.json.gz`;
  const comparisonDocument = `${directory}/recovery-f-editorial-comparisons.json`;
  const examples = [], entries = new Map();
  for (const { compact: row, raw } of proof.recoveries) {
    const reviews = {};
    for (const channel of ['reason', 'expectation', 'result']) {
      const id = `${row.game}:${row.level}:${row.sequence}:recovery-${row.operation}:${channel}`, note = byId.get(id);
      assert.ok(note, id + ': explicit reading missing');
      assert.equal(note.game, row.game); assert.equal(note.level, row.level); assert.equal(note.sequence, row.sequence);
      assert.equal(note.sourceSha, proof.sourceSha); assert.equal(note.channel, channel);
      const clause = channel === 'reason' ? choiceReasonClause(row.choice) : channel === 'expectation' ? row.choice.expected : row.resultClause;
      assert.equal(note.composedText, row.fields[channel].structured); assert.equal(note.legacyText, row.fields[channel].legacy);
      assert.equal(note.composedText, resolutionSentence(clause, row.palette, row.choice));
      assert.equal(note.composedTextSha256, digest(note.composedText));
      assert.equal(note.clauseShapeSha256, choiceClauseShapeSha256(clause));
      assert.ok(['accept', 'hold'].includes(note.recommendedVerdict));
      const approved = note.recommendedVerdict === 'accept';
      if (approved) for (const name of ['grammaticalEnglish', 'understandableWithoutProofPanel', 'improvesExplanation', 'faithfulToDecision']) assert.equal(note[name], true);
      const example = { ...note, verdict: approved ? 'approved' : 'rejected', proof: { document: proofDocument, locations: row.locations } };
      delete example.recommendedVerdict; examples.push(example);
      reviews[channel] = { reviewed: approved, sourceAndCounterexampleReviewed: true,
        clauseShapeSha256: note.clauseShapeSha256, tests: note.counterexamples,
        actionReview: { sourceSha: proof.sourceSha, sourceDirty: false, game: row.game, level: row.level,
          sequence: row.sequence, phrase: note.composedText, journal: row.locations.recovery, frozenReview: proofDocument },
        editorialReview: { schema: 'sic.explanation-editorial-review.v1', reviewed: approved,
          document: comparisonDocument, sha256: '', exampleId: id } };
    }
    if (!entries.has(row.criterion)) entries.set(row.criterion, { criterion: row.criterion, source: sourcePaths,
      decisivePremise: 'The retained pre-reset cause and host capabilities; each result is independently compared with the recorded initial pixels.',
      reviewDocument: `${directory}/recovery-f-editorial-review.md`, variants: [] });
    entries.get(row.criterion).variants.push({ id: `recovery-f-${row.game.toLowerCase()}-${row.sequence}`,
      ...reviews.reason, match: recoveryEditorialGuard(row.choice.facts),
      expectedReview: reviews.expectation, resultReview: reviews.result });
  }
  let narrowed = [...entries.values()]; const conflicts = [];
  for (const game of new Set(proof.recoveries.map(entry => entry.compact.game))) {
    const result = suspendConflictingEditorialAdmissions({ game, entries: narrowed,
      actions: proof.recoveries.filter(entry => entry.compact.game === game).map(entry => entry.compact),
      judgments: examples.filter(note => note.game === game) });
    narrowed = result.entries; conflicts.push(...result.conflicts);
  }
  const comparisons = { schema: 'sic.explanation-editorial-comparisons.v1', sourceSha: proof.sourceSha,
    sourceDirty: false, proofDocument, examples };
  const comparisonSha256 = digest(json(comparisons));
  for (const entry of narrowed) for (const variant of entry.variants)
    for (const review of [variant, variant.expectedReview, variant.resultReview]) review.editorialReview.sha256 = comparisonSha256;
  return { comparisons, catalogue: { schema: 'sic.choice-criteria-review.v1', owner: 'independent-recovery-field-review',
    sourceSha: proof.sourceSha, sourceFingerprints: sources, entries: narrowed, conflicts,
    status: 'Exact frozen native F recovery wording. This catalogue is inactive until separately installed and checked.' } };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [proofPath, notesPath] = process.argv.slice(2); assert.ok(proofPath && notesPath);
  const proofBytes = proofPath.endsWith('.gz') ? gunzipSync(readFileSync(proofPath)) : readFileSync(proofPath);
  const proof = JSON.parse(proofBytes), notes = JSON.parse(readFileSync(notesPath));
  assert.equal(notes.sourceProofSha256, digest(proofBytes));
  const { comparisons, catalogue } = compileRecoveryEditorialCatalogue(proof, notes);
  writeFileSync(join(root, directory, 'recovery-f-editorial-source-proof.json.gz'), gzipSync(proofBytes));
  writeFileSync(join(root, directory, 'recovery-f-editorial-comparisons.json'), json(comparisons));
  writeFileSync(join(root, directory, 'review-recovery-candidate-f.json'), json(catalogue));
  console.log(json({ sourceSha: proof.sourceSha, recoveries: proof.recoveries.length, activated: false,
    channels: Object.fromEntries(['reason', 'expectation', 'result'].map(channel => [channel,
      { accepted: comparisons.examples.filter(note => note.channel === channel && note.verdict === 'approved').length,
        held: comparisons.examples.filter(note => note.channel === channel && note.verdict === 'rejected').length }])), conflicts: catalogue.conflicts }));
}
