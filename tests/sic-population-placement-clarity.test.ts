import assert from 'node:assert/strict';
import test from 'node:test';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { assessPopulationSupport, createSicVerifyReferencePlacement, nextPopulationPlacementPiece } from '../src/sic/population-placement.ts';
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
function board(bodies = scene.bodies, selected = false, floor = scene.floor) {
  const rows = Array.from({ length: 16 }, () => Array<number>(24).fill(0));
  for (const [r, c] of floor) for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) rows[r * 4 + y]![c * 4 + x] = 1;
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

const plannedColor = { cell: [1, 1], appearance: 4, neighbors: [[0, 1], [2, 1], [1, 2]] } as const;
const witnessedColor = { ...plannedColor, mask: 11, evidenceRef: beforeRef };

test('only a measured return resolves an initial support question at the next proposal', async () => {
  const family = createSicVerifyReferencePlacement();
  await family.attachPrograms!({ async registerProgram(workflowId) {
    return { workflowId, async run() {
      return { result: 'P07', receipt: { workflow: workflowId, src_hash: 'fixture', src_status: 'completed' as const,
        executed_statements: [], all_executed_statements: [], instruction_quantum: 128 as const, instructions: 1,
        trace: [], execution_engine: 'logos-engine.typescript' as const, reference_commit: 'fixture', reference_semantic_hash: 'fixture' } };
    } };
  } });
  const observation = (observation_ref: string, revision: number) => ({ observation_ref, revision, palette,
    level_epoch: 1, frame_hash: observation_ref.split(':frame:')[1]!, coordinate_basis: 'screen' as const, entities: [],
    available_action_refs: ['ACTION3', 'ACTION4', 'ACTION6'], state: 'NOT_FINISHED', levels_completed: 0, unknowns: [], provenance: 'fixture' });
  const before = observation(beforeRef, 0), after = observation(afterRef, 1);
  const floor = [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1], [3, 2], [3, 3]] as const;
  const target: [number, number, number][] = [[0, 1, 3], [1, 1, 4], [2, 1, 3], [3, 3, 6]];
  const bodies = ([[0, 1], [1, 0], [1, 2], [2, 1], [3, 2]] as const).map(cell => ({ cell, appearance: 6 }));
  const first = board(bodies, false, floor);
  const second = board([{ cell: [0, 1], appearance: 3 }, { cell: [1, 1], appearance: 4 }, { cell: [1, 2], appearance: 5 },
    { cell: [2, 1], appearance: 3 }, { cell: [3, 2], appearance: 6 }], false, floor);
  const neighborhood = { 0: { appearance: 6, ref: beforeRef }, 1: { appearance: 3, ref: beforeRef }, 2: { appearance: 3, ref: beforeRef } };
  const support = { cells: [[1, 2]], unknownMasks: [11], evidence: [beforeRef] };
  const ordered = [
    { command: { action_ref: 'ACTION4', data: {} }, cell: [1, 0], expected: [1, 1], slot: [1, 1], ordered: true },
    { command: { action_ref: 'ACTION3', data: {} }, cell: [1, 1], expected: [1, 0], slot: [3, 3], ordered: true },
  ];
  family.restore({ state: { epoch: 1, frame: before.frame_hash, active: true, selection: [1, 0],
    scene: { ...scene, floor, target, bodies, population: bodies.length, zone_box: [0, 0, 15, 15] },
    controls: { ACTION3: { delta: [0, -1] }, ACTION4: { delta: [0, 1] } }, tried: [], evidence: [beforeRef], stopped: false,
    neighborEffectRef: beforeRef, neighborhood, support, ordered } });
  const choice = (p: NonNullable<Awaited<ReturnType<typeof family.propose>>>, i = 0) =>
    (p.steps![i]!.resolutionExplanation as { choice: ReturnType<typeof populationClarityChoice> }).choice;
  const initial = await family.propose(before, first, [], 10);
  assert.ok(initial);
  assert.equal(initial.correction, undefined);
  assert.deepEqual(initial.actions, ordered.map(step => step.command));
  const frozen = JSON.stringify(initial.steps);
  assert.deepEqual(choice(initial).facts.unknownMasks, [11]);
  assert.deepEqual(choice(initial).facts.unconfirmedColors, [{ ...plannedColor, projectedMask: 11 }]);
  assert.match(renderSentence(choice(initial).clause, palette), /remains unconfirmed/);
  assert.match(renderSentence(choice(initial).expected!, palette), /Compare the color of the piece at row 2, column 2 with green/);
  assert.ok(!choice(initial).evidence.includes(afterRef));
  assert.equal((await family.after(initial, 0, before, after, first, second)).seal_prefix, true);
  const result = await family.record(before, after, initial.actions[0]!, first, second, initial, 0, [second]);
  const returned = readPopulationPlacementReturn(result.resolutionObservation, beforeRef, afterRef);
  assert.ok(returned);
  assert.match(compose(returned), /moving piece at row 2, column 2 changed from brown to green/);
  const next = await family.propose(after, second, [], 10);
  assert.ok(next);
  assert.equal(next.correction, undefined);
  assert.equal(JSON.stringify(initial.steps), frozen);
  assert.deepEqual(next.actions, initial.actions.slice(1));
  assert.deepEqual(next.local.support, support);
  assert.deepEqual(choice(next).facts.unknownMasks, []);
  assert.deepEqual(choice(next).facts.unconfirmedColors, []);
  assert.deepEqual(choice(next).facts.witnessedColors, [{ ...witnessedColor, evidenceRef: afterRef }]);
  assert.ok(choice(next).evidence.includes(afterRef));
  const captured = captureChoiceRationale(choice(next), { observationRef: afterRef, sequence: 1, level: 1, stepIndex: 0 });
  assert.ok(captured);
  const why = renderSentence(captured.clause, palette);
  assert.match(why, /Action 1 showed green for this arrangement/);
  assert.doesNotMatch(why, /unconfirmed|changed the color/);
  assert.deepEqual(choice(next).facts.changedNeighbors, [[0, 1], [1, 2], [2, 1]]);
  assert.equal(choice(next).facts.neighborEffectRef, afterRef);
  assert.doesNotMatch(renderSentence(captured.expected!, palette), /color of the piece at row 2, column 2/);
  for (const appearance of [null, 3]) assert.equal(assessPopulationSupport({ target }, [[1, 2]],
    { ...neighborhood, 11: { appearance, ref: afterRef } }, beforeRef), null);
});

