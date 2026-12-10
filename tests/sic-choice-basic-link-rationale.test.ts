import assert from 'node:assert/strict';
import test from 'node:test';
import { basicLinkChoiceRationale, type BasicLinkChoiceFacts } from '../src/sic/choice-basic-link-rationale.ts';
import { captureChoiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const refs = ['basic-link-test:epoch:1:revision:5:frame:abc'];
const base: BasicLinkChoiceFacts = {
  kind: 'select', command: 6, point: [20, 3], actor: [11, 51, 13, 54], target: [17, 2, 24, 4],
  goal: [48, 47, 52, 54], selectedIndex: 0, chosenIndex: 1,
  openings: [{ box: [3, 47, 3, 54], point: [3, 50], button: [4, 2, 11, 4], present: true, symbolPixels: 8, controlActive: true },
    { box: [60, 47, 60, 54], point: [60, 50], button: [17, 2, 24, 4], present: false, symbolPixels: 0, controlActive: false }],
};
const ready = base.openings.map(o => ({ ...o, present: true, symbolPixels: 8 }));
const approach: BasicLinkChoiceFacts = { ...base, kind: 'walk', command: 3, point: undefined,
  chosenIndex: 0, target: ready[0]!.box, openings: ready };
function shown(f: BasicLinkChoiceFacts) {
  const c = basicLinkChoiceRationale(f, refs);
  assert.ok(c && c.expected);
  const captured = captureChoiceRationale(c, { observationRef: refs[0]!, sequence: 5, level: 1, stepIndex: 0 });
  assert.ok(captured);
  return { why: renderSentence(choiceReasonClause(captured)), check: renderSentence(c.expected) };
}
test('the missing partner needs its own control before placement', () => {
  const text = shown(base);
  assert.match(text.why, /surface at pixel \(61, 51\) lacks.*control at pixel \(21, 4\)/);
  assert.match(text.why, /requires both openings.*Select the control.*prepare.*placement/);
  assert.match(text.check, /control.*active.*moving piece stays at pixel \(13, 53\)/);
  assert.equal(basicLinkChoiceRationale({ ...base, selectedIndex: 1 }, refs), undefined);
  assert.equal(basicLinkChoiceRationale({ ...base, openings: ready }, refs), undefined);
  assert.equal(basicLinkChoiceRationale({ ...base, command: 4 }, refs), undefined);
});
test('a ready pair permits an entry test without claiming the transfer already happened', () => {
  const text = shown(approach);
  assert.match(text.why, /Both openings.*have their symbols.*Use Left.*approach.*pixel \(4, 51\)/);
  assert.match(text.check, /approaches.*pixel \(4, 51\).*or.*transfers.*pixel \(61, 51\)/);
  assert.equal(basicLinkChoiceRationale({ ...approach, openings: base.openings }, refs), undefined);
  assert.equal(basicLinkChoiceRationale({ ...approach, command: 4 }, refs), undefined);
});
test('exit approach cites the actual earlier crossing rather than a coordinate guess', () => {
  const f: BasicLinkChoiceFacts = { ...approach, actor: [56, 51, 58, 54], target: base.goal, chosenIndex: 1,
    crossing: { from: [6, 51, 8, 54], to: [56, 51, 58, 54], ref: refs[0]! } };
  const text = shown(f);
  assert.match(text.why, /Action 5 moved.*pixel \(8, 53\).*pixel \(58, 53\)/);
  assert.match(text.why, /Use Left.*marked exit at pixel \(51, 51\)/);
  assert.match(text.check, /contact.*advances the level/);
  assert.equal(basicLinkChoiceRationale({ ...f, crossing: undefined }, refs), undefined);
  assert.equal(basicLinkChoiceRationale({ ...f, crossing: { ...f.crossing!, ref: 'foreign' } }, refs), undefined);
  assert.equal(basicLinkChoiceRationale({ ...f, actor: [51, 51, 53, 54] }, refs), undefined);
});
test('changing the exit side changes the selected dependency instead of recycling the old explanation', () => {
  assert.equal(basicLinkChoiceRationale({ ...approach, goal: [5, 47, 9, 54] }, refs), undefined);
  assert.equal(basicLinkChoiceRationale({ ...base, openings: base.openings.map((o, i) => i ? { ...o, symbolPixels: 1 } : o) }, refs), undefined);
});
