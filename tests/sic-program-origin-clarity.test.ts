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

test('a shared central rank uses band order, a marked peer cannot be reported as a tie', () => {
  for (const shift of [0, 7]) {
    const f = facts(shift);
    f.probe = { width: 4, centralDistance: .5, candidates: [{ node: 0, rank: .5 }, { node: 1, rank: .5 }] };
    const tie = renderSentence(programOriginExplanation(f, [beforeRef]).clause);
    assert.match(tie, /tie for the central position.*leftmost node of the pair/);
    assert.ok(tie.includes('pixel (' + (11 + shift) + ', 6)'));
    f.probe = { ...f.probe, band: [2, 0, 1, 3], marked: [1], candidates: [{ node: 0, rank: .5 }] };
    const one = renderSentence(programOriginExplanation({ ...f, comparison: { compatible: [0, 2] } }, [beforeRef]).clause);
    assert.match(one, /2 possible origins.*mark excludes.*nearest candidate/);
    assert.doesNotMatch(one, /leftmost|tie for|unknown/);
  }
});

test('the measured trial and the two possible next landings are different evidence', () => {
  const f = facts();
  const start: [number, number] = [1, 2], goal: [number, number] = [15, 5];
  const choice: ProgramOriginFacts = { ...f, nodes: [...f.nodes, start], strategy: 'place_at_compatible_origin',
    origin: start, attempted: [0], word: ['d', 'r', 'r', 'd'], instructions: 4, probe: undefined,
    rules: { d: [['connected_neighboring_band', 1, 1]], r: [['cyclic_order', 1, 1]] },
    ruleCounts: [{ symbol: 'r', count: 1 }, { symbol: 'd', count: 1 }],
    comparison: { compatible: [3], path: [[0, 1], [1, 0], [0, 1], [2]], loops: [[0,1,0], [1,0,1]] },
    previousTrial: { beforeRef, afterRef, origin: 0, samples: { d: [[0, 2], [2, 1]], r: [[2, 1], [1, 2]] },
      moves: [[0, 2], [2, 1], [1, 2], [2, 1]].map(([a,b], i) => ({ from: f.nodes[a!]!, to: f.nodes[b!]!, instruction: i + 1, frame: i + 1 })) } };
  const draft = programOriginExplanation(choice, [afterRef, beforeRef]);
  const captured = captureChoiceRationale(draft, { observationRef: afterRef, level: 1, stepIndex: 0, sequence: 37 });
  assert.ok(captured);
  const text = renderSentence(captured.clause);
  assert.match(text, /all 4 measurements from action 37.*pixel \(2, 3\)/);
  assert.match(text, /2 possible landings.*\(5, 6\).*\(11, 6\).*2 repeated moves.*Both routes should reach.*step 4/);
  assert.doesNotMatch(text, /completed|will reach/);
  assert.doesNotMatch(renderSentence(programOriginExplanation(choice, [afterRef]).clause), /measurements|showed/);
  const swapped = { ...choice, previousTrial: { ...choice.previousTrial!, afterRef: beforeRef } };
  assert.doesNotMatch(renderSentence(programOriginExplanation(swapped, [afterRef, beforeRef]).clause), /measurements/);
  const revised = { ...choice, previousTrial: { ...choice.previousTrial!, samples: { d: [[0, 1] as const] } } };
  assert.doesNotMatch(renderSentence(programOriginExplanation(revised, [afterRef, beforeRef]).clause), /measurements/);
  const receipt = 'program-test:epoch:1:revision:3:frame:12345678';
  const confirmed = { ...choice, placed: true, strategy: 'run_from_compatible_origin',
    comparison: { ...choice.comparison!, measuredBy: afterRef } };
  const reason = (refs: string[]) => renderSentence(programOriginExplanation(confirmed, refs).clause);
  assert.match(reason([receipt, beforeRef, afterRef]), /Space.*all 4 measured instructions/);
  assert.doesNotMatch(reason([receipt, afterRef]), /measured instructions/);
  assert.doesNotMatch(reason([receipt, beforeRef]), /measured instructions/);
  const pending = { ...choice, placed: true, previousTrial: undefined, strategy: 'run_from_compatible_origin' };
  const check = renderSentence(programOriginExplanation(pending, [afterRef]).expected!);
  assert.match(check, /first landing.*\(5, 6\).*\(11, 6\).*step 4/);
  const swappedPaths = { ...choice, comparison: { ...choice.comparison!, loops: [[0,1,1], [1,0,0]] } };
  const noLoop = renderSentence(programOriginExplanation(swappedPaths, [afterRef, beforeRef]).clause);
  assert.doesNotMatch(noLoop, /repeated moves|return the piece|Both routes/);
  assert.ok(check.includes('pixel (' + (goal[0] + 1) + ', 6)'));
});

test('a single other visited node does not prove a stationary prefix', () => {
  const f: ProgramOriginFacts = { ...facts(), strategy: 'test_origin_for_new_instruction', probe: undefined,
    word: ['a','a','b'], ruleCounts: [{symbol:'a',count:1},{symbol:'b',count:0}],
    novel: { movement: 1, support: 2, alternatives: [{ origin: 0, movement: 1, support: 2 }, { origin: 1, movement: 2, support: 3 }] } };
  const reason = (n:number) => renderSentence(programOriginExplanation({ ...f,
    comparison: { compatible: [], stationaryPrefix: n } }, [beforeRef]).clause);
  assert.match(reason(2), /step 3 is unknown.*in place.*additional nodes/);
  assert.doesNotMatch(reason(0), /in place/);
});

test('a repeat trial needs a real intermediate frame during the same highlight before arrival', () => {
  const f: ProgramOriginReturn = { ...returned(), instructions: 2, viaMark: { instruction: 2, frame: 3, point: [7, 8] },
    destinationWitness: { instruction: 2, frame: 4 },
    moves: [...returned().moves, { instruction: 2, frame: 6, from: [10, 5], to: [15, 5] }] };
  assert.ok(readProgramOriginReturn(f, beforeRef, afterRef));
  assert.match(renderSentence(composeProgramOriginReturn(f)), /Frame 3.*\(8, 9\).*Frame 4.*\(16, 6\).*Step 2 stayed active/);
  for (const bad of [{frame:2},{frame:4},{instruction:1},{point:[15,5]},{point:[10,5]}]) {
    assert.equal(readProgramOriginReturn({ ...f, viaMark: { ...f.viaMark, ...bad } }, beforeRef, afterRef), undefined);
  }
  assert.equal(readProgramOriginReturn({ ...f, destinationWitness: null }, beforeRef, afterRef), undefined);
});

test('the next run carries an unresolved comparison, without claiming a new symbol or a known obstacle', () => {
  const f: ProgramOriginFacts = { ...facts(), strategy: 'measure_fixed_program_trace', probe: undefined, placed: true,
    ruleCounts: [{symbol:'a',count:1}], comparison: { compatible: [1,2] } };
  const why = renderSentence(programOriginExplanation(f, [beforeRef]).clause);
  assert.match(why, /2 possible origins.*uses Space to measure.*each highlighted instruction/);
  assert.doesNotMatch(why, /unknown|stop|block|orange|repeat/);
});
