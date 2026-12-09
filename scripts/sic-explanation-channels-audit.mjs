/** Requalify all retained operations against explicit independent channel reviews.
 * Frozen campaign verdicts and extraction files are never rewritten.
 * node scripts/sic-explanation-channels-audit.mjs EXTRACTED OUTPUT
 */
import assert from 'node:assert/strict';
import { createReadStream, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGunzip } from 'node:zlib';
import { createInterface } from 'node:readline';
import { compileReviewRegistry } from './build-sic-choice-rationale-registry.mjs';
import { auditChoice } from './sic-choice-rationale-audit.mjs';
import { artifactDigest } from './sic-choice-rationale-artifact.mjs';
import { choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { explanationPresentation, explanationClauseShapeSha256 } from '../src/sic/resolution-explanation-migration.ts';
import { controlHoldingClause } from '../src/sic/control-language-en.ts';
import { resultClauses, resolutionSentence } from '../src/sic/resolution-language-en.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const channels = ['reason', 'expectation', 'result'];
const statuses = ['composed_qualified', 'prewritten', 'absent'];
const digest = value => createHash('sha256').update(value).digest('hex');
const channelCounts = () => Object.fromEntries(channels.map(field => [field,
  Object.fromEntries([...statuses, 'structured_qualification_pending'].map(status => [status, 0]))]));

/** Each source review must match both the current projector and the actual frozen
 * producer. A new source review cannot retroactively qualify old recordings. */
export function registryAtFrozenSource(sourceSha, registry, cwd = root) {
  assert.match(sourceSha, /^[0-9a-f]{40}$/);
  const hashes = new Map(), excluded = [], criteria = {};
  for (const [criterion, entry] of Object.entries(registry.criteria)) {
    const variants = entry.variants.filter(variant => {
      const changed = variant.sourceFingerprints.filter(source => {
        if (!hashes.has(source.path)) {
          let hash = null;
          try { hash = digest(execFileSync('git', ['show', `${sourceSha}:${source.path}`], { cwd, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 32 * 1024 * 1024 })); }
          catch { /* An absent frozen source cannot be admitted. */ }
          hashes.set(source.path, hash);
        }
        return hashes.get(source.path) !== source.sha256;
      });
      if (changed.length) excluded.push({ criterion, variant: variant.id, reason: 'reviewed_source_differs_from_frozen_producer', files: changed.map(source => source.path) });
      return changed.length === 0;
    });
    if (variants.length) criteria[criterion] = { variants };
  }
  return { ...registry, criteria, sourceBinding: { sourceSha, excluded }, counts: { ...registry.counts,
    reviewedCriteria: Object.keys(criteria).length,
    reviewedVariants: Object.values(criteria).reduce((sum, entry) => sum + entry.variants.length, 0) } };
}

export function auditExplanationOperation(row, criteria, knownEvidence) {
  const choice = row.choice;
  const recovery = row.kind === 'recovery';
  const summary = row.summary ?? (recovery && choice ? { reasoning: { goal: choice.goal, why: choiceReasonClause(choice) } } : {});
  const audit = auditChoice({ step: summary, decision: { choice }, rawChoice: row.rawChoice,
    decisionRef: row.decisionRef, knownEvidence, palette: row.palette, reviewedCriteria: criteria,
    acquired: recovery ? Boolean(row.locations?.recovery) : row.acquired, projectionError: row.projectionError });
  // A withheld Why must not withhold independently reviewed Check/Observed.
  // Capture, chronology, acquisition and projection integrity remain common
  // gates; the editorial decision and wording of Why apply only to that field.
  const reasonOnlyProblems = new Set(['structured_choice_rationale_unavailable', 'missing_why',
    'plan_restatement', 'criterion_semantics_not_reviewed', 'source_clause_differs_from_rendered_why']);
  const sourceEligible = audit.reasons.every(reason => reasonOnlyProblems.has(reason)) ? criteria : {};
  const reasonClause = recovery && choice ? choiceReasonClause(choice) : summary.reasoning?.why;
  const expectedClause = recovery ? choice?.expected : summary.reasoning?.expected;
  const resultCandidates = recovery ? [row.resultClause]
    : summary.controlHoldingClaim ? [controlHoldingClause(summary.controlHoldingClaim), ...resultClauses(summary)] : resultClauses(summary);
  const describe = (field, clause, legacy) => {
    const eligible = field === 'reason' ? audit.qualified ? criteria : {} : sourceEligible;
    const presentation = explanationPresentation({ field, clause, legacy, choice, criteria: eligible, knownEvidence, palette: row.palette });
    const structured = resolutionSentence(clause, row.palette, choice);
    return { status: presentation.status, ...(presentation.variant ? { variant: presentation.variant } : {}),
      clauseShapeSha256: clause ? explanationClauseShapeSha256(clause) : null,
      structured_qualification_pending: Boolean(structured) && presentation.status !== 'composed_qualified',
      text: presentation.text };
  };
  const resultPresentations = resultCandidates.map(clause => describe('result', clause, recovery ? undefined : summary.result));
  const fields = {
    reason: describe('reason', reasonClause, recovery ? row.recoveryLegacy?.text : summary.rationale),
    expectation: describe('expectation', expectedClause, recovery ? undefined : summary.expected),
    result: resultPresentations.find(result => result.status === 'composed_qualified') ?? resultPresentations[0]
      ?? describe('result', undefined, recovery ? undefined : summary.result),
  };
  return { fields, audit };
}

export async function auditExplanationChannels(extracted, output) {
  const indexPath = join(extracted, 'all-games-index.json');
  const index = JSON.parse(readFileSync(indexPath, 'utf8'));
  const marker = JSON.parse(readFileSync(join(extracted, 'indexes-complete.json'), 'utf8'));
  assert.equal(marker.sourceSha, index.sourceSha);
  assert.equal(marker.complete, true, 'Complete frozen extraction is required');
  assert.deepEqual(await artifactDigest(indexPath), marker.members['all-games-index.json']);
  assert.equal(index.games, 109); assert.equal(index.lots, 26);
  const registry = registryAtFrozenSource(index.sourceSha, compileReviewRegistry(root));
  const totals = channelCounts(), perGame = {}, operations = [];
  let actions = 0, recoveries = 0;
  for (const [game, source] of Object.entries(index.perGame)) {
    const path = join(extracted, source.index.path);
    assert.deepEqual(await artifactDigest(path), { sha256: source.index.sha256, bytes: source.index.bytes }, `${game}: retained compact index digest`);
    const rows = [];
    for await (const line of createInterface({ input: createReadStream(path).pipe(createGunzip()), crlfDelay: Infinity })) {
      const row = JSON.parse(line); assert.equal(row.sourceSha, index.sourceSha); assert.equal(row.game, game); rows.push(row);
    }
    assert.equal(rows.length, source.actions + source.recoveries, `${game}: complete operation denominator`);
    // These references come only from executed, receipt-bound records. The audit
    // separately rejects evidence later than the current choice or another session.
    const knownEvidence = new Set(rows.flatMap(row => [row.choice?.capturedAt?.observationRef,
      ...row.knownCitedEvidence ?? [], row.acquired ? row.summary?.reasoning?.evidenceRef : null].filter(Boolean)));
    const gameCounts = channelCounts(); let gameActions = 0, gameRecoveries = 0, allThreeQualified = 0;
    for (const row of rows) {
      const { fields, audit } = auditExplanationOperation(row, registry.criteria, knownEvidence);
      if (row.kind === 'action') { actions++; gameActions++; } else { recoveries++; gameRecoveries++; }
      for (const field of channels) {
        const value = fields[field];
        totals[field][value.status]++; gameCounts[field][value.status]++;
        totals[field].structured_qualification_pending += Number(value.structured_qualification_pending);
        gameCounts[field].structured_qualification_pending += Number(value.structured_qualification_pending);
      }
      allThreeQualified += Number(channels.every(field => fields[field].status === 'composed_qualified'));
      operations.push({ game, kind: row.kind, operation: row.operation, level: row.level, sequence: row.sequence,
        criterion: row.criterion, decisionRef: row.decisionRef, locations: row.locations,
        auditReasons: audit.reasons, fields });
    }
    assert.equal(gameActions, source.actions); assert.equal(gameRecoveries, source.recoveries);
    perGame[game] = { actions: gameActions, recoveries: gameRecoveries, channels: gameCounts, allThreeQualified,
      operations: rows.length, index: source.index };
  }
  assert.equal(actions, index.counts.actions); assert.equal(recoveries, index.counts.recoveries);
  for (const field of channels) assert.equal(statuses.reduce((sum, status) => sum + totals[field][status], 0), actions + recoveries);
  mkdirSync(output, { recursive: true });
  const registryPath = join(output, 'explanation-channels-registry.json');
  const proofPath = join(output, 'explanation-channels-proof-index.json');
  const declarationPath = join(output, 'explanation-channels-review.json');
  const proof = { schema: 'sic.explanation-channels-proof-index.v1', sourceSha: index.sourceSha, runId: index.runId,
    counts: { actions, recoveries, operations: actions + recoveries }, channels: totals, perGame, operations,
    qualificationBasis: 'Independent exact source/counterexample reviews, frozen-source fingerprints, retained chronological evidence and each channel clause. Frozen campaign verdicts remain unchanged.',
    extractionIndex: await artifactDigest(indexPath), instrumentation: await artifactDigest(fileURLToPath(import.meta.url)) };
  writeFileSync(registryPath, JSON.stringify(registry, null, 2) + '\n');
  writeFileSync(proofPath, JSON.stringify(proof, null, 2) + '\n');
  const declaration = { schema: 'sic.explanation-channels-review.v1', sourceSha: index.sourceSha,
    actions, recoveries, operations: actions + recoveries, channels: totals,
    proofIndexSha256: (await artifactDigest(proofPath)).sha256, registrySha256: (await artifactDigest(registryPath)).sha256 };
  writeFileSync(declarationPath, JSON.stringify(declaration, null, 2) + '\n');
  return { ...declaration, games: Object.keys(perGame).length, excludedSourceVariants: registry.sourceBinding.excluded.length,
    allThreeQualified: Object.values(perGame).reduce((sum, game) => sum + game.allThreeQualified, 0) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [extracted, output] = process.argv.slice(2);
  if (!extracted || !output) throw new Error('Expected completed extraction and separate output directory.');
  console.log(JSON.stringify(await auditExplanationChannels(resolve(extracted), resolve(output)), null, 2));
}
