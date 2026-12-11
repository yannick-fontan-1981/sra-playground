import assert from 'node:assert/strict';
import test from 'node:test';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { markedEditChoice, markedProgramChoice } from '../src/sic/choice-marked-collection-step.ts';
import { observedProgramChoiceRationale, type ProgramChoice, type ProgramWitness } from '../src/sic/observed-program-continuation.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC',
  '#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
const ref = 'trial:epoch:2:revision:5:frame:ee', earlier = 'trial:epoch:1:revision:4:frame:dd';
const read = (c: ChoiceRationale) => {
  const captured = captureChoiceRationale(c, { observationRef: ref, sequence: 4, level: 2, stepIndex: 0 });
  assert.ok(captured?.expected);
  return [renderSentence(captured.clause, palette), renderSentence(captured.expected, palette)];
};
const click = (x: number, y: number) => ({ action_ref: 'ACTION6', data: { x, y } });
const remove = { strategy: 'remove_marked_member', layers: [14, 11, 9, 10], markedMember: 10,
  markedContribution: 8, markedMembers: 1, markedControls: 1, command: 'ACTION6', runControls: 1 } as const;
const cyan = [2, 48, 6, 52] as const, red = [41, 54, 51, 58] as const;

test('the two marks suggest a removal experiment before the addition', () => {
  const [why, check] = read(markedEditChoice(remove, [ref], click(4, 50), cyan, red, [9, 11, 14]));
  assert.match(why!, /cyan layer at pixel \(5, 51\).*red control at pixel \(47, 57\).*may insert.*test|cyan layer.*may insert.*Test/);
  assert.match(why!, /check whether the click removes 1 of 4 layers/);
  assert.match(check!, /3 layers in blue, yellow, and green/);
  for (const colors of [[9, 11, 11], [9, 11], [9, 10, 11, 14]]) {
    assert.equal(markedEditChoice(remove, [ref], click(4, 50), cyan, red, colors).expected, undefined);
  }
  assert.equal(markedEditChoice(remove, [ref], click(46, 56), cyan, red, [9, 11, 14]).expected, undefined);
});

test('an insertion is separate from running the verified sequence with the single available command', () => {
  const add = { ...remove, strategy: 'insert_marked_contribution', markedMember: undefined, markedMembers: 0,
    confirmedEdit: ref, layers: [14, 11, 9] } as const;
  const [why, check] = read(markedEditChoice(add, [ref], click(46, 56), red, red, [8, 9, 11, 14]));
  assert.match(why!, /red control at pixel \(47, 57\).*whether the click inserts a red layer/);
  assert.match(check!, /4 layers in red, blue, yellow, and green/);
  const run = { ...add, strategy: 'run_edited_collection', markedControls: 0, markedContribution: undefined,
    command: 'ACTION5', layers: [8, 14, 11, 9] } as const;
  const command = { action_ref: 'ACTION5', data: {} };
  const prepared = markedEditChoice(run, [ref], command, undefined, undefined, null);
  assert.match(read(prepared)[0]!, /Action 4 matched.*marks disappeared.*Space/);
  assert.equal(markedEditChoice({ ...run, confirmedEdit: earlier }, [ref, earlier], command, undefined, undefined, null).expected, undefined);
});

const edit: ProgramChoice = { kind: 'compose_observed_program', region: [12, 54, 20, 58], action: click(16, 56),
  word: [9, 9], sceneMembers: [[1, 1, 8, 5]], display: { member_box: [1, 1, 8, 10], limit: 8, member_size: [8, 5] },
  actor: [31, 22, 36, 27], next: [32, 23], affected: [[21, 25, 24, 28]], forecast: null,
  searchCost: { edits: 4, runs: 2, deadlineReached: false }, searchAlternatives: [{ region: null, checked: 1, cost: null }] };
const program = (choice: ProgramChoice, vectors = [[4, -2]], evidence = [ref, earlier]) => {
  const witness: ProgramWitness = { model: { moves: [{ label: 9, vectors }], interaction: { label: 8 } }, epoch: 2, evidence };
  return markedProgramChoice(choice, observedProgramChoiceRationale(choice, witness, evidence));
};

