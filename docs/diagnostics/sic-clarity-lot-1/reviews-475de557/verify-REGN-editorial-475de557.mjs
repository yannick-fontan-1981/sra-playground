/** Read-only verification of the retained REGN review; never runs a game.
 * Run from the repository root:
 * node docs/diagnostics/sic-clarity-lot-1/reviews-475de557/verify-REGN-editorial-475de557.mjs
 * Requires the unchanged common sources from native SHA 475de557 and Node 24.
 * The editorial decisions live in the adjacent JSON; this script grants none.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { preparedChoiceRationale } from '../../../../src/sic/choice-prepared-rationale.ts';
import { captureChoiceRationale, choiceReasonClause } from '../../../../src/sic/choice-rationale.ts';
import { readPreparedReturn, composePreparedReturn } from '../../../../src/sic/prepared-return.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';
import { selectDecisiveMoments } from '../../../../scripts/sic-explainability-rating.mjs';

const directory = dirname(fileURLToPath(import.meta.url));
const root = resolve(directory, '../../../..');
const sourceSha = '475de557a0086129a9bf0c3bd9283dd24c66c830';
const hash = x => createHash('sha256').update(typeof x === 'string' || Buffer.isBuffer(x) ? x : JSON.stringify(x)).digest('hex');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const native = resolve(directory, '../native-475de557');
const proofBytes = readFileSync(resolve(native, 'REGN-source-proof.json.gz'));
const proof = JSON.parse(gunzipSync(proofBytes));
const pending = read(resolve(native, 'REGN-comparisons.pending.json'));
const review = read(resolve(directory, 'REGN-editorial-475de557.json'));
assert.equal(proof.sourceSha, sourceSha);
assert.equal(proof.sourceDirty, false);
assert.equal(review.sourceSha, sourceSha);
assert.equal(review.nativeProofSha256, hash(proofBytes));
assert.equal(proof.examples.length, 132);
assert.equal(review.examples.length, 396);
assert.equal(new Set(review.examples.map(x => x.id)).size, 396);

// Compare imported common source bytes to the native commit. A newer modified
// producer must never silently reinterpret this historical receipt.
const sourcePaths = ['src/sic/choice-prepared-rationale.ts', 'src/sic/choice-input-rationale.ts',
  'src/sic/choice-rationale.ts', 'src/sic/reasoning-english.ts', 'src/sic/prepared-return.ts',
  'src/sic/resolution-language-en.ts', 'scripts/sic-explainability-rating.mjs'];
const sourceChecks = sourcePaths.map(path => {
  const recorded = execFileSync('git', ['show', `${sourceSha}:${path}`], { cwd: root });
  const current = readFileSync(resolve(root, path));
  assert.equal(hash(current), hash(recorded), `Use the native source for ${path}`);
  return { path, sha256: hash(recorded), equalNativeSource: true };
});
const original = new Map(pending.examples.map(x => [x.id, x]));
const fields = new Map(review.examples.map(x => [x.id, x]));
const rebuilt = [];
for (const example of proof.examples) {
  assert.equal(example.sequence, proof.examples.indexOf(example) + 1);
  const choice = example.choice;
  if (choice && (choice.criterion === 'prepared.recheck_witnessed_preview' || choice.criterion === 'prepared.comparison_confirmA')) {
    const f = choice.facts;
    // These two selected branches have all their consumed values captured.
    const experiment = { phase: f.phase, a: f.a, b: f.b, rule: f.rule, refs: f.refs,
      ...(f.preview ? { witnessedPreview: f.preview } : { expected: f.expected, prepEffect: f.prepEffect }) };
    const draft = preparedChoiceRationale(experiment, f.offset, choice.evidence);
    const recaptured = captureChoiceRationale(draft, choice.capturedAt, choice.continuation);
    assert.deepEqual(recaptured, choice, `A${example.sequence} source reconstruction`);
    assert.equal(resolutionSentence(choiceReasonClause(recaptured), example.palette, recaptured), example.phrases.reason);
    if (recaptured.expected) assert.equal(resolutionSentence(recaptured.expected, example.palette, recaptured), example.phrases.expectation);
    rebuilt.push({ sequence: example.sequence, criterion: choice.criterion, exactChoiceRebuilt: true, channels: ['reason', ...(recaptured.expected ? ['expectation'] : [])] });
  }
  if ([3, 41].includes(example.sequence)) {
    const facts = readPreparedReturn(example.receipt.nativeCheck.observationFacts, choice.capturedAt.observationRef, example.receipt.nativeCheck.observationRef);
    assert.ok(facts);
    assert.equal(facts.schema, 'sic.preview-return.v1');
    assert.equal(facts.status, 'contradicted');
    assert.deepEqual(facts.from, [106, 106]);
    assert.deepEqual(facts.actual, [106, 114]);
    const result = composePreparedReturn(facts);
    assert.equal(resolutionSentence(result, example.palette, choice), example.phrases.result);
    rebuilt.push({ sequence: example.sequence, exactObservedReturnRebuilt: true, channels: ['result'], beforeRef: facts.beforeRef, afterRef: facts.afterRef });
  }
  for (const channel of ['reason', 'expectation', 'result']) {
    const id = `REGN:${example.level}:${example.sequence}:${channel}`;
    const row = fields.get(id), old = original.get(id);
    assert.ok(row && old);
    for (const key of ['sourceSha', 'sourceDirty', 'game', 'level', 'sequence', 'channel', 'criterion', 'clauseShapeSha256', 'composedText', 'legacyText', 'composedTextSha256', 'evidence', 'proof']) {
      assert.deepEqual(row[key], old[key], `${id}: exact retained ${key}`);
    }
    assert.ok(['approved', 'rejected'].includes(row.verdict));
    assert.ok(row.reviewNotes.trim().length > 20);
    assert.ok(row.factPaths.length > 0);
    if (row.verdict === 'approved') {
      for (const key of ['grammaticalEnglish', 'understandableWithoutProofPanel', 'improvesExplanation', 'faithfulToDecision']) assert.equal(row[key], true, `${id}: ${key}`);
      assert.ok(rebuilt.some(r => r.sequence === example.sequence && r.channels.includes(channel)), `${id}: independently rebuilt approved field`);
      assert.equal(example.machineChecks.capturedBeforeCommand, true);
      assert.equal(example.machineChecks.evidenceAvailableBeforeCommand, true);
    }
  }
}
const exactApproved = ['REGN:4:67:reason', ...[3, 27, 30, 35, 41, 44, 46, 47, 48, 49, 50, 52, 53, 54, 56, 57, 72, 73].map(sequence => {
  const example = proof.examples[sequence - 1]; return `REGN:${example.level}:${sequence}:expectation`;
}), 'REGN:2:3:result', 'REGN:4:41:result'].sort();
assert.deepEqual(review.examples.filter(x => x.verdict === 'approved').map(x => x.id).sort(), exactApproved);
const reasonRows = new Map(pending.examples.filter(r => r.channel === 'reason').map(r => [r.sequence, r]));
const rows = proof.examples.map(a => ({ game: 'REGN', kind: 'action', level: a.level, sequence: a.sequence,
  criterion: a.choice?.criterion ?? null, clauseShapeSha256: reasonRows.get(a.sequence).clauseShapeSha256,
  choice: a.choice, fields: Object.fromEntries(Object.entries(a.phrases).map(([key, value]) => [key, { structured: value, category: 'pending' }])),
  knownCitedEvidence: a.machineChecks.evidenceAvailableBeforeCommand ? a.choice?.evidence ?? [] : [], summary: { check: a.receipt.nativeCheck } }));
const decisive = selectDecisiveMoments(rows, proof.baseline.levelStats.map(x => ({ level: x.level, status: 'won' })));
const complete = decisive.filter(x => x.hasDynamicTriplet && x.sourceChoiceRetained && x.priorEvidenceLinked).length;
assert.equal(complete, 13); assert.equal(decisive.length, 37);
const counts = Object.fromEntries(['reason', 'expectation', 'result'].map(channel => [channel, {
  approved: review.examples.filter(x => x.channel === channel && x.verdict === 'approved').length,
  rejected: review.examples.filter(x => x.channel === channel && x.verdict === 'rejected').length,
}]));
console.log(JSON.stringify({ schema: 'sic.clarity-lot-1-editorial-verification.v1', sourceSha,
  nativeProofSha256: hash(proofBytes), comparisonSha256: hash(readFileSync(resolve(directory, 'REGN-editorial-475de557.json'))),
  actionsReviewed: 132, fieldsReviewed: 396, counts, allApprovedIndependentlyRebuilt: true,
  rebuilt, sourceChecks, decisiveCoverage: { numerator: complete, denominator: decisive.length, score: 1.8 }, decisiveMoments: decisive,
  limitations: 'Exact retained textual and source-fact checks only. No game rerun, no new native source, no visual browser review, no shared registry admission.' }, null, 2));
