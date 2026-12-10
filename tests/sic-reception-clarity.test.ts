import assert from 'node:assert/strict';
import test from 'node:test';
import { receptionClarityChoice, exposureReceptionDisplay } from '../src/sic/choice-reception-clarity.ts';
import type { ReceptionChoiceFacts } from '../src/sic/choice-delivery-rationales.ts';
import type { ExposureBoard, ExposureState, ExposureScene } from '../src/sic/coupled-exposure.ts';
import { receptionComparisonFocus } from '../src/sic/reception-clarity-focus.ts';
import { observedSettledRegions } from '../src/sic/completion-evidence.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'reception-review:epoch:6:revision:195:frame:ab195';
const palette = ['#FFFFFF', '#CCCCCC', '#999999', '#666666', '#333333', '#000000',
  '#E53AA3', '#FF7BCC', '#F93C31', '#1E93FF', '#88D8F1', '#FFDC00', '#FF851B', '#921231', '#4FCC30', '#A356D6'];
const finalFacts: ReceptionChoiceFacts = { command: 'ACTION6', actor: [8, 4], kind: 'exposure', measured: true,
  exposure: { filledBefore: 7, filledAfter: 8, total: 8, newMatches: [[13, 3]], lostMatches: [],
    moved: [], recolored: [[13, 3]], restoresAll: true, beforeFacing: 0, afterFacing: 2,
    omission: { result: 'incomplete', remaining: 0 }, beforeActor: [8, 4], afterActor: [8, 4] } };
const display = { controlPoint: [61, 55] as const,
  changes: [{ before: { pos: [13, 3] as const, color: 9 }, after: { pos: [13, 3] as const, color: 8 }, requiredColor: 8 }] };

test('one remaining mismatch is not described as eight mismatched receivers', () => {
  const raw = receptionClarityChoice(finalFacts, [ref], display);
  const captured = captureChoiceRationale(raw, { observationRef: ref, sequence: 194, level: 6, stepIndex: 0 });
  assert.ok(captured?.expected);
  const why = renderSentence(captured.clause, palette), expected = renderSentence(captured.expected, palette);
  assert.match(why, /7 of 8 receivers contain the matching pieces/);
  assert.match(why, /receiver at row 4, column 14 requires the red piece/);
  assert.match(why, /blue piece at row 4, column 14 from blue to red/);
  assert.match(why, /would not fill all 8 receivers without Click at pixel \(62, 56\)/);
  assert.doesNotMatch(why, /mismatch of 8|8 mismatched/);
  assert.match(expected, /cursor at row 5, column 9 stays in place/);
  assert.match(expected, /rightward orientation/);
  assert.match(expected, /blue piece at row 4, column 14 becomes red/);
  assert.match(expected, /game completes this level/);
});

test('a suffix that succeeds without this input cannot be presented as needing it', () => {
  const raw = receptionClarityChoice({ ...finalFacts,
    exposure: { ...finalFacts.exposure!, omission: { result: 'complete', remaining: 3 } } }, [ref], display);
  const why = renderSentence(raw.clause, palette);
  assert.match(why, /remaining route can fill all 8 receivers without Click/);
  assert.doesNotMatch(why, /would not fill/);
});

test('the native projection preserves piece identity, motion and receiver color without changing states', () => {
  const board: ExposureBoard = { width: 8, height: 8, walls: [], goals: [{ cell: 10, color: 8 }],
    colors: { shadow: 9, lit: 8, linked: null, released: null } };
  const before: ExposureState = { actor: 30, facing: 0, pieces: [{ cell: 9, color: 9 }] };
  const after: ExposureState = { actor: 30, facing: 2, pieces: [{ cell: 10, color: 8 }] };
  const previous = JSON.stringify([board, before, after]);
  const detail = exposureReceptionDisplay(board, before, after, [60, 55]);
  assert.deepEqual(detail.changes, [{ before: { pos: [1, 1], color: 9 },
    after: { pos: [2, 1], color: 8 }, requiredColor: 8 }]);
  assert.equal(JSON.stringify([board, before, after]), previous);
});

test('the initial unknown direction has a located test and no invented measured movement', () => {
  const raw = receptionClarityChoice({ command: 'ACTION4', actor: [1, 2], kind: 'trial', measured: false,
    direction: [1, 0] }, [ref]);
  assert.ok(raw.expected);
  assert.match(renderSentence(raw.clause, palette), /Check whether Right produces/);
  assert.match(renderSentence(raw.expected, palette), /cursor reaches row 3, column 3/);
  assert.doesNotMatch(renderSentence(raw.clause, palette), /Right produced/);
});

test('a dial test checks the two actual colors and retains uncertainty about its effect', () => {
  const raw = receptionClarityChoice({ command: 'ACTION6', actor: [4, 3], target: { pos: [6, 3], color: 9 },
    receiver: { pos: [6, 3], color: 8 }, kind: 'dial', measured: false,
    bearing: [2, 0], dial: { point: [61, 55], vector: [6, 0] }, score: 2, alternatives: [] }, [ref]);
  assert.ok(raw.expected);
  const check = renderSentence(raw.expected, palette);
  assert.match(check, /Check whether the blue piece at row 4, column 7 becomes red/);
  assert.match(check, /blue piece at row 4, column 7 stays in place/);
  assert.match(check, /rightward orientation/);
});

