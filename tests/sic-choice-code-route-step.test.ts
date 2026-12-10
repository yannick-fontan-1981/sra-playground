import assert from 'node:assert/strict';
import test from 'node:test';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { codeRouteStepChoice } from '../src/sic/choice-code-route-step.ts';
import { codeProgramRationale, type CodeProgramFacts } from '../src/sic/choice-program-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

type Context = Parameters<typeof codeRouteStepChoice>[2];
const ref = (n: number) => 'lesson:epoch:1:revision:' + n + ':frame:adef';
const evidence = [ref(5), ref(1), ref(2), ref(3), ref(4)];
const click = (x: number, y: number) => ({ action_ref: 'ACTION6', data: { x, y } });
const scene: Context['scene'] = { origin: [10, 5], size: 3, goal: [1, 2], allowed: [[0, 0], [0, 1], [1, 1], [1, 2]],
  columns: [4, 8, 12, 16].map(x => [21, 24, 27].map(y => [x - 1, y, x + 1, y] as const)), button_box: [8, 29, 12, 33] };
const read = (v: ChoiceRationale) => {
  const c = captureChoiceRationale(v, { observationRef: ref(5), sequence: 5, level: 1, stepIndex: 0 });
  assert.ok(c?.expected);
  assert.doesNotThrow(() => splitNativeState(c, 'choice'));
  const palette = ['#000000', '#FF851B', '#4FCC30'];
  return [renderSentence(c.clause, palette), renderSentence(c.expected, palette)] as const;
};
const base = (f: CodeProgramFacts, ctx: Context, refs = evidence) =>
  assert.deepEqual(codeRouteStepChoice(f, refs, ctx), codeProgramRationale(f, refs));

const effect = { ref: ref(2), hue: 1, motion: [0, 0] };
const edit: CodeProgramFacts = { phase: 'edit', program: ['3', '3', '3', '0'], wanted: ['3', '3', '3', '7'], unknown: [],
  column: 3, bit: 0, columns: 4, selected: [16, 21], nextOn: true, goalPose: { hue: 1, rotation: 0, scale: 1 },
  routeSelection: { kind: 'fewest_edits', edits: 7 }, remainingEdits: 3, effects: [{ word: '7', ...effect }], effect };
const selection: Context = { command: click(16, 21), scene: { ...scene, goalPose: { hue: 1 } }, start: { at: [0, 0], scale: 1 } };

test('the top switch starts a color instruction without applying its effect yet', () => {
  const [why, check] = read(codeRouteStepChoice(edit, evidence, selection));
  assert.match(why, /all 3 settings active would change.*orange target.*3 edits remain.*step 4.*top switch at row 22, column 17/);
  assert.doesNotMatch(why, /7 edits/);
  assert.match(check, /top switch at row 22, column 17 becomes active while the other settings and the piece stay unchanged/);
  assert.doesNotMatch(check, /orange|target/);
  const [next] = read(codeRouteStepChoice({ ...edit, program: ['3', '3', '3', '4'], selected: [16, 24], bit: 1, remainingEdits: 2 },
    evidence, { ...selection, command: click(16, 24) }));
  assert.match(next, /1 of 3 settings is active at step 4.*next switch at row 25, column 17/);
  const [last] = read(codeRouteStepChoice({ ...edit, program: ['3', '3', '3', '6'], selected: [16, 27], bit: 2, remainingEdits: 1 },
    evidence, { ...selection, command: click(16, 27) }));
  assert.match(last, /2 of 3 settings are active.*last switch.*complete the measured pattern/);
});

test('a neighboring click, displaced instruction, unsupported color or stale edit count keeps the original certificate', () => {
  for (const change of [{ column: 2 }, { bit: 1 }, { remainingEdits: 7 }, { selected: [16, 24] }, { nextOn: false },
    { program: ['1','3','3','0'] }, { effect: { ...effect, hue: 2 } }, { effects: [{word: '6', ...effect}] }]) {
    base({ ...edit, ...change }, selection);
  }
  base(edit, { ...selection, command: click(16, 24) });
  base(edit, selection, [ref(5), ref(1)]);
});

const run: CodeProgramFacts = { phase: 'run', program: ['2', '1', '0', '2'], wanted: ['2', '1', '0', '2'],
  columns: 4, unknown: [], routeSelection: { kind: 'fewest_edits', edits: 3 }, target: [1, 2],
  effects: [{ word: '2', motion: [0, 1], ref: ref(1) }, { word: '1', motion: [1, 0], ref: ref(2) }],
  hazard: { ref: ref(3), steps: [{ instruction: 1, cells: [[1, 2]] }, { instruction: 2, cells: [[1, 2]] }] } };
const launch: Context = { scene, command: click(10, 31), start: { at: [0, 0], scale: 1 }, wait: { word: '0', ref: ref(4) } };

test('a timed run uses the observed pause and orders repeated movements by the actual program', () => {
  const result = codeRouteStepChoice(run, evidence, launch);
  const [why, check] = read(result);
  assert.match(why, /fewest edits.*pause at step 3.*target at row 13, column 15.*blocked cells from step 2 through step 3/);
  assert.match(check, /a downward step, a rightward step, a pause, and a downward step/);
  assert.match(check, /reaches the target.*game records level completion/);
  assert.deepEqual(result.facts.path, [[0, 1], [1, 1], [1, 1], [1, 2]]);
  assert.deepEqual(result.facts.wait, launch.wait);
});

