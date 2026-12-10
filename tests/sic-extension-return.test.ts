import assert from 'node:assert/strict';
import test from 'node:test';
import { extensionFinding, extensionObservation } from '../src/sic/extension-return.ts';
import { initialTurningPose, moveTurningPose, projectTurningPose, type TurningLayout, type TurningMove } from '../src/sic/turning-extensions.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const blank = () => Array.from({ length: 8 }, () => Array(8).fill(0));
const control = [5, 7] as const;
function read(q: object, data: ReturnType<typeof extensionObservation>, before: number[][], after: number[][], frames?: number[][][]) {
  const receipt = { command: 6, clickPosition: control, fromLevel: 4, nativeCheck: { observationRef: 'y', observationFacts: data } };
  const choice = { facts: q, criterion: 'gauges.distinguish_required_turn', capturedAt: { observationRef: 'x' } };
  const result = extensionFinding(receipt as never, choice as never, !!frames, { before, after, frames });
  return result && renderSentence(result);
}

test('A single change below the field is different from an identical board or a moving bar', () => {
  const before = blank(), after = blank();
  before[1]![2] = after[1]![2] = 3;
  before[1]![3] = after[1]![3] = 7;
  const layout = { marker: [3, 1], bodies: [[2, 1, 3, 1]] };
  const data = extensionObservation('x', 'y', 'fixed', { ...layout, field: [0, 0, 7, 5] });
  const q = { before: layout, kind: 'measure', selectedControl: control, colors: [3], markerInk: 7 };
  assert.equal(read(q, data, before, after), undefined);
  after[7]![6] = 1;
  assert.equal(read(q, data, before, after),'The bars stayed in place. The marker at pixel (4, 2) stayed in place. 1 pixel changed outside the field at pixel (7, 8).');
  after[1]![2] = 0;
  assert.equal(read(q, data, before, after), undefined);
});

test('Turn sign, landing, and winning frame can be checked separately', () => {
  const model: TurningLayout = { segments: [{ ink: 9, pivot: [2, 3], direction: [1, 0], length: 2,
    buttons: { turn: { at: control, box: [5, 7, 5, 7] } } }], quantum: 1, width: 8,
    field: [0, 0, 7, 5], obstacles: [], floor: 0, capInk: 4, markerInk: 13, marker: [3, 3], target: [2, 2], marks: [] };
  const pose = initialTurningPose(model), move: TurningMove = { body: 0, operation: 'turn' };
  const projected = projectTurningPose(model, moveTurningPose(pose, move, 1));
  const alternative = projectTurningPose(model, moveTurningPose(pose, move, -1));
  const q = { kind: 'turning', before: projectTurningPose(model, pose), expected: projected, opposite: alternative,
    projectionModel: model, projectionState: pose, selectedControl: control, selectedBody: 0,
    colors: [9], move, hypothesis: 1, markerInk: 13, directionKnown: false };
  const before = blank(), after = blank();
  before[3]![1] = 4; before[3]![2] = 9; before[3]![3] = 13;
  after[4]![2] = 4; after[3]![2] = 9; after[2]![2] = 13;
  const data = extensionObservation('x', 'y', 'turning', projected);
  assert.match(read(q, data, before, after)!, /counterclockwise rotation.*became vertical.*target at pixel \(3, 3\)/);
  assert.equal(read({ ...q, opposite: projected }, data, before, after), undefined);
  assert.equal(read(q, data, before, before), undefined);
  const completed = extensionObservation('x', 'y', 'turning', projected, 1);
  assert.equal(read(q, completed, before, after, [after]), undefined);
  assert.match(read(q, completed, before, blank(), [before, after])!, /Frame 2 showed.*SIC completed level 4/);
});
