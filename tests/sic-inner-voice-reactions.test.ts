import test from 'node:test';
import assert from 'node:assert/strict';
import { answerReaction, chooseReaction, distinguishReaction } from '../src/sic/inner-voice-reactions.ts';
import {
  compareResponseTrials,
  responseTrials,
  reviewReactionTrials,
  reviewResponses,
} from '../src/sic/response-trials.ts';
import { responses } from '../src/sic/interaction-questions.ts';

const r = { source: 's', input: 'b', subject: 'peer', conditional: 'away', independent: 'still' };
test('P23 only compares two predictions for the same issued operation and recipient', () => {
  assert.equal(distinguishReaction(r)?.id, 'C13');
  assert.equal(chooseReaction('s', ['a', 'b'], [r])?.selected.input, 'b');
  assert.equal(chooseReaction('later', ['a', 'b'], [r])?.selected.input, 'a');
  assert.equal(chooseReaction('s', ['a', 'b', 'b'], [r]), undefined);
  assert.equal(chooseReaction('s', ['a', 'b'], [r, r])?.selected.input, 'a');
  assert.equal(chooseReaction('s', ['a'], [r])?.selected.input, 'a');
  for (const independent of [null, r.conditional]) {
    const same = { ...r, independent };
    assert.equal(distinguishReaction(same), undefined);
    assert.equal(chooseReaction('s', ['a', 'b'], [same])?.selected.input, 'a');
    assert.equal(
      answerReaction(same, 's', 'b', 'peer', 'away'),
      independent === null ? 'compatible' : 'indistinguishable',
    );
  }
  for (const [seen, result] of [
    ['away', 'conditional-only'],
    ['still', 'independent-only'],
    ['other', 'neither'],
    [null, 'unknown'],
  ] as const)
    assert.equal(answerReaction(r, 's', 'b', 'peer', seen), result);
  assert.equal(answerReaction(r, 's', 'b', 'wrong', 'away'), 'untested');
  assert.equal(answerReaction(r, 's', 'a', 'peer', 'away'), 'untested');
  assert.equal(answerReaction(r, 'elsewhere', 'b', 'peer', 'away'), 'untested');
});
test('C16 stays open even if only the other receiver can be tested and a spontaneous exchange is not decisive', () => {
  const source = 'seen',
    reverse = { from: 'q', to: 'p' };
  const tests = responseTrials(
    source,
    responses(
      source,
      [
        { from: 'p', to: 'q' },
        { from: 'r', to: 'q' },
      ],
      ['q'],
    ),
    [{ input: 'go', actor: 'q', projected: [reverse] }],
  );
  assert.equal(tests.length, 2);
  const eligible = ['keep', 'go'];
  const choice = compareResponseTrials(source, tests, eligible, []);
  assert.equal(choice?.selected.input, 'go');
  assert.equal(compareResponseTrials(source, tests, eligible, [reverse])?.selected.input, 'keep');
  assert.equal(compareResponseTrials(source, tests, eligible, null)?.selected.input, 'keep');
  assert.equal(compareResponseTrials(source, tests, ['keep'], [])?.selected.input, 'keep');
  const returned = reviewResponses(source, tests, 'go', [reverse]);
  assert.deepEqual(
    returned.map((t) => t.status),
    ['observed', 'untested'],
  );
  assert.deepEqual(
    reviewReactionTrials(choice, source, 'go', returned).map((t) => t.result),
    ['conditional-only'],
  );
  assert.deepEqual(reviewReactionTrials(choice, source, 'keep', returned), []);
  assert.deepEqual(reviewReactionTrials(choice, 'later', 'go', returned), []);
});
