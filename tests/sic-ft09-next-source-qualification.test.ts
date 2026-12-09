import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compileReviewRegistry } from '../scripts/build-sic-choice-rationale-registry.mjs';
import { choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { explanationPresentation, type BrowserReviewCriteria } from '../src/sic/resolution-explanation-migration.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const packet = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-next-source-acceptance.json', import.meta.url), 'utf8'));
const registry = compileReviewRegistry(root);
const criteria = registry.criteria as BrowserReviewCriteria;

test('the new frozen producer admits the thirteen unchanged FT09 L6 actions through separate channel reviews', () => {
  assert.equal(packet.sourceDirty, false);
  assert.equal(packet.examples.length, 75);
  for (const example of packet.examples.filter((row: any) => row.level === 6)) {
    const choice = example.choice;
    const knownEvidence = new Set<string>([...choice.evidence, ...(choice.continuation ? [choice.continuation.observationRef] : [])]);
    for (const [field, clause] of [['reason', choiceReasonClause(choice)], ['expectation', example.expectedClause],
      ['result', example.resultClause]] as const) {
      const presented = explanationPresentation({ field, clause, choice, knownEvidence, criteria, legacy: 'Retained legacy wording.' });
      assert.equal(presented.status, 'composed_qualified', `${example.sequence}: ${field}`);
      const review = registry.criteria[choice.criterion].variants.find((variant: any) => variant.id === presented.variant);
      assert.equal(review.actionReview.sourceSha, packet.sourceSha);
      assert.equal(review.actionReview.sourceDirty, false);
    }
  }
});

test('corrected ordinary-prefix facts do not inherit admission from the marked L6 repair', () => {
  for (const example of packet.examples.filter((row: any) => row.sequence >= 46 && row.sequence <= 61)) {
    assert.equal(example.choice.facts.binary.mismatchesBefore, 63 - example.sequence);
    assert.equal(example.choice.facts.binary.mismatchesAfter, 62 - example.sequence);
    const knownEvidence = new Set<string>([...example.choice.evidence,
      ...(example.choice.continuation ? [example.choice.continuation.observationRef] : [])]);
    assert.equal(explanationPresentation({ field: 'reason', clause: choiceReasonClause(example.choice), choice: example.choice,
      knownEvidence, criteria, legacy: 'Retained legacy wording.' }).status, 'prewritten');
  }
});
