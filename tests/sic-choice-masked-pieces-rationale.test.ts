import assert from 'node:assert/strict';
import test from 'node:test';
import { maskedPiecesChoice, type MaskedPiecesChoice } from '../src/sic/choice-masked-pieces-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { createSicMoveMaskedPieces } from '../src/sic/move-masked-pieces.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import type { NativePublicObservation } from '../src/logos-engine/v6-native-types.ts';
import type { SelectedRigidScene } from '../src/logos-engine/v6-selected-rigid-types.ts';

const ref = 'masked-synthetic:epoch:1:revision:1:frame:abcdef';
const scene: SelectedRigidScene = {
  geometry: { origin: [3, 3], q: 6, size: [4, 4], frame_color: 9 },
  bodies: [
    { key: '2', color: 2, position: [0, 0], mask: [[0, 0], [0, 1]] },
    { key: '10', color: 10, position: [1, 1], mask: [[0, 0]] },
  ],
  receptacle: { key: '2', position: [3, 4], mask: [[0, 0], [0, 1]] },
};
const base: MaskedPiecesChoice = {
  kind: 'move', scene, stepIndex: 0, command: 'ACTION4', models: 1,
  route: [
    [1, [1, 0], [[0, 0], [2, 1]]],
    [0, [1, 0], [[1, 0], [2, 1]]],
    [0, [0, 1], [[1, 1], [2, 1]]],
  ],
  variants: [[[0, 0], [2, 1]]],
};
const compose = (facts: MaskedPiecesChoice) => {
  const value = maskedPiecesChoice(facts, [ref]);
  assert.ok(value);
  return value;
};

test('the preparatory move identifies the later piece and the exact vacancy it needs', () => {
  const before = structuredClone(base);
  const value = compose(base), text = renderSentence(value.clause);
  assert.match(text, /later move of the piece at row 1, column 1 needs the space at row 2, column 2/);
  assert.match(text, /move the piece at row 2, column 2 to row 2, column 3 to free the space at row 2, column 2/i);
  assert.deepEqual(value.facts.dependency, { pieceIndex: 0, routeStep: 2, cell: [1, 1], projected: [1, 0] });
  assert.deepEqual(base, before, 'explaining the route cannot mutate the chosen route or public scene');
});

test('selection announces what the following move prepares without claiming that the click moved a piece', () => {
  const value = compose({ ...base, kind: 'select', command: 'ACTION6', variants: [] });
  assert.match(renderSentence(value.clause), /Select the piece at row 2, column 2 to prepare the next move to row 2, column 3/);
  assert.match(renderSentence(value.expected!), /highlight marks the piece at row 2, column 2/);
  assert.match(renderSentence(value.expected!), /check whether the directional test moves the piece at row 2, column 2/i);
  assert.match(renderSentence(value.clause), /but the piece at row 2, column 2 occupies this space/);
  assert.match(renderSentence(value.clause), /prepare the next move to row 2, column 3 to free this space/);
  assert.match(renderSentence(value.clause), /planned route may fit the complete outline of the piece at row 1, column 1 into the marked opening at row 5, column 4 over 3 remaining moves/);
  assert.match(renderSentence(value.expected!), /receiver remains unconfirmed if all pieces stay in place/i);
  assert.deepEqual(value.facts.before, scene.bodies.map(body => body.position));
});

test('an indirect dependency names the next piece that uses the vacancy, without inventing a direct target dependency', () => {
  const copy = structuredClone(base);
  copy.scene.bodies.push({ key: '11', color: 11, position: [1, 2], mask: [[0, 0]] });
  copy.route = [
    [1, [1, 0], [[0, 0], [2, 1], [1, 2]]],
    [2, [0, -1], [[0, 0], [2, 1], [1, 1]]],
    [2, [0, -1], [[0, 0], [2, 1], [1, 0]]],
    [2, [1, 0], [[0, 0], [2, 1], [2, 0]]],
    [0, [1, 0], [[1, 0], [2, 1], [2, 0]]],
  ];
  const value = compose(copy);
  assert.equal((value.facts.dependency as { pieceIndex: number }).pieceIndex, 2);
  assert.match(renderSentence(value.clause), /later move of the piece at row 3, column 2/);
});

test('a continuation uses the preceding planned positions, rather than stale positions from the first proposal', () => {
  const value = compose({ ...base, stepIndex: 2, command: 'ACTION2' });
  assert.deepEqual(value.facts.from, [1, 0]);
  assert.deepEqual(value.facts.to, [1, 1]);
  assert.equal(value.facts.remainingMoves, 1);
  assert.match(renderSentence(value.clause), /Move the piece at row 1, column 2 to row 2, column 2/);
  assert.equal(value.facts.routeStepIsNotActionNumber, true);
});

