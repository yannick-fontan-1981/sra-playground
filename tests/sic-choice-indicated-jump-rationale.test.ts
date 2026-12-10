import assert from 'node:assert/strict';
import test from 'node:test';
import { indicatedJumpChoiceRationale, type IndicatedJumpChoiceFacts } from '../src/sic/choice-indicated-jump-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const refs = ['arrow-test:epoch:1:revision:1:frame:abc'];
const facts: IndicatedJumpChoiceFacts = {
  prepared: false, known: false, terminal: false, origin: [19, 19], target: [19, 31], exit: [43, 43],
  face: [0, 1], nextFace: [1, 0], candidates: [{ point: [19, 31], jumps: 3, distance: 12 }],
  route: [[19, 31], [43, 31], [43, 43]], highlight: null, tried: [], pitch: 12,
  arrows: [{ point: [19, 19], face: [0, 1] }, { point: [19, 31], face: [1, 0] }, { point: [43, 31], face: [0, 1] }],
};
function text(value: IndicatedJumpChoiceFacts) {
  const c = indicatedJumpChoiceRationale(value, refs);
  assert.ok(c && c.expected);
  assert.ok(captureChoiceRationale(c, { observationRef: refs[0]!, sequence: 0, level: 1, stepIndex: 0 }));
  return { why: renderSentence(c.clause), check: renderSentence(c.expected) };
}
test('an arrow route names the current direction, the next turn and its arrival check', () => {
  const shown = text(facts);
  assert.match(shown.why, /pixel \(20, 20\).*pixel \(20, 32\) directly below/);
  assert.match(shown.why, /pixel \(44, 32\) directly to the right of this arrow/);
  assert.match(shown.why, /route of 3 jumps.*exit at pixel \(44, 44\)/);
  assert.equal(shown.check, 'Check whether the selection outline appears around the arrow at pixel (20, 32). Check whether the arrow at pixel (20, 32) keeps the rightward heading.');
});
test('a changed arrow or missing retained route segment rejects the old explanation', () => {
  assert.equal(indicatedJumpChoiceRationale({ ...facts, face: [0, -1] }, refs), undefined);
  assert.equal(indicatedJumpChoiceRationale({ ...facts, nextFace: [-1, 0] }, refs), undefined);
  assert.equal(indicatedJumpChoiceRationale({ ...facts, arrows: facts.arrows.slice(0, 2) }, refs), undefined);
  assert.equal(indicatedJumpChoiceRationale({ ...facts, route: [[19, 31], [43, 43]] }, refs), undefined);
  assert.equal(indicatedJumpChoiceRationale(facts, []), undefined);
});
test('a shifted and rotated arrow chain keeps its own locations and directions', () => {
  const p = ([x, y]: readonly number[]) => [70 - y!, x! + 4] as const;
  const f = ([x, y]: readonly number[]) => [-y!, x!] as const;
  const moved: IndicatedJumpChoiceFacts = { ...facts, origin: p(facts.origin), target: p(facts.target), exit: p(facts.exit),
    face: f(facts.face), nextFace: f(facts.nextFace!), route: facts.route!.map(p),
    candidates: facts.candidates.map(c => ({ ...c, point: p(c.point) })),
    arrows: facts.arrows.map(a => ({ point: p(a.point), face: f(a.face) })) };
  const shown = text(moved);
  assert.match(shown.why, /to the left of the current arrow/);
  assert.match(shown.why, /directly below this arrow/);
  assert.match(shown.check, /downward heading/);
  assert.doesNotMatch(shown.why, /pixel \(20, 32\)/);
});
test('a terminal click checks the outline and the official return without claiming completion', () => {
  const terminal: IndicatedJumpChoiceFacts = { ...facts, prepared: true, known: true, terminal: true,
    origin: [43, 31], target: facts.exit, face: [0, 1], nextFace: undefined, route: [facts.exit], candidates: [] };
  const shown = text(terminal);
  assert.match(shown.why, /projected arrow.*test the completion/);
  assert.equal(shown.check, 'Check whether the selection outline appears around the exit at pixel (44, 44). Check whether the game advances the level.');
  assert.doesNotMatch(shown.why, /completed/);
});
test('a changed alternative explains the actual tie or route comparison', () => {
  assert.match(text({ ...facts, candidates: [...facts.candidates, { point: [19, 43], jumps: 4, distance: 24 }] }).why,
    /route at pixel \(20, 32\) requires 3 jumps while the route at pixel \(20, 44\) requires 4 jumps/);
  assert.match(text({ ...facts, candidates: [...facts.candidates, { point: [19, 43], jumps: 3, distance: 24 }] }).why,
    /12 pixels is less than the distance of 24 pixels/);
  assert.equal(indicatedJumpChoiceRationale({ ...facts, candidates: [...facts.candidates,
    { point: [19, 43], jumps: 2, distance: 24 }] }, refs), undefined);
});
