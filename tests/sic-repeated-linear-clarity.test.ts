import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { repeatedLinearChoiceRationale, type RepeatedLinearChoiceFacts } from '../src/sic/choice-repeated-linear-rationale.ts';
import type { ObservedCommandChoice } from '../src/sic/observed-command-frontier.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const earlier = 'linear-clarity:epoch:1:revision:2:frame:abcdef01';
const current = 'linear-clarity:epoch:1:revision:5:frame:abcdef02';
const comparison = (): ObservedCommandChoice => ({
  probe: 'ACTION6:10,47', alternative: 'ACTION6:31,47', criterion: 'encounter_order',
  witnessedReturns: 0, alternativeReturns: 0, otherInputs: 17,
  nearestAlternatives: [{ action: 'ACTION6:31,47', returns: 0, deferred: false }],
});
const target = (): RepeatedLinearChoiceFacts => ({
  point: [10, 47], box: [10, 45, 10, 49], length: 5,
  comparableSites: Array.from({ length: 17 }, (_, i) => [15 + i, 20, 15 + i, 24] as const),
});

test('a repeated-line probe explains its geometry, ranking and three distinct observations', () => {
  const raw = repeatedLinearChoiceRationale(comparison(), 0, target(), [current]);
  assert.ok(raw);
  const choice = captureChoiceRationale(raw, { observationRef: current, sequence: 4, level: 1, stepIndex: 0 });
  assert.ok(choice);
  const why = renderSentence(choice.clause);
  assert.match(why, /18 visible lines have the same length of 5 pixels/);
  assert.match(why, /effect of Click at pixel \(11, 48\) is unknown/);
  assert.match(why, /Click at pixel \(11, 48\) and Click at pixel \(32, 48\) have no recorded test/);
  assert.match(why, /test order ranks Click at pixel \(11, 48\) first/);
  assert.ok(choice.expected);
  const expected = renderSentence(choice.expected);
  assert.match(expected, /selected line at pixel \(11, 48\) changes/);
  assert.match(expected, /other lines with the same length respond/);
  assert.match(expected, /board changes elsewhere/);
  assert.doesNotMatch(why + expected, /confirmed|will|completed/);
});

test('fewer recorded returns change the explanation without inventing a larger-line preference', () => {
  const choice = repeatedLinearChoiceRationale({ ...comparison(), criterion: 'fewer_returns',
    witnessedReturns: 1, alternativeReturns: 3 }, 0, target(), [current]);
  assert.ok(choice);
  const why = renderSentence(choice.clause);
  assert.match(why, /ranks first before Click/);
  assert.match(why, /1 test is less than 3 tests/);
  assert.doesNotMatch(why, /larger|test order ranks/);
});

test('preparation names the immediate witnessed click separately from the later untested input', () => {
  const choice = repeatedLinearChoiceRationale({ ...comparison(), probe: 'ACTION6:31,47',
    alternative: 'ACTION6:42,47', evidence: [earlier] }, 2, target(), [current, earlier]);
  assert.ok(choice?.expected);
  const why = renderSentence(choice.clause), expected = renderSentence(choice.expected);
  assert.match(why, /^Click at pixel \(11, 48\) can repeat the observed change/);
  assert.match(why, /test of Click at pixel \(32, 48\) requires 2 observed steps/);
  assert.doesNotMatch(why, /18 visible lines|effect of Click at pixel \(11, 48\) is unknown/);
  assert.equal(expected, 'Check whether Click at pixel (11, 48) repeats the earlier change.');
  assert.deepEqual(choice.evidence, [current, earlier]);
});

test('the retained choice owns the selected line measurements before the return', () => {
  const point: [number, number] = [10, 47];
  const facts = { ...target(), point };
  const choice = repeatedLinearChoiceRationale(comparison(), 0, facts, [current]);
  assert.ok(choice);
  point[0] = 99;
  facts.length = 30;
  const retained = choice.facts.repeatedLines as RepeatedLinearChoiceFacts;
  assert.deepEqual(retained.point, [10, 47]);
  assert.equal(retained.length, 5);
  assert.match(renderSentence(choice.clause), /same length of 5 pixels/);
});

test('invalid command addressing cannot acquire a composed repeated-line certificate', () => {
  assert.equal(repeatedLinearChoiceRationale({ ...comparison(), probe: 'unknown' }, 0, target(), [current]), undefined);
});
