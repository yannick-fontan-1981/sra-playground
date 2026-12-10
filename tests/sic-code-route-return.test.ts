import assert from 'node:assert/strict';
import test from 'node:test';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import { observedCodeReturn } from '../src/sic/code-route-return.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const beforeRef = 'program:epoch:3:revision:22:frame:abc', afterRef = 'program:epoch:3:revision:23:frame:def';
const at = [1, 2], origin = [1, 0], target = [2, 0], size = 2;
const initial = { schema: 'sic.program-return.v1', beforeRef, afterRef, point: [4, 9], origin, size, start: at };
const program = ['2','2','1','0'], path = [[1, 1], [1, 0], target, target];
const launch = { phase: 'run', columns: 4, runControl: [3, 8, 5, 10], origin, size, target, start: { at }, program, path };
const input = () => Array.from({ length: 11 }, () => Array(8).fill(0));
function record(facts: object, observationFacts: object, reason: string, won = false, before = input(), after = input(), frames = [after]) {
  const choice = { criterion: 'code.run_matching_route', facts, capturedAt: { observationRef: beforeRef, level: 3, sequence: 21 } } as CapturedChoiceRationale;
  const receipt = { command: 6, clickPosition: [4, 9], sequence: 22, fromLevel: 3, toLevel: 3,
    nativeCheck: { reason, observationRef: afterRef, matched: reason === 'observe_program_trace' ? null : true, observationFacts } } as DirectionalReturn;
  const clause = observedCodeReturn(choice, receipt, won, { before, after, frames });
  if (!clause) return;
  splitNativeState(observationFacts, 'code-observed');
  assert.ok(isReasoningClause(clause));
  return renderSentence(clause);
}

test('turning one switch on is not a movement or the effect of a future run', () => {
  const f = { phase: 'edit', selected: [4, 9], bit: 2, column: 3, nextOn: true };
  const edit = { ...initial, kind: 'edit', values: [0, 7], actor: [3, 4, 4, 5] };
  const before = input(), after = input();
  after[9]![4] = 7;
  const render = (facts: object) => record(f, facts, 'program_edit_observed', false, before, after);
  assert.match(render(edit)!, /switch at row 10, column 5 became active.*other settings and the piece stayed unchanged/);
  for (const patch of [{ beforeRef: 'earlier' }, { point: [4, 8] }, { afterRef: beforeRef }, { values: [7, 0] }])
    assert.equal(render({ ...edit, ...patch }), undefined);
  assert.match(record({ ...f, nextOn: false }, edit, 'program_edit_observed', false, after, before)!,
    /switch at row 10, column 5 became inactive/);
  after[4]![3] = 7;
  assert.equal(render(edit), undefined);
});

test('a pause requires a position through every highlighted step', () => {
  const program = ['0', '0', '0', '0'], f = { ...launch, phase: 'measure', program };
  const wait = { ...initial, kind: 'wait', program, stages: 4 };
  assert.match(record(f, wait, 'observe_program_trace')!, /all 4 highlighted steps.*as a pause/);
  assert.equal(record(f, { ...wait, stages: 3 }, 'observe_program_trace'), undefined);
  assert.equal(record(f, { ...wait, program: ['0', '1', '0', '0'] }, 'observe_program_trace'), undefined);
});

test('the interrupted run binds the blocked landing to the measured band and the returning piece', () => {
  const hazard = { ref: afterRef, steps: [1, 2, 3].map(instruction => ({ instruction, cells: [target] })) };
  const interrupted = { ...initial, kind: 'interrupted', program, positions: path.slice(0, 2), landing: target, returned: at, hazard };
  assert.match(record(launch, interrupted, 'observe_program_trace')!, /2 upward moves.*band covered.*step 2 through step 4.*returned to row 5, column 4/);
  for (const patch of [{ positions: [[1, 0]] }, { returned: [0, 0] }, { hazard: { ...hazard, ref: beforeRef } },
    { hazard: { ...hazard, steps: hazard.steps.filter(s => s.instruction !== 2) } }])
    assert.equal(record(launch, { ...interrupted, ...patch }, 'observe_program_trace'), undefined);
});

test('a retained tile requires a matching endpoint and program', () => {
  const leg = { ...launch, target: [3, 1], restart: target };
  const retained = { ...initial, program, kind: 'retained', end: target };
  assert.match(record(leg, retained, 'program_left_a_retained_start')!, /marked tile.*program stayed unchanged.*next run can begin at row 1, column 6/);
  assert.equal(record(leg, { ...retained, end: at }, 'program_left_a_retained_start'), undefined);
  assert.equal(record(leg, retained, 'program_did_not_retain_marked_start'), undefined);
});

test('level completion alone cannot stand in for the piece in the actual animation', () => {
  const arrival = { ...initial, kind: 'arrival', program, target, frame: 2, ink: 8, mask: [[0, 0], [1, 1]] };
  const frame = input();
  frame[0]![5] = frame[1]![6] = 8;
  const render = (f: object) => record(launch, f, 'official_boundary', true, input(), input(), [input(), frame]);
  assert.match(render(arrival)!, /Frame 2 showed the piece on the target at row 1, column 6.*completed level 3/);
  for (const patch of [{ frame: 1 }, { target: at }, { frame: 3 }, { ink: 0 }, { mask: [] }])
    assert.equal(render({ ...arrival, ...patch }), undefined);
  frame[0]![5] = 2;
  assert.equal(render(arrival), undefined);
});
