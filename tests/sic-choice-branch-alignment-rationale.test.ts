import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { branchAlignmentChoice } from '../src/sic/choice-motion-rationales.ts';
import type { BranchAlignmentFacts } from '../src/sic/choice-branch-alignment-rationale.ts';

const reference = 'branch:epoch:1:revision:8:frame:fe01acdb';
const capture = { observationRef: reference, sequence: 7, level: 1, stepIndex: 0 };
const base: BranchAlignmentFacts = {
  variant: 'directed', phase: 'move', total: 4, projected: 0, final: 4, remainingPieces: 2, moves: 12,
  emitting: false, deflecting: true, measuredControls: 4, untestedControls: 1, carried: false,
  model: { width: 18 }, positions: [103, 98, 240, 260], placements: [148, 188, 240, 204],
  projection: { deflection: { obstacle: 202, exits: [185, 221] }, served: [] }, minimumCost: null,
  step: { command: 'ACTION2', piece: { shape: 'vertical', from: [13, 5], landing: [13, 6], target: [4, 8] },
    deflection: { obstacle: [4, 11], exits: [[5, 10], [5, 12]] } },
};

function read(facts: BranchAlignmentFacts) {
  const choice = branchAlignmentChoice(facts, [reference]);
  assert.deepEqual(branchAlignmentChoice(JSON.parse(JSON.stringify(choice.facts)), choice.evidence), choice);
  const captured = captureChoiceRationale(choice, capture);
  assert.ok(captured?.expected);
  const why = resolutionSentence(captured.clause, [], captured);
  const check = resolutionSentence(captured.expected, [], captured);
  assert.ok(why && check);
  return { why, check };
}

test('measurement names the first available command and keeps the highlighted bar as a question', () => {
  const { why, check } = read({ ...base, variant: 'linear', phase: 'learn', total: 2, projected: null,
    final: null, remainingPieces: 0, deflecting: false, positions: [[12,16]],
    placements: null, moves: null, projection: null, measuredControls: 0, untestedControls: 5,
    step: { command: 'ACTION1', piece: { shape: 'horizontal', from: [12, 16] },
      untested: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5'] } });
  assert.match(why, /Up first among 5 untested commands/);
  assert.match(why, /horizontal bar at pixel \(13, 17\)/);
  assert.match(check, /new position.*pixel \(13, 17\).*highlight stays on the same bar/);
  assert.doesNotMatch(why + check, /release|moved|would reach/);
});

test('the current landing, later contact and two exit branches are three different facts', () => {
  const { why, check } = read(base);
  assert.match(why, /vertical bar at row 6, column 14 can reach row 9, column 5 in 12 moves/);
  assert.match(why, /route open for 2 remaining pieces/);
  assert.match(why, /from row 12, column 5 toward row 11, column 6 and row 13, column 6/);
  assert.match(why, /all 4 openings in the final layout/);
  assert.match(check, /Down moves the vertical bar to row 7, column 14/);
  assert.match(check, /would reach 0 of 4 openings if SIC released it after this move/);
  assert.match(check, /11 additional moves before the launch/);
  assert.doesNotMatch(check, /already|filled|confirmed/);
});

test('selection locates the marked bar and its future emission without predicting a movement yet', () => {
  const { why, check } = read({ ...base, phase: 'select', projected: null, moves: null,
    emitting: true, deflecting: false, remainingPieces: 1, projection: { emission: 260 },
    step: { command: 'ACTION6', piece: { shape: 'marked', from: [6, 10], target: [6, 13] }, emission: [8, 14] } });
  assert.match(why, /Select the marked bar at row 11, column 7 to move it to row 14, column 7/);
  assert.match(why, /second flow at row 15, column 9 after the launch/);
  assert.match(check, /highlight moves to the marked bar.*while all pieces stay in place/);
  assert.doesNotMatch(why + check, /redirect|would reach/);
});

test('a final stacked move checks the other bars and never invents intermediate flow coverage', () => {
  const { why, check } = read({ ...base, variant: 'stacked', carried: true, deflecting: false, moves: 1,
    projected: null, remainingPieces: 0, projection: [[4, 5], [2, 2]], positions: [[5, 5], [2, 2]],
    placements: [[4, 5], [2, 2]], step: { command: 'ACTION3',
      piece: { shape: 'marked', from: [5, 5], target: [4, 5], landing: [4, 5] } } });
  assert.match(why, /marked bar.*in 1 move\./);
  assert.match(check, /Left moves the marked bar to row 6, column 5.*other bars stay in place/);
  assert.doesNotMatch(check, /would reach|additional move/);
});

test('a linear placement counts commands separately and uses one-based image coordinates', () => {
  const { why, check } = read({ ...base, variant: 'linear', moves: 2, total: 3, final: 3, remainingPieces: 0,
    deflecting: false, minimumCost: 3, projected: 1, placements: [8], positions: [[4, 8]],
    projection: [[[8, 8]], 0], step: { command: 'ACTION4',
      piece: { shape: 'vertical', from: [4, 8], target: [12, 8], landing: [8, 8] } } });
  assert.match(why, /pixel \(5, 9\).*pixel \(13, 9\) in 2 moves/);
  assert.match(why, /3 remaining commands/);
  assert.match(check, /Right moves.*pixel \(9, 9\).*1 of 3 openings.*1 additional move before the launch/);
});

test('the chosen release key and the observation to make during the animation remain separate', () => {
  const launch = { ...base, phase: 'launch' as const, remainingPieces: 0, moves: null, deflecting: false,
    positions: base.placements, projection: null, projected: null, step: { command: 'ACTION5' } };
  const { why, check } = read(launch);
  assert.match(why, /modeled flow reaches all 4 openings in the current layout.*Use Space to release the flow/);
  assert.match(check, /Check whether the flow fills all 4 openings during the animation/);
  assert.doesNotMatch(why + check, /remaining pieces|additional moves|completed/);
  assert.match(read({ ...launch, step: { command: 'ACTION7' } }).why, /Use Action 7/);
  assert.equal(branchAlignmentChoice({ ...launch, final: null }, [reference]).expected, undefined);
});
