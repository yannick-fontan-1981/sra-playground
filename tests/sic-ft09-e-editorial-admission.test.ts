import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';
import { ft09EditorialGuard } from '../scripts/build-sic-ft09-editorial-catalogue.mjs';
import { matchesReviewedFacts } from '../scripts/sic-choice-rationale-review.mjs';

// Retained E admission only. A later producer must obtain its own native review;
// this fixture never becomes the production registry automatically.
const proof = JSON.parse(gunzipSync(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-e-editorial-source-proof.json.gz', import.meta.url))).toString());
const criteria = JSON.parse(readFileSync(new URL('./fixtures/sic-ft09-e-browser-reviews.json', import.meta.url), 'utf8')).criteria;
const rejectedReasons = new Set([5, 12, 13, 26, 27, 28, 29]);
const rejectedResults = new Set([4, 11, 25, 41, 62, 75]);

test('all 225 native E fields follow their actual separate readings, including the thirteen rejected sentences', () => {
  const known = new Set<string>(), counts = { reason: 0, expectation: 0, result: 0 };
  for (const row of proof.examples) {
    known.add(row.choice.capturedAt.observationRef);
    assert.ok(row.choice.evidence.every((ref: string) => known.has(ref)), `action ${row.sequence}: prior evidence`);
    for (const field of ['reason', 'expectation', 'result'] as const) {
      if (field === 'result') known.add(row.receipt.nativeCheck.observationRef);
      const clause = field === 'reason' ? choiceReasonClause(row.choice) : field === 'expectation' ? row.expectedClause : row.resultClause;
      const presentation = explanationPresentation({ field, clause, legacy: row.legacy[field], choice: row.choice,
        palette: row.palette, knownEvidence: known, criteria });
      const rejected = field === 'reason' ? rejectedReasons.has(row.sequence) : field === 'result' && rejectedResults.has(row.sequence);
      assert.equal(presentation.status, rejected ? 'prewritten' : 'composed_qualified', `${row.sequence}:${field}`);
      assert.equal(presentation.text, rejected ? row.legacy[field] : row.phrases[field], `${row.sequence}:${field}: exact native wording`);
      if (!rejected) counts[field]++;
    }
  }
  assert.deepEqual(counts, { reason: 68, expectation: 75, result: 69 });
});

test('unreviewed priority populations and missing restoration facts cannot borrow an admitted branch', () => {
  const first = proof.examples[0], skippedPriority = proof.examples[4];
  const match = ft09EditorialGuard(first.choice.facts);
  assert.ok(matchesReviewedFacts(first.choice.facts, match));
  assert.equal(matchesReviewedFacts(skippedPriority.choice.facts, match), false);
  const wrongRoles = structuredClone(first.choice.facts);
  wrongRoles.alignment.roles = { 0: false, 2: true };
  assert.equal(matchesReviewedFacts(wrongRoles, match), false);
  const probe = proof.examples[62], altered = structuredClone(probe.choice.facts);
  const probeMatch = ft09EditorialGuard(probe.choice.facts);
  delete altered.binary.tradeoffs[0].restoration;
  assert.equal(matchesReviewedFacts(altered, probeMatch), false);
  const unknown = structuredClone(proof.examples[63].choice.facts);
  delete unknown.binary.effectEvidence;
  assert.equal(matchesReviewedFacts(unknown, ft09EditorialGuard(proof.examples[63].choice.facts)), false);
});
