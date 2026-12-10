import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { ReflectionChoiceFacts } from '../src/sic/choice-route-rationales.ts';
import { reflectedPlacementChoice, type ReflectionDisplayFacts } from '../src/sic/choice-reflected-placement-rationale.ts';

const current = 'reflection-review:epoch:3:revision:32:frame:abc032';
const earlier = 'reflection-review:epoch:3:revision:31:frame:abc031';
const evidence = [current, earlier];
const at = { observationRef: current, sequence: 31, level: 3, stepIndex: 0 };
const palette = ['#000000', '#FF0000', '#00FF00'];
const facts: ReflectionChoiceFacts = {
  strategy: 'place_reflected_contributor', input: 'ACTION1', orthogonal: false, focus: 'axis', desired: 'axis',
  before: { axis: 13 }, expected: { axis: 12 }, solution: { axis: 8 }, controls: [],
  eligibleControls: [{ role: 'axis' }, { role: 'piece' }], coveredBefore: 0, coveredAfter: 4, total: 26,
  unknown: [], confirmed: true,
};
const display: ReflectionDisplayFacts = {
  selected: { kind: 'horizontal_axis', color: 2, point: [0, 13] },
  requested: { kind: 'horizontal_axis', color: 2, point: [0, 13] },
  projected: { kind: 'horizontal_axis', color: 2, point: [0, 12] },
  required: { kind: 'horizontal_axis', color: 2, point: [0, 8] },
  newlyCoveredTarget: [7, 10], retainedTarget: null, newTargetCount: 4, lostTargetCount: 0,
};
function rendered(f = facts, d = display) {
  const value = reflectedPlacementChoice(f, d, evidence);
  const choice = captureChoiceRationale(value, at);
  assert.ok(choice);
  assert.ok(choice.expected);
  return { value, choice, why: renderSentence(choice.clause, palette), check: renderSentence(choice.expected, palette) };
}

test('a reflection-axis move names the line, immediate position, required position and newly covered target', () => {
  const row = rendered();
  assert.match(row.why, /horizontal line of reflection at pixel \(1, 14\)/);
  assert.match(row.why, /at pixel \(1, 9\)/);
  assert.match(row.why, /reach pixel \(1, 13\)/);
  assert.match(row.why, /from 0 of 26 marked cells to 4 of 26 marked cells/);
  assert.match(row.why, /marked cell at pixel \(8, 11\)/);
  assert.match(row.check, /pieces stay in place/);
  assert.match(row.check, /4 of 26 marked cells/);
  assert.notEqual(row.value.criterion, 'reflection.increase_projected_coverage', 'old broad admission must not cover the new wording');
});

test('piece and vertical-line contributors cannot share an anonymous motion explanation', () => {
  const piece = rendered(facts, { ...display,
    selected: { kind: 'piece', color: 1, point: [3, 4] },
    requested: { kind: 'piece', color: 1, point: [3, 4] },
    projected: { kind: 'piece', color: 1, point: [4, 4] },
    required: { kind: 'piece', color: 1, point: [8, 4] },
  });
  assert.match(piece.why, /red piece at pixel \(4, 5\)/);
  assert.match(piece.check, /lines of reflection stay in place/);
  assert.doesNotMatch(piece.check, /horizontal line/);
  const vertical = rendered(facts, { ...display,
    selected: { kind: 'vertical_axis', color: 2, point: [12, 0] },
    projected: { kind: 'vertical_axis', color: 2, point: [11, 0] },
  });
  assert.match(vertical.check, /vertical line of reflection at pixel \(13, 1\).*pixel \(12, 1\)/);
});

test('an exploratory selection checks the requested identity without promising its displacement', () => {
  const result = rendered({ ...facts, strategy: 'select_reflected_contributor', input: 'ACTION5', coveredAfter: null },
    { ...display, projected: null });
  assert.match(result.why, /selection of the horizontal line/);
  assert.match(result.check, /selection transfers to the horizontal line/);
  assert.match(result.check, /arrangement stays in place/);
  assert.doesNotMatch(result.check, /reach pixel|cover 4/);
});

test('unknown movement and transferred movement retain separate uncertainty', () => {
  const initial = rendered({ ...facts, strategy: 'test_reflected_displacement', coveredAfter: null,
    confirmed: false, unknown: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'] }, { ...display, projected: null, required: null });
  assert.match(initial.why, /Up ranks first among 4 unmeasured commands/);
  assert.match(initial.why, /movement of the horizontal line/);
  assert.doesNotMatch(initial.why, /measured displacement supports/);
  const transfer = rendered({ ...facts, confirmed: false });
  assert.match(transfer.why, /Check whether Up moves the horizontal line/);
  assert.doesNotMatch(transfer.why, /measured displacement supports/);
});

test('a temporary loss of coverage remains explicit instead of being described as progress', () => {
  const result = rendered({ ...facts, coveredBefore: 8, coveredAfter: 4 }, {
    ...display, newlyCoveredTarget: null, retainedTarget: [5, 6], newTargetCount: 0, lostTargetCount: 4,
  });
  assert.match(result.why, /from 8 of 26 marked cells to 4 of 26 marked cells/);
  assert.equal((result.value.facts.display as ReflectionDisplayFacts).lostTargetCount, 4);
  assert.doesNotMatch(result.why, /increase|improve/);
});

test('later observations cannot rewrite the before-command reflection explanation', () => {
  const d = structuredClone(display);
  const original = reflectedPlacementChoice(facts, d, evidence);
  (d.projected!.point as [number, number])[1] = 55;
  assert.deepEqual((original.facts.display as ReflectionDisplayFacts).projected?.point, [0, 12]);
  const future = 'reflection-review:epoch:3:revision:33:frame:abc033';
  assert.equal(captureChoiceRationale({ ...original, evidence: [future] }, at), undefined);
});
