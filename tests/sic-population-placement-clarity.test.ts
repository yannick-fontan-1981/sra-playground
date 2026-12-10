import assert from 'node:assert/strict';
import test from 'node:test';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { populationClarityChoice, measurePopulationPlacementReturn, readPopulationPlacementReturn, composePopulationPlacementReturn,
  populationPlacementReturnFocus, populationUnconfirmedColors, type PopulationClarityScene, type PopulationPlacementIntent,
  type PopulationPlacementReturn } from '../src/sic/population-placement-clarity.ts';

const beforeRef = 'population-test:epoch:1:revision:0:frame:0123456789abcdef';
const afterRef = 'population-test:epoch:1:revision:1:frame:fedcba9876543210';
const intent: PopulationPlacementIntent = { phase: 'move', command: 4, cell: [1, 1], expected: [1, 2], slot: [1, 2], ordered: true,
  order: null, retainsSlot: false, support: false, inquiry: null, emptySlots: [[1, 2]], candidates: [{ cell: [1, 1], distance: 1 }],
  selectedDistance: 1, constrained: false, active: true, controls: 4, available: 4, changedNeighbors: [], neighborEffectRef: null,
  unknownMasks: [], stepsToSlot: null, nextCommand: null };
const scene: PopulationClarityScene = { q: 4, offset: [0, 0], floor: [[0, 2], [1, 1], [1, 2], [1, 3]],
  target: [[0, 2, 3], [1, 2, 3], [1, 3, 4]], bodies: [{ cell: [0, 2], appearance: 5 }, { cell: [1, 1], appearance: 3 }, { cell: [1, 3], appearance: 6 }],
  population: 3, reference_box: [20, 0, 22, 2], reference_digest: symbolicDigest([[7, 7, 7], [7, 7, 7], [7, 7, 7]]),
  background: 0, empty: 1, border: 2, observed_marker_overlays: [[1, 1, 9]] };
const palette = ['#FFFFFF', '#CCCCCC', '#999999', '#1E93FF', '#2ECC40', '#FF851B', '#924E00', '#FF4136', '#000000', '#F012BE'];
function board(bodies = scene.bodies, selected = false) {
  const rows = Array.from({ length: 16 }, () => Array<number>(24).fill(0));
  for (const [r, c] of scene.floor) for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) rows[r * 4 + y]![c * 4 + x] = 1;
  for (const body of bodies) for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) rows[body.cell[0] * 4 + y]![body.cell[1] * 4 + x] = body.appearance;
  for (let y = 0; y < 3; y++) for (let x = 20; x <= 22; x++) rows[y]![x] = 7;
  if (selected) rows[5]![5] = 9;
  return rows;
}
const nextBodies: PopulationClarityScene['bodies'] = [{ cell: [0, 2], appearance: 3 }, { cell: [1, 2], appearance: 3 }, { cell: [1, 3], appearance: 4 }];
const compose = (value: Parameters<typeof composePopulationPlacementReturn>[0]) => renderSentence(composePopulationPlacementReturn(value), palette);

test('selection is an immediate mark check, with the actual distance tie and future purpose kept separate', () => {
  const select = { ...intent, phase: 'select' as const, command: 6, expected: null, slot: null, ordered: false, active: false,
    candidates: [{ cell: [1, 1] as const, distance: 1 }, { cell: [3, 3] as const, distance: 1 }], controls: 0 };
  const rationale = populationClarityChoice(select, [beforeRef]);
  assert.ok(captureChoiceRationale(rationale, { observationRef: beforeRef, sequence: 0, level: 1, stepIndex: 0 }));
  assert.ok(isReasoningClause(rationale.expected));
  assert.match(renderSentence(rationale.clause), /observed order ranks the piece at row 2, column 2 first among 2 tied pieces/);
  assert.match(renderSentence(rationale.expected!), /selection mark appears/);
  assert.match(renderSentence(rationale.expected!), /pieces stay in the same cells/);
  assert.doesNotMatch(renderSentence(rationale.expected!), /reaches|moves|recolor/);
});

test('the measured selection cue allows a movement test only while every piece keeps its cell', () => {
  const select = { ...intent, phase: 'select' as const, command: 6, expected: null, nextCommand: 4 };
  const result = measurePopulationPlacementReturn(select, scene, board(), board(scene.bodies, true), beforeRef, afterRef, [1, 1])!;
  assert.ok(readPopulationPlacementReturn(result, beforeRef, afterRef));
  assert.match(compose(result), /selection mark appeared on|selection mark appeared at/);
  assert.match(compose(result), /All 3 pieces stayed in the same cells/);
  assert.match(compose(result), /SIC can use Right to test the movement/);
  const missing = measurePopulationPlacementReturn(select, scene, board(), board(), beforeRef, afterRef, [1, 1])!;
  assert.match(compose(missing), /selection.*remains unconfirmed/);
  const moved = measurePopulationPlacementReturn(select, scene, board(), board(nextBodies), beforeRef, afterRef, [1, 1])!;
  assert.equal(moved.selection, null);
  assert.doesNotMatch(compose(moved), /stayed in the same cells|can use Right/);
  assert.equal(readPopulationPlacementReturn({ ...result, selection: { ...result.selection, samples: [{ x: 23, y: 15, before: 0, after: 9 }] } }, beforeRef, afterRef), undefined);
});

