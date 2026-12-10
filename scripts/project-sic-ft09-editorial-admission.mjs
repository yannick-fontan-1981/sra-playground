/** Project every retained native FT09 field through the actual display gate.
 * This is post-review admission evidence, never a rewrite of a native receipt.
 * node scripts/project-sic-ft09-editorial-admission.mjs PROOF_JSON_OR_GZ COMPARISONS_JSON OUT_JSON
 *   [--catalogue CATALOGUE_JSON]  (isolated candidate, without activation)
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { compileReviewRegistry } from './build-sic-choice-rationale-registry.mjs';
import { choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';

const directory = 'docs/diagnostics/sic-choice-rationale-109';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const root = fileURLToPath(new URL('..', import.meta.url));

/** Use the same registry compiler and source/editorial checks as production.
 * Only the named FT09 catalogue is mounted; nothing is activated in the repo. */
export function compileIsolatedFt09Registry(sourceRoot, catalogue, proof) {
  const temporary = mkdtempSync(join(tmpdir(), 'sic-ft09-admission-'));
  try {
    for (const path of ['src', 'scripts', 'tests']) symlinkSync(join(sourceRoot, path), join(temporary, path), 'dir');
    mkdirSync(join(temporary, directory), { recursive: true });
    writeFileSync(join(temporary, directory, 'review-ft09.json'), JSON.stringify(catalogue));
    const documents = new Set();
    for (const entry of catalogue.entries) for (const variant of entry.variants)
      for (const review of [variant, variant.expectedReview, variant.resultReview])
        if (review?.editorialReview?.document) documents.add(review.editorialReview.document);
    for (const document of documents) {
      mkdirSync(dirname(join(temporary, document)), { recursive: true });
      symlinkSync(join(sourceRoot, document), join(temporary, document));
    }
    const actionExamples = {};
    for (const action of proof.examples) (actionExamples[action.choice.criterion] ??= []).push({
      ...action, game: 'FT09', sourceSha: proof.sourceSha });
    return compileReviewRegistry(temporary, { actionExamples });
  } finally { rmSync(temporary, { recursive: true, force: true }); }
}

export function projectFt09EditorialAdmission(proof, comparisons, criteria) {
  assert.equal(proof.sourceDirty, false);
  assert.equal(comparisons.sourceSha, proof.sourceSha);
  assert.equal(proof.examples.length, 75);
  assert.equal(comparisons.examples.length, 225);
  const judgments = new Map(comparisons.examples.map(example => [example.id, example]));
  assert.equal(judgments.size, 225);
  const known = new Set(), rows = [], fields = ['reason', 'expectation', 'result'];
  const counts = Object.fromEntries(fields.map(field => [field,
    { composed_qualified: 0, prewritten: 0, absent: 0 }]));
  for (const action of proof.examples) {
    known.add(action.choice.capturedAt.observationRef);
    assert.ok(action.choice.evidence.every(ref => known.has(ref)), `Action ${action.sequence}: only acquired prior evidence`);
    for (const field of fields) {
      if (field === 'result') known.add(action.receipt.nativeCheck.observationRef);
      const id = `FT09:${action.level}:${action.sequence}:${field}`, judgment = judgments.get(id);
      assert.ok(judgment, id + ': missing exact field reading');
      assert.ok(['approved', 'rejected'].includes(judgment.verdict));
      assert.equal(judgment.composedText, action.phrases[field], id + ': different wording');
      const clause = field === 'reason' ? choiceReasonClause(action.choice)
        : field === 'expectation' ? action.expectedClause : action.resultClause;
      const presentation = explanationPresentation({ field, clause, legacy: action.legacy[field],
        choice: action.choice, palette: action.palette, knownEvidence: known, criteria });
      if (judgment.verdict === 'rejected') assert.notEqual(presentation.status, 'composed_qualified', id + ': refused field became white');
      if (presentation.status === 'composed_qualified') {
        assert.equal(judgment.verdict, 'approved', id + ': unapproved display');
        assert.equal(presentation.text, judgment.composedText, id + ': exact reviewed phrase');
      } else if (action.legacy[field]?.trim()) {
        assert.equal(presentation.status, 'prewritten', id + ': preserve available inherited wording');
        assert.equal(presentation.text, action.legacy[field].trim(), id + ': exact inherited phrase');
      } else assert.equal(presentation.status, 'absent');
      counts[field][presentation.status]++;
      rows.push({ id, level: action.level, sequence: action.sequence, channel: field,
        editorialVerdict: judgment.verdict, status: presentation.status,
        exactDisplayedText: presentation.text, nativeComposedTextSha256: judgment.composedTextSha256,
        ...(presentation.variant ? { admittedByVariant: presentation.variant } : {}) });
    }
  }
  return { schema: 'sic.ft09-editorial-admission-projection.v1', nativeSourceSha: proof.sourceSha,
    scope: 'All 225 exact fields of one clean native FT09 trajectory, projected after review through the display gate. This is not the frozen native receipt and not a replay campaign result.',
    operations: 75, completedLevels: 6, fields: 225, counts,
    total: Object.fromEntries(['composed_qualified', 'prewritten', 'absent'].map(status => [status,
      fields.reduce((sum, field) => sum + counts[field][status], 0)])),
    refusedFields: rows.filter(row => row.editorialVerdict === 'rejected').map(row => row.id),
    acceptedButNotAdmitted: rows.filter(row => row.editorialVerdict === 'approved' && row.status !== 'composed_qualified').map(row => row.id),
    allRefusalsPreserved: true, rows };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [proofPath, comparisonPath, outputPath, ...options] = process.argv.slice(2);
  assert.ok(proofPath && comparisonPath && outputPath);
  assert.ok(options.length === 0 || options.length === 2 && options[0] === '--catalogue');
  const encoded = readFileSync(proofPath), proofBytes = proofPath.endsWith('.gz') ? gunzipSync(encoded) : encoded;
  const comparisonBytes = readFileSync(comparisonPath), proof = JSON.parse(proofBytes), comparisons = JSON.parse(comparisonBytes);
  const catalogueBytes = options.length ? readFileSync(options[1]) : null;
  const registry = catalogueBytes ? compileIsolatedFt09Registry(root, JSON.parse(catalogueBytes), proof)
    : compileReviewRegistry(root, { requireAll: true });
  const projection = projectFt09EditorialAdmission(proof, comparisons, registry.criteria);
  projection.sourceProofSha256 = digest(proofBytes);
  projection.comparisonsSha256 = digest(comparisonBytes);
  projection.registryScope = catalogueBytes ? 'Explicit isolated FT09 catalogue; no activation' : 'Current complete registry';
  if (catalogueBytes) projection.catalogueSha256 = digest(catalogueBytes);
  projection.admissionSourceFingerprints = ['scripts/build-sic-choice-rationale-registry.mjs',
    'scripts/sic-explanation-editorial-review.mjs', 'src/sic/resolution-explanation-migration.ts',
    'scripts/project-sic-ft09-editorial-admission.mjs'].map(path => ({ path, sha256: digest(readFileSync(join(root, path))) }));
  projection.registryCounts = registry.counts;
  writeFileSync(outputPath, JSON.stringify(projection, null, 2) + '\n');
  console.log(JSON.stringify({ nativeSourceSha: projection.nativeSourceSha, counts: projection.counts,
    total: projection.total, acceptedButNotAdmitted: projection.acceptedButNotAdmitted }));
}