test('the click inserts a move but only a run moves the stack', () => {
  const [why, check] = read(program(edit));
  assert.match(why!, /instruction at pixel \(17, 57\).*run.*upward motion with rightward motion.*neighboring stack/);
  assert.match(why!, /4 edits and 2 runs.*fewest commands among the tested sequences/);
  assert.match(check!, /2 layers after the edit.*controlled stack stays at pixel \(33, 24\)/);
  assert.doesNotMatch(check!, /motion|reach/);
  assert.match(read(program(edit, [[-4, 2]]))[0]!, /downward motion with leftward motion/);
  assert.equal(program({ ...edit, action: click(17, 56) }).expected, undefined);
  assert.equal(program(edit, [[4, -2]], [ref]).expected, undefined);
  assert.doesNotMatch(read(program(edit, [[4, -2], [-4, 2]]))[0]!, /rightward/);
  assert.doesNotMatch(read(program({ ...edit, searchCost: { edits: 4, runs: 2, deadlineReached: true } }))[0]!, /fewest/);
});

test('an interaction edit names the control but defers contact until a run', () => {
  const interaction: ProgramChoice = { ...edit, word: [8, 14, 9, 9], sceneMembers: Array(3).fill([1, 1, 8, 5]),
    region: [42, 54, 50, 58], action: click(46, 56) };
  const choice = program(interaction);
  assert.equal(choice.facts.interaction, true);
  assert.match(read(choice)[0]!, /Insert the instruction at pixel \(47, 57\).*next run.*can reduce a neighboring stack when the stacks touch/);
  assert.match(read(choice)[1]!, /4 layers after the edit/);
  assert.equal(program({ ...interaction, action: click(45, 56) }).expected, undefined);
  const tied = { ...interaction, searchAlternatives: [{ region: null, checked: 1, cost: { edits: 3, runs: 3 } }] };
  assert.doesNotMatch(read(program(tied))[0]!, /when the stacks touch|fewest/);
  assert.doesNotThrow(() => splitNativeState(choice, 'choice'));
  assert.doesNotThrow(() => splitNativeState(program(edit, [[4, -2], [-4, 2]]), 'choice'));
});

test('the round compares the other stacks only and checks the return to the editing site', () => {
  const run: ProgramChoice = { ...edit, kind: 'run_verified_program', region: null, action: { action_ref: 'ACTION5', data: {} },
    next: null, searchCost: undefined, searchAlternatives: undefined, word: [14, 9, 8, 8, 8, 8, 11, 10],
    sceneMembers: Array(8).fill([0, 0, 1, 1]), roundBase: [34, 26], respondents: [{ base: [34, 26], targets: [] }],
    closedRound: { initialLayers: 2, minimumReduction: 2, editCount: 0 } };
  const [why, check] = read(program(run));
  assert.match(why!, /8 instructions.*other stack has 2 layers.*tested sequences.*no layers/);
  assert.match(check!, /controlled stack returns to pixel \(35, 27\).*no layers remain on the other stack/);
  assert.equal(program({ ...run, roundBase: [35, 26] }).expected, undefined);
  assert.equal(program({ ...run, respondents: [{ base: [34, 26], targets: [{ base: [21, 25], word: [9] }] }] }).expected, undefined);
});

test('a count before the first edit is not an observation of the stacks at launch', () => {
  const launch: ProgramChoice = { ...edit, kind: 'run_verified_program', region: null, action: { action_ref: 'ACTION5', data: {} },
    next: null, searchCost: undefined, searchAlternatives: undefined, word: [9], affected: [[1, 1, 2, 3], [5, 1, 7, 3]],
    roundBase: [6, 9], respondents: [{ base: [6, 9], targets: [{ base: [8, 10], word: [9, 8, 9] }] }],
    closedRound: { initialLayers: 7, minimumReduction: 4, editCount: 2 } };
  const [why, check] = read(program(launch));
  assert.match(why!, /other stacks had 7 layers before the first edit/);
  assert.doesNotMatch(why!, /have 7/);
  assert.match(check!, /returns to pixel \(7, 10\).*at most 3 layers/);
  assert.equal(program({ ...launch, closedRound: { ...launch.closedRound!, editCount: -1 } }).expected, undefined);
});

