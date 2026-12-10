import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { sharedRelationChoiceRationale, type SharedRelationChoiceFacts } from '../src/sic/choice-shared-relation-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const earlier = 'relation-clarity:epoch:1:revision:3:frame:abcdef01';
const current = 'relation-clarity:epoch:2:revision:5:frame:abcdef02';
const palette = ['#FFFFFF', '#CCCCCC', '#999999', '#666666', '#333333', '#000000',
  '#E53AA3', '#FF7BCC', '#F93C31', '#1E93FF', '#88D8F1', '#FFDC00', '#FF851B', '#921231', '#4FCC30', '#A356D6'];
const fixture = (): SharedRelationChoiceFacts => ({
  selected: 0, mask: 3, flips: 2, sign: -1, pairs: 2, moved: 3, seated: 2, targets: 8,
  settings: [
    { relation: '9,12', point: [10, 47], switchBox: [10, 45, 10, 49], sign: -1,
      samples: [[4, 45, 5, 46], [15, 48, 16, 49]] },
    { relation: '6,9', point: [6, 51], switchBox: [4, 51, 8, 51], sign: -1,
      samples: [[4, 45, 5, 46], [4, 56, 5, 57]] },
  ],
  positions: [[4, 5], [46, 5], [43, 20], [58, 17]],
  expected: [[4, 5], [46, 11], [46, 17], [52, 17]],
  learnedEvidence: [earlier],
});

test('shared control reason keeps colors, location, acquired effect, minimal plan and its actual ordering', () => {
  const raw = sharedRelationChoiceRationale(fixture(), [current, earlier]);
  assert.ok(raw);
  const choice = captureChoiceRationale(raw, { observationRef: current, level: 2, sequence: 4, stepIndex: 0 });
  assert.ok(choice, 'the explanation is captured before the selected action');
  const why = renderSentence(choice.clause, palette);
  assert.match(why, /earlier return confirmed the predicted positions/);
  assert.match(why, /small panel shows the blue sample and the orange sample/);
  assert.match(why, /control at pixel \(11, 48\)/);
  assert.match(why, /may reduce the separation between the blue pieces and the orange pieces/);
  assert.match(why, /2 neighboring pairs share this control/);
  assert.match(why, /plan of 2 changes to fill all 8 frames/);
  assert.match(why, /fewest changes among the compared plans/);
  assert.match(why, /order of the panel ranks.*first among 2 planned controls/);
  assert.ok(choice.expected);
  const expected = renderSentence(choice.expected, palette);
  assert.match(expected, /3 pieces should move after Click at pixel \(11, 48\)/);
  assert.match(expected, /2 of 8 frames should be occupied/);
  assert.doesNotMatch(expected, /completed|will|advance/);
});

test('reversing the observed sign reverses separation and preserves the reciprocal color relationship', () => {
  const before = fixture();
  const apart = { ...before, sign: 1, settings: before.settings.map((setting, i) => i ? setting : { ...setting, sign: 1 }) };
  const towardChoice = sharedRelationChoiceRationale(before, [current, earlier]);
  const apartChoice = sharedRelationChoiceRationale(apart, [current, earlier]);
  assert.ok(towardChoice && apartChoice);
  assert.notEqual(towardChoice.criterion, apartChoice.criterion);
  const why = renderSentence(apartChoice.clause, palette);
  assert.match(why, /may increase the separation between the blue pieces and the orange pieces/);
  assert.doesNotMatch(why, /move from|may reduce|completed/);
});

test('colors and control positions come from the measured setting and survive later mutation', () => {
  const base = fixture();
  const point: [number, number] = [17, 29];
  const learned = [earlier];
  const changed = { ...base, settings: [{ ...base.settings[0]!, point, relation: '6,15' }, base.settings[1]!],
    learnedEvidence: learned };
  const choice = sharedRelationChoiceRationale(changed, [current, earlier]);
  assert.ok(choice);
  point[0] = 50;
  learned.length = 0;
  const why = renderSentence(choice.clause, palette);
  assert.match(why, /magenta sample and the purple sample/);
  assert.match(why, /pixel \(18, 30\)/);
  assert.doesNotMatch(why, /blue sample|orange sample|pixel \(51, 30\)/);
  assert.deepEqual(choice.facts.learnedEvidence, [earlier]);
  assert.deepEqual(choice.evidence, [current, earlier]);
});

test('filling every modeled frame still asks for the official verdict', () => {
  const base = fixture();
  const choice = sharedRelationChoiceRationale({ ...base, mask: 1, flips: 1, seated: 8 }, [current, earlier]);
  assert.ok(choice?.expected);
  const why = renderSentence(choice.clause, palette), expected = renderSentence(choice.expected, palette);
  assert.match(why, /plan of 1 change to fill all 8 frames/);
  assert.doesNotMatch(why, /first among/);
  assert.match(expected, /All 8 frames should be occupied/);
  assert.match(expected, /Check whether the counter of the level advances/);
  assert.doesNotMatch(expected, /completed|will advance/);
});

test('missing relation or inconsistent sign cannot silently become an addressed explanation', () => {
  const base = fixture();
  assert.equal(sharedRelationChoiceRationale({ ...base, selected: 8 }, [current]), undefined);
  assert.equal(sharedRelationChoiceRationale({ ...base, sign: 1 }, [current]), undefined);
  assert.equal(sharedRelationChoiceRationale({ ...base, settings: [{ ...base.settings[0]!, relation: 'unknown' }] }, [current]), undefined);
  const noLearning = sharedRelationChoiceRationale({ ...base, learnedEvidence: [] }, [current]);
  assert.ok(noLearning);
  assert.doesNotMatch(renderSentence(noLearning.clause, palette), /earlier return confirmed/);
});
