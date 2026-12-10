import assert from 'node:assert/strict';
import test from 'node:test';
import { surfaceCopyChoice, type SurfaceCopyChoiceFacts } from '../src/sic/choice-surface-copy-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const ref = (n: number) => 'surface-choice:epoch:1:revision:' + n + ':frame:abc';
const evidence = [ref(5), ref(3)];
const at = { observationRef: ref(5), sequence: 5, level: 1, stepIndex: 0 };
const palette = ['#000000', '#ff0000', '#00ff00', '#0000ff'];
const base = (): SurfaceCopyChoiceFacts => ({
  phase: 'control', color: 2, active: 2, pose: 0, desired: 1, models: 1, agreed: true,
  gain: 1, variants: 1, alternative: { command: { action_ref: 'ACTION2', data: {} }, gain: 0, variants: 1 },
  beforeMismatch: 4, afterMismatch: 4, attachment: false, commandsCompared: 5, remainingStrokes: 1,
  command: { action_ref: 'ACTION4', data: {} }, current: [0, 2, [1, 1, 1, 1]], expected: [1, 2, [1, 1, 1, 1]],
  predictions: [[1, 2, [1, 1, 1, 1]]], goal: [2, 2, 2, 2],
  referenceBox: [2, 2, 3, 3], workBox: [20, 30, 21, 31], swatchBox: null, attachmentBox: null,
  initialObservation: false,
});
function rendered(facts: SurfaceCopyChoiceFacts) {
  const candidate = surfaceCopyChoice(facts, evidence);
  const captured = captureChoiceRationale(candidate, at);
  assert.ok(captured);
  return { candidate, captured, why: resolutionSentence(candidate.clause, palette, captured)!,
    check: resolutionSentence(candidate.expected, palette, captured)! };
}

// Synthetic selected states exercise the explanation contract; they are not
// native CD82 receipts and do not grant editorial admission.
test('the measured movement names the required position and prepares the next colored mark without painting', () => {
  const result = rendered(base());
  assert.match(result.why, /next mark with the green pigment needs the tool at the position below and to the right of the surface at pixel \(21, 31\)/);
  assert.match(result.why, /compatible model predicts that Right moves the tool.*prepare the next mark with the green pigment/);
  assert.match(result.check, /tool reaches the position below and to the right.*surface.*stays unchanged/);
  assert.doesNotMatch(result.why + result.check, /pose [0-9]|score|1 cell|1 square|completed/);
  assert.deepEqual(surfaceCopyChoice(result.candidate.facts as unknown as SurfaceCopyChoiceFacts, result.candidate.evidence), result.candidate);
});

test('an intermediate position is distinct from the final position needed for the next mark', () => {
  const result = rendered({ ...base(), desired: 2 });
  assert.match(result.why, /next mark with the green pigment needs the tool at the position directly below/);
  assert.match(result.why, /Right moves the tool to the position below and to the right/);
  assert.match(result.check, /reaches the position below and to the right/);
  assert.doesNotMatch(result.check, /reaches the position directly below/);
});

test('all eight measured angular sectors keep their direction without inventing a distance', () => {
  const phrases = ['directly to the right of', 'below and to the right of', 'directly below', 'below and to the left of',
    'directly to the left of', 'above and to the left of', 'directly above', 'above and to the right of'];
  for (let desired = 0; desired < 8; desired++) {
    const start = (desired + 4) % 8;
    const result = rendered({ ...base(), pose: start, desired,
      current: [start, 2, [1, 1, 1, 1]], expected: [desired, 2, [1, 1, 1, 1]] });
    assert.ok(result.why.includes(phrases[desired]!));
    assert.ok(result.check.includes(phrases[desired]!));
    assert.doesNotMatch(result.check, /cells|squares/);
  }
});

test('the first unknown command retains copying purpose, tied commands and each observable alternative', () => {
  const facts = { ...base(), initialObservation: true, models: 480, agreed: false, pose: 0, desired: 2,
    gain: 0, variants: 4, alternative: { command: { action_ref: 'ACTION2', data: {} }, gain: 0, variants: 4 },
    command: { action_ref: 'ACTION1', data: {} }, expected: null, afterMismatch: null,
    predictions: [[7, 2, [1, 1, 1, 1]], [5, 2, [1, 1, 1, 1]], [0, 2, [2, 2, 2, 2]], [0, 2, [1, 1, 1, 1]]] as const };
  const result = rendered(facts);
  assert.match(result.why, /SIC prepares the surface.*match the reference.*All 4 pixels differ/);
  assert.match(result.why, /projected progress of Up equals the projected progress of Down/);
  assert.match(result.why, /order of the commands ranks Up first.*distinguish 4 different returns/);
  assert.match(result.check, /above and to the right.*or.*above and to the left.*or.*4 pixels change.*or.*tool and.*surface.*stay unchanged/);
  assert.doesNotMatch(result.why, /192|confirmed|will/);
});

test('a swatch prepares the requested pigment while the copy stays unchanged', () => {
  const result = rendered({ ...base(), phase: 'swatch', active: 1, current: [0, 1, [1, 1, 1, 1]],
    expected: [0, 2, [1, 1, 1, 1]], command: { action_ref: 'ACTION6', data: { x: 10, y: 4 } },
    swatchBox: [9, 3, 11, 5] });
  assert.match(result.why, /next mark needs the green pigment.*red active pigment differs.*green swatch at pixel \(11, 5\).*prepare the next mark with the green pigment/);
  assert.match(result.check, /tool becomes green while the surface at pixel \(21, 31\) stays unchanged/);
  assert.doesNotMatch(result.check, /pixels change|reaches|completed/);
});

test('an unconfirmed smaller part remains a test and checks the actual projected painted pixels', () => {
  const result = rendered({ ...base(), phase: 'stamp', agreed: false, attachment: true,
    command: { action_ref: 'ACTION6', data: { x: 30, y: 20 } }, attachmentBox: [29, 19, 31, 21],
    expected: [0, 2, [2, 2, 2, 2]], afterMismatch: 0 });
  assert.match(result.why, /Test the smaller piece of the tool at pixel \(31, 21\).*produce the next mark with the green pigment/);
  assert.match(result.why, /model predicts.*reduces.*from 4 pixels to 0 pixels/);
  assert.match(result.check, /4 pixels change.*0 of 4 pixels differ from the reference/);
  assert.doesNotMatch(result.why, /observed stamp|confirmed|completed/);
});

test('a command that paints is explained as the mark, not another movement to prepare it', () => {
  const result = rendered({ ...base(), desired: 0, command: { action_ref: 'ACTION5', data: {} },
    expected: [0, 2, [2, 2, 1, 1]], afterMismatch: 2, remainingStrokes: 2 });
  assert.match(result.why, /produce the next mark with the green pigment from the current position of the tool/);
  assert.match(result.check, /2 pixels change.*2 of 4 pixels differ/);
  assert.doesNotMatch(result.why, /moves the tool|selected score/);
});

test('future evidence is rejected and a stored certificate cannot follow later edits to the selected state', () => {
  const facts = base();
  const candidate = surfaceCopyChoice(facts, evidence);
  const before = JSON.stringify(candidate);
  (facts.current[2] as number[])[0] = 3;
  assert.equal(JSON.stringify(candidate), before);
  const future = surfaceCopyChoice(base(), [ref(6)]);
  assert.equal(captureChoiceRationale(future, at), undefined);
});
