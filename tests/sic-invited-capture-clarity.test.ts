import assert from 'node:assert/strict';
import test from 'node:test';
import fixture from './fixtures/sic-invited-capture-dame-f.json' with { type: 'json' };
import { measureReductionScene } from '../src/logos-engine/v6-invited-reduction.ts';
import { invitedCaptureChoiceRationale, type InvitedCaptureBoardFacts } from '../src/sic/choice-invited-capture.ts';
import type { CaptureChoiceFacts } from '../src/sic/choice-progress-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const sample = (sequence: number) => fixture.samples.find(value => value.sequence === sequence)!;
const facts = (sequence: number) => structuredClone(sample(sequence).facts) as unknown as CaptureChoiceFacts;
const evidence = (sequence: number) => sample(sequence).locations.citedEvidence;
async function initialBoard(sequence: 1 | 2): Promise<InvitedCaptureBoardFacts> {
  const scene = await measureReductionScene(fixture.initialPublicBoard.rows);
  assert.ok(scene);
  const { data } = sample(sequence).command;
  return { origin: scene.origin, pitch: scene.pitch, dimensions: [64, 64], cells: [...scene.cells.keys()].map(key => JSON.parse(key)),
    bodies: [...scene.bodies].map(([key, [ink]]) => ({ cell: JSON.parse(key), ink })),
    click: [data.x, data.y], untriedLandings: facts(sequence).exposed };
}
function finalBoard(): InvitedCaptureBoardFacts {
  const f = facts(65);
  // These two public anchors determine pitch 7 and origin (11,13): the
  // selected click (35,37) at logical (3,3), victim (42,30) at (4,2).
  // Victim color is absent from the retained F facts; leave it unknown.
  return { origin: [11, 13], pitch: 7, dimensions: [64, 64],
    cells: Array.from({ length: 36 }, (_, index) => [index % 6, Math.floor(index / 6)]),
    bodies: [{ cell: f.focus, ink: f.sourceInk }, { cell: f.victim!, ink: null }],
    click: [35, 37], untriedLandings: f.exposed };
}

test('the public first board locates the selection without borrowing the landings only observed afterwards', async () => {
  const board = await initialBoard(1);
  assert.deepEqual(board.origin, [14, 16]);
  assert.equal(board.pitch, 7);
  assert.equal(board.bodies.length, 5);
  const first = invitedCaptureChoiceRationale(facts(1), evidence(1), board);
  assert.ok(first?.expected);
  assert.match(renderSentence(first.clause), /piece at pixel \(32, 20\).*5 untested pieces/);
  assert.match(renderSentence(first.clause), /unknown in the current arrangement/);
  assert.doesNotMatch(renderSentence(first.clause), /pixel \(18, 34\)|pixel \(46, 34\)|2 highlighted landings|capture removes/);
  assert.match(renderSentence(first.expected), /highlighted landings appear while all 5 pieces stay in place/);
  const polluted = { ...facts(1), exposed: facts(2).exposed };
  const stillBefore = invitedCaptureChoiceRationale(polluted, evidence(1), board);
  assert.ok(stillBefore);
  assert.equal(renderSentence(stillBefore.clause), renderSentence(first.clause));
});

test('the next action names both actually offered cells, the selected source and the first untried click', async () => {
  const board = await initialBoard(2);
  const choice = invitedCaptureChoiceRationale(facts(2), evidence(2), board);
  assert.ok(choice?.expected);
  const why = renderSentence(choice.clause), check = renderSentence(choice.expected);
  assert.match(why, /selected piece at pixel \(32, 20\).*2 highlighted landings at pixel \(18, 34\) and pixel \(46, 34\)/);
  assert.match(why, /Click at pixel \(18, 34\) tests the unknown capture/);
  assert.doesNotMatch(why, /may remove|crossed piece|pixel \(0, 2\)|row 3, column 1/);
  assert.match(check, /selected piece at pixel \(32, 20\).*landing at pixel \(18, 34\)/);
  assert.match(check, /initial count of 5 pieces/);
  const differentReturn: CaptureChoiceFacts = { ...facts(2), exposed: [[0, 2], [2, 4]] };
  const otherOffers = invitedCaptureChoiceRationale(differentReturn, evidence(2), { ...board, untriedLandings: differentReturn.exposed });
  assert.ok(otherOffers);
  assert.match(renderSentence(otherOffers.clause), /pixel \(18, 34\) and pixel \(32, 48\)/);
  assert.doesNotMatch(renderSentence(otherOffers.clause), /pixel \(46, 34\)/);
  const next = facts(2);
  next.target = [4, 2];
  assert.equal(invitedCaptureChoiceRationale(next, evidence(2), board), undefined);
  const second = invitedCaptureChoiceRationale(next, evidence(2), { ...board, click: [45, 33], untriedLandings: [[4, 2]] });
  assert.ok(second);
  assert.match(renderSentence(second.clause), /Click at pixel \(46, 34\) tests/);
});

