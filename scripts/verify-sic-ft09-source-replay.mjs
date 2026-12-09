/** Verify a clean frozen-source FT09 replay against C, preserving C's review.
 * This produces evidence; it does not itself admit any new semantic variant.
 * node scripts/verify-sic-ft09-source-replay.mjs RESULT_JSONL C_LOT OUTPUT_JSON
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { resolve, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { indexedArtifactLines } from './sic-choice-rationale-campaign-extract.mjs';
import { artifactDigest } from './sic-choice-rationale-artifact.mjs';
import { choiceClauseShapeSha256 } from './sic-choice-rationale-review.mjs';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { fieldChoiceRationale } from '../src/sic/choice-field-rationale.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'docs/diagnostics/sic-choice-rationale-109';
const hash = value => createHash('sha256').update(value).digest('hex');
const same = (a, b, message) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), message);
const omitDiagnosticCount = choice => {
  const copy = structuredClone(choice); delete copy.clause;
  if (copy.facts.binary) { delete copy.facts.binary.mismatchesBefore; delete copy.facts.binary.mismatchesAfter; }
  return copy;
};

export async function verifyFt09SourceReplay(resultPath, cLot, outputPath) {
  const results = readFileSync(resultPath, 'utf8').trim().split('\n').map(line => JSON.parse(line));
  assert.equal(results.length, 1); const result = results[0];
  assert.equal(result.code, 'FT09'); assert.equal(result.sourceDirty, false);
  assert.match(result.sourceSha, /^[0-9a-f]{40}$/);
  assert.equal(result.startLevel, 1); assert.equal(result.parallelWorkers, 1); assert.equal(result.mode, 'sic');
  assert.equal(result.actions, 75); assert.equal(result.levels, 6); assert.equal(result.reason, 'target_levels_completed');
  const historical = JSON.parse(readFileSync(join(root, directory, 'ft09-candidate-c-acceptance.json'), 'utf8'));
  const cReceipt = JSON.parse(readFileSync(join(cLot, 'receipt.json'), 'utf8'));
  assert.equal(cReceipt.candidateSha, historical.sourceSha);
  assert.equal(result.trace, historical.replay.counts.at(-1).prefixHash);
  same(result.levelStats.map(row => ({ level: row.level, actions: row.actions, prefixHash: row.prefixHash })),
    historical.replay.counts, 'All six chronological public prefixes remain identical to C and the reference');
  const sourceFingerprints = historical.sourceFingerprints.map(source => {
    const frozen = execFileSync('git', ['show', `${result.sourceSha}:${source.path}`], { cwd: root });
    const sha256 = hash(frozen);
    assert.equal(hash(readFileSync(join(root, source.path))), sha256, `${source.path}: current reviewed source equals frozen producer`);
    return { path: source.path, sha256, historicalSha256: source.sha256 };
  });
  const files = {};
  for (const suffix of ['', '.audit.jsonl', '.audit-events.jsonl']) files[basename(resultPath) + suffix] = await artifactDigest(resultPath + suffix);
  const locate = (member, row) => ({ replay: `ft09-source-replay-${result.sourceSha}`, member, offset: row.offset, bytes: row.bytes, sha256: row.sha256 });
  const prior = new Map();
  const cDetails = 'candidate.jsonl.audit.jsonl';
  for await (const record of indexedArtifactLines(join(cLot, cDetails), cReceipt.sides.candidate.files[cDetails]))
    if (record.row.game === 'FT09' && record.row.kind === 'action') prior.set(record.row.sequence, record.row);
  assert.equal(prior.size, 75);
  const raw = new Map(), events = basename(resultPath) + '.audit-events.jsonl';
  for await (const record of indexedArtifactLines(resultPath + '.audit-events.jsonl', files[events])) {
    const row = record.row; if (row.game !== 'FT09') continue;
    if (row.kind === 'executed') raw.set(row.sequence, { ...row, locations: { executed: locate(events, record) } });
    if (row.kind === 'acquired') { assert.ok(raw.has(row.sequence)); raw.get(row.sequence).locations.acquired = locate(events, record); }
  }
  const examples = [], details = basename(resultPath) + '.audit.jsonl';
  for await (const record of indexedArtifactLines(resultPath + '.audit.jsonl', files[details])) {
    const row = record.row; if (row.game !== 'FT09' || row.kind !== 'action') continue;
    const before = prior.get(row.sequence), event = raw.get(row.sequence), choice = row.decision.resolutionEvidence.choice;
    assert.ok(before && event?.locations.acquired);
    same(row.command, before.command, `${row.sequence}: exact reference command`);
    same(row.publicBefore, before.publicBefore, `${row.sequence}: exact reference public before state`);
    same(row.publicAfter, before.publicAfter, `${row.sequence}: exact reference public return`);
    same(row.publicBefore, event.before, `${row.sequence}: executed public before state retained`);
    same(row.publicAfter, event.after, `${row.sequence}: executed public return retained`);
    same(choice, event.decision.resolutionEvidence.choice, `${row.sequence}: choice retained before command`);
    const cChoice = before.decision.resolutionEvidence.choice;
    same(omitDiagnosticCount(choice), omitDiagnosticCount(cChoice), `${row.sequence}: selection facts unchanged apart from explanatory progress counts`);
    assert.equal(choiceClauseShapeSha256(choice.clause), choiceClauseShapeSha256(cChoice.clause));
    if (row.sequence >= 46 && row.sequence <= 61) {
      assert.equal(choice.facts.binary.mismatchesBefore, 63 - row.sequence);
      assert.equal(choice.facts.binary.mismatchesAfter, 62 - row.sequence);
    } else same(choice, cChoice, `${row.sequence}: the original choice is unchanged outside the corrected prefix`);
    const recomposed = fieldChoiceRationale({ ...choice.facts, evidence: choice.evidence });
    same(choice.clause, recomposed.clause, `${row.sequence}: reason composed from captured pre-command facts`);
    same(choice.expected, recomposed.expected, `${row.sequence}: expectation composed from captured pre-command facts`);
    same(row.summary.reasoning.expected, choice.expected, `${row.sequence}: no outcome substituted into the expectation`);
    for (const ref of [...choice.evidence, ...(choice.continuation ? [choice.continuation.observationRef] : [])])
      assert.ok(event.knownEvidence.includes(ref), `${row.sequence}: cited observation was retained before execution`);
    const phrases = { reason: row.audit.why,
      expectation: resolutionSentence(row.summary.reasoning.expected, row.publicBefore.palette, choice),
      result: resolutionSentence(row.summary.reasoning.finding, row.publicBefore.palette, choice) };
    if (row.level === 6) {
      const reviewed = historical.examples.find(example => example.sequence === row.sequence);
      same(phrases, reviewed.phrases, `${row.sequence}: all three independently reviewed L6 phrases preserved`);
    }
    examples.push({ game: row.game, sequence: row.sequence, level: row.level, command: row.command, choice,
      expectedClause: row.summary.reasoning.expected, resultClause: row.summary.reasoning.finding, phrases,
      palette: row.publicBefore.palette, locations: { detail: locate(details, record), ...event.locations },
      verified: { exactReferenceCommandAndReturn: true, capturedBeforeCommand: true, factsComposeReasonAndExpectation: true,
        chronologicalEvidence: true, acquiredPublicReturn: true,
        historicalThreeChannelReview: row.level === 6, correctedPrefixCounter: row.sequence >= 46 && row.sequence <= 61 } });
  }
  assert.equal(examples.length, 75);
  const packet = { schema: 'sic.ft09-source-replay-review.v1', sourceSha: result.sourceSha, sourceDirty: false,
    sourceTreeFingerprint: result.sourceTreeFingerprint, historicalSourceSha: historical.sourceSha,
    scope: 'All 75 commands and public returns unchanged. L6 three-channel review transferred only after exact frozen replay verification. Other variants require their own semantic review.',
    sourceFingerprints, files, replay: { startLevel: 1, workers: 1, mode: 'sic', actions: 75, levels: 6, trace: result.trace, counts: historical.replay.counts },
    anchorReview: { ...historical.anchorReview, historicalSourceSha: historical.sourceSha,
      origin: 'Induction on the public board before action 1, reused by later levels; not a new measurement at action 63.' },
    examples };
  writeFileSync(outputPath, JSON.stringify(packet, null, 2) + '\n');
  return { sourceSha: result.sourceSha, sourceDirty: false, actions: 75, levels: 6,
    unchangedPublicTrajectory: true, correctedProgressCounters: 16, historicalL6ReviewedActions: 13, output: outputPath };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [result, cLot, output] = process.argv.slice(2);
  if (!result || !cLot || !output) throw new Error('Expected frozen result JSONL, C lot and output JSON.');
  console.log(JSON.stringify(await verifyFt09SourceReplay(resolve(result), resolve(cLot), resolve(output)), null, 2));
}