test('a departing neighbor calls for an intermediate color reading, not the planned color', () => {
  const departure: PopulationPlacementIntent = { ...intent, cell: [1, 2], expected: [1, 3], slot: [1, 3], emptySlots: [[1, 3]],
    witnessedColors: [{ ...witnessedColor, projectedMask: 3 }] };
  const change = populationClarityChoice(departure, [beforeRef]);
  const why = renderSentence(change.clause, palette), check = renderSentence(change.expected!, palette);
  assert.match(why, /plan requires the neighbors at row 1, column 2, row 3, column 2, and row 2, column 3/);
  assert.match(why, /earlier return showed green for this arrangement/);
  assert.match(check, /Compare the color of the piece at row 2, column 2\./);
  assert.doesNotMatch(check, /green/);
  const arrival = populationClarityChoice({ ...departure, cell: [1, 0], expected: [1, 1], slot: [1, 1], emptySlots: [[1, 1]],
    witnessedColors: [{ ...witnessedColor, projectedMask: 11 }] }, [beforeRef]);
  assert.equal(renderSentence(arrival.expected!, palette).match(/color of the piece at row 2, column 2 with green/g)?.length, 1);
  const detour = populationClarityChoice({ ...departure, cell: [1, 0], expected: [1, 1] }, [beforeRef]);
  assert.doesNotMatch(renderSentence(detour.expected!, palette), /green/);
  const selected = populationClarityChoice({ ...departure, phase: 'select', command: 6, expected: null,
    changedNeighbors: [[1, 1]], neighborEffectRef: beforeRef, witnessedColors: [witnessedColor] }, [beforeRef]);
  assert.match(renderSentence(selected.expected!, palette), /selection mark appears/);
  assert.doesNotMatch(renderSentence(selected.expected!, palette), /color/);
  const prior = { ...departure, changedNeighbors: [[1, 1] as const], neighborEffectRef: beforeRef, unknownMasks: [11],
    unconfirmedColors: [plannedColor], witnessedColors: [] };
  const pending = populationClarityChoice(prior, [beforeRef]);
  assert.match(renderSentence(pending.clause, palette), /remains unconfirmed with the planned neighbors/);
  assert.doesNotMatch(renderSentence(pending.clause, palette), /changed the color/);
  assert.deepEqual(pending.facts.changedNeighbors, prior.changedNeighbors);
  assert.ok(pending.evidence.includes(beforeRef));
  const unsourced = populationClarityChoice(prior, [afterRef]);
  assert.match(renderSentence(unsourced.clause, palette), /changed the color/);
  assert.equal(captureChoiceRationale(unsourced, { observationRef: afterRef, sequence: 1, level: 1, stepIndex: 0 }), undefined);
  const remote = populationClarityChoice({ ...departure, cell: [8, 8], expected: [7, 8], slot: [4, 4],
    changedNeighbors: [[1, 1]], neighborEffectRef: beforeRef, unknownMasks: [11], unconfirmedColors: [plannedColor], witnessedColors: [] }, [beforeRef]);
  assert.doesNotMatch(renderSentence(remote.clause, palette), /green|unconfirmed|earlier return/);
  assert.doesNotMatch(renderSentence(remote.expected!, palette), /row 2, column 2/);
});