test('a measured run locates both the projected stop and the targeted stack before acting', () => {
  const run: ProgramChoice = { ...edit, kind: 'run_verified_program', region: null, action: { action_ref: 'ACTION5', data: {} },
    next: [20, 24], searchCost: { edits: 0, runs: 2, deadlineReached: false }, word: [8], searchAlternatives: [],
    forecast: [{ base: [21, 27], remaining: 2 }] };
  const [why, check] = read(program(run));
  assert.match(why!, /Use Space.*neighboring stack at pixel \(22, 28\).*2 runs/);
  assert.match(check!, /stops at pixel \(21, 25\).*2 layers remain at pixel \(22, 28\)/);
  const last = { ...run, forecast: [{ base: [21, 27], remaining: 0 }], searchCost: { ...run.searchCost!, runs: 1 } };
  assert.match(read(program(last))[1]!, /no layers remain at pixel \(22, 28\)/);
  assert.doesNotThrow(() => splitNativeState(program(last), 'choice'));
  for (const invalid of [{ next: null }, { forecast: null }, { forecast: last.forecast },
    { affected: [[23, 25, 26, 28]] as ProgramChoice['affected'] },
    { searchCost: { ...run.searchCost!, deadlineReached: true } }]) {
    assert.equal(program({ ...run, ...invalid }).expected, undefined);
  }
  assert.equal(program(run, [], [ref]).expected, undefined);
});

test('one joint forecast checks each projected stack, without choosing an ambiguous outcome', () => {
  const turn = { base: [15, 19], targets: [{ base: [7, 4], word: [6, 9] }, { base: [21, 18], word: [11] }] };
  const run: ProgramChoice = { ...edit, kind: 'run_verified_program', region: null, action: { action_ref: 'ACTION5', data: {} },
    next: null, searchCost: undefined, word: [9], affected: [[3, 7, 5, 9], [21, 19, 23, 22]], respondents: [turn] };
  assert.match(read(program(run))[1]!, /stops at pixel \(16, 20\).*2 layers remain at pixel \(8, 5\).*1 layer remains at pixel \(22, 19\)/);
  const empty = { base: [24, 11], targets: [] };
  assert.match(read(program({ ...run, respondents: [empty], markedTerrain: [[1, 9, 3, 12]] }))[1]!, /no other stacks remain/);
  assert.equal(program({ ...run, respondents: [turn, empty] }).expected, undefined);
  assert.equal(program({ ...run, respondents: [{ ...turn, base: [7, 4] }] }).expected, undefined);
  assert.equal(program(run, [], [ref]).expected, undefined);
});

test('emptying or refilling the display tests only the edit, with no stationary stack assumed', () => {
  const erase: ProgramChoice = { ...edit, kind: 'remove_program_operator', word: [], next: null, sceneMembers: [edit.region!] };
  const empty = read(program(erase))[1]!;
  assert.match(empty, /0 layers after the edit/);
  assert.doesNotMatch(empty, /controlled stack/);
  assert.equal(program({ ...erase, sceneMembers: edit.sceneMembers }).expected, undefined);
  const refill = read(program({ ...edit, sceneMembers: [], word: [9], actor: null }))[1]!;
  assert.match(refill, /1 layer after the edit/);
  assert.doesNotMatch(refill, /controlled stack/);
});

test('a trial instruction with unknown color only predicts the count and retained editing site', () => {
  const trial: ProgramChoice = { ...edit, word: [-1, 9], contactTrial: { pending: true, palette: [9, 12], destination: [24, 10, 27, 12] } };
  const expected = read(program(trial))[1]!;
  assert.match(expected, /2 layers after the edit.*stays at pixel \(33, 24\)/);
  assert.doesNotMatch(expected, /color|tile|contact/);
  assert.equal(program({ ...trial, contactTrial: undefined }).expected, undefined);
  assert.equal(program({ ...trial, next: [5, 5] }).expected, undefined);
  assert.equal(program({ ...trial, word: [9, -1] }).expected, undefined);
});