test('a missing observation, unmatched switch, blocked landing or different button rules out the timed forecast', () => {
  for (const r of evidence.slice(1)) base(run, launch, evidence.filter(x => x !== r));
  base(run, { ...launch, wait: undefined });
  base(run, { ...launch, wait: { word: '4', ref: ref(4) } });
  base(run, { ...launch, command: click(10, 30) });
  base(run, { ...launch, start: { at: [1, 0], scale: 1 } });
  base({ ...run, program: ['2','0','0','2'] }, launch);
  base({ ...run, effects: [...run.effects!, run.effects![0]!] }, launch);
  base({ ...run, hazard: { ref: ref(3), steps: [{ instruction: 1, cells: [[1, 1]] }, { instruction: 2, cells: [[1, 2]] }] } }, launch);
});

test('interior switches retain their one-based rank from the top and exact position', () => {
  const controls = Array.from({ length: 5 }, (_, i) => [15, i * 3, 17, i * 3] as const);
  const ctx = { ...selection, command: click(16, 6),
    scene: { ...selection.scene, columns: [...scene.columns.slice(0, 3), controls] } };
  const f = { ...edit, program: ['3', '3', '3', '24'], wanted: ['3', '3', '3', '31'], bit: 2, selected: [16, 6],
    effects: [{ word: '31', ...effect }] };
  const [, check] = read(codeRouteStepChoice(f, evidence, ctx));
  assert.match(check, /Count 3 settings from the top at step 4.*switch at row 7, column 17 becomes active/);
  base(f, { ...ctx, scene: { ...ctx.scene, columns: [...scene.columns.slice(0, 3), controls.reverse()] } });
});

test('an unknown all-off sequence tests the piece without claiming a pause in advance', () => {
  const blank: CodeProgramFacts = { phase: 'measure', columns: 4, program: ['0', '0', '0', '0'], unknown: ['0'] };
  const [why, check] = read(codeRouteStepChoice(blank, evidence, launch));
  assert.match(why, /All 4 columns.*no active settings.*unknown.*button at row 32, column 11.*before the first edit/);
  assert.doesNotMatch(why, /pause|band/);
  assert.match(check, /shape after each highlighted step.*whether.*stays in place/);
  base({ ...blank, program: ['0', '1', '0', '0'] }, launch);
  base(blank, { ...launch, command: click(10, 30) });
  base({ ...blank, unknown: [] }, launch);
});

test('a direct forecast uses a witnessed pause before an obstacle has been measured', () => {
  const direct = { ...run, hazard: undefined };
  const [why, check] = read(codeRouteStepChoice(direct, evidence, launch));
  assert.match(why, /pause at step 3.*target/);
  assert.doesNotMatch(why + check, /blocked|band|marked tile/);
  base(direct, { ...launch, wait: undefined });
});

test('a relay is a provisional endpoint, not a prediction of level completion', () => {
  const staged: CodeProgramFacts = { ...run, routeSelection: { kind: 'fewest_runs_then_edits', remainingRuns: 2, edits: 2 },
    target: [2, 2], restart: [1, 2] };
  const ctx: Context = { ...launch, scene: { ...scene, goal: [2, 2], restarts: [[1, 2]] } };
  const [why, check] = read(codeRouteStepChoice(staged, evidence, ctx));
  assert.match(why, /2 runs.*marked tile at row 13, column 15.*blocked cells.*next run/);
  assert.match(check, /pause.*stays on the marked tile.*program stays unchanged/);
  assert.doesNotMatch(check, /level completion/);
  base(staged, { ...ctx, scene: { ...ctx.scene, restarts: [[1, 1]] } });
  base(staged, ctx, evidence.filter(r => r !== ref(3)));
  base({ ...staged, routeSelection: { kind: 'fewest_runs_then_edits', remainingRuns: 1, edits: 2 } }, ctx);
  const adjust: CodeProgramFacts = { ...staged, phase: 'edit', program: ['0','1','0','2'], nextOn: true,
    selected: [4, 24], column: 0, bit: 1, remainingEdits: 1, effect: run.effects![0] };
  const editContext = { ...ctx, command: click(4, 24) };
  const [reason, goal] = read(codeRouteStepChoice(adjust, evidence, editContext));
  assert.match(reason, /2 runs.*target.*Step 1 requires a downward move.*marked tile/);
  assert.match(reason, /Switch 2 must be active at step 1/);
  const combined = { ...adjust, wanted: ['5', '1', '0', '2'], remainingEdits: 2, selected: [4, 21], bit: 0,
    effect: { ...run.effects![0]!, word: '5' }, effects: [{ ...run.effects![0]!, word: '5' }, ...run.effects!] };
  const first = { ...ctx, command: click(4, 21) };
  assert.match(read(codeRouteStepChoice(combined, evidence, first))[0], /Switch 1 and switch 3 must be active at step 1/);
  base({ ...combined, wanted: ['3','1','0','2'] }, first);
  assert.match(goal, /Count 2 settings.*row 25, column 5/);
  base({ ...adjust, bit: 2 }, editContext);
  base({ ...adjust, remainingEdits: 2 }, editContext);
  base({ ...adjust, nextOn: false }, editContext);
});