test('an absent, foreign, future or inconsistent color witness cannot certify a planned response', () => {
  for (const evidenceRef of ['foreign', afterRef, beforeRef]) {
    const value = { ...intent, witnessedColors: [{ ...witnessedColor, evidenceRef }] };
    const evidence = evidenceRef === beforeRef ? [afterRef] : [beforeRef, evidenceRef];
    assert.equal(captureChoiceRationale(populationClarityChoice(value, evidence),
      { observationRef: evidenceRef === beforeRef ? afterRef : beforeRef, sequence: 1, level: 1, stepIndex: 0 }), undefined);
  }
  const value = { ...intent, witnessedColors: [witnessedColor] };
  const result = measurePopulationPlacementReturn(value, { ...scene, target: [[1, 1, 4]] }, board(), board(nextBodies), beforeRef, afterRef)!;
  assert.ok(readPopulationPlacementReturn(result, beforeRef, afterRef));
  for (const bad of [{ evidenceRef: afterRef }, { mask: 3 }, { appearance: 3 }, { projectedMask: 16 }])
    assert.equal(readPopulationPlacementReturn({ ...result, intent: { ...value, witnessedColors: [{ ...witnessedColor, ...bad }] } }, beforeRef, afterRef), undefined);
  assert.equal(readPopulationPlacementReturn({ ...result, intent: { ...value, unknownMasks: [11] } }, beforeRef, afterRef), undefined);
});

