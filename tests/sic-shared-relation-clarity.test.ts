import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { sharedRelationChoiceRationale, type SharedRelationChoiceFacts } from '../src/sic/choice-shared-relation-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { sharedRelationClarityContext, rememberSharedRelationClarity, sharedRelationBoardFocus } from '../src/sic/shared-relation-clarity.ts';
import { observedSettledRegions, cropObservedAnimation } from '../src/sic/completion-evidence.ts';
import type { NativeBox, NativePoint } from '../src/logos-engine/v6-native-types.ts';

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
  assert.match(why, /small panel shows the control at pixel \(11, 48\) between the blue sample and the orange sample/);
  assert.match(why, /control at pixel \(11, 48\)/);
  assert.match(why, /may reduce the separation between the blue pieces and the orange pieces/);
  assert.match(why, /2 neighboring pairs share this control/);
  assert.match(why, /plan of 2 changes to fill all 8 known frames/);
  assert.match(why, /fewest changes among the compared plans/);
  assert.match(why, /order of the panel ranks.*first among 2 planned controls/);
  assert.ok(choice.expected);
  const expected = renderSentence(choice.expected, palette);
  assert.match(expected, /3 pieces should move after Click at pixel \(11, 48\)/);
  assert.match(expected, /2 of 8 known frames should be occupied/);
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
  assert.match(why, /plan of 1 change to fill all 8 known frames/);
  assert.doesNotMatch(why, /first among/);
  assert.match(expected, /All 8 known frames should be occupied/);
  assert.match(expected, /Check whether the counter of the level advances/);
  assert.doesNotMatch(expected, /completed|will advance/);
});

const room = (box: NativeBox, position: NativePoint, destination: NativePoint | null) => ({ box, position, destination });
const frameScene = () => ({ rooms: [room([0, 0, 12, 12], [3, 3], [6, 6]),
  room([12, 0, 24, 12], [15, 3], [18, 6]), room([24, 0, 36, 12], [27, 3], null)] });

test('newly recognized frames explain the expanded target only from prior and current decision facts', () => {
  const previous = frameScene();
  const memory = rememberSharedRelationClarity(previous, previous, earlier, current, true);
  const next = frameScene();
  next.rooms[2]!.destination = [30, 6];
  const context = sharedRelationClarityContext(next, current, memory);
  assert.deepEqual(context.frameChange?.added, [{ room: 2, point: [30, 6] }]);
  const raw = sharedRelationChoiceRationale({ ...fixture(), targets: 3, context }, [current]);
  assert.ok(raw);
  const why = renderSentence(raw.clause, palette);
  assert.match(why, /earlier plan included 2 known frames/);
  assert.match(why, /current observation reveals the additional frame at pixel \(31, 7\)/);
  assert.ok(raw.evidence.includes(earlier) && raw.evidence.includes(current));
  next.rooms[2]!.destination = [34, 6];
  assert.deepEqual(raw.facts.context, context, 'later mutations cannot revise the retained reason');
  assert.equal(sharedRelationClarityContext(previous, current, memory).frameChange, undefined);
  const inconsistent = frameScene();
  inconsistent.rooms[0]!.destination = [9, 6];
  inconsistent.rooms[2]!.destination = [30, 6];
  assert.equal(sharedRelationClarityContext(inconsistent, current, memory).frameChange, undefined,
    'a changed correspondence is not narrated as an additional frame');
});

test('filled known frames without progress remain a limited earlier result, never a discovered winning condition', () => {
  const before = frameScene(), result = frameScene();
  result.rooms[0]!.position = [6, 6];
  result.rooms[1]!.position = [18, 6];
  const memory = rememberSharedRelationClarity(before, result, earlier, current, true);
  assert.deepEqual(memory.unaccepted, { observationRef: current, targets: 2 });
  assert.equal(rememberSharedRelationClarity(before, result, earlier, current, false).unaccepted, undefined);
  assert.equal(rememberSharedRelationClarity(before, before, earlier, current, true).unaccepted, undefined);
  const context = sharedRelationClarityContext(before, current, memory);
  const raw = sharedRelationChoiceRationale({ ...fixture(), context }, [current]);
  assert.ok(raw);
  const why = renderSentence(raw.clause, palette);
  assert.match(why, /Both known frames were occupied in the earlier return/);
  assert.match(why, /counter of the level did not advance after this return/);
  assert.doesNotMatch(why, /winning condition|completed|will/);
});

test('return proof encloses color samples, moving pieces and every known frame instead of one switch pixel', () => {
  const scene = { ...frameScene(), settings: fixture().settings };
  const returned = { ...scene, settings: [{ ...scene.settings[0]!, samples: [[1, 45, 2, 46], [18, 48, 19, 49]] as const }, scene.settings[1]!] };
  const focus = sharedRelationBoardFocus(scene, 0, [[6, 6], [18, 6], [30, 3]], returned);
  const before = Array.from({ length: 64 }, () => Array.from({ length: 64 }, () => 0));
  const after = before.map(row => [...row]);
  before[45]![1] = 9; after[45]![1] = 12;
  before[3]![27] = 14; after[3]![30] = 14;
  const witness = observedSettledRegions(before, after, focus);
  assert.ok(witness);
  assert.ok(witness.bounds[0] <= 1 && witness.bounds[1] <= 0 && witness.bounds[2] >= 36 && witness.bounds[3] >= 49);
  const proof = cropObservedAnimation(witness, before, [], after);
  assert.ok(proof?.after);
  assert.ok(proof.before.length > 1 && proof.before[0]!.length > 1);
  assert.equal(proof.before[45]![1], 9);
  assert.equal(proof.after[45]![1], 12);
  assert.equal(proof.after[3]![30], 14);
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

