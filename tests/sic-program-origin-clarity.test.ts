import assert from 'node:assert/strict';
import test from 'node:test';
import { programOriginExplanation, readProgramOriginReturn, composeProgramOriginReturn, measureProgramOriginReturn,
  type ProgramOriginFacts, type ProgramOriginReturn } from '../src/sic/program-origin-explanation.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';

const beforeRef = 'program-test:epoch:1:revision:1:frame:1234abcd';
const afterRef = 'program-test:epoch:1:revision:2:frame:abcd1234';
function facts(shift = 0): ProgramOriginFacts {
  return { strategy: 'test_central_program_node', origin: [4 + shift, 5], target: [15 + shift, 5],
    nodes: [[4 + shift, 5], [10 + shift, 5], [15 + shift, 5]],
    instructionBoxes: [[3, 20, 6, 23], [9, 20, 12, 23], [15, 20, 18, 23]],
    launch: 5, instructions: 3, placed: false, ruleCounts: [{ symbol: 'a', count: 0 }],
    word: ['a', 'a', 'a'], attempted: [], probe: { width: 3, centralDistance: 0, candidates: [{ node: 0, rank: 0 }] } };
}
test('placement question follows observed coordinates and preserves both instructions and other nodes', () => {
  for (const shift of [0, 9]) {
    const f = facts(shift), choice = programOriginExplanation(f, [beforeRef]);
    const captured = captureChoiceRationale(choice, { observationRef: beforeRef, sequence: 0, level: 1, stepIndex: 0 });
    assert.ok(captured);
    assert.ok(isReasoningClause(captured.clause)); assert.ok(isReasoningClause(captured.expected));
    const text = renderSentence(captured.expected!);
    assert.ok(text.includes('pixel (' + (5 + shift) + ', 6)'));
    assert.match(text, /instructions.*other nodes.*unchanged/);
    assert.doesNotMatch(renderSentence(captured.clause), /will reach|completed/);
  }
});
test('neighbor explanation names the actual marks and keeps their redirection hypothetical', () => {
  const f = facts(); delete f.probe;
  f.strategy = 'run_neighbor_effect_trial'; f.placed = true;
  f.neighbor = { repellers: [1], arrivals: [2, 2, 2], support: 2 };
  const choice = programOriginExplanation(f, [beforeRef]), text = renderSentence(choice.clause);
  assert.match(text, /may reach/); assert.match(text, /if.*mark at pixel \(11, 6\).*redirect/);
  assert.match(renderSentence(choice.expected!), /highlighted instruction/);
});
const returned = (): ProgramOriginReturn => ({
  schema: 'sic.program-origin-return.v1', beforeRef, afterRef, phase: 'run',
  origin: [4, 5], target: [15, 5], instructions: 3, launch: 5, completedLevel: 1,
  moves: [{ instruction: 1, from: [4, 5], to: [10, 5], frame: 2 }], destinationWitness: null, settledPosition: null,
});
test('official completion without an old-board destination witness does not claim physical arrival', () => {
  const f = returned(); const text = renderSentence(composeProgramOriginReturn(f));
  assert.match(text, /did not confirm.*arrival/); assert.match(text, /completed level 1/);
  assert.doesNotMatch(text, /piece reached/);
  const witnessed = renderSentence(composeProgramOriginReturn({ ...f, destinationWitness: { instruction: 3, frame: 4 } }));
  assert.match(witnessed, /piece reached.*pixel \(16, 6\).*last instruction was active/);
});
test('return reader rejects foreign anchors, missing placement evidence and invalid frame indices', () => {
  const f = returned(); assert.equal(readProgramOriginReturn(f, beforeRef, afterRef), f);
  assert.equal(readProgramOriginReturn(f, afterRef, beforeRef), undefined);
  assert.equal(readProgramOriginReturn({ ...f, moves: [{ ...f.moves[0], frame: -1 }] }, beforeRef, afterRef), undefined);
  assert.equal(readProgramOriginReturn({ ...f, moves: [null] }, beforeRef, afterRef), undefined);
  assert.equal(readProgramOriginReturn({ ...f, moves: [{ ...f.moves[0], from: [12, 12] }] }, beforeRef, afterRef), undefined);
  assert.equal(readProgramOriginReturn({ ...f, phase: 'placement', moves: [],
    placement: { color: null, confirmed: true, instructionsUnchanged: true, otherNodesUnchanged: true } }, beforeRef, afterRef), undefined);
});
test('a changed pixel alone cannot certify a placed piece or unchanged program', () => {
  const first = Array.from({ length: 24 }, () => Array<number>(24).fill(0)), second = structuredClone(first);
  second[5]![4] = 6;
  const before = { observation_ref: beforeRef, level_epoch: 1, levels_completed: 0, state: 'NOT_FINISHED' } as NativeObservation;
  const after = { ...before, observation_ref: afterRef };
  const measured = measureProgramOriginReturn({ layout: { nodes: [[4, 5, 4, 5], [10, 5, 10, 5], [15, 5, 15, 5]],
    boxes: [[3, 20, 6, 23], [9, 20, 12, 23], [15, 20, 18, 23]], word: ['a', 'a', 'a'], common_fill: 0 },
    origin: 0, target: 2, color: null, launch: 5, before, after, first, second, frames: [] });
  assert.equal(measured.placement?.confirmed, false);
  assert.equal(measured.placement?.instructionsUnchanged, false);
  assert.doesNotMatch(renderSentence(composeProgramOriginReturn(measured)), /allows.*run/);
});

