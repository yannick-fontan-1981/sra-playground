import test from 'node:test';
import assert from 'node:assert/strict';
import { action, noun, site, relate } from '../src/sic/reasoning-english.ts';
import { choiceRationale, captureChoiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { explanationPresentation, explanationClauseShapeSha256, matchesExplanationFacts,
  type BrowserReviewCriteria } from '../src/sic/resolution-explanation-migration.ts';
import { choiceClauseShapeSha256, matchesReviewedFacts } from '../scripts/sic-choice-rationale-review.mjs';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { syntheticTextAttestation } from './helpers/sic-editorial-review-fixture.mjs';

const ref = 'migration:epoch:1:revision:3:frame:abc';
const prior = 'migration:epoch:1:revision:2:frame:def';
const clause = relate('because', action('move', { object: noun('object'), destination: { preposition: 'to', term: site(2, 3) } }),
  action('block', { subject: noun('object'), object: noun('passage') }));
const expected = action('open', { subject: noun('passage'), location: site(2, 3) });
const raw = choiceRationale('reviewed.cause', clause, { blocked: true }, [ref], { expected });
const choice = captureChoiceRationale(raw, { observationRef: ref, sequence: 3, level: 1, stepIndex: 0 })!;
const criteria: BrowserReviewCriteria = { 'reviewed.cause': { variants: [{ id: 'blocked', match: { path: 'blocked', eq: true },
  ...syntheticTextAttestation(resolutionSentence(clause, [], choice), 'reason'),
  clauseShapeSha256: explanationClauseShapeSha256(clause) }] } };
const reviewedChannel = (clause: any, field: 'expectation' | 'result') => ({
  clauseShapeSha256: explanationClauseShapeSha256(clause),
  ...syntheticTextAttestation(resolutionSentence(clause, [], choice), field),
});
const input = { field: 'reason' as const, clause, legacy: 'The old explanation is retained.', choice,
  knownEvidence: new Set([ref, prior]), criteria };

test('only a reviewed causal branch replaces the retained legacy sentence', () => {
  assert.equal(explanationPresentation(input).status, 'composed_qualified');
  const pending = { ...choice, facts: { blocked: false } };
  assert.deepEqual(explanationPresentation({ ...input, choice: pending }),
    { status: 'prewritten', text: 'The old explanation is retained.' });
  assert.deepEqual(explanationPresentation({ ...input, choice: pending, legacy: undefined }),
    { status: 'absent', text: 'Structured choice rationale unavailable' });
});

test('future, missing, and unretained evidence cannot hide legacy wording', () => {
  for (const patch of [
    { knownEvidence: new Set<string>() },
    { choice: { ...choice, evidence: ['migration:epoch:1:revision:4:frame:abc'] } },
    { choice: { ...choice, evidence: ['foreign:epoch:1:revision:1:frame:abc'] } },
    { choice: { ...choice, capturedAt: { ...choice.capturedAt, stepIndex: 1 } } },
  ]) assert.equal(explanationPresentation({ ...input, ...patch }).status, 'prewritten');
  const continued = { ...choice, capturedAt: { ...choice.capturedAt, stepIndex: 1 },
    continuation: { action: 2, observationRef: prior, matched: true, reason: 'measured_motion', guard: 'projected_step' } };
  const continuationClause = choiceReasonClause(continued);
  assert.equal(explanationPresentation({ ...input, choice: continued, clause: continuationClause }).status, 'prewritten');
  const reviewedContinuation = { 'reviewed.cause': { variants: [{ ...criteria['reviewed.cause']!.variants[0]!,
    ...syntheticTextAttestation(resolutionSentence(continuationClause, [], continued), 'reason') }] } };
  assert.equal(explanationPresentation({ ...input, choice: continued, clause: continuationClause,
    criteria: reviewedContinuation }).status, 'composed_qualified');
  assert.equal(explanationPresentation({ ...input, choice: continued }).status, 'prewritten');
});

test('expectations and results require their own exact clause review', () => {
  assert.equal(explanationPresentation({ ...input, field: 'expectation', clause: expected }).status, 'prewritten');
  assert.equal(explanationPresentation({ ...input, field: 'result', clause: expected }).status, 'prewritten');
  const qualified = { 'reviewed.cause': { variants: [{ ...criteria['reviewed.cause']!.variants[0]!,
    channels: { expectation: reviewedChannel(expected, 'expectation') } }] } };
  assert.equal(explanationPresentation({ ...input, field: 'expectation', clause: expected, criteria: qualified }).status, 'composed_qualified');
  assert.equal(explanationPresentation({ ...input, field: 'result', clause: expected, criteria: qualified }).status, 'prewritten');
  assert.equal(explanationPresentation({ ...input, field: 'expectation', clause, criteria: qualified }).status, 'prewritten');
});

test('browser and campaign admissions agree on fact guards and logical clause shapes', () => {
  for (const match of [{}, { path: 'blocked', eq: true }, { path: 'x', exists: false },
    { not: { unsupported: true } }, { any: [{ path: 'blocked', eq: true }, { unsupported: true }] },
    { all: [{ path: 'blocked', eq: true }, { path: 'path.length', gte: 2 }] },
    { path: '__proto__.bad', eq: true }]) {
    const facts = { blocked: true, path: [1, 2] };
    assert.equal(matchesExplanationFacts(facts, match), matchesReviewedFacts(facts, match));
  }
  assert.equal(explanationClauseShapeSha256(clause), choiceClauseShapeSha256(clause));
  assert.notEqual(explanationClauseShapeSha256({ ...clause, relation: 'and' }), choiceClauseShapeSha256(clause));
});

test('a rejected reason stays orange while separately reviewed expectation and result can be white', () => {
  const base = criteria['reviewed.cause']!.variants[0]!;
  const independent: BrowserReviewCriteria = { 'reviewed.cause': { variants: [{ ...base,
    reasonReviewed: false, channels: {
      expectation: reviewedChannel(expected, 'expectation'),
      result: reviewedChannel(expected, 'result'),
    } }] } };
  assert.equal(explanationPresentation({ ...input, criteria: independent }).status, 'prewritten');
  for (const field of ['expectation', 'result'] as const) {
    assert.equal(explanationPresentation({ ...input, field, clause: expected, criteria: independent }).status, 'composed_qualified');
    assert.equal(explanationPresentation({ ...input, field, clause: expected, criteria: independent,
      choice: { ...choice, facts: { blocked: false } } }).status, 'prewritten');
    assert.equal(explanationPresentation({ ...input, field, clause: { ...expected, negative: true }, criteria: independent }).status, 'prewritten');
    assert.equal(explanationPresentation({ ...input, field, clause: expected, criteria: independent,
      knownEvidence: new Set() }).status, 'prewritten');
  }
});

test('independent result reviews are searched without inheriting the first Why variant result', () => {
  const base = criteria['reviewed.cause']!.variants[0]!;
  const reviewed = { 'reviewed.cause': { variants: [
    { ...base, id: 'ordinary-return', channels: { result: reviewedChannel(clause, 'result') } },
    { ...base, id: 'other-return', channels: { result: reviewedChannel(expected, 'result') } },
  ] } };
  assert.equal(explanationPresentation({ ...input, criteria: reviewed }).variant, 'ordinary-return');
  assert.equal(explanationPresentation({ ...input, field: 'result', clause: expected, criteria: reviewed }).variant, 'other-return');
  const unreviewed = { ...expected, negative: true as const };
  assert.equal(explanationPresentation({ ...input, field: 'result', clause: unreviewed, criteria: reviewed }).status, 'prewritten');
});

test('unchanged fact guards and clause shape cannot admit an unread position, color or palette binding', () => {
  const palette = ['#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00'];
  const colored = action('change', { subject: noun('cell', { ink: 1, location: site(2, 3) }),
    destination: { preposition: 'to', term: { kind: 'color', ink: 2 } } });
  const captured = captureChoiceRationale(choiceRationale('reviewed.cause', clause, { blocked: true }, [ref], { expected: colored }),
    { observationRef: ref, sequence: 3, level: 1, stepIndex: 0 })!;
  const read = { 'reviewed.cause': { variants: [{ ...criteria['reviewed.cause']!.variants[0]!,
    channels: { expectation: { clauseShapeSha256: explanationClauseShapeSha256(colored),
      ...syntheticTextAttestation(resolutionSentence(colored, palette, captured), 'expectation') } } }] } };
  const original = { ...input, choice: captured, field: 'expectation' as const, clause: colored, criteria: read, palette };
  assert.equal(explanationPresentation(original).status, 'composed_qualified');
  const moved = action('change', { subject: noun('cell', { ink: 1, location: site(9, 3) }),
    destination: { preposition: 'to', term: { kind: 'color', ink: 2 } } });
  const recolored = action('change', { subject: noun('cell', { ink: 4, location: site(2, 3) }),
    destination: { preposition: 'to', term: { kind: 'color', ink: 2 } } });
  for (const altered of [moved, recolored]) {
    assert.equal(explanationClauseShapeSha256(altered), explanationClauseShapeSha256(colored));
    assert.equal(explanationPresentation({ ...original, clause: altered, choice: { ...captured, expected: altered } }).status, 'prewritten');
  }
  const changedPalette = [...palette]; changedPalette[1] = '#0000ff';
  assert.equal(explanationPresentation({ ...original, palette: changedPalette }).status, 'prewritten');
  const tampered = structuredClone(read);
  tampered['reviewed.cause'].variants[0]!.channels.expectation.actionReview.phrase = 'A different claim.';
  assert.equal(explanationPresentation({ ...original, criteria: tampered }).status, 'prewritten');
  const borrowed = structuredClone(read);
  borrowed['reviewed.cause'].variants[0]!.channels.expectation.editorialReview.channel = 'reason';
  assert.equal(explanationPresentation({ ...original, criteria: borrowed }).status, 'prewritten');
  const noTextReview = structuredClone(read);
  delete noTextReview['reviewed.cause'].variants[0]!.channels.expectation.editorialReview;
  assert.equal(explanationPresentation({ ...original, criteria: noTextReview }).status, 'prewritten');
});
