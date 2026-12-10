import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { compileIsolatedFt09Registry, projectFt09EditorialAdmission } from '../scripts/project-sic-ft09-editorial-admission.mjs';
import { findEditorialAdmissionConflicts, suspendConflictingEditorialAdmissions } from '../scripts/sic-editorial-admission-conflicts.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = '../docs/diagnostics/sic-choice-rationale-109/';
const proof = JSON.parse(gunzipSync(readFileSync(new URL(directory + 'ft09-f-editorial-source-proof.json.gz', import.meta.url))).toString());
const comparisons = JSON.parse(readFileSync(new URL(directory + 'ft09-f-editorial-comparisons.json', import.meta.url), 'utf8'));
const catalogue = JSON.parse(readFileSync(new URL(directory + 'review-ft09-candidate-f.json', import.meta.url), 'utf8'));
const heldReasons = [48, 60, 65, 67, 73, 74, 75];

test('all 225 native F fields obey their independent readings through the compiled registry', () => {
  assert.equal(proof.sourceSha, '4f9d2632957dfafcb9752a870435ca91d6ac4bc4');
  const registry = compileIsolatedFt09Registry(root, catalogue, proof);
  const projection = projectFt09EditorialAdmission(proof, comparisons, registry.criteria);
  assert.deepEqual(projection.counts, {
    reason: { composed_qualified: 68, prewritten: 7, absent: 0 },
    expectation: { composed_qualified: 75, prewritten: 0, absent: 0 },
    result: { composed_qualified: 75, prewritten: 0, absent: 0 },
  });
  assert.deepEqual(projection.total, { composed_qualified: 218, prewritten: 7, absent: 0 });
  assert.deepEqual(projection.acceptedButNotAdmitted, []);
  for (const row of projection.rows) {
    const hold = row.channel === 'reason' && heldReasons.includes(row.sequence);
    assert.equal(row.status, hold ? 'prewritten' : 'composed_qualified', row.id);
    const source = proof.examples[row.sequence - 1];
    assert.equal(row.exactDisplayedText, hold ? source.legacy.reason : source.phrases[row.channel], row.id);
  }
  for (const sequence of heldReasons) {
    assert.equal(projection.rows.find(row => row.sequence === sequence && row.channel === 'expectation')?.status, 'composed_qualified');
    assert.equal(projection.rows.find(row => row.sequence === sequence && row.channel === 'result')?.status, 'composed_qualified');
  }
});

test('a widened approved Why55 branch cannot make refused Why48 or Why60 white', () => {
  const input = { game: 'FT09', entries: catalogue.entries, actions: proof.examples, judgments: comparisons.examples };
  assert.deepEqual(findEditorialAdmissionConflicts(input), []);
  const changed = structuredClone(catalogue.entries);
  const approved = changed.flatMap(entry => entry.variants).find(variant => variant.id === 'ft09-f-action-55');
  assert.ok(approved?.reviewed);
  const refused = comparisons.examples.find(example => example.sequence === 48 && example.channel === 'reason');
  assert.equal(approved.clauseShapeSha256, refused.clauseShapeSha256);
  approved.match = { path: 'binary', exists: true };
  const conflictInput = { ...input, entries: changed };
  const before = findEditorialAdmissionConflicts(conflictInput);
  assert.ok(before.some(conflict => conflict.refusedField === 'FT09:5:48:reason' && conflict.blockedVariant === 'ft09-f-action-55'));
  assert.ok(before.some(conflict => conflict.refusedField === 'FT09:5:60:reason' && conflict.blockedVariant === 'ft09-f-action-55'));
  const narrowed = suspendConflictingEditorialAdmissions(conflictInput);
  assert.deepEqual(findEditorialAdmissionConflicts({ ...input, entries: narrowed.entries }), []);
  const held = narrowed.entries.flatMap(entry => entry.variants).find(variant => variant.id === 'ft09-f-action-55');
  assert.equal(held.reviewed, false);
  assert.equal(held.expectedReview.reviewed, true);
  assert.equal(held.resultReview.reviewed, true);
  assert.equal(approved.reviewed, true, 'the original editorial judgment is retained');
});

test('the frozen E catalogue retains its own source and 212 accepted fields', () => {
  const historical = JSON.parse(readFileSync(new URL(directory + 'review-ft09-candidate-e.json', import.meta.url), 'utf8'));
  const historicalComparisons = JSON.parse(readFileSync(new URL(directory + 'ft09-e-editorial-comparisons.json', import.meta.url), 'utf8'));
  assert.equal(historical.sourceSha, 'd634ed055be4d381f9fcf57d31f436cc0c84a3a8');
  assert.equal(historicalComparisons.sourceSha, historical.sourceSha);
  assert.equal(historicalComparisons.examples.filter(example => example.verdict === 'approved').length, 212);
  assert.notDeepEqual(historical.sourceFingerprints, catalogue.sourceFingerprints);
});
