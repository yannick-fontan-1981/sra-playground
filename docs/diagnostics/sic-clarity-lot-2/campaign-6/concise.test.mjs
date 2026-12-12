import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conciseChoice } from '../../../../src/sic/concise-choice-en.ts';
import { displayCascadeDetailRationale } from '../../../../src/sic/choice-display-coupling-rationale.ts';
import { orderedContactChoice } from '../../../../src/sic/choice-ordered-contact-rationale.ts';

const ref = revision => 'test:epoch:1:revision:' + revision + ':frame:ee';
const capture = proof => ({ ...proof, capturedAt: { observationRef: ref(2), level: 1, sequence: 1, stepIndex: 0 } });
const palette = ['#777777', '#fee14a', '#43d9eb'];
const why = c => conciseChoice(c, palette, 'reason');
const check = c => conciseChoice(c, palette, 'expectation');

function cascade({ known = false, multi = false } = {}) {
  const current = { setting: 0, active: [], ports: [], lamp: 0, controlInks: [0, 0] };
  return capture(displayCascadeDetailRationale({
    current, samples: [current], controls: [[7, 16, 9, 18], [24, 16, 26, 18]], initial: 0,
    activeColor: known ? 1 : null, indicators: [{ box: [2, 2, 4, 4], ink: 0 }], signals: [], parallel: false,
    distance: multi ? 2 : 1, index: 0, setting: 1, seen: false, hypotheses: 12, settingsCompared: 3,
    predictedActivation: .53,
    ranking: { goalSetting: multi ? 3 : 1, score: multi ? .41 : .53, preparationCost: multi ? .12 : 0,
      skippedInaccessible: 0, runner: { setting: 2, distance: 1, score: .31, predictedActivation: .31 },
      nextClicks: [{ index: 0, setting: 1, seen: false }, ...(multi ? [{ index: 1, setting: 2, seen: false }] : [])] },
  }, [ref(2)]));
}

test('A button precedes its score. Unknown ink stays unknown until cited.', () => {
  const c = cascade();
  assert.match(why(c), /^SIC selects the button at pixel \(9, 18\) to test .*53 points.*31 points.*unconfirmed/);
  assert.doesNotMatch(check(c), /yellow/);
  assert.match(check(c), /gray button.*should become active.*whether the final indicator.*is active/);
  assert.match(check(cascade({known:true})), /changes from gray to yellow/);
  assert.equal(why({ ...c, result: 'the level ended' }), why(c));
  assert.equal(why({ ...c, evidence: [ref(3)] }), undefined);
});

test('The first of several clicks can only prepare the projected setting.', () => {
  const c = cascade({multi:true});
  assert.match(why(c), /prepare.*2 clicks.*leftmost.*53 points to 41 points/);
  assert.doesNotMatch(check(c), /indicator.*is active/);
  assert.match(check(c), /Compare the final indicator/);
  c.facts.ranking.nextClicks.reverse();
  assert.equal(why(c), undefined);
});

test('An ambiguous ranking, changed position or missing expectation prevents renewal.', () => {
  const c = cascade();
  assert.equal(why({...c, expected:undefined}), undefined);
  c.facts.ranking.runner.score = c.facts.ranking.score;
  assert.equal(why(c), undefined);
  const other = cascade();
  other.facts.controls[0][0] += 2;
  assert.equal(check(other), undefined);
});

function shift() {
  const fixed = {axis:1,root:[12,1],tip:[12,10],reference:[14,23],referenceColors:[2,2]};
  const rail = y => ({axis:0,root:[1,y],tip:[9,y],reference:[5,23],referenceColors:[2,1]});
  const progress = [{matched:2,total:2},{matched:1,total:2}];
  return capture(orderedContactChoice({
    phase:'compose_stocked_order', command:'ACTION2', predicted:true, measured:['ACTION2'],
    guides:0,receivers:false,transferred:[],counterexample:[],omission:{result:'blocked',remaining:4},
    crossed:{axis:0, active:0, select:false, knownSelection:true, possible:1, progressBefore:progress,
      progressAfter:progress, nextContact:{axis:0,after:1,moved:2}},
  }, {
    before:[rail(3),fixed],after:[rail(7),fixed],activeBefore:0,activeAfter:0,remaining:5,
    landings:[{point:[9,7],ink:1},{point:[5,7],ink:2}],selectionPoint:null,crossesLink:true,
    later:{after:1,landing:[5,11],motion:{before:rail(7),command:'ACTION2'},support:rail(11)},
  }, [ref(2)]));
}

test('A lateral shift preserves order. Only Why anticipates the next contact.', () => {
  const c = shift();
  assert.match(why(c), /^Down.*horizontal.*\(2, 4\).*\(2, 8\).*\(6, 12\) at the next contact.*predicts a blocked move/);
  assert.match(check(c), /cyan piece at pixel \(6, 8\).*yellow piece at pixel \(10, 8\).*1 of 2 pieces/);
  assert.doesNotMatch(check(c), /\(6, 12\)|blocked/);
});

test('Contradictory order, ambiguous support and late feedback disable the compact option.', () => {
  const c = shift();
  c.facts.display.after[0].referenceColors.reverse();
  assert.equal(why(c), undefined);
  const uncertain = shift();
  uncertain.facts.crossed.knownSelection = false;
  assert.equal(check(uncertain), undefined);
  const late = shift();
  late.continuation = {action:2, matched:true, observationRef:ref(3), guard:'guard'};
  assert.equal(why(late), undefined);
});

