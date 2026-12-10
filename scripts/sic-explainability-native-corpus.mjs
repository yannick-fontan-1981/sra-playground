/** Bind native wording to explicitly named source proofs and replay receipts.
 * node scripts/sic-explainability-native-corpus.mjs FROZEN_ROOT NATIVE_MANIFEST_JSON OUT_GZ
 * Manifest: { candidate, sourceScope, games: [{ code, proof, receipt }] }.
 * Paths are relative to the manifest file; no game or previous run is inferred.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { buildGameQualityCorpus } from './sic-explainability-rating.mjs';

const [rootArg, manifestArg, outputArg] = process.argv.slice(2);
if (!rootArg || !manifestArg || !outputArg) throw new Error('Expected FROZEN_ROOT NATIVE_MANIFEST_JSON OUT_GZ');
const root = resolve(rootArg), manifestPath = resolve(manifestArg), manifestBytes = readFileSync(manifestPath);
const manifest = JSON.parse(manifestBytes), manifestRoot = dirname(manifestPath);
assert.match(manifest.candidate, /^[A-Z][A-Z0-9-]*$/);
assert.ok(Array.isArray(manifest.games) && manifest.games.length > 0);
assert.equal(new Set(manifest.games.map(game => game.code)).size, manifest.games.length, 'One source proof per game');
const { choiceClauseShapeSha256 } = await import(pathToFileURL(join(root, 'scripts/sic-choice-rationale-review.mjs')));
const hash = value => createHash('sha256').update(Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const games = [], nativeProofs = [];
let sourceSha;
for (const document of manifest.games) {
  const code = document.code;
  assert.match(code, /^[A-Z0-9]+$/);
  const proofPath = resolve(manifestRoot, document.proof), encodedProof = readFileSync(proofPath);
  const proofBytes = proofPath.endsWith('.gz') ? gunzipSync(encodedProof) : encodedProof, proof = JSON.parse(proofBytes);
  const receiptPath = resolve(manifestRoot, document.receipt), receiptBytes = readFileSync(receiptPath), receipt = JSON.parse(receiptBytes);
  const relativeReceipt = relative(root, receiptPath), receiptDocument = relativeReceipt.startsWith('..') ? receiptPath : relativeReceipt;
  assert.equal(receipt.code, code);
  assert.equal(receipt.mode, 'sic'); assert.equal(receipt.parallelWorkers, 1);
  assert.equal(receipt.rationaleAudit.recoveryEvents ?? 0, 0, 'Recovery wording must be included explicitly before this action-only proof can form a complete corpus');
  assert.equal(proof.sourceDirty, false); assert.equal(receipt.sourceDirty, false);
  assert.equal(proof.sourceSha, receipt.sourceSha);
  assert.equal(receipt.rationaleAudit.qualified, 0, 'This corpus records frozen native wording before editorial admission; it does not infer displayed channel counts');
  assert.match(proof.sourceSha, /^[0-9a-f]{40}$/);
  assert.equal(proof.sourceTreeFingerprint, receipt.sourceTreeFingerprint);
  assert.ok(proof.sourceFingerprints?.length);
  for (const source of proof.sourceFingerprints) {
    assert.equal(hash(execFileSync('git', ['show', `${proof.sourceSha}:${source.path}`], { cwd: root })), source.sha256, `${code}: frozen producer ${source.path}`);
    assert.equal(hash(readFileSync(join(root, source.path))), source.sha256, `${code}: current interpreter must match its frozen producer`);
  }
  sourceSha ??= proof.sourceSha; assert.equal(proof.sourceSha, sourceSha);
  assert.equal(proof.examples.length, receipt.actions);
  nativeProofs.push({ game: code, sourceSha, receiptPath: receiptDocument, proofPath, proofSha256: hash(proofBytes), receiptSha256: hash(receiptBytes),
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
    index: { path: proofPath, sha256: hash(proofBytes) },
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
  corpus.historicalMigration.scope = `Frozen clean local ${manifest.candidate} replay before editorial admission; not the current UI registry and not a remote campaign aggregation.`;
  games.push(corpus);
}
const corpus = { schema: 'sic.explainability-quality-corpus.v1', candidate: manifest.candidate, sourceSha, runId: null,
  associatedCampaignRunId: manifest.associatedCampaignRunId ?? null,
  sourceScope: manifest.sourceScope ?? `${games.length} clean local native ${manifest.candidate} replays. Remote campaigns remain separate evidence.`,
  nativeManifestSha256: hash(manifestBytes),
  rubric: 'docs/diagnostics/sic-choice-rationale-109/explainability-rubric.md', nativeProofs, games };
writeFileSync(resolve(outputArg), gzipSync(JSON.stringify(corpus, null, 2) + '\n', { level: 9 }));
console.log(JSON.stringify({ sourceSha, games: games.map(game => ({ code: game.code, operations: game.operations,
  sourceVariants: game.observedVariants, decisive: game.dynamicDecisiveCoverage, sampleSha256: game.sampleSha256 })) }));
