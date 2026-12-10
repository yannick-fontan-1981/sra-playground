/** Dry validation of manually reviewed exact fields. This does not modify or
 * register a global catalogue. The existing presentation API accepts an explicit
 * registry for checking the proposed common-integration result. */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { validateEditorialReview } from './sic-explanation-editorial-review.mjs';
import { validReviewMatch, matchesReviewedFacts } from './sic-choice-rationale-review.mjs';
import { explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';
import { resultClauses } from '../src/sic/resolution-language-en.ts';
import { sentences } from '../src/sic/reasoning-english.ts';

const root = resolve(import.meta.dirname, '..');
const folder = 'docs/diagnostics/sic-clarity-lot-3/';
const read = path => readFileSync(resolve(root, path));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const catalogue = JSON.parse(read(folder + 'review-lot3.json'));
const cases = JSON.parse(read(folder + 'admission-validation-cases.json'));
assert.equal(catalogue.schema, 'sic.choice-criteria-review.v1');
for (const source of catalogue.sourceFingerprints) assert.equal(digest(read(source.path)), source.sha256, source.path);
const criteria = {}, validations = [];
for (const entry of catalogue.entries) {
  criteria[entry.criterion] = { variants: [] };
  for (const variant of entry.variants) {
    assert.ok(validReviewMatch(variant.match));
    for (const test of variant.tests) assert.ok(read(test.path).toString().includes(test.name), 'Actual named counterexample: ' + test.name);
    const fields = {};
    for (const [channel, review] of [['reason', variant], ['expectation', variant.expectedReview], ['result', variant.resultReview]]) {
      if (!review?.reviewed) continue;
      const result = validateEditorialReview(root, review.editorialReview, channel, review.actionReview, review.clauseShapeSha256);
      assert.deepEqual(result.reasons, [], variant.id + ':' + channel);
      fields[channel] = { ...review, editorialReview: result.attestation };
    }
    criteria[entry.criterion].variants.push({ ...variant, reasonReviewed: !!fields.reason,
      ...(fields.reason ? { editorialReview: fields.reason.editorialReview } : {}),
      channels: { ...(fields.expectation ? { expectation: fields.expectation } : {}), ...(fields.result ? { result: fields.result } : {}) } });
  }
}
for (const item of cases.records) {
  const packet = JSON.parse(gunzipSync(read(item.packet)));
  const variant = criteria[item.criterion].variants.find(v => v.id === item.variant);
  assert.ok(variant && matchesReviewedFacts(packet.facts, variant.match));
  const knownEvidence = new Set([...packet.evidence, packet.choice.capturedAt.observationRef,
    ...(packet.choice.continuation ? [packet.choice.continuation.observationRef] : [])]);
  const mapping = { Why: 'reason', Check: 'expectation', Observed: 'result' };
  const observed = resultClauses(packet.summary).filter(Boolean);
  const clauses = { Why: packet.summary.reasoning?.why, Check: packet.summary.reasoning?.expected,
    Observed: observed.length === 1 ? observed[0] : sentences(...observed) };
  for (const [name, field] of Object.entries(mapping)) {
    const input = { field, clause: clauses[name], legacy: packet.legacy[name] ?? undefined,
      choice: packet.choice, palette: packet.palette, knownEvidence, criteria };
    const presented = explanationPresentation(input);
    const expected = item.fields.includes(name) ? 'composed_qualified' : packet.legacy[name] ? 'prewritten' : 'absent';
    assert.equal(presented.status, expected, item.variant + ':' + name);
    if (item.fields.includes(name)) {
      assert.equal(presented.text, packet.candidate[name]);
      const deprived = new Set(knownEvidence); deprived.delete(packet.evidence[0]);
      assert.notEqual(explanationPresentation({ ...input, knownEvidence: deprived }).status, 'composed_qualified');
      const altered = structuredClone(packet.choice);
      const first = Object.keys(altered.facts)[0]; altered.facts[first] = { contradicted: true };
      assert.notEqual(explanationPresentation({ ...input, choice: altered }).status, 'composed_qualified');
      const changedText = { kind: 'sentences', clauses: [clauses[name], clauses[name]] };
      assert.notEqual(explanationPresentation({ ...input, clause: changedText }).status, 'composed_qualified');
    }
    validations.push({ game: packet.game, level: packet.level, action: packet.action, field,
      sourceSha: packet.proof.sourceSha, statusWithProposedRegistry: presented.status,
      rejectedIfProofMissingOrFactsChanged: item.fields.includes(name), source: item.packet });
  }
}
const result = { schema: 'sic.lot-admission-validation.v1', lot: 3,
  scope: 'Existing renderer with explicit proposed registry; no global registration or viewer publication.',
  catalogueSha256: digest(read(folder + 'review-lot3.json')),
  comparisonsSha256: digest(read(folder + 'editorial-comparisons.json')),
  counts: { actions: cases.records.length, fields: validations.length,
    proposedQualifiedFields: validations.filter(v => v.statusWithProposedRegistry === 'composed_qualified').length,
    retainedPrewrittenFields: validations.filter(v => v.statusWithProposedRegistry === 'prewritten').length }, validations };
const output = process.argv[2];
if (output) writeFileSync(resolve(output), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result.counts));
