/** Bind all wording of the two reviewed native E games to their source proofs.
 * node scripts/sic-explainability-native-corpus.mjs FROZEN_ROOT NATIVE_ROOT OUT_GZ
 * NATIVE_ROOT contains local-ft09/editorial and local-spor/editorial.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { buildGameQualityCorpus } from './sic-explainability-rating.mjs';

const [rootArg, nativeArg, outputArg] = process.argv.slice(2);
if (!rootArg || !nativeArg || !outputArg) throw new Error('Expected FROZEN_ROOT NATIVE_ROOT OUT_GZ');
const root = resolve(rootArg), native = resolve(nativeArg);
const { choiceClauseShapeSha256 } = await import(pathToFileURL(join(root, 'scripts/sic-choice-rationale-review.mjs')));
const hash = value => createHash('sha256').update(Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const games = [], nativeProofs = [];
let sourceSha;
for (const code of ['FT09', 'SPOR']) {
  const directory = join(native, 'local-' + code.toLowerCase());
  const proofPath = join(directory, 'editorial/source-proof.json'), proofBytes = readFileSync(proofPath), proof = JSON.parse(proofBytes);
  const receiptPath = join(directory, 'result.jsonl'), receiptBytes = readFileSync(receiptPath), receipt = JSON.parse(receiptBytes);
  assert.equal(proof.sourceDirty, false); assert.equal(receipt.sourceDirty, false);
  assert.equal(proof.sourceSha, receipt.sourceSha);
  assert.equal(receipt.rationaleAudit.qualified, 0, 'This corpus records the frozen pre-admission E replay only');
  sourceSha ??= proof.sourceSha; assert.equal(proof.sourceSha, sourceSha);
  assert.equal(proof.examples.length, receipt.actions);
  nativeProofs.push({ game: code, sourceSha, proofSha256: hash(proofBytes), receiptSha256: hash(receiptBytes),
    sourceTreeFingerprint: proof.sourceTreeFingerprint, sourceFingerprints: proof.sourceFingerprints,
    files: proof.files, baseline: proof.baseline, replay: proof.replay, ...(proof.induction ? { induction: proof.induction } : {}) });
  const rows = proof.examples.map(example => ({ game: code, sourceSha, level: example.level, sequence: example.sequence,
    kind: 'action', command: example.command, criterion: example.choice.criterion,
    clauseShapeSha256: choiceClauseShapeSha256(example.choice.clause), choice: example.choice,
    knownCitedEvidence: example.choice.evidence, acquired: Boolean(example.locations.acquired),
    decisionRef: example.choice.capturedAt.observationRef,
    summary: { check: { matched: example.receipt?.nativeCheck?.matched,
      experimentVerdict: example.receipt?.resolutionFinding?.verdict } },
    audit: { qualified: false }, locations: example.locations,
    fields: Object.fromEntries(['reason', 'expectation', 'result'].map(name => [name, {
      structured: example.phrases[name], legacy: example.legacy[name],
      category: example.legacy[name] ? 'prewritten' : 'absent',
    }])),
    receipt: example.receipt, publicBeforeSha256: example.publicBeforeSha256, publicAfterSha256: example.publicAfterSha256,
    sourceMachineChecks: example.machineChecks,
  }));
  const indexed = { actions: receipt.actions, recoveries: 0, campaignQualifiedReasons: 0,
    index: { path: `local-${code.toLowerCase()}/editorial/source-proof.json`, sha256: hash(proofBytes) },
    fields: Object.fromEntries(['reason', 'expectation', 'result'].map(name => [name, {
      composed_qualified: 0, prewritten: rows.filter(row => row.fields[name].legacy).length,
      absent: rows.filter(row => !row.fields[name].legacy).length,
      structured_qualification_pending: rows.filter(row => row.fields[name].structured).length,
    }])) };
  const game = { code, target: receipt.target, candidate: { officialLevelsCompleted: receipt.levels,
    levels: receipt.levelStats.map(level => ({ level: level.level, status: level.won ? 'won' : 'incomplete' })) } };
  const corpus = buildGameQualityCorpus(game, rows, indexed);
  const samples = rows.map(row => ({ id: `${code}:L${row.level}:action:${row.sequence}`, game: code,
    level: row.level, sequence: row.sequence, kind: 'action', command: row.command, criterion: row.criterion,
    variant: `${row.criterion}:${row.clauseShapeSha256}`, selection: ['entire_native_trajectory'],
    texts: Object.fromEntries(['reason', 'expectation', 'result'].map(name => [name, row.fields[name].structured])),
    displayCategories: Object.fromEntries(['reason', 'expectation', 'result'].map(name => [name, row.fields[name].category])),
    decisionRef: row.decisionRef, knownCitedEvidence: row.knownCitedEvidence, facts: row.choice.facts,
    audit: row.audit, locations: row.locations, receipt: row.receipt,
    publicBeforeSha256: row.publicBeforeSha256, publicAfterSha256: row.publicAfterSha256,
    sourceMachineChecks: row.sourceMachineChecks, legacyExcludedFromQualityScore: true,
  }));
  corpus.samples = samples; corpus.sampleCount = samples.length; corpus.sampledVariants = corpus.observedVariants;
  corpus.sampleSha256 = hash(samples);
  corpus.historicalMigration.scope = 'Frozen clean local E replay before editorial admission; not the current UI registry and not the remote campaign aggregation.';
  games.push(corpus);
}
const corpus = { schema: 'sic.explainability-quality-corpus.v1', sourceSha, runId: null,
  associatedCampaignRunId: 48378843208,
  sourceScope: 'Two clean local native E replays. The remote campaign is separate evidence; no local receipt is relabelled as a campaign result.',
  rubric: 'docs/diagnostics/sic-choice-rationale-109/explainability-rubric.md', nativeProofs, games };
writeFileSync(resolve(outputArg), gzipSync(JSON.stringify(corpus, null, 2) + '\n', { level: 9 }));
console.log(JSON.stringify({ sourceSha, games: games.map(game => ({ code: game.code, operations: game.operations,
  sourceVariants: game.observedVariants, decisive: game.dynamicDecisiveCoverage, sampleSha256: game.sampleSha256 })) }));
