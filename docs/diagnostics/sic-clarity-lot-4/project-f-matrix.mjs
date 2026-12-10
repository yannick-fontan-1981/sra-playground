/**
 * Read-only projection of two immutable F archives. This does not import an
 * agent, a game engine, or any replay entry point. Rendering uses the original
 * F clauses and the F renderer; original journal line bytes remain in artifacts.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { appendFileSync, createWriteStream, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { gzipSync } from 'node:zlib';

const [requestPath, sourceDirectory, outputDirectory] = process.argv.slice(2);
assert.ok(requestPath && sourceDirectory && outputDirectory, 'request, frozen F directory, and output required');
const request = JSON.parse(readFileSync(requestPath, 'utf8'));
const F = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4';
const repo = 'yannick-fontan-1981/sra-playground';
assert.equal(process.env.GITHUB_REPOSITORY, repo);
assert.equal(request.sourceSha, F);
assert.equal(request.runId, 48395000648);
assert.deepEqual(request.games.map(g => g.game), ['AS66', 'LS19']);
assert.deepEqual(request.games.map(g => g.artifactId), [16333265704, 16333041245]);
assert.deepEqual(request.games[0].sequences, [1,13,14,15,16,32,33,34,35,36,...Array.from({ length: 15 }, (_, i) => 147 + i)]);
assert.deepEqual(request.games[1].sequences, [1,2,3,4,5,...Array.from({ length: 54 }, (_, i) => 279 + i)]);
const frozen = resolve(sourceDirectory), output = resolve(outputDirectory);
assert.equal(execFileSync('git', ['-C', frozen, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), F);
const projectionSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const { artifactBytes, artifactJson, artifactDigest } = await import(pathToFileURL(join(frozen, 'scripts/sic-choice-rationale-artifact.mjs')));
const { resolutionSentence, resultClauses } = await import(pathToFileURL(join(frozen, 'src/sic/resolution-language-en.ts')));
const digest = data => createHash('sha256').update(data).digest('hex');
const json = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
mkdirSync(output, { recursive: true });
const downloads = resolve(process.env.RUNNER_TEMP, 'sic-lot-4-f-matrix-archives');
mkdirSync(downloads, { recursive: true });
const receipt = {
  schema: 'sic.clarity-lot-4.f-matrix-projection-receipt.v1',
  sourceSha: F, sourceRunId: request.runId, projectionSha,
  projectionRunId: process.env.GITHUB_RUN_ID, replayed: false,
  renderedFromFrozenSource: true, archiveEvidenceRegenerated: false,
  startedAt: new Date().toISOString(), archives: [], games: [],
  editorialJudgments: 0, qualification: 'Read-only source extraction. No new native result, editorial admission, or rating.'
};
const save = () => json(join(output, 'projection-receipt.json'), receipt);
save(); json(join(output, 'request.json'), request);
const token = process.env.GITHUB_TOKEN;
assert.ok(token, 'GITHUB_TOKEN is required for the two authorized artifact reads');
const headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
async function apiJson(url) {
  const response = await fetch(url, { headers });
  assert.ok(response.ok, 'GitHub metadata request failed with status ' + response.status);
  return response.json();
}
/** The buffer includes the original newline, so offsets and hashes are byte exact. */
async function* rawLines(archivePath, member) {
  let pending = Buffer.alloc(0), offset = 0;
  for await (const chunk of artifactBytes(join(archivePath, member))) {
    pending = Buffer.concat([pending, chunk]);
    let newline;
    while ((newline = pending.indexOf(10)) >= 0) {
      const bytes = pending.subarray(0, newline + 1);
      yield { bytes, offset, value: JSON.parse(bytes.toString('utf8')) };
      offset += bytes.length; pending = pending.subarray(newline + 1);
    }
  }
  assert.equal(pending.length, 0, member + ': expected the original terminated JSONL records');
}
for (const spec of request.games) {
  const base = 'https://api.github.com/repos/' + repo + '/actions/artifacts/' + spec.artifactId;
  const metadata = await apiJson(base);
  assert.equal(metadata.id, spec.artifactId);
  assert.equal(metadata.name, spec.artifactName);
  assert.equal(metadata.expired, false);
  assert.equal(metadata.workflow_run.id, request.runId);
  assert.equal(metadata.workflow_run.head_sha, F);
  assert.equal(metadata.size_in_bytes, spec.artifactBytes);
  assert.equal(metadata.digest, 'sha256:' + spec.artifactSha256);
  const archive = join(downloads, spec.artifactName + '.zip');
  const response = await fetch(base + '/zip', { headers });
  assert.ok(response.ok && response.body, 'Pinned artifact download failed with status ' + response.status);
  await pipeline(Readable.fromWeb(response.body), createWriteStream(archive));
  const acquired = await artifactDigest(archive);
  assert.equal(acquired.bytes, spec.artifactBytes);
  assert.equal(acquired.sha256, spec.artifactSha256);
  const lotReceipt = await artifactJson(join(archive, 'receipt.json'));
  assert.equal(lotReceipt.candidateSha, F);
  assert.equal(String(lotReceipt.runId), String(request.runId));
  assert.equal(lotReceipt.sides.candidate.sourceSha, F);
  assert.equal(lotReceipt.sides.candidate.exitCode, 0);
  const acquisition = { game: spec.game, id: metadata.id, name: metadata.name, ...acquired,
    sourceRunId: request.runId, sourceSha: F, lotReceipt };
  receipt.archives.push(acquisition); save();
  const nativeRows = [];
  for await (const line of rawLines(archive, 'candidate.jsonl')) if ((line.value.code ?? line.value.game) === spec.game) nativeRows.push(line.value);
  assert.equal(nativeRows.length, 1);
  const native = nativeRows[0];
  assert.equal(native.sourceSha, F);
  assert.equal(native.startLevel, 1);
  assert.equal(native.actions, spec.totalActions);
  assert.equal(native.levels, spec.levels);
  const selected = new Set(spec.sequences), rows = new Map(), levelFirst = new Map();
  const location = (member, line) => ({
    artifactId: metadata.id, artifact: metadata.name, artifactSha256: acquired.sha256,
    member, offset: line.offset, bytes: line.bytes.length, sha256: digest(line.bytes)
  });
  let allActions = 0;
  for await (const line of rawLines(archive, 'candidate.jsonl.audit.jsonl')) {
    const row = line.value;
    if ((row.game ?? row.code) !== spec.game || row.kind !== 'action') continue;
    assert.equal(row.sourceSha, F);
    allActions++;
    if (!levelFirst.has(row.level)) levelFirst.set(row.level, row.sequence);
    if (!selected.has(row.sequence)) continue;
    assert.ok(!rows.has(row.sequence), spec.game + ': duplicate selected detail');
    assert.ok(row.summary, 'Native detail must contain its original summary');
    const choice = row.decision?.resolutionEvidence?.choice ?? row.decision?.choice ?? row.rawChoice ?? null;
    const summary = row.summary, palette = row.publicBefore?.palette ?? [];
    const clauses = { reason: summary.reasoning?.why ?? null, expectation: summary.reasoning?.expected ?? null,
      result: resultClauses(summary) };
    const render = clause => clause ? resolutionSentence(clause, palette, choice) ?? null : null;
    const legacy = { reason: summary.rationale ?? null, expectation: summary.expected ?? null, result: summary.result ?? null };
    const composed = { reason: render(clauses.reason), expectation: render(clauses.expectation),
      result: [...new Set(clauses.result.map(render).filter(Boolean))].join(' ') || null };
    const projection = {
      game: spec.game, sourceSha: F, sourceRunId: request.runId,
      level: row.level, sequence: row.sequence,
      localAction: row.sequence - levelFirst.get(row.level) + 1,
      command: row.command, family: row.family, strategy: row.strategy, criterion: choice?.criterion ?? null,
      legacy, composed, choice, rawChoice: row.rawChoice ?? null, clauses,
      facts: choice?.facts ?? null, evidence: choice?.evidence ?? [],
      audit: row.audit, decisionRef: row.decisionRef, receipt: row.receipt,
      projectionError: row.projectionError ?? null, palette,
      locations: { detail: location('candidate.jsonl.audit.jsonl', line) },
      fieldHashes: Object.fromEntries(['reason','expectation','result'].map(field => [field, {
        legacy: legacy[field] == null ? null : digest(legacy[field]),
        composed: composed[field] == null ? null : digest(composed[field])
      }])),
      beforeSha256: digest(JSON.stringify(row.publicBefore)),
      afterSha256: digest(JSON.stringify(row.publicAfter)),
      publicCommandSha256: digest(JSON.stringify(row.command)),
      sourceChoiceSha256: digest(JSON.stringify(choice)),
      publicBefore: row.publicBefore, publicAfter: row.publicAfter
    };
    rows.set(row.sequence, projection);
    appendFileSync(join(output, spec.game + '-original-detail.jsonl'), line.bytes);
  }
  assert.equal(allActions, spec.totalActions);
  assert.deepEqual([...rows.keys()], spec.sequences, 'Exact selected action order');
  for await (const line of rawLines(archive, 'candidate.jsonl.audit-events.jsonl')) {
    const row = line.value;
    if ((row.game ?? row.code) !== spec.game || !selected.has(row.sequence)) continue;
    if (row.kind !== 'executed' && row.kind !== 'acquired') continue;
    assert.equal(row.sourceSha, F);
    const projection = rows.get(row.sequence);
    assert.ok(!projection.locations[row.kind], 'Unique selected ' + row.kind);
    projection.locations[row.kind] = location('candidate.jsonl.audit-events.jsonl', line);
    if (row.kind === 'executed') {
      assert.equal(JSON.stringify(row.before), JSON.stringify(projection.publicBefore));
      assert.equal(JSON.stringify(row.after), JSON.stringify(projection.publicAfter));
      assert.equal(JSON.stringify(row.command), JSON.stringify(projection.command));
      assert.equal(row.decisionRef, projection.decisionRef);
      projection.knownEvidence = row.knownEvidence ?? [];
      projection.knownCitedEvidence = projection.evidence.filter(ref => projection.knownEvidence.includes(ref));
    } else {
      assert.equal(JSON.stringify(row.receipt), JSON.stringify(projection.receipt));
      projection.acquiredState = row.acquiredState;
    }
    appendFileSync(join(output, spec.game + '-original-events.jsonl'), line.bytes);
  }
  for (const member of ['candidate.jsonl', 'candidate.jsonl.audit.jsonl', 'candidate.jsonl.audit-events.jsonl']) {
    const measured = await artifactDigest(join(archive, member)), expected = lotReceipt.sides.candidate.files[member];
    assert.equal(measured.sha256, expected.sha256, member + ': original receipt hash');
    assert.equal(measured.bytes, expected.bytes, member + ': original receipt byte length');
  }
  for (const projection of rows.values()) {
    assert.ok(projection.locations.executed && projection.locations.acquired);
    // The artifact retains every original fact, certificate, receipt and board.
    // Bound the log to the exact text and immediate causal facts needed for review.
    // Large route/model objects remain traceable by original detail offset and hash.
    const omitted = new Set(['model', 'route']);
    const facts = projection.facts ? Object.fromEntries(Object.entries(projection.facts).filter(([key]) => !omitted.has(key))) : null;
    const factsOmittedFromLog = projection.facts ? Object.fromEntries(Object.entries(projection.facts)
      .filter(([key]) => omitted.has(key)).map(([key, value]) => [key, { sha256: digest(JSON.stringify(value)),
        source: 'Untouched full choice facts in the F detail record and this projection artifact.' }])) : {};
    const compact = {
      game: projection.game, sourceSha: projection.sourceSha, sourceRunId: projection.sourceRunId,
      level: projection.level, sequence: projection.sequence, localAction: projection.localAction,
      command: projection.command, family: projection.family, strategy: projection.strategy, criterion: projection.criterion,
      legacy: projection.legacy, composed: projection.composed,
      facts, factsOmittedFromLog, evidence: projection.evidence,
      capturedAt: projection.choice?.capturedAt ?? null, knownCitedEvidence: projection.knownCitedEvidence,
      decisionRef: projection.decisionRef, acquiredStateSha256: projection.acquiredState === undefined ? null : digest(JSON.stringify(projection.acquiredState)),
      nativeCheck: projection.receipt?.nativeCheck ?? null,
      locations: projection.locations, fieldHashes: projection.fieldHashes,
      beforeSha256: projection.beforeSha256, afterSha256: projection.afterSha256,
      publicCommandSha256: projection.publicCommandSha256, sourceChoiceSha256: projection.sourceChoiceSha256,
      projectionError: projection.projectionError
    };
    console.log('SIC_REVIEW_ROW ' + JSON.stringify(compact));
  }
  const data = {
    schema: 'sic.clarity-lot-4.f-field-review-source.v1', sourceSha: F, sourceRunId: request.runId,
    projectionSha, replayed: false, game: spec.game, sequences: spec.sequences,
    levelFirstSequences: Object.fromEntries(levelFirst), nativeReceipt: native, acquisition,
    rows: [...rows.values()]
  };
  const serialized = JSON.stringify(data, null, 2) + '\n';
  writeFileSync(join(output, spec.game + '-review-source.json'), serialized);
  writeFileSync(join(output, spec.game + '-review-source.json.gz'), gzipSync(serialized, { level: 9 }));
  receipt.games.push({ game: spec.game, nativeActions: spec.totalActions, nativeLevels: spec.levels,
    actionsExtracted: rows.size, sequences: spec.sequences, levelFirstSequences: Object.fromEntries(levelFirst),
    sourceJsonSha256: digest(serialized), independentFieldJudgmentsRequired: rows.size * 3 });
  save();
}
assert.equal(receipt.games.reduce((n, game) => n + game.actionsExtracted, 0), 84);
receipt.finishedAt = new Date().toISOString(); receipt.complete = true; save();
console.log('SIC_F_PROJECTION ' + JSON.stringify(receipt));
