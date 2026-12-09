import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compileReviewRegistry } from '../scripts/build-sic-choice-rationale-registry.mjs';
import { choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { explanationPresentation, matchesExplanationFacts, type BrowserReviewCriteria } from '../src/sic/resolution-explanation-migration.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const packet = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-next-source-acceptance.json', import.meta.url), 'utf8'));
const registry = compileReviewRegistry(root);
const criteria = registry.criteria as BrowserReviewCriteria;
const historical = JSON.parse(readFileSync(new URL('./fixtures/sic-ft09-d-browser-reviews.json', import.meta.url), 'utf8'));

test('the historical D registry admitted thirteen FT09 L6 actions; this does not grant current editorial admission', () => {
  assert.equal(packet.sourceDirty, false);
  assert.equal(packet.examples.length, 75);
  for (const example of packet.examples.filter((row: any) => row.level === 6)) {
    const choice = example.choice;
    const knownEvidence = new Set<string>([...choice.evidence, ...(choice.continuation ? [choice.continuation.observationRef] : [])]);
    for (const [field, clause] of [['reason', choiceReasonClause(choice)], ['expectation', example.expectedClause],
      ['result', example.resultClause]] as const) {
      const presented = explanationPresentation({ field, clause, choice, knownEvidence, criteria: historical.criteria, legacy: 'Retained legacy wording.' });
      assert.equal(presented.status, 'prewritten', `${example.sequence}: ${field}: no exact editorial attestation`);
      const review = historical.criteria[choice.criterion].variants.find((variant: any) => matchesExplanationFacts(choice.facts, variant.match));
      assert.ok(review, `${example.sequence}: historical semantic record retained`);
      assert.equal(review.actionReview.sourceSha, packet.sourceSha);
      assert.equal(review.actionReview.sourceDirty, false);
    }
  }
  assert.equal(registry.editorialStandard, 'human-causal-clarity-v1');
  for (const entry of Object.values(registry.criteria) as any[]) for (const variant of entry.variants) {
    if (variant.reasonReviewed !== false) assert.ok(variant.editorialReview);
    for (const channel of Object.values(variant.channels ?? {}) as any[]) assert.ok(channel.editorialReview);
  }
});

test('corrected ordinary-prefix facts do not inherit admission from the marked L6 repair', () => {
  const l6Only = Object.fromEntries(Object.entries(historical.criteria as BrowserReviewCriteria).map(([key, value]) => [key, {
    variants: value.variants.filter(variant => variant.id.startsWith('ft09-l6-')) }]));
  for (const example of packet.examples.filter((row: any) => row.sequence >= 46 && row.sequence <= 61)) {
    assert.equal(example.choice.facts.binary.mismatchesBefore, 63 - example.sequence);
    assert.equal(example.choice.facts.binary.mismatchesAfter, 62 - example.sequence);
    const knownEvidence = new Set<string>([...example.choice.evidence,
      ...(example.choice.continuation ? [example.choice.continuation.observationRef] : [])]);
    assert.equal(explanationPresentation({ field: 'reason', clause: choiceReasonClause(example.choice), choice: example.choice,
      knownEvidence, criteria: l6Only, legacy: 'Retained legacy wording.' }).status, 'prewritten');
  }
});

test('the isolated semantic proposal binds seventy-five source cases while new publication admission stays withheld', () => {
  const proposal = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-semantic-review-proposal.json', import.meta.url), 'utf8'));
  assert.equal(proposal.publicationAdmission, 'withheld_pending_human_clarity_comparison');
  const proposedCriteria = Object.fromEntries(proposal.entries.map((entry: any) => [entry.criterion, { variants: entry.variants.map((variant: any) => ({
    id: variant.id, match: variant.match, clauseShapeSha256: variant.clauseShapeSha256, channels: {
      expectation: { clauseShapeSha256: variant.expectedReview.clauseShapeSha256 },
      result: { clauseShapeSha256: variant.resultReview.clauseShapeSha256 } } })) }]));
  for (const example of packet.examples) {
    const choice = example.choice, knownEvidence = new Set<string>([...choice.evidence,
      ...(choice.continuation ? [choice.continuation.observationRef] : [])]);
    for (const [field, clause] of [['reason', choiceReasonClause(choice)], ['expectation', example.expectedClause],
      ['result', example.resultClause]] as const) {
      assert.equal(explanationPresentation({ field, clause, choice, knownEvidence, criteria: proposedCriteria,
        legacy: 'Retained legacy wording.' }).status, 'prewritten', `${example.sequence}: ${field}: semantic proposal has no editorial admission`);
    }
    const wrongRoles = structuredClone(choice); wrongRoles.facts.alignment.roles = { 0: false, 2: true };
    assert.equal(explanationPresentation({ field: 'reason', clause: choiceReasonClause(wrongRoles), choice: wrongRoles,
      knownEvidence, criteria: proposedCriteria, legacy: 'Retained legacy wording.' }).status, 'prewritten');
    const missing = new Set(knownEvidence); missing.delete(choice.capturedAt.observationRef);
    assert.equal(explanationPresentation({ field: 'reason', clause: choiceReasonClause(choice), choice,
      knownEvidence: missing, criteria: proposedCriteria, legacy: 'Retained legacy wording.' }).status, 'prewritten');
  }
});