test('missing evidence, a displaced click, occupied landing or unavailable geometry cannot be certified', async () => {
  const board = await initialBoard(2), f = facts(2);
  assert.equal(invitedCaptureChoiceRationale(f, [], board), undefined);
  assert.equal(invitedCaptureChoiceRationale(f, evidence(2), { ...board, click: [18, 33] }), undefined);
  assert.equal(invitedCaptureChoiceRationale(f, evidence(2), { ...board, cells: board.cells.filter(cell => cell[0] !== 0 || cell[1] !== 2) }), undefined);
  assert.equal(invitedCaptureChoiceRationale(f, evidence(2), { ...board, dimensions: [20, 20] }), undefined);
  assert.equal(invitedCaptureChoiceRationale(f, evidence(2), { ...board, pitch: 0 }), undefined);
  const occupied = { ...board, bodies: [...board.bodies, { cell: [0, 2] as const, ink: 0 }] };
  assert.equal(invitedCaptureChoiceRationale({ ...f, population: 6 }, evidence(2), occupied), undefined);
});

test('a different measured grid maps the same logical discovery to different public pixels', async () => {
  const board = await initialBoard(2), f = facts(2);
  const shifted: InvitedCaptureBoardFacts = { ...board, origin: [8, 6], pitch: 8, click: [12, 26] };
  const choice = invitedCaptureChoiceRationale(f, evidence(2), shifted);
  assert.ok(choice?.expected);
  const why = renderSentence(choice.clause);
  assert.match(why, /piece at pixel \(29, 11\)/);
  assert.match(why, /pixel \(13, 27\) and pixel \(45, 27\)/);
  assert.doesNotMatch(why, /pixel \(32, 20\)|pixel \(18, 34\)|pixel \(46, 34\)/);
});

test('the final capture retains source, victim, landing and the surviving-color check; a contradictory source color fails closed', () => {
  const f = facts(65), board = finalBoard();
  const choice = invitedCaptureChoiceRationale(f, evidence(65), board);
  assert.ok(choice?.expected);
  const why = renderSentence(choice.clause), check = renderSentence(choice.expected);
  assert.match(why, /piece at pixel \(50, 24\).*landing at pixel \(36, 38\).*piece at pixel \(43, 31\)/);
  assert.match(why, /may preserve the color/);
  assert.match(why, /1 modeled command/);
  assert.doesNotMatch(why, /to the remaining pieces match|row 3, column 5/);
  assert.match(check, /piece at pixel \(43, 31\) disappears/);
  assert.match(check, /Compare the remaining piece with the displayed color/);
  const changed = { ...f, sourceInk: 12 };
  const orange = { ...board, bodies: board.bodies.map(body => ({ ...body, ink: body.cell[0] === 5 && body.cell[1] === 1 ? 12 : body.ink })) };
  assert.equal(invitedCaptureChoiceRationale(changed, evidence(65), orange), undefined);
  const movedVictim = { ...f, victim: [4, 3] as const };
  assert.equal(invitedCaptureChoiceRationale(movedVictim, evidence(65), board), undefined);
});

test('planned selection explains a complete modeled route; a shortened route cannot announce the final goal', () => {
  const planned = facts(52);
  const board: InvitedCaptureBoardFacts = { ...finalBoard(), bodies: planned.pending.map(cell =>
    ({ cell, ink: cell[0] === planned.focus[0] && cell[1] === planned.focus[1] ? planned.sourceInk : null })), untriedLandings: [] };
  const choice = invitedCaptureChoiceRationale(planned, evidence(52), board);
  assert.ok(choice?.expected);
  assert.match(renderSentence(choice.clause), /modeled capture may move.*required landing at pixel \(50, 24\).*piece at pixel \(43, 31\)/);
  assert.match(renderSentence(choice.expected), /highlight at pixel \(50, 24\) appears while all 9 pieces stay in place/);
  assert.doesNotMatch(renderSentence(choice.clause), /highlighted landing at pixel \(50, 24\)/);
  const shortened = { ...planned, route: planned.route!.slice(0, 2) };
  assert.equal(invitedCaptureChoiceRationale(shortened, evidence(52), board), undefined);
  const contradiction = { ...planned, route: [planned.route![0], { target: [5, 1], focus: [3, 3], victim: [4, 3] }, ...planned.route!.slice(2)] };
  assert.equal(invitedCaptureChoiceRationale(contradiction, evidence(52), board), undefined);
});

test('captured facts remain immutable and future evidence does not become a pre-command explanation', async () => {
  const board = await initialBoard(1), f = facts(1);
  const choice = invitedCaptureChoiceRationale(f, evidence(1), board);
  assert.ok(choice?.expected);
  const before = renderSentence(choice.clause);
  (f.focus as [number, number])[0] = 4;
  assert.equal(renderSentence(choice.clause), before);
  const ref = evidence(1)[0]!;
  const future = invitedCaptureChoiceRationale(facts(1), [ref.replace(':revision:1:', ':revision:2:')], board);
  assert.ok(future);
  assert.equal(captureChoiceRationale(future, { observationRef: ref, sequence: 0, level: 1, stepIndex: 0 }), undefined);
});
