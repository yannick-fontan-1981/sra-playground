import assert from 'node:assert/strict';
import test from 'node:test';
import { placedPorts, type PortModel, type PortPose } from '../src/logos-engine/v6-port-assembly.ts';
import { PointSet } from '../src/logos-engine/v6-point-set.ts';
import { pairingObservation, portPairingFinding } from '../src/sic/port-pairing-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

function probe(turn = false) {
  const prior: PortPose[] = [[0, 1, 1], [0, 4, 2]];
  const next: PortPose[] = [turn ? [1, 1, 1] : [0, 3, 1], prior[1]!];
  const model: PortModel = { unit: 1, phase: [0, 0], width: 9, height: 6, marker: 9, background: 0, poses: prior,
    bodies: [
      { material: new PointSet([[0, 1], [1, 1], [1, 0]]), ports: new PointSet([[1, 1]]), known: true },
      { material: new PointSet([[0, 0], [1, 0]]), ports: new PointSet([[0, 0]]), known: true },
    ] };
  function board(poses: PortPose[]) {
    const rows = Array.from({ length: model.height }, () => Array(model.width).fill(0));
    poses.forEach((pose, i) => { for (const [x, y] of placedPorts(model, i, pose)[0]) rows[y]![x] = 2; });
    return rows;
  }
  const facts = { input: 'ACTION5', poses: prior, part: 0, pieceCell: [1, 2], knownBodies: [true, true], connectionCounts: [1, 1],
    ...(turn ? { strategy: 'orient_piece_for_matching', measuredTurn: 1, rotationProofRef: 'measurement' }
      : { strategy: 'translate_piece_for_matching', expected: next }) };
  const choice = { facts, criterion: turn ? 'ports.reuse_measured_rotation' : 'ports.shortest_separated_route',
    capturedAt: { observationRef: 'before' }, evidence: ['measurement', 'selection'] };
  const receipt = { command: 5, fromLevel: 7, nativeCheck: { observationRef: 'after', matched: true,
    observationFacts: pairingObservation(model, prior, next, 'before', 'after', turn ? undefined : 1) } };
  const boards = { before: board(prior), after: turn ? board(next) : board(prior), frames: [board(prior), board(next)] };
  const read = () => {
    const clause = portPairingFinding(receipt as never, choice as never, !turn, boards);
    return clause && renderSentence(clause);
  };
  return { choice, receipt, boards, read };
}

test('The solid cell identifies the piece, even when the intersection of its top and left bounds is empty', () => {
  const { read, choice } = probe();
  assert.equal(read(), 'The solid cell at row 3, column 2 identified the moving piece. Its top row and its leftmost column met at row 2, column 2. This point moved to row 2, column 4. The other pieces kept their positions and their orientations. Frame 2 showed the predicted arrangement. The measured points of connection formed 1 pair. The solid cells did not overlap. SIC completed level 7.');
  choice.facts.pieceCell = [1, 1];
  assert.equal(read(), undefined);
});

test('Neither an official result nor an adjacent frame proves an assembly', () => {
  const { read, receipt, boards } = probe();
  receipt.nativeCheck.observationFacts.frameIndex = 0;
  assert.equal(read(), undefined);
  receipt.nativeCheck.observationFacts.frameIndex = 1;
  boards.frames[1]![2]![5] = 0;
  assert.equal(read(), undefined);
});

test('Missing measurement, changed bystander, foreign return and unchanged board all block the turn', () => {
  const { read, choice, boards, receipt } = probe(true);
  assert.match(read()!, /quarter turn in the clockwise direction/);
  choice.evidence.shift();
  assert.equal(read(), undefined);
  choice.evidence.push('measurement');
  receipt.nativeCheck.observationRef = 'different';
  assert.equal(read(), undefined);
  receipt.nativeCheck.observationRef = 'after';
  boards.after[2]![5] = 0;
  assert.equal(read(), undefined);
  boards.after = boards.before;
  assert.equal(read(), undefined);
});
