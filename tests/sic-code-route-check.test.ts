import assert from 'node:assert/strict';
import test from 'node:test';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { codeRouteStepChoice, codeDemonstrationChoice } from '../src/sic/choice-code-route-step.ts';
import { codeProgramRationale, type CodeProgramFacts } from '../src/sic/choice-program-rationales.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { noun, renderSentence, renderTerm } from '../src/sic/reasoning-english.ts';

const evidence = ['sample:epoch:1:revision:3:frame:ffac', 'sample:epoch:1:revision:1:frame:beef'];
const click = (x: number, y: number) => ({ action_ref: 'ACTION6', data: { x, y } });
const columns = [2, 7].map(x => [6, 9, 12].map(y => [x - 1, y, x + 1, y] as const));
const effect = { ref: evidence[1]!, motion: [0, 0], resize: -1 };
const edit: CodeProgramFacts = { phase: 'edit', columns: 2, program: ['0', '5'], wanted: ['0', '7'], unknown: [],
  routeSelection: { kind: 'fewest_edits', edits: 4 }, column: 1, bit: 1, remainingEdits: 1, nextOn: true,
  selected: [7, 9], effect, effects: [{ ...effect, word: '7' }], projected: true };
const context: Parameters<typeof codeRouteStepChoice>[2] = { scene: { origin: [2, 0], size: 2, goal: [0, 1],
  allowed: [[0, 0], [0, 1]], columns, button_box: [3, 16, 5, 18] }, command: click(7, 9) };

function read(raw: ChoiceRationale, facts: CodeProgramFacts) {
  assert.deepEqual(raw.clause, codeProgramRationale(facts, evidence).clause);
  splitNativeState(raw, 'choice');
  const captured = captureChoiceRationale(raw, { sequence: 2, observationRef: evidence[0]!, level: 1, stepIndex: 0 });
  assert.ok(captured?.expected);
  return renderSentence(captured.expected, ['#000000', '#FF851B']);
}

test('a switch is counted from the top in the selected instruction without predicting a later resize', () => {
  const text = read(codeRouteStepChoice(edit, evidence, context), edit);
  assert.match(text, /Count 2 settings from the top at step 2.*row 10, column 8 becomes active.*other settings and the piece stay unchanged/);
  assert.doesNotMatch(text, /size|resize|route|target/);
  const off = { ...edit, program: ['0', '7'], wanted: ['0', '3'], bit: 0, selected: [7, 6], nextOn: false,
    effects: [{ ...effect, word: '3' }] };
  assert.match(read(codeRouteStepChoice(off, evidence, { ...context, command: click(7, 6) }), off),
    /Count 1 setting from the top at step 2.*row 7, column 8 becomes inactive/);
});

test('missing measurement, wrong bit, invalid column order or stale edit count keep the original choice', () => {
  for (const change of [{ column: 0 }, { bit: 0 }, { selected: [7, 12] }, { nextOn: false }, { remainingEdits: 2 },
    { program: ['1', '5'], remainingEdits: 2 }, { effects: [] }, { effects: [{ ...effect, word: '7', resize: 1 }] }]) {
    const facts = { ...edit, ...change };
    assert.deepEqual(codeRouteStepChoice(facts, evidence, context), codeProgramRationale(facts, evidence));
  }
  assert.equal(codeRouteStepChoice(edit, evidence.slice(0, 1), context).expected, undefined);
  assert.equal(codeRouteStepChoice(edit, evidence, { ...context, command: click(7, 12) }).expected, undefined);
  assert.equal(codeRouteStepChoice(edit, evidence, { ...context, scene: { ...context.scene,
    columns: columns.map(c => c.slice().reverse()) } }).expected, undefined);
});

const demo: CodeProgramFacts = { phase: 'demonstrator', columns: 2, program: ['3'], unknown: ['3'],
  exampleIndex: 0, untriedExamples: [0] };
const example = { columns, command: click(1, 17), box: [0, 16, 2, 18] as const, stage: [0, 0, 5, 4] as const };
const board: Parameters<typeof codeDemonstrationChoice>[2] = { command: example.command,
  rows: [[0, 0, 0, 0, 0, 0, 0, 1, 1]], start: { at: [0, 0], scale: 1 },
  scene: { examples: [example], button_box: [3, 16, 5, 18], origin: [7, 0], size: 2, hue: 1, mask: [[0, 0], [1, 0]] } };
test('test the highlighted example separately from the unchanged piece and its settings', () => {
  const text = read(codeDemonstrationChoice(demo, evidence, board), demo);
  assert.match(text, /Before each highlighted instruction.*position.*appearance.*selected example.*Compare.*result of the instruction/);
  assert.match(text, /orange piece at row 1, column 8 and its settings stay unchanged/);
  assert.doesNotMatch(text, /turns|moves|resizes/);
  for (const ctx of [{ ...board, rows: [] }, { ...board, command: click(4, 17) }, { ...board, scene: { ...board.scene,
    examples: [{ ...example, stage: [0, 0, 7, 4] as const }] } }]) {
    assert.deepEqual(codeDemonstrationChoice(demo, evidence, ctx), codeProgramRationale(demo, evidence));
  }
  assert.equal(codeDemonstrationChoice(demo, [], board).expected, undefined);
});

test('the English noun for a switch retains its singular and takes -es in the plural', () => {
  assert.equal(renderTerm(noun('switch')), 'the switch');
  assert.equal(renderTerm(noun('switch', { plural: true })), 'the switches');
});
