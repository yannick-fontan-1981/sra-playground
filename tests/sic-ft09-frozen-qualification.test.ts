import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { explanationPresentation, matchesExplanationFacts, type BrowserReviewCriteria } from '../src/sic/resolution-explanation-migration.ts';

const packet = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-candidate-c-acceptance.json', import.meta.url), 'utf8'));
const registry = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-candidate-c-browser-review.json', import.meta.url), 'utf8'));
assert.equal(registry.sourceSha, packet.sourceSha);
const criteria = registry.criteria as BrowserReviewCriteria;

test('historical C semantic records remain intact but cannot grant the current exact editorial admission', () => {
  assert.equal(packet.examples.length, 13);
  for (const example of packet.examples) {
    const choice = example.choice;
    const knownEvidence = new Set<string>([...choice.evidence, ...(choice.continuation ? [choice.continuation.observationRef] : [])]);
    for (const [field, clause] of [['reason', choiceReasonClause(choice)], ['expectation', example.expectedClause],
      ['result', example.resultClause]] as const) {
      const presented = explanationPresentation({ field, clause, choice, knownEvidence, criteria, legacy: 'Retained legacy wording.' });
      assert.equal(presented.status, 'prewritten', `${example.sequence}: ${field}: no current editorial attestation`);
      const retained = criteria[choice.criterion]!.variants.find(variant => variant.id === example.variant)!;
      assert.ok(retained, `${example.sequence}: historical reviewed variant retained`);
      assert.ok(matchesExplanationFacts(choice.facts, retained.match));
    }
  }
});

test('FT09 review cannot qualify a changed mapping or an unretained measured footprint', () => {
  const example = packet.examples.find((row: any) => row.sequence === 64);
  const knownEvidence = new Set<string>(example.choice.evidence);
  const input = { field: 'reason' as const, clause: choiceReasonClause(example.choice), choice: example.choice,
    knownEvidence, criteria, legacy: 'Retained legacy wording.' };
  const movedAnchor = structuredClone(example.choice); movedAnchor.facts.alignment.anchor = [0, 0];
  assert.equal(explanationPresentation({ ...input, choice: movedAnchor }).status, 'prewritten');
  const missing = new Set(knownEvidence); missing.delete(example.choice.facts.binary.effectEvidence);
  assert.equal(explanationPresentation({ ...input, knownEvidence: missing }).status, 'prewritten');
  const pendingResult = { ...criteria, [example.choice.criterion]: { variants: criteria[example.choice.criterion]!.variants
    .map(variant => ({ ...variant, channels: undefined })) } };
  assert.equal(explanationPresentation({ ...input, field: 'result', clause: example.resultClause, criteria: pendingResult }).status, 'prewritten');
});