test('the return reports the exact displacement and both stationary color changes, then the comparison they require', () => {
  const choice = populationClarityChoice(intent, [beforeRef]), frozen = JSON.stringify(choice);
  const result = measurePopulationPlacementReturn(intent, scene, board(), board(nextBodies), beforeRef, afterRef)!;
  assert.ok(readPopulationPlacementReturn(result, beforeRef, afterRef));
  const text = compose(result);
  assert.match(text, /from row 2, column 2 to row 2, column 3/);
  assert.match(text, /piece at row 1, column 3 stayed.*color changed from orange to blue/);
  assert.match(text, /piece at row 2, column 4 stayed.*color changed from brown to green/);
  assert.match(text, /SIC must compare the returned colors with the reference/);
  assert.equal(JSON.stringify(choice), frozen);
  const refusal = measurePopulationPlacementReturn(intent, scene, board(), board(), beforeRef, afterRef)!;
  assert.match(compose(refusal), /stayed in the same cell/);
  assert.match(compose(refusal), /must verify the predicted displacement/);
  assert.doesNotMatch(compose(refusal), /color changed|can use the measured displacement/);
});

test('a wrong movement, a missing piece or a changed reference cannot authorize continuation', () => {
  const wrongIntent = { ...intent, expected: [0, 1] as const };
  const wrong = measurePopulationPlacementReturn(wrongIntent, scene, board(), board(nextBodies), beforeRef, afterRef)!;
  assert.match(compose(wrong), /must verify the predicted displacement/);
  const missing = measurePopulationPlacementReturn(intent, scene, board(), board(nextBodies.slice(1)), beforeRef, afterRef)!;
  assert.equal(missing.after, null);
  const changedReference = board(nextBodies); changedReference[0]![20] = 8;
  assert.equal(measurePopulationPlacementReturn(intent, scene, board(), changedReference, beforeRef, afterRef)!.after, null);
  assert.equal(measurePopulationPlacementReturn(intent, scene, board().slice(0, 6), board(), beforeRef, afterRef), undefined);
  assert.equal(readPopulationPlacementReturn(wrong, beforeRef, 'foreign'), undefined);
  assert.equal(readPopulationPlacementReturn({ ...wrong, after: [{ cell: [1, 2], appearance: NaN }] }, beforeRef, afterRef), undefined);
});

test('a level counter or occupancy-only match cannot replace all matching colors in one frame', () => {
  const result = measurePopulationPlacementReturn(intent, scene, board(), board(nextBodies), beforeRef, afterRef, null, { level: 6, animationFrame: 4 })!;
  assert.ok(readPopulationPlacementReturn(result, beforeRef, afterRef));
  assert.match(compose(result), /All 3 reference positions have the matching pieces in the same frame/);
  const wrongColor = nextBodies.map((body, i) => i === 0 ? { ...body, appearance: 5 } : body);
  const partial = measurePopulationPlacementReturn(intent, scene, board(), board(wrongColor), beforeRef, afterRef, null, { level: 6, animationFrame: 4 })!;
  assert.match(compose(partial), /match of the required colors remains unconfirmed/);
  assert.doesNotMatch(compose(partial), /All 3 reference positions have/);
  const onlyScore = measurePopulationPlacementReturn(intent, scene, board(), null, beforeRef, afterRef, null, { level: 6 })!;
  assert.match(compose(onlyScore), /SIC completed level 6/);
  assert.doesNotMatch(compose(onlyScore), /matching pieces in the same frame/);
});

test('a prior color return is cited by its actual reference and an unknown neighborhood stays uncertain', () => {
  const value = { ...intent, changedNeighbors: [[0, 2] as const], neighborEffectRef: beforeRef, unknownMasks: [5],
    inquiry: { stationary: [0, 2] as const, mask: 5 } };
  const rationale = populationClarityChoice(value, [beforeRef]);
  assert.ok(captureChoiceRationale(rationale, { observationRef: beforeRef, sequence: 0, level: 1, stepIndex: 0 }));
  assert.match(renderSentence(rationale.clause), /color of the piece at row 1, column 3 remains unconfirmed after the new arrangement/);
  assert.match(renderSentence(rationale.expected!), /Compare the color of the piece at row 1, column 3/);
  assert.equal(captureChoiceRationale(populationClarityChoice({ ...value, neighborEffectRef: 'foreign' }, [beforeRef]),
    { observationRef: beforeRef, sequence: 0, level: 1, stepIndex: 0 }), undefined);
});

