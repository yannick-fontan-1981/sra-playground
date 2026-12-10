import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { geometricPairChoice, projectedPoleChoice } from '../src/sic/choice-pole-orientation-clarity.ts';
import { captureChoiceRationale, choiceReasonClause, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { coupledPiecesKey } from '../src/sic/coupled-piece-settling.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const prior = 'orientation:epoch:1:revision:1:frame:a1', now = 'orientation:epoch:1:revision:2:frame:b2';
const refs = [now, prior];
const at = { observationRef: now, level: 1, sequence: 1, stepIndex: 0 };
const mark = { action: 1, observationRef: now, matched: true, reason: 'intermediate_orientation_confirmed', guard: 'paired_orientation_current' };
function read(raw: ChoiceRationale | undefined, continuation = false) {
  const choice = captureChoiceRationale(raw, { ...at, stepIndex: Number(continuation) }, continuation ? mark : undefined);
  assert.ok(choice?.expected);
  const why = resolutionSentence(choiceReasonClause(choice), [], choice);
  const check = resolutionSentence(choice.expected, [], choice);
  assert.ok(why && check); return { why, check };
}
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sic-choice-small-decisions.json', import.meta.url), 'utf8'));
const [first, second] = fixture.decisions.filter((r: { kind: string }) => r.kind === 'orientation')
  .map((r: { facts: unknown }) => r.facts);
const route = [{ action: first.command, expected: first.expected }, { action: second.command, expected: null }];
test('a geometric trial identifies the aligned body, click and mark, keeping the click separate from motion', () => {
  const { why, check } = read(geometricPairChoice(first.scene, route, 0, [prior]));
  assert.match(why, /marked cell at pixel \(27, 26\).*horizontal line/);
  assert.match(why, /marked faces.*pixel \(42, 26\).*Select.*pixel \(22, 26\).*quarter turn/);
  assert.match(check, /selection mark.*pixel \(22, 26\).*both pieces keep their positions and their orientations/);
  assert.doesNotMatch(check, /occupies|completion|quarter turn/);
});
test('release after the selected scene uses the preceding check and keeps Right hypothetical', () => {
  const trial = geometricPairChoice(first.scene, route, 1, [prior]);
  const { why, check } = read(trial, true);
  assert.match(why, /return of action 1.*pixel \(22, 26\) has the selection mark/);
  assert.match(why, /Right may rotate.*quarter turn.*pixel \(42, 26\)/);
  assert.match(why, /may move a piece onto the marked cell at pixel \(27, 26\)/);
  assert.match(check, /occupies the marked cell at pixel \(27, 26\).*records level completion/);
  assert.equal(captureChoiceRationale(trial, { ...at, stepIndex: 1 }, { ...mark, matched: false }), undefined);
});
test('the geometric source rejects a wrong mark, changed facing, wrong turn or absent evidence', () => {
  for (const mutation of ['click', 'mark', 'face', 'turn']) {
    const copy = structuredClone(route);
    if (mutation === 'click') copy[0]!.action.data.x++;
    if (mutation === 'mark') copy[0]!.expected.bodies.forEach((b: { selected: boolean }) => { b.selected = !b.selected; });
    if (mutation === 'face') copy[0]!.expected.bodies[1].direction = [0, 1];
    if (mutation === 'turn') copy[1]!.action.action_ref = 'ACTION3';
    assert.equal(geometricPairChoice(first.scene, copy, 1, [prior]), undefined);
  }
  assert.equal(geometricPairChoice(first.scene, route, 0, []), undefined);
});
test('a vertical pair with a different origin changes the selected object, turn and mark together', () => {
  const scene = { bodies: [
    { point: [8, 3] as const, direction: [1, 0] as const, selected: false },
    { point: [8, 19] as const, direction: [0, -1] as const, selected: false },
  ], goal: [8, 11] as const };
  const forecast = { ...scene, bodies: scene.bodies.map((b, i) => ({ ...b, selected: i === 0 })) };
  const plan = [{ action: { action_ref: 'ACTION6', data: { x: 8, y: 3 } }, expected: forecast },
    { action: { action_ref: 'ACTION3', data: {} }, expected: null }];
  const opening = read(geometricPairChoice(scene, plan, 0, [prior]));
  assert.match(opening.why, /vertical line.*pixel \(9, 20\).*Select.*pixel \(9, 4\)/);
  assert.match(read(geometricPairChoice(scene, plan, 1, [prior]), true).why, /Left may rotate.*pixel \(9, 12\)/);
});
type Facts = Parameters<typeof projectedPoleChoice>[0];
const pieces = [
  { point: [1, 1] as const, direction: 2, selected: false },
  { point: [7, 3] as const, direction: 2, selected: false },
  { point: [7, 4] as const, direction: 2, selected: false },
  { point: [1, 7] as const, direction: 3, selected: false },
  { point: [7, 7] as const, direction: 1, selected: true },
];
const goal = [7, 5] as const;
const projection: Facts = { pieces, goal, remaining: 6, arrangement: coupledPiecesKey(pieces),
  turns: [['ACTION3', -1], ['ACTION4', 1]], grid: { x: 11, y: 5, pitch: 5 },
  step: { action: { action_ref: 'ACTION4', data: {} }, focus: [7, 7],
    expected: pieces.map(p => p.selected ? { ...p, point: goal, direction: 2 } : p) } };
test('a measured turn retained in the route identifies the partners, motion and orientation check', () => {
  const { why, check } = read(projectedPoleChoice(projection, refs));
  assert.match(why, /matches the earlier prediction.*Right should rotate.*row 8, column 8.*quarter turn/);
  assert.match(why, /marked faces.*row 4, column 8.*row 5, column 8.*clockwise turn/);
  assert.match(why, /model predicts.*marked cell at row 6, column 8/);
  assert.match(check, /marked cell at row 6, column 8.*other pieces keep.*share the same orientation/);
  assert.doesNotMatch(why, /completed|recorded/);
});
test('the prepared click predicts the later arrival but checks only the current selection and unchanged board', () => {
  const before = pieces.map((p, i) => ({ ...p, selected: i === 1 }));
  const f: Facts = { ...projection, pieces: before, arrangement: coupledPiecesKey(before), next: projection.step,
    step: { action: { action_ref: 'ACTION6', data: { x: 46, y: 40 } }, focus: [7, 7], expected: pieces } };
  const { why, check } = read(projectedPoleChoice(f, refs));
  assert.match(why, /Select.*row 8, column 8.*marked cell at row 6, column 8 after the turn/);
  assert.match(check, /selection mark.*row 8, column 8.*all pieces keep/);
  assert.doesNotMatch(check, /row 6|completion/);
  assert.equal(projectedPoleChoice({ ...f, next: undefined }, refs), undefined);
  assert.equal(projectedPoleChoice({ ...f, grid: { ...f.grid, pitch: 7 } }, refs), undefined);
});
test('a stale continuation, a missing turn or a different occupant cannot certify a projected arrival', () => {
  assert.equal(projectedPoleChoice(projection, [now]), undefined);
  assert.equal(projectedPoleChoice({ ...projection, arrangement: 'stale' }, refs), undefined);
  assert.equal(projectedPoleChoice({ ...projection, turns: [] }, refs), undefined);
  assert.equal(projectedPoleChoice({ ...projection, turns: [['ACTION4', -1]] }, refs), undefined);
  assert.equal(projectedPoleChoice({ ...projection, goal: [7, 4] }, refs), undefined);
  assert.equal(projectedPoleChoice({ ...projection, step: { ...projection.step, probe: [] } }, refs), undefined);
  const expected = projection.step.expected.map((p, i) => ({ ...p, selected: i === 0 }));
  assert.equal(projectedPoleChoice({ ...projection, step: { ...projection.step, expected } }, refs), undefined);
});
