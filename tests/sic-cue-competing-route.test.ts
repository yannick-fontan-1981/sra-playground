import assert from 'node:assert/strict';
import test from 'node:test';
import { cuePreparationChoice, type CueChoiceFacts } from '../src/sic/choice-cue-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';

const ref = 'scope:epoch:1:revision:20:frame:abcdef01';
const evidence = [ref];
function text(facts: CueChoiceFacts) {
  const choice = cuePreparationChoice(facts, evidence);
  assert.ok(choice);
  assert.ok(captureChoiceRationale(choice, { observationRef: ref, sequence: 20, level: 1, stepIndex: 0 }));
  return { why: renderSentence(choice.clause), check: renderSentence(choice.expected!) };
}
const cue = (): CueChoiceFacts => ({ variant: 'linked', kind: 'copy', work: 'launch', visible: true,
  remainingMarks: 2, requiredMarks: 3, learnedMotion: false, reaches: false, beforeDistance: null, afterDistance: null,
  pathLength: null, alternateLength: null, opened: 0, openingRefs: [], oldSize: 2, nextSize: null, size: 'small',
  selectedSample: [4,26,5,27], panelCell: [29,54,31,56], pattern: [1,4,7], route: {}, source: {}, nextUse: 'transfer',
  landmarks: { panel: [23,47,37,63], cell: [30,55], sample: [4,26], example: [0,22,9,31],
    piece: [17,39,18,40], projected: null, goal: [33,9,36,12], heading: 'ACTION1',
    inset: [17,33,20,36], barrier: [42,37,44,40], insetCore: [18,34,19,35], coreInk: 14, barrierInk: 14 } });

test('two alignments preserve both landmarks, immediate landing and the real comparison', () => {
  const f: CueChoiceFacts = { ...cue(), kind: 'aim', work: null, pathLength: 7, alternateLength: 9,
    landmarks: { ...cue().landmarks, projected: [27,39,28,40], nextHeading: 'ACTION3',
      alignment: { box: [17,37,18,38], heading: 'ACTION1', moves: 7 }, competingInset: [3,43,6,46] } };
  const result = text(f);
  assert.match(result.why, /alignment at pixel \(18, 38\).*7 moves.*other inset at pixel \(5, 45\) requires 9 moves.*selects the shorter approach/);
  assert.match(result.check, /reaches pixel \(28, 40\).*leftward direction/);
  const tie = text({ ...f, alternateLength: 7 });
  assert.match(tie.why, /ranks first/);
  assert.doesNotMatch(tie.why, /shorter/);
  const noPoint = text({ ...f, landmarks: { ...f.landmarks, competingInset: undefined } });
  assert.doesNotMatch(noPoint.why, /other inset|\(5, 45\)/);
  assert.equal(noPoint.check, result.check);
  const noDistance = text({ ...f, alternateLength: null });
  assert.doesNotMatch(noDistance.why, /other inset|shorter|unique target/);
});

test('either size can prepare a transfer and only a recorded next use licenses that claim', () => {
  for (const [oldSize,nextSize] of [[4,2],[2,4]]) {
    const f: CueChoiceFacts = { ...cue(), kind: 'apply', work: 'resize', remainingMarks: 1, oldSize: oldSize!, nextSize: nextSize! };
    const current = text(f);
    assert.match(current.why, /plan uses this footprint for the next transfer/);
    assert.doesNotMatch(current.why, /transfer requires/);
    const other = text({ ...f, nextUse: 'refill' });
    assert.doesNotMatch(other.why, /transfer/);
    assert.equal(other.check, current.check);
  }
});

test('the receiving region qualifies the supply, not an already measured refill', () => {
  const f: CueChoiceFacts = { ...cue(), kind: 'recover', work: null, remainingMarks: 0,
    landmarks: { ...cue().landmarks, recovery: [12,40,13,41], gauge: [62,0,63,63], receivingSupply: true } };
  const current = text(f);
  assert.match(current.why, /piece at pixel \(13, 41\) in the receiving region.*whether the contact restores/);
  assert.match(current.check, /increases after the contact/);
  assert.doesNotMatch(text({ ...f, landmarks: { ...f.landmarks, receivingSupply: false } }).why, /receiving region/);
});