test('the moving piece color is measured at its destination even if no stationary neighbor changes', () => {
  const selfChanged = scene.bodies.map(body => body.cell[1] === 1 ? { cell: [1, 2] as const, appearance: 4 } : body);
  const result = measurePopulationPlacementReturn(intent, scene, board(), board(selfChanged), beforeRef, afterRef)!;
  assert.ok(readPopulationPlacementReturn(result, beforeRef, afterRef));
  assert.match(compose(result), /blue piece moved from row 2, column 2 to row 2, column 3/);
  assert.match(compose(result), /color of the moving piece at row 2, column 3 changed from blue to green/);
  assert.match(compose(result), /must compare the returned colors/);
  assert.doesNotMatch(compose(result), /can use the measured displacement/);
  assert.match(renderSentence(populationClarityChoice(intent, [beforeRef]).expected!), /Compare the color of the piece at row 2, column 3/);
});

test('an auxiliary planned position is never described as a reference slot', () => {
  const aux = { ...intent, support: true, constrained: true, stepsToSlot: 1 };
  const selected = populationClarityChoice({ ...aux, phase: 'select', command: 6 }, [beforeRef]);
  assert.match(renderSentence(selected.clause), /toward the planned position at row 2, column 3/);
  assert.doesNotMatch(renderSentence(selected.clause), /reference slot at row 2, column 3/);
  const result = measurePopulationPlacementReturn(aux, scene, board(), board(nextBodies), beforeRef, afterRef)!;
  assert.match(compose(result), /moving piece occupies the planned position at row 2, column 3/);
  assert.doesNotMatch(compose(result), /occupies the reference slot/);
  const foreignTarget = { ...result, intent, targets: [[0, 2, 3], [1, 3, 4]] as const };
  assert.match(compose(foreignTarget), /occupies the planned position/);
});

test('unconfirmed color identifies the exact planned neighbors without turning selection into their future test', () => {
  const targets = [[0, 1, 3], [1, 1, 4], [2, 1, 3]] as const;
  const unconfirmedColors = populationUnconfirmedColors(targets, [[1, 2]], [11]);
  assert.deepEqual(unconfirmedColors, [{ cell: [1, 1], appearance: 4, neighbors: [[0, 1], [2, 1], [1, 2]] }]);
  assert.deepEqual(populationUnconfirmedColors(targets, [], [11]), []);
  const choice = populationClarityChoice({ ...intent, phase: 'select', command: 6, unknownMasks: [11], unconfirmedColors }, [beforeRef]);
  assert.ok(captureChoiceRationale(choice, { observationRef: beforeRef, sequence: 0, level: 1, stepIndex: 0 }));
  assert.match(renderSentence(choice.clause, palette), /reference requires the green piece at row 2, column 2/);
  assert.match(renderSentence(choice.clause, palette), /response.*remains unconfirmed with the planned neighbors/);
  assert.doesNotMatch(renderSentence(choice.expected!, palette), /green|matching color/);
  const returned = measurePopulationPlacementReturn(intent, scene, board(), board(nextBodies), beforeRef, afterRef)!;
  assert.equal(readPopulationPlacementReturn({ ...returned, intent: { ...intent, unconfirmedColors: [
    { cell: [1, 1], appearance: 4, neighbors: [[3, 3]] },
  ] } }, beforeRef, afterRef), undefined);
});

test('the proof includes every changed neighbor, all stationary pieces during selection, and the origin at completion', () => {
  const before = [{ cell: [2, 2] as const, appearance: 3 }, ...([[1, 2], [3, 2], [2, 1], [1, 3], [3, 3]] as const).map(cell => ({ cell, appearance: 5 }))];
  const after = before.map((body, i) => i ? { ...body, appearance: 4 } : { cell: [2, 3] as const, appearance: 6 });
  const result: PopulationPlacementReturn = { schema: 'sic.population-placement.return.v1', beforeRef, afterRef,
    intent: { ...intent, cell: [2, 2], expected: [2, 3] }, before, after, targets: [[2, 3, 6]], grid: { pitch: 4, offset: [0, 0] }, selection: null };
  const focus = populationPlacementReturnFocus(result);
  assert.equal(focus.length, 7);
  for (const body of [...before, ...after]) assert.ok(focus.some(({ box }) => box[0] === body.cell[1] * 4 && box[1] === body.cell[0] * 4));
  const selected = populationPlacementReturnFocus({ ...result, intent: { ...result.intent, phase: 'select', command: 6 }, after: before });
  assert.equal(selected.length, before.length);
  const complete = populationPlacementReturnFocus({ ...result, completion: { level: 6, animationFrame: 1 } });
  assert.equal(complete.length, 7);
  assert.deepEqual(populationPlacementReturnFocus({ ...result, after: null }), []);
});

test('a prior neighbor change does not ask for a piece color in the cell the current move vacates', () => {
  const value = { ...intent, changedNeighbors: [[1, 1] as const], neighborEffectRef: beforeRef, unknownMasks: [11],
    unconfirmedColors: [{ cell: [1, 1] as const, appearance: 4, neighbors: [[0, 1] as const, [2, 1] as const, [1, 2] as const] }] };
  const text = renderSentence(populationClarityChoice(value, [beforeRef]).expected!, palette);
  assert.match(text, /Compare the color of the piece at row 2, column 3/);
  assert.doesNotMatch(text, /Compare the color of the piece at row 2, column 2/);
});