test('the control test preserves blocked and moving alternatives, the next needed direction and command identity', () => {
  const value = compose({ ...base, kind: 'probe', command: 'ACTION1', models: 3,
    variants: [[[0, 0], [1, 1]], [[0, 0], [2, 1]], [[0, 0], [1, 2]]] });
  assert.match(renderSentence(value.clause), /next move.*needs the rightward movement/i);
  assert.match(renderSentence(value.clause), /3 compatible hypotheses predict 3 different positions after Up/);
  assert.match(renderSentence(value.expected!), /row 2, column 2, row 2, column 3, and row 3, column 2/);
  assert.match(renderSentence(value.expected!), /positions of all pieces/);
  assert.deepEqual(value.facts.variants, [[[0, 0], [1, 1]], [[0, 0], [2, 1]], [[0, 0], [1, 2]]]);
});

test('a control probe for a temporary detour does not claim an immediate approach to the opening', () => {
  const copy = structuredClone(base);
  copy.kind = 'probe'; copy.command = 'ACTION3';
  copy.scene.bodies[0]!.position = [2, 2];
  copy.scene.receptacle.position = [3, 4];
  copy.route = [[0, [-1, 0], [[1, 2], [1, 1]]]];
  copy.variants = [[[1, 2], [1, 1]], [[2, 2], [1, 1]]];
  copy.models = 2;
  const value = compose(copy);
  assert.equal(value.facts.dependency, null);
  assert.match(renderSentence(value.clause), /leftward movement to follow the planned route/);
  assert.doesNotMatch(renderSentence(value.clause), /to approach/);
});

test('the final fit keeps the full mask, preservation of other pieces and official completion as separate checks', () => {
  const final = structuredClone(base);
  final.scene.bodies[0]!.position = [3, 3];
  final.route = [[0, [0, 1], [[3, 4], [1, 1]]]];
  final.command = 'ACTION2';
  const value = compose(final), expected = renderSentence(value.expected!);
  assert.equal(value.facts.finalFit, true);
  assert.match(expected, /complete outline of the piece with 2 cells occupies the marked opening at row 5, column 4/);
  assert.match(expected, /other pieces stay at the earlier positions/);
  assert.match(expected, /game advances the level/);
  const captured = captureChoiceRationale(value, { observationRef: ref, sequence: 0, level: 1, stepIndex: 0 });
  assert.ok(captured, 'the complete typed grammar and prior evidence are capturable');
});

test('a cell reoccupied before its later use is not attributed to the earlier release', () => {
  const value = compose({ ...base, route: [
    [1, [1, 0], [[0, 0], [2, 1]]],
    [1, [-1, 0], [[0, 0], [1, 1]]],
    [1, [1, 0], [[0, 0], [2, 1]]],
    [0, [1, 0], [[1, 0], [2, 1]]],
  ] });
  assert.equal(value.facts.dependency, null);
  assert.doesNotMatch(renderSentence(value.clause), /to free the space/);
});

test('no dependency is fabricated when the retained suffix contains no use of the vacated space', () => {
  const value = compose({ ...base, route: [base.route[0]!] });
  assert.equal(value.facts.dependency, null);
  assert.doesNotMatch(renderSentence(value.clause), /to free the space/);
});

test('the native family attaches the composed certificate before issuing the first selection', async () => {
  const rows = Array.from({ length: 44 }, () => Array<number>(40).fill(0)), q = 6, ox = 3, oy = 3;
  for (let x = 1; x <= 28; x++) rows[1]![x] = 9;
  for (let y = 2; y <= 28; y++) { rows[y]![1] = 9; rows[y]![28] = 9; }
  const fill = (ink: number, at: readonly [number, number], mask: readonly (readonly [number, number])[]) => {
    for (const [dx, dy] of mask) for (let y = 1; y < q - 1; y++) for (let x = 1; x < q - 1; x++)
      rows[oy + (at[1] + dy) * q + y]![ox + (at[0] + dx) * q + x] = ink;
  };
  fill(2, [0, 0], [[0, 0], [0, 1]]);
  fill(10, [2, 0], [[0, 0], [0, 1], [1, 1]]);
  fill(11, [3, 0], [[0, 0]]);
  for (let y = 27; y <= 38; y++) for (let x = 3; x <= 8; x++)
    if (x === 3 || x === 8 || y === 27 || y === 38) rows[y]![x] = 2;
  const available = ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION6'];
  const packet: NativePublicObservation = { frame_rows: rows, frame_packet: [rows], level: 1,
    levels_completed: 0, state: 'IN_PROGRESS', step_index: 1, available_action_refs: available,
    frame_hash: await publicFrameHash(rows) };
  const observation = await measureNativeObservation(packet, 1, 'masked-attachment-synthetic');
  const family = createSicMoveMaskedPieces();
  const offer = await family.propose(observation, rows, available.map(action_ref => ({ action_ref, data: {} })), 16);
  assert.ok(offer);
  assert.equal(offer.actions[0]!.action_ref, 'ACTION6');
  const steps = offer.steps as { resolutionExplanation: { choice: unknown; why: string } }[];
  const captured = captureChoiceRationale(steps[0]!.resolutionExplanation.choice,
    { observationRef: observation.observation_ref, sequence: 0, level: 1, stepIndex: 0 });
  assert.ok(captured);
  assert.equal(captured.criterion, 'masked-pieces.route-vacancy-and-control-test.v1');
  assert.ok(captured.evidence.includes(observation.observation_ref));
  assert.ok(steps[0]!.resolutionExplanation.why, 'legacy wording remains available on the same native action');
});
