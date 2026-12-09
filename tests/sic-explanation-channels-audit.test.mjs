import test from 'node:test';
import assert from 'node:assert/strict';
import { action, noun } from '../src/sic/reasoning-english.ts';
import { captureChoiceRationale, choiceRationale } from '../src/sic/choice-rationale.ts';
import { choiceClauseShapeSha256 } from '../scripts/sic-choice-rationale-review.mjs';
import { auditExplanationOperation } from '../scripts/sic-explanation-channels-audit.mjs';

const before = 'channel-review:epoch:1:revision:3:frame:abc';
const after = 'channel-review:epoch:1:revision:4:frame:def';
const why = action('require', { subject: noun('passage'), object: noun('test') });
const expected = action('open', { subject: noun('passage') });
const observed = action('open', { subject: noun('passage'), tense: 'past' });
const choice = captureChoiceRationale(choiceRationale('test.exact', why, { blocked: true }, [before], { expected }),
  { observationRef: before, sequence: 2, level: 1, stepIndex: 0 });
const variant = { id: 'blocked', reviewed: true, match: { path: 'blocked', eq: true },
  tests: [{ path: 'tests/fixture.test.ts', name: 'counterexample' }], sourceFingerprints: [],
  actionReview: { sourceSha: 'frozen-source', game: 'TEST', sequence: 3 },
  clauseShapeSha256: choiceClauseShapeSha256(why), channels: {
    expectation: { clauseShapeSha256: choiceClauseShapeSha256(expected) }, result: { clauseShapeSha256: choiceClauseShapeSha256(observed) },
  } };
const criteria = { 'test.exact': { variants: [variant] } };
const row = { kind: 'action', sequence: 3, choice, acquired: true, palette: [],
  summary: { reasoning: { why, expected, finding: observed, evidenceRef: after },
    rationale: 'Prior reason.', expected: 'Prior expectation.', result: 'Prior result.' } };

test('operation audit separates retained orange wording, absent fields and independent reviewed channels', () => {
  const known = new Set([before, after]);
  let result = auditExplanationOperation(row, criteria, known);
  assert.equal(result.fields.reason.status, 'composed_qualified');
  assert.equal(result.fields.expectation.status, 'composed_qualified');
  // A result also needs concrete, bound wording. This synthetic unbound finding
  // is not one of the choice's pre-command clauses and cannot be displayed.
  assert.equal(result.fields.result.status, 'prewritten');
  result = auditExplanationOperation(row, {}, known);
  assert.deepEqual(Object.values(result.fields).map(field => field.status), ['prewritten', 'prewritten', 'prewritten']);
  const missing = { ...row, summary: { reasoning: row.summary.reasoning } };
  assert.deepEqual(Object.values(auditExplanationOperation(missing, {}, known).fields).map(field => field.status), ['absent', 'absent', 'absent']);
});

test('an unacquired return or a missing decision observation cannot qualify any channel', () => {
  assert.deepEqual(Object.values(auditExplanationOperation({ ...row, acquired: false }, criteria, new Set([before])).fields)
    .map(field => field.status), ['prewritten', 'prewritten', 'prewritten']);
  assert.equal(auditExplanationOperation(row, criteria, new Set()).fields.reason.status, 'prewritten');
});

test('old recoveries retain absent expectation/result and never borrow the next command return', () => {
  const oldChoice = { ...choice }; delete oldChoice.expected;
  const recovery = { kind: 'recovery', choice: oldChoice, palette: [], locations: { recovery: { member: 'raw.jsonl' } },
    recoveryLegacy: { text: 'Prior recovery reason.' } };
  const result = auditExplanationOperation(recovery, criteria, new Set([before]));
  assert.equal(result.fields.reason.status, 'composed_qualified');
  assert.equal(result.fields.expectation.status, 'absent');
  assert.equal(result.fields.result.status, 'absent');
});