test('the next piece comes from the complete vacancy plan, never just a projected prefix or a later result', () => {
  type Step = Parameters<typeof nextPopulationPlacementPiece>[0];
  const select: Step = { cell: [1, 2], slot: [1, 3], expected: null, placementOrder: 'move_vacancy', ordered: true,
    command: { action_ref: 'ACTION6', data: { x: 9, y: 5 } } };
  const move: Step = { cell: [1, 2], slot: [1, 3], expected: [1, 3], ordered: true, command: { action_ref: 'ACTION4', data: {} } };
  const next: Step = { ...select, cell: [1, 1], slot: [1, 2] };
  const fill: Step = { ...move, cell: [1, 1], slot: [1, 2], expected: [1, 2] };
  const occupied = new Set(['[1,1]', '[1,2]']), order = [select, move, next, fill];
  for (const step of [select, move]) {
    const nextPiece = nextPopulationPlacementPiece(step, order, occupied);
    assert.deepEqual(nextPiece, [1, 1]);
    const plan = populationClarityChoice({ ...intent, phase: step === select ? 'select' : 'move',
      command: step === select ? 6 : 4, order: step.placementOrder ?? null, cell: step.cell, slot: step.slot,
      expected: step.expected, emptySlots: [[1, 3]], nextPiece, witnessedColors: [witnessedColor] }, [beforeRef]);
    const why = renderSentence(plan.clause, palette);
    assert.match(why, /The move should free the cell at row 2, column 3 for the piece at row 2, column 2/);
    assert.doesNotMatch(why, /preserves the access|route frees|has moved/);
    assert.doesNotMatch(renderSentence(plan.expected!, palette), /should free|with green/);
  }
  const linked = populationClarityChoice({ ...intent, phase: 'select', command: 6, expected: null,
    cell: select.cell, slot: select.slot, nextPiece: next.cell, order: 'move_vacancy', stepsToSlot: 1,
    unknownMasks: [], unconfirmedColors: [], witnessedColors: [] }, [beforeRef]);
  const linkedWhy = renderSentence(linked.clause, palette);
  assert.equal(linkedWhy.split('row 2, column 4').length, 2, linkedWhy);
  assert.match(linkedWhy, /requires 1 remaining move\./);
  assert.match(linkedWhy, /should free the cell at row 2, column 3 for the piece at row 2, column 2/);
  assert.deepEqual(nextPopulationPlacementPiece(move, order.slice(1), occupied), next.cell);
  assert.equal(nextPopulationPlacementPiece(select, order.slice(0, 2), occupied), undefined);
  assert.equal(nextPopulationPlacementPiece(move, order, new Set(['[1,2]'])), undefined);
  assert.equal(nextPopulationPlacementPiece(move, order, new Set([...occupied, '[1,3]'])), undefined);
  for (const bad of [ { ...next, slot: [2, 1] }, { ...next, placementOrder: 'keep_access' }, { ...next, cell: [1, 2] } ] as Step[])
    assert.equal(nextPopulationPlacementPiece(move, [move, bad, fill], occupied), undefined);
  assert.equal(nextPopulationPlacementPiece(move, [move, next], occupied), undefined);
  assert.equal(nextPopulationPlacementPiece(move, [move, next, { ...fill, cell: [0, 2] }], occupied), undefined);
  assert.equal(nextPopulationPlacementPiece(move, [move, next, { ...fill, expected: [2, 1] }], occupied), undefined);
  const far: Step = { ...next, cell: [1, 0] };
  const path = [move, far, { ...fill, cell: far.cell, expected: fill.cell }, fill];
  assert.deepEqual(nextPopulationPlacementPiece(move, path, new Set(['[1,0]', '[1,2]'])), far.cell);
  assert.equal(nextPopulationPlacementPiece(move, path, new Set(['[1,0]', ...occupied])), undefined);
});

test('support is a planned position, and unrelated selections do not raise the remote color question', () => {
  const selection: PopulationPlacementIntent = { ...intent, command: 6, phase: 'select', expected: null, order: 'move_vacancy',
    support: true, constrained: true, nextPiece: [3, 2], unknownMasks: [11], unconfirmedColors: [plannedColor] };
  const why = renderSentence(populationClarityChoice(selection, [beforeRef]).clause, palette);
  assert.match(why, /planned position at row 2, column 3/);
  assert.match(why, /should free the cell at row 2, column 2 for the piece at row 4, column 3/);
  assert.match(why, /remains unconfirmed/);
  assert.doesNotMatch(why, /Each entry|crosses the other slots/);
  const remote: PopulationPlacementIntent = { ...intent, phase: 'select', command: 6, expected: null, order: 'move_vacancy',
    cell: [7, 7], slot: [2, 3], unknownMasks: [11], unconfirmedColors: [plannedColor] };
  assert.doesNotMatch(renderSentence(populationClarityChoice(remote, [beforeRef]).clause, palette), /green|unconfirmed/);
  assert.match(renderSentence(populationClarityChoice({ ...remote, slot: [2, 1] }, [beforeRef]).clause, palette), /green/);
  const probe = populationClarityChoice({ ...remote, phase: 'probe', command: 1, expected: [6, 7] }, [beforeRef]);
  assert.doesNotMatch(renderSentence(probe.clause, palette), /green|unconfirmed/);
  const returned = measurePopulationPlacementReturn(intent, scene, board(), board(nextBodies), beforeRef, afterRef)!;
  assert.equal(readPopulationPlacementReturn({ ...returned, intent: { ...intent, nextPiece: [3, 2] } }, beforeRef, afterRef), undefined);
});
