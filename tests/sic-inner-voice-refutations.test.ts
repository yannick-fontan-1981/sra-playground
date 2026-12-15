import assert from 'node:assert/strict';
import test from 'node:test';
import { adjudicate, explanationFor } from '../src/sic/inner-voice-refutations.ts';
import { reviewReactionTrials, compareResponseTrials, reviewResponses } from '../src/sic/response-trials.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
const conditions = { source: 'scene', input: 'press', subject: 'other' };
const claims = [
  { model: 'route', values: ['away'] },
  { model: 'autonomous', values: ['away'] },
  { model: 'reaction', values: ['toward'] },
];
const proposal = { ...conditions, predictions: claims };
const seen = { ...conditions, after: 'measured', value: 'toward' };
test('P26 withdraws one premise without erasing other predictions or the measured response', () => {
  const review = adjudicate(proposal, seen)!;
  assert.equal(review.unique, 'reaction');
  assert.doesNotThrow(() => splitNativeState(review, 'objection'));
  const graph = explanationFor(review, true);
  assert.equal(graph.explain('reply/route').status, 'opposed');
  assert.equal(graph.explain('reply/reaction').status, 'supported');
  assert.equal(graph.explain('prefer/reaction').status, 'supported');
  for (const root of ['forecast/route', 'forecast/autonomous', 'contrast']) {
    const withdrawal = graph.withdraw(root)!;
    assert.equal(withdrawal.explain('prefer/reaction').status, 'unknown');
    assert.equal(withdrawal.explain('reply/reaction').status, 'supported');
    assert.equal(withdrawal.explain('after/measured').status, 'supported');
  }
  assert.equal(graph.withdraw('after/measured')!.explain('reply/route').status, 'unknown');
  assert.equal(graph.withdraw('foreign'), undefined);
  assert.equal(explanationFor(review, false).explain('prefer/reaction').status, 'unknown');
});
test('P26 preserves ambiguous, absent and out-of-scope evidence', () => {
  for (const change of [
    { input: 'other' },
    { source: '' },
    { source: 'other' },
    { subject: 'elsewhere' },
    { after: 'scene' },
  ])
    assert.equal(adjudicate(proposal, { ...seen, ...change }), undefined);
  assert.equal(adjudicate({ ...proposal, predictions: [...claims, claims[0]!] }, seen), undefined);
  assert.ok(adjudicate(proposal, { ...seen, value: null })!.answers.every((a) => a.status === 'unknown'));
  assert.ok(adjudicate(proposal, { ...seen, value: 'still' })!.answers.every((a) => a.status === 'refuted'));
  assert.equal(adjudicate(proposal, { ...seen, value: 'away' })!.unique, null);
  assert.equal(
    adjudicate(
      { ...proposal, predictions: [...claims, { model: 'uncertain', values: ['left', 'right'] }] },
      seen,
    )!.unique,
    null,
  );
});
test('C16 tests each recipient separately under the same command', () => {
  const tests = ['red', 'blue'].map((to) => ({ source: 's', from: 'sender', to, inputs: ['move'] }));
  const choice = compareResponseTrials('s', tests, ['move'], []);
  const answers = reviewResponses('s', tests, 'move', [{ from: 'sender', to: 'blue' }]);
  const reviews = reviewReactionTrials(choice, 's', 'move', answers, 'returned');
  assert.deepEqual(
    reviews.map((r) => r.result),
    ['independent-only', 'conditional-only'],
  );
  assert.equal(reviews[0]?.review?.unique, 'independent');
  assert.equal(reviews[1]?.review?.unique, 'conditional');
  const unknown = reviewResponses('s', tests, 'move', null);
  assert.ok(
    reviewReactionTrials(choice, 's', 'move', unknown, 'returned').every((r) => r.review?.unique === null),
  );
});