test('malformed animation rasters and non-winning board changes cannot supply a destination witness', () => {
  const first = Array.from({ length: 24 }, () => Array<number>(24).fill(0));
  const before = { observation_ref: beforeRef, level_epoch: 1, levels_completed: 0, state: 'NOT_FINISHED' } as NativeObservation;
  const layout = { nodes: [[4, 5, 4, 5], [10, 5, 10, 5], [15, 5, 15, 5]],
    boxes: [[3, 20, 6, 23], [9, 20, 12, 23], [15, 20, 18, 23]], word: ['a', 'a', 'a'], common_fill: 0 };
  for (const after of [{ ...before, observation_ref: afterRef }, { ...before, observation_ref: afterRef, level_epoch: 2 }]) {
    const measured = measureProgramOriginReturn({ layout, origin: 0, target: 2, color: 6, launch: 5,
      before, after, first, second: first, frames: [[], [[6]], [[], [6]]] });
    assert.deepEqual(measured.moves, []); assert.equal(measured.destinationWitness, null);
  }
});
test('a later target witness does not imply that the first instruction was located', () => {
  const text = renderSentence(composeProgramOriginReturn({ ...returned(), moves: [],
    destinationWitness: { instruction: 3, frame: 4 } }));
  assert.match(text, /did not identify.*during the first instruction/);
  assert.match(text, /piece reached/);
});
test('a partial run preserves uncertainty about the settled position before comparing effects', () => {
  const text = renderSentence(composeProgramOriginReturn({ ...returned(), completedLevel: null }));
  assert.match(text, /did not identify the unique position of the piece on the settled board/);
  assert.doesNotMatch(text, /final position.*did not match|piece reached/);
  assert.match(text, /can compare.*possible effects/);
  const located = renderSentence(composeProgramOriginReturn({ ...returned(), completedLevel: null, settledPosition: [10, 5] }));
  assert.match(located, /final position at pixel \(11, 6\) did not match/);
  assert.doesNotMatch(located, /did not identify the unique position/);
});
test('a measurement run does not call retained instruction effects unmeasured', () => {
  const f = facts(); delete f.probe;
  f.strategy = 'measure_fixed_program_trace'; f.placed = true;
  const unknown = renderSentence(programOriginExplanation(f, [beforeRef]).clause);
  assert.match(unknown, /effect of step 1 is unknown/);
  f.ruleCounts = [{ symbol: 'a', count: 1 }];
  const retained = renderSentence(programOriginExplanation(f, [beforeRef]).clause);
  assert.doesNotMatch(retained, /unmeasured|unknown/);
  assert.match(retained, /uses Space.*measure.*after each highlighted instruction/);
});
test('unchanged instruction shapes do not claim that their highlighting colors stayed unchanged', () => {
  const f: ProgramOriginReturn = { ...returned(), phase: 'placement', completedLevel: null, moves: [],
    placement: { color: 6, confirmed: true, instructionsUnchanged: true, otherNodesUnchanged: true } };
  const text = renderSentence(composeProgramOriginReturn(f));
  assert.match(text, /shapes of 3 displayed instructions stayed unchanged\. The other nodes stayed unchanged/);
  assert.doesNotMatch(text, /shapes of .*instructions and/);
  assert.doesNotMatch(text, /(?:^|\. )(?:The )?3 displayed instructions stayed unchanged/);
  const expected = renderSentence(programOriginExplanation(facts(), [beforeRef]).expected!);
  assert.match(expected, /shapes of 3 displayed instructions stay unchanged\. Check that the other nodes stay unchanged/);
  assert.doesNotMatch(expected, /shapes of .*instructions and/);
});