test('the color comparison is captured before the command and rejects a future source', () => {
  const d = structuredClone(display);
  const raw = receptionClarityChoice(finalFacts, [ref], d);
  d.changes[0]!.after.color = 15;
  assert.match(renderSentence(raw.clause, palette), /from blue to red/);
  assert.equal(captureChoiceRationale({ ...raw, evidence: ['reception-review:epoch:6:revision:196:frame:ab196'] },
    { observationRef: ref, sequence: 194, level: 6, stepIndex: 0 }), undefined);
});

test('a temporary loss names its receiver and the delayed restoration site', () => {
  const f: ReceptionChoiceFacts = { command: 'ACTION1', actor: [5, 5], kind: 'exposure', measured: true,
    exposure: { filledBefore: 3, filledAfter: 2, total: 4, newMatches: [], lostMatches: [[5, 6]],
      moved: [[5, 5]], recolored: [], restoresAll: true, next: { after: 2, matches: [[5, 6]] },
      beforeFacing: 1, afterFacing: 1, beforeActor: [5, 5], afterActor: [5, 4] } };
  const raw = receptionClarityChoice(f, [ref]);
  const why = renderSentence(raw.clause, palette);
  assert.match(why, /would remove the match at row 7, column 6 temporarily/);
  assert.match(why, /should fill all 4 receivers/);
  assert.doesNotMatch(why, /restore all 4 matches/);
  assert.match(why, /match at row 7, column 6 after 2 additional commands/);
  assert.match(why, /cursor at row 6, column 6 should reach row 5, column 6/);
});

test('a beam rotation with a stationary cursor does not invent a next cursor position', () => {
  const raw = receptionClarityChoice({ command: 'ACTION6', actor: [2, 3],
    target: { pos: [4, 3], color: 15 }, receiver: { pos: [6, 3], color: 14 },
    kind: 'orient', measured: false, direction: [1, 0], distance: 2,
    bearing: [2, 0], dial: { point: [61, 55], vector: [6, 0] }, score: 2, alternatives: [] }, [ref],
  { expectedActor: [2, 3], expectedPiece: { pos: [5, 3], color: 14 }, controlPoint: [61, 55] });
  assert.doesNotMatch(renderSentence(raw.clause, palette), /requires the next position/);
  assert.match(renderSentence(raw.expected!, palette), /cursor stays in place/);
  assert.match(renderSentence(raw.expected!, palette), /purple piece at row 4, column 5 reaches row 4, column 6/);
});

test('a receiver being filled is named once and a single occupied receiver contains one matching piece', () => {
  const raw = receptionClarityChoice({ ...finalFacts,
    exposure: { ...finalFacts.exposure!, filledBefore: 1, filledAfter: 2 } }, [ref], display);
  const why = renderSentence(raw.clause, palette);
  assert.match(why, /1 of 8 receivers contains the matching piece\./);
  assert.match(why, /receiver at row 4, column 14 should contain the matching piece/);
  assert.doesNotMatch(why, /should match the position of the receiver/);
});

test('first-step comparison retains the fixed later commands and the actual target location', () => {
  const raw = receptionClarityChoice(finalFacts, [ref], { ...display,
    startComparison: { misses: 12, tested: 12, commands: 1, targets: [[13, 3]] } });
  const why = renderSentence(raw.clause, palette);
  assert.match(why, /selected route should fill the receiver at row 4, column 14 after 1 command/);
  assert.match(why, /12 other commands would leave a targeted receiver unmatched while the later commands stay unchanged/);
  assert.doesNotMatch(why, /only possible|all routes|shortest/);
});

test('comparison proof includes a distant receiver, both piece sites and the orientation control', () => {
  const scene: ExposureScene = { origin: [1, 1], size: [14, 10], pitch: 4, actor: [1, 1], actor_color: 11,
    bodies: [{ pos: [2, 2], color: 9 }], slots: [{ pos: [12, 8], color: 8 }], walls: [],
    dial: [{ point: [61, 55], vector: [6, 0], active: true }], layout: 'test' };
  const before: ExposureState = { actor: 15, facing: 2, pieces: [{ cell: 30, color: 9 }] };
  const after: ExposureState = { actor: 16, facing: 2, pieces: [{ cell: 31, color: 8 }] };
  const focus = receptionComparisonFocus(scene, [before, after]);
  const board = Array.from({ length: 64 }, () => Array(64).fill(0));
  const proof = observedSettledRegions(board, board, focus);
  assert.ok(proof);
  assert.deepEqual(proof.bounds, [5, 5, 62, 56]);
  assert.ok(focus.some(item => item.box[0] === 49 && item.box[1] === 33));
  assert.ok(focus.some(item => item.box[0] === 9 && item.box[1] === 9));
  assert.ok(focus.some(item => item.box[0] === 13 && item.box[1] === 9));
});
