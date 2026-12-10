/** Bind the already reviewed FT09 L6 branches to their frozen public campaign.
 * This checks the retained source/counterexample review; it never invents one.
 * Usage: node scripts/verify-sic-ft09-frozen-review.mjs LOT_DIRECTORY REPORT_JSON OUTPUT_JSON
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { indexedArtifactLines } from './sic-choice-rationale-campaign-extract.mjs';
import { choiceClauseShapeSha256, matchesReviewedFacts } from './sic-choice-rationale-review.mjs';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { extractFields, induceFields } from '../src/logos-engine/v6-field-constraints.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';

const sha256 = value => createHash('sha256').update(value).digest('hex');
const same = (a, b, message) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), message);
const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'docs/diagnostics/sic-choice-rationale-109';

export async function verifyFrozenFt09Review(lotDirectory, campaignReportPath, outputPath) {
  const receipt = JSON.parse(readFileSync(join(lotDirectory, 'receipt.json'), 'utf8'));
  const sourceSha = receipt.candidateSha;
  assert.match(sourceSha, /^[0-9a-f]{40}$/);
  assert.equal(receipt.sides.candidate.sourceSha, sourceSha);
  assert.equal(receipt.sides.candidate.exitCode, 0);
  const campaign = JSON.parse(readFileSync(campaignReportPath, 'utf8'));
  assert.equal(campaign.sourceSha, sourceSha);
  const result = campaign.games.find(game => game.code === 'FT09');
  assert.equal(result.candidate.actions, 75);
  assert.equal(result.candidate.officialLevelsCompleted, 6);
  assert.equal(result.comparison.trajectoryUnchanged, true);
  assert.match(result.comparison.eventTraceAfter, /^[0-9a-f]{64}$/);
  assert.equal(result.comparison.eventTraceAfter, result.comparison.eventTraceBefore);
  same(result.candidate.levels.map(level => [level.level, level.status, level.actions, level.prefixHash]),
    result.baseline.levels.map(level => [level.level, level.status, level.actions, level.prefixHash]), 'All six reference prefixes');
  const prepared = JSON.parse(readFileSync(join(root, directory, 'ft09-local-acceptance.json'), 'utf8'));
  const catalogue = JSON.parse(readFileSync(join(root, directory, 'review-ft09-candidate-c.json'), 'utf8'));
  for (const source of catalogue.sourceFingerprints) {
    const bytes = execFileSync('git', ['show', `${sourceSha}:${source.path}`], { cwd: root });
    assert.equal(sha256(bytes), source.sha256, `${source.path}: frozen source equals reviewed source`);
    assert.equal(sha256(readFileSync(join(root, source.path))), source.sha256, `${source.path}: current source equals reviewed source`);
  }
  const chronological = new Map();
  const location = (member, row) => ({ artifact: `choice-rationale-lot-${receipt.label}-${sourceSha}-attempt-${receipt.attempt}`,
    member, offset: row.offset, bytes: row.bytes, sha256: row.sha256 });
  const events = 'candidate.jsonl.audit-events.jsonl';
  for await (const record of indexedArtifactLines(join(lotDirectory, events), receipt.sides.candidate.files[events])) {
    const row = record.row;
    if (row.game !== 'FT09') continue;
    if (row.kind === 'executed') chronological.set(row.sequence, { executed: location(events, record),
      choice: row.decision?.resolutionEvidence?.choice, knownEvidence: row.knownEvidence, before: row.before, after: row.after });
    if (row.kind === 'acquired') chronological.get(row.sequence).acquired = location(events, record);
  }
  const examples = [], details = 'candidate.jsonl.audit.jsonl';
  for await (const record of indexedArtifactLines(join(lotDirectory, details), receipt.sides.candidate.files[details])) {
    const row = record.row;
    if (row.game !== 'FT09' || row.kind !== 'action' || row.level !== 6) continue;
    const choice = row.decision.resolutionEvidence.choice, raw = chronological.get(row.sequence);
    const local = prepared.examples.find(example => example.sequence === row.sequence);
    assert.ok(local && raw?.acquired, `${row.sequence}: reviewed local sample and acquired public return`);
    same(choice, raw.choice, `${row.sequence}: pre-command choice preserved`);
    same(choice, local.choice, `${row.sequence}: reviewed source facts and clauses preserved`);
    same(row.command, local.command, `${row.sequence}: reviewed command preserved`);
    same(row.publicBefore, raw.before, `${row.sequence}: captured public before state`);
    same(row.publicAfter, raw.after, `${row.sequence}: captured public after state`);
    const phrases = { reason: row.audit.why,
      expectation: resolutionSentence(row.summary.reasoning.expected, row.publicBefore.palette, choice),
      result: resolutionSentence(row.summary.reasoning.finding, row.publicBefore.palette, choice) };
    same(phrases, { reason: local.why, expectation: local.expected, result: local.result }, `${row.sequence}: three independently read phrases`);
    same(row.audit.reasons.filter(reason => reason !== 'criterion_semantics_not_reviewed'), [], `${row.sequence}: chronology and source gates`);
    const entry = catalogue.entries.find(entry => entry.criterion === choice.criterion);
    const variant = entry.variants.find(variant => variant.observedLocalActions.includes(row.sequence));
    assert.equal(variant.sourceAndCounterexampleReviewed, true);
    assert.ok(matchesReviewedFacts(choice.facts, variant.match), `${row.sequence}: exact reviewed factual guard`);
    assert.equal(choiceClauseShapeSha256(choice.clause), variant.clauseShapeSha256);
    assert.equal(choiceClauseShapeSha256(choice.expected), variant.expectedReview.clauseShapeSha256);
    assert.equal(choiceClauseShapeSha256(row.summary.reasoning.finding), variant.resultReview.clauseShapeSha256);
    for (const ref of [...choice.evidence, ...(choice.continuation ? [choice.continuation.observationRef] : [])])
      assert.ok(raw.knownEvidence.includes(ref), `${row.sequence}: cited observation retained before command`);
    examples.push({ game: 'FT09', level: 6, sequence: row.sequence, sourceSha, sourceDirty: false,
      variant: variant.id, command: row.command, choice, phrases,
      expectedClause: row.summary.reasoning.expected, resultClause: row.summary.reasoning.finding,
      evidenceRef: row.summary.reasoning.evidenceRef, evidence: row.summary.evidence,
      locations: { detail: location(details, record), executed: raw.executed, acquired: raw.acquired },
      verified: { reviewedFacts: true, reviewedThreeChannelPhrases: true, exactClauseShapes: true,
        precommandChoice: true, acquiredPublicReturn: true, chronologicalEvidence: true } });
  }
  assert.equal(examples.length, 13);
  const first = chronological.get(1), firstRows = first.before.frame;
  const firstObservation = await measureNativeObservation({ frame_rows: firstRows, frame_hash: await publicFrameHash(firstRows),
    level: first.before.level, levels_completed: first.before.levelsCompleted, state: first.before.state,
    palette: first.before.palette, available_action_refs: first.before.availableActionIds.map(id => `ACTION${id}`) }, 1, 'ft09-anchor-source-review');
  const fitted = induceFields(extractFields(firstObservation, firstRows));
  assert.equal(fitted.length, 1, 'First observed field has one best measured alignment');
  const alignment = first.choice.facts.alignment;
  same(fitted[0].rule, { shape: alignment.shape, anchor: alignment.anchor, orientation: alignment.orientation, roles: alignment.roles },
    'Reviewed induction chooses the alignment actually consumed before action 1');
  const packet = { schema: 'sic.ft09-frozen-review.v1', sourceSha, runId: Number(receipt.runId), attempt: receipt.attempt,
    baselineSha: receipt.baselineSha, scope: 'Nine independently reviewed L6 variants; 13 actions; reason, expectation and result separately.',
    historicalCampaignVerdictUnchanged: true, sourceFingerprints: catalogue.sourceFingerprints,
    anchorReview: { source: first.executed, observationRef: first.choice.capturedAt.observationRef,
      selectedRule: fitted[0].rule, fit: fitted[0].fit,
      method: 'Recompute induceFields on the retained public board before action 1; every candidate anchor and orientation is considered. Each pattern is predicted using the remaining patterns.',
      qualificationScope: 'This establishes why the initial alignment is preferred. It does not make the grouped click effect known before action 63.' },
    receipt: { sha256: sha256(readFileSync(join(lotDirectory, 'receipt.json'))), files: receipt.sides.candidate.files },
    replay: { startLevel: 1, workers: 1, mode: 'sic', actions: 75, levels: 6,
      counts: result.candidate.levels.map(level => ({ level: level.level, actions: level.actions, prefixHash: level.prefixHash })),
      unchangedReferenceCommandsAndReturns: true, eventTrace: result.comparison.eventTraceAfter },
    counterexamples: prepared.counterexamples, examples };
  writeFileSync(outputPath, JSON.stringify(packet, null, 2) + '\n');
  return { sourceSha, actions: examples.length, variants: new Set(examples.map(example => example.variant)).size,
    channels: ['reason', 'expectation', 'result'], output: outputPath };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [lot, report, output] = process.argv.slice(2);
  if (!lot || !report || !output) throw new Error('Expected lot directory, final campaign report and output file.');
  console.log(JSON.stringify(await verifyFrozenFt09Review(resolve(lot), resolve(report), resolve(output)), null, 2));
}
