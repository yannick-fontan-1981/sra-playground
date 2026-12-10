import assert from 'node:assert/strict';
import test from 'node:test';
import { patternStepChoiceRationale, type PatternStepChoiceFacts } from '../src/sic/choice-pattern-step-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const prior = 'pattern-step-test:epoch:1:revision:3:frame:abc';
const current = 'pattern-step-test:epoch:1:revision:8:frame:def';
const refs = [current, prior];
// The decisive arrangement of ELAS A92: Up reaches an intermediate cell,
// while the later parking cell and the equally long alternative differ.
const parking: PatternStepChoiceFacts = {
  intent: 'park', color: 12, selected: true, from: [6, 2], next: [6, 1], goal: [4, 1],
  routeLength: 3, stack: false, knownBuried: false, controlRef: prior,
  goals: { 6: [4, 1] }, command: 'ACTION1', controlDelta: [0, -1],
  alternative: { color: 12, selected: true, routeLength: 3 }, alternativeFrom: [6, 2], alternativeGoal: [5, 2],
};
function text(f: PatternStepChoiceFacts) {
  const result = patternStepChoiceRationale(f, refs);
  assert.ok(result && result.expected);
  assert.ok(captureChoiceRationale(result, { observationRef: current, sequence: 8, level: 1, stepIndex: 0 }));
  return { why: renderSentence(result.clause), check: renderSentence(result.expected) };
}
test('parking distinguishes the immediate Up destination, later cover and equal route ordering', () => {
  const value = text(parking);
  assert.match(value.why, /may cover.*after the arrival.*row 2, column 5/);
  assert.match(value.why, /Up.*row 3, column 7.*to row 2, column 7/);
  assert.match(value.why, /immediate move approaches.*row 2, column 5/);
  assert.match(value.why, /requires 3 moves while.*requires 3 moves/);
  assert.match(value.why, /tie uses the order of the search/);
  assert.match(value.check, /to row 2, column 7/);
  assert.doesNotMatch(value.check, /row 2, column 5|cover/);
  assert.match(value.check, /other pieces stay in place/);
});
test('the measured control and its cited prior return are mandatory for an immediate movement claim', () => {
  assert.equal(patternStepChoiceRationale({ ...parking, controlDelta: [0, 1] }, refs), undefined);
  assert.equal(patternStepChoiceRationale({ ...parking, controlRef: undefined }, refs), undefined);
  assert.equal(patternStepChoiceRationale(parking, [current]), undefined);
  assert.equal(patternStepChoiceRationale({ ...parking, routeLength: 1 }, refs), undefined);
  assert.equal(patternStepChoiceRationale({ ...parking, goals: null }, refs), undefined);
});
test('selection checks only the mark and stationary pieces while preserving the future move', () => {
  const value = text({ ...parking, selected: false, alternative: undefined });
  assert.match(value.why, /Select.*row 3, column 7.*prepare the next move at row 2, column 7/);
  assert.match(value.check, /selection outline appears around.*row 3, column 7/);
  assert.match(value.check, /all pieces stay in place/);
  assert.doesNotMatch(value.check, /move.*to|row 2, column 7/);
});
test('alignment reaches the actual example cell and leaves cover visibility unresolved', () => {
  const f: PatternStepChoiceFacts = { ...parking, intent: 'align', color: 4, from: [3, 1], next: [3, 2], goal: [3, 2],
    command: 'ACTION2', controlDelta: [0, 1], routeLength: 1, goals: { 4: [3, 2] }, alternative: undefined };
  const value = text(f);
  assert.match(value.why, /example needs.*row 3, column 4/);
  assert.match(value.why, /Down.*row 2, column 4.*to row 3, column 4/);
  assert.doesNotMatch(value.why, /surplus|tie|immediate move approaches/);
  const covered = text({ ...f, covered: { color: 12, cell: [3, 2] } });
  assert.match(covered.check, /color of the top piece appears at row 3, column 4/);
  assert.doesNotMatch(covered.check, /yellow.*appears|orange.*disappears/);
});
test('a shifted arrangement changes both the current check and the later parking location', () => {
  const shift = ([x, y]: readonly number[]) => [x! + 2, y! + 1] as const;
  const value = text({ ...parking, from: shift(parking.from), next: shift(parking.next), goal: shift(parking.goal),
    goals: { 6: shift(parking.goal) }, alternative: undefined });
  assert.match(value.why, /after the arrival.*row 3, column 7/);
  assert.match(value.check, /to row 3, column 9/);
  assert.doesNotMatch(value.check, /row 2, column 7/);
});
