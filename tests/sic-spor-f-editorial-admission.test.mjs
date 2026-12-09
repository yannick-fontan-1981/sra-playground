import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, symlinkSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';

const root = fileURLToPath(new URL('..', import.meta.url));
// A reviewer may verify a separately frozen interpreter without modifying it.
// CI and the integrated branch use their own unchanged F producer files.
const producerRoot = resolve(process.env.SIC_REVIEW_FROZEN_ROOT ?? root);
const directory = 'docs/diagnostics/sic-choice-rationale-109';
const read = name => readFileSync(join(root, directory, name));
const proofBytes = gunzipSync(read('spor-f-editorial-source-proof.json.gz'));
const proof = JSON.parse(proofBytes), notes = JSON.parse(read('spor-f-qualification-review-notes.json')),
  catalogue = JSON.parse(read('review-spor-candidate-f.json'));
const { compileReviewRegistry } = await import(pathToFileURL(join(producerRoot, 'scripts/build-sic-choice-rationale-registry.mjs')));
const { choiceClauseShapeSha256 } = await import(pathToFileURL(join(producerRoot, 'scripts/sic-choice-rationale-review.mjs')));
const { choiceReasonClause } = await import(pathToFileURL(join(producerRoot, 'src/sic/choice-rationale.ts')));
const { explanationPresentation } = await import(pathToFileURL(join(producerRoot, 'src/sic/resolution-explanation-migration.ts')));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('all 363 exact native F fields retain independent judgments and their real clause fingerprints', () => {
  assert.equal(proof.sourceSha, '4f9d2632957dfafcb9752a870435ca91d6ac4bc4');
  assert.equal(proof.sourceDirty, false); assert.equal(notes.sourceSha, proof.sourceSha);
  assert.equal(notes.sourceProofSha256, hash(proofBytes));
  assert.equal(notes.entries.length, 363);
  for (const note of notes.entries) {
    const action = proof.examples.find(action => action.sequence === note.sequence);
    assert.equal(note.composedText, action.phrases[note.channel]);
    assert.equal(note.legacyText, action.legacy[note.channel]);
    assert.equal(note.composedTextSha256, hash(note.composedText));
    const clause = action[note.channel === 'expectation' ? 'expectedClause' : note.channel + 'Clause'];
    assert.ok(clause, note.id + ': real native clause exists');
    assert.equal(note.clauseShapeSha256, choiceClauseShapeSha256(clause), note.id + ': no expectationClause alias');
    assert.ok(['accept', 'hold'].includes(note.recommendedVerdict));
  }
});

test('refused SPOR fields remain orange across overlapping variants and missing proof closes admission', () => {
  const isolated = mkdtempSync(join(tmpdir(), 'sic-spor-f-review-'));
  try {
    mkdirSync(join(isolated, directory), { recursive: true });
    for (const name of ['src', 'scripts', 'tests']) symlinkSync(join(producerRoot, name), join(isolated, name), 'dir');
    for (const name of ['spor-f-editorial-comparisons.json', 'spor-f-editorial-source-proof.json.gz'])
      symlinkSync(join(root, directory, name), join(isolated, directory, name));
    // Isolated use of an existing catalogue slot does not activate the real registry.
    writeFileSync(join(isolated, directory, 'review-root.json'), JSON.stringify(catalogue));
    const actionExamples = {};
    for (const action of proof.examples) (actionExamples[action.choice.criterion] ??= []).push({ ...action, game: 'SPOR', sourceSha: proof.sourceSha });
    const registry = compileReviewRegistry(isolated, { actionExamples });
    const byId = new Map(notes.entries.map(note => [note.id, note]));
    const blocked = new Set(catalogue.admissionObstructions.map(row => row.approvedField));
    const counts = { reason: 0, expectation: 0, result: 0 };
    for (const action of proof.examples) for (const field of ['reason', 'expectation', 'result']) {
      const id = `SPOR:${action.level}:${action.sequence}:${field}`, note = byId.get(id);
      const clause = field === 'reason' ? choiceReasonClause(action.choice) : action[field === 'expectation' ? 'expectedClause' : 'resultClause'];
      const input = { field, clause, choice: action.choice, knownEvidence: new Set(action.choice.evidence),
        criteria: registry.criteria, legacy: action.legacy[field], palette: action.palette };
      const result = explanationPresentation(input);
      const shouldQualify = note.recommendedVerdict === 'accept' && !blocked.has(id);
      assert.equal(result.status, shouldQualify ? 'composed_qualified' : 'prewritten', id);
      if (shouldQualify) {
        counts[field]++;
        assert.notEqual(explanationPresentation({ ...input, knownEvidence: new Set() }).status, 'composed_qualified', id + ': missing evidence');
      }
    }
    assert.deepEqual(counts, { reason: 26, expectation: 100, result: 103 });
    assert.deepEqual([...blocked].sort(), ['SPOR:2:23:reason', 'SPOR:2:27:reason']);
  } finally { rmSync(isolated, { recursive: true, force: true }); }
});
