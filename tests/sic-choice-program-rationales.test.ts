import assert from 'node:assert/strict';
import test from 'node:test';
import { codeProgramRationale, collectionEditRationale, composedProgramRationale, parallelPrefixRationale,
  programOriginRationale, type CodeProgramFacts, type ComposedProgramFacts, type OriginChoiceFacts } from '../src/sic/choice-program-rationales.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { planNodeEffect } from '../src/sic/program-node-effects.ts';

const earlier = 'program-choice:epoch:1:revision:2:frame:abcdef01';
const current = 'program-choice:epoch:2:revision:5:frame:abcdef02';
const evidence = [current, earlier];
const palette = ['#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00'];
const text = (value: ChoiceRationale) => {
  const captured = captureChoiceRationale(value, { observationRef: current, sequence: 4, level: 2, stepIndex: 0 });
  assert.ok(captured);
  assert.equal(resolutionSentence(value.clause, palette, captured), renderSentence(value.clause, palette));
  return renderSentence(value.clause, palette);
};

const code: CodeProgramFacts = { phase: 'measure', columns: 3, program: ['0', '1', '0'], unknown: ['0', '1'] };
test('program measurement changes when the separate control shows unknown or already measured patterns', () => {
  const unknown = codeProgramRationale({ ...code, phase: 'demonstrator', exampleIndex: 0, untriedExamples: [0, 1], mainUntried: true }, evidence);
  const known = codeProgramRationale({ ...code, phase: 'demonstrator', unknown: [], exampleIndex: 1, untriedExamples: [1], mainUntried: true }, evidence);
  assert.match(text(unknown), /2 unmeasured instructions need/);
  assert.match(text(known), /separate control needs an observed effect/);
  assert.doesNotMatch(text(known), /unmeasured instructions/);
  assert.match(text(unknown), /preserve.*stationary piece.*current settings/);
  assert.match(text(codeProgramRationale(code, evidence)), /3 visible columns.*2 unmeasured instructions/);
  assert.match(text(codeProgramRationale({ ...code, unknown: [] }, evidence)), /untested program needs an observed return/);
});

test('the same program setting is justified by its actual measured movement or wait', () => {
  const edit: CodeProgramFacts = { ...code, phase: 'edit', unknown: [], wanted: ['1', '1', '1'],
    column: 0, bit: 1, remainingEdits: 2, selected: [5, 7], target: [3, 2],
    effect: { motion: [0, -1], ref: earlier }, routeSelection: { kind: 'fewest_edits', edits: 2 } };
  const moving = codeProgramRationale(edit, evidence);
  const waiting = codeProgramRationale({ ...edit, effect: undefined, waiting: true }, evidence);
  assert.match(text(moving), /measured instruction can move 1 upward cell/);
  assert.match(text(waiting), /keeps the piece in place over 1 stage/);
  assert.match(text(moving), /2 edits.*column-then-row order/);
  const continuation = codeProgramRationale({ ...edit, phase: 'run', projected: true, effect: undefined,
    hazard: { ref: earlier, steps: [{ instruction: 0, cells: [[0, 1]] }] },
    goalPose: { scale: 2, rotation: 1, hue: 2 } }, evidence);
  assert.match(text(continuation), /projected settings match/);
  assert.match(text(continuation), /size.*orientation.*green color/);
  assert.match(text(continuation), /avoids the blocked cells at 1 measured stage/);
  assert.equal((continuation.facts.hazard as any).ref, earlier);
});

test('program shape effects and continuation distance are kept separate from simple movement', () => {
  const value = codeProgramRationale({ ...code, phase: 'edit', unknown: [], selected: [2, 2], remainingEdits: 1,
    restart: [4, 3], effect: { motion: [1, 0], resize: -1, turn: 1, hue: 3, ref: earlier },
    routeSelection: { kind: 'fewest_runs_then_edits', edits: 1, remainingRuns: 2 } }, evidence);
  assert.match(text(value), /change the size.*-1 cell/);
  assert.match(text(value), /rotate.*1 quarter turn/);
  assert.match(text(value), /blue color/);
  assert.match(text(value), /remaining runs.*edits/);
  assert.deepEqual((value.facts.routeSelection as any).remainingRuns, 2);
});

const origin: OriginChoiceFacts = { strategy: 'place_at_compatible_origin', origin: [2, 3], target: [8, 6],
  instructions: 3, placed: false, word: ['a', 'b', 'a'], ruleCounts: [{ symbol: 'a', count: 1 }, { symbol: 'b', count: 2 }], attempted: [] };
test('an agreed program origin and a central measurement site express different selection facts', () => {
  const agreed = programOriginRationale(origin, evidence);
  const measuring = programOriginRationale({ ...origin, strategy: 'test_central_program_node',
    probe: { width: 5, centralDistance: 0, candidates: [{ node: 1, rank: 0 }, { node: 2, rank: 1 }] } }, evidence);
  assert.match(text(agreed), /compatible rules agree/);
  assert.match(text(agreed), /1 untested node satisfies all rules/);
  assert.match(text(measuring), /widest band of 5 nodes/);
  assert.match(text(measuring), /distance of the center/);
  const confirmed = programOriginRationale({ ...origin, placed: true, strategy: 'run_from_compatible_origin' }, evidence);
  assert.match(text(confirmed), /piece occupies.*3 visible instructions stay unchanged/);
  assert.doesNotMatch(text(confirmed), /untested node/);
});

test('repeat and neighboring-node trials remain hypotheses before their return', () => {
  const repeat = programOriginRationale({ ...origin, strategy: 'place_for_node_effect_trial',
    repeat: { nodes: [1], blocked: [3], support: 2, alternatives: [{ origin: 0, support: 2 }, { origin: 4, support: 1 }] } }, evidence);
  const neighbor = programOriginRationale({ ...origin, strategy: 'run_neighbor_effect_trial', placed: true,
    neighbor: { repellers: [1, 3], arrivals: [2, 5, 6], support: 4, alternatives: [{ origin: 0, support: 4 }] } }, evidence);
  assert.match(text(repeat), /may reach.*may repeat the incoming move/);
  assert.match(text(neighbor), /may reach.*may redirect the piece/);
  assert.match(text(repeat), /2 modeled variants/);
  assert.match(text(neighbor), /4 modeled variants/);
  assert.notEqual(repeat.criterion, neighbor.criterion);
});

test('placing the origin does not turn an unmeasured repetition or neighboring redirection into a fact', () => {
  const repeat = programOriginRationale({ ...origin, strategy: 'run_node_effect_trial', placed: true,
    repeat: { nodes: [1], blocked: [3], support: 2, alternatives: [{ origin: 0, support: 2 }] } }, evidence);
  const neighbor = programOriginRationale({ ...origin, strategy: 'place_for_neighbor_effect_trial',
    neighbor: { repellers: [1, 3], arrivals: [2, 5, 6], support: 4, alternatives: [{ origin: 0, support: 4 }] } }, evidence);
  assert.equal(repeat.criterion, 'origin.run_repeat_hypothesis');
  assert.match(text(repeat), /piece occupies.*may reach.*may repeat the incoming move/);
  assert.doesNotMatch(text(repeat), /node repeated/);
  assert.equal(neighbor.criterion, 'origin.prepare_neighbor_hypothesis');
  assert.match(text(neighbor), /may reach.*may redirect the piece/);
  assert.doesNotMatch(text(neighbor), /piece occupies/);
});

test('new instruction trials retain minimum extraneous movement and supporting hypotheses', () => {
  const facts = { ...origin, strategy: 'test_origin_for_new_instruction',
    novel: { support: 3, movement: 1, alternatives: [{ origin: 0, support: 3, movement: 1 }, { origin: 3, support: 5, movement: 2 }] } };
  const fewer = programOriginRationale(facts, evidence);
  const more = programOriginRationale({ ...facts, novel: { ...facts.novel, movement: 2, support: 5 } }, evidence);
  assert.match(text(fewer), /1 unmeasured instruction needs.*1 other node.*3 hypotheses/);
  assert.match(text(more), /2 other nodes.*5 hypotheses/);
  const pending = programOriginRationale({ ...origin, strategy: 'measure_fixed_program_trace', placed: true }, evidence);
  assert.match(text(pending), /piece occupies.*instructions stay unchanged.*unmeasured instructions need/);
});

test('the repeat-node planner returns its genuine hypothesis support ranking without changing the selected origin', () => {
  const tables = new Map([['a', [[[1], [2], [null], [null]]]]]);
  const plan = planNodeEffect(['a'], [0, 7, 9, 8], 0, 2, [8], [], tables);
  assert.ok(plan);
  assert.equal(plan.origin, 0);
  assert.deepEqual(plan.selection, { support: 1, alternatives: [{ origin: 0, support: 1 }] });
  const reason = programOriginRationale({ ...origin, strategy: 'place_for_node_effect_trial',
    repeat: { nodes: plan.repeat, blocked: plan.blocked, ...plan.selection } }, evidence);
  assert.match(text(reason), /1 modeled variant/);
});

test('parallel-prefix reasons change when the same command sacrifices another open prefix', () => {
  const base = { command: 'ACTION2', glyph: 'g', previous: [1, 1], projected: [2, 1], lengths: [2, 3],
    affected: [0], resets: 0, routeLength: 3, exploredStates: 14, available: ['ACTION1', 'ACTION2', 'ACTION3'] };
  const preserved = parallelPrefixRationale(base, evidence);
  const reset = parallelPrefixRationale({ ...base, projected: [2, 0], resets: 1, routeLength: 4 }, evidence);
  assert.match(text(preserved), /preserve the other prefixes/);
  assert.match(text(reset), /1 conflicting row may lose the earlier prefix/);
  assert.match(text(reset), /4 planned commands can complete both rows/);
  assert.notEqual(preserved.criterion, reset.criterion);
  assert.deepEqual(reset.facts.previous, [1, 1]);
});

test('marked collection edits distinguish removal, insertion and a confirmed edit ready for a run', () => {
  const base = { layers: [1, 2, 3], markedMembers: 1, markedControls: 1, markedMember: 1, markedContribution: 4,
    command: 'ACTION6', runControls: 1 };
  const remove = collectionEditRationale({ ...base, strategy: 'remove_marked_member' }, evidence);
  const insert = collectionEditRationale({ ...base, strategy: 'insert_marked_contribution', markedMembers: 0, markedMember: undefined }, evidence);
  const run = collectionEditRationale({ ...base, strategy: 'run_edited_collection', markedMembers: 0, markedControls: 0,
    command: 'ACTION5', confirmedEdit: earlier }, evidence);
  assert.match(text(remove), /layer.*first before.*contribution.*check whether.*remove/);
  assert.match(text(insert), /0 layers carry a mark.*check whether.*inserts/i);
  assert.match(text(run), /earlier edit matched the prediction.*marks disappeared.*reveal the effect/);
  assert.notEqual(remove.criterion, insert.criterion);
});

const composed: ComposedProgramFacts = { kind: 'compose_observed_program', edit: true, word: [1, 2], layersBefore: 1,
  affectedStacks: 2, measuredMove: [1, 0], interaction: false };

test('running a prepared program keeps contact uncertainty and distinguishes guaranteed reduction from a surface comparison', () => {
  const contact = composedProgramRationale({ ...composed, edit: false, contact: { destination: [8, 4], pending: true } }, evidence);
  const bounded = composedProgramRationale({ ...composed, edit: false,
    round: { base: [3, 1], initialLayers: 7, minimumReduction: 4, editCount: 0 } }, evidence);
  const terrain = composedProgramRationale({ ...composed, edit: false, markedTerrain: 2 }, evidence);
  assert.equal(contact.criterion, 'program.test_unfamiliar_contact');
  assert.match(text(contact), /check whether the unmeasured instruction moves/);
  assert.doesNotMatch(text(contact), /instruction moved/);
  assert.equal(bounded.criterion, 'program.run_guaranteed_reduction');
  assert.match(text(bounded), /worst-case forecast leaves 3 of 7 remaining layers/);
  assert.equal(terrain.criterion, 'program.compare_unmeasured_surfaces');
  assert.match(text(terrain), /preserves the measured support.*other stack may approach 2 unmeasured tiles/);
});
test('program preparation distinguishes identifying the bearer, cancelling motion and an unknown contact', () => {
  const bearer = composedProgramRationale({ ...composed, kind: 'bind_program_bearer', layersBefore: 0 }, evidence);
  const cancel = composedProgramRationale({ ...composed, prepareReturnProbe: true }, evidence);
  const contact = composedProgramRationale({ ...composed, contact: { destination: [8, 4], pending: true } }, evidence);
  assert.match(text(bearer), /sequence stays empty.*control produced.*identify the stack/);
  assert.match(text(cancel), /opposite moves cancel.*preserve the access.*reveal the response/);
  assert.match(text(contact), /check whether the unmeasured instruction moves/);
  assert.doesNotMatch(text(contact), /instruction moved/);
  assert.match(text(composedProgramRationale({ ...composed, edit: false, respondentProbe: true }, evidence)), /opposite moves cancel/);
});

test('program forecasts distinguish guaranteed reduction, unknown terrain, and replacing a mismatched top', () => {
  const round = composedProgramRationale({ ...composed, round: { base: [3, 1], initialLayers: 7, minimumReduction: 4, editCount: 8 }, editsBeforeRun: 3 }, evidence);
  const different = composedProgramRationale({ ...composed, round: { base: [3, 1], initialLayers: 7, minimumReduction: 2, editCount: 6 } }, evidence);
  assert.match(text(round), /worst-case forecast leaves 3 of 7 remaining layers/);
  assert.match(text(different), /5 of 7 remaining layers/);
  assert.match(text(round), /next run requires 3 remaining edits/);
  const terrain = composedProgramRationale({ ...composed, markedTerrain: 2 }, evidence);
  assert.match(text(terrain), /preserves the measured support.*other stack may approach 2 unmeasured tiles/);
  const remove = composedProgramRationale({ ...composed, kind: 'remove_program_operator' }, evidence);
  assert.match(text(remove), /top instruction differs.*preserves the shared instructions/);
});

test('program cost comparisons expose ties, failed alternatives and the search limit', () => {
  const facts = { ...composed, interaction: true, cost: { edits: 1, runs: 2, deadlineReached: false },
    alternatives: [{ checked: 4, cost: { edits: 2, runs: 1 } }] };
  const tied = composedProgramRationale(facts, evidence);
  const limited = composedProgramRationale({ ...facts, cost: { ...facts.cost, deadlineReached: true },
    alternatives: [{ checked: 7, cost: null }] }, evidence);
  assert.match(text(tied), /reduce the neighboring stack on the contact/);
  assert.match(text(tied), /1 edit and 2 runs.*total commands.*minimizes.*edits/);
  assert.match(text(limited), /search did not find.*1 other option.*search reached the limit/);
  const ready = composedProgramRationale({ ...composed, edit: false, kind: 'run_verified_program' }, evidence);
  assert.match(text(ready), /visible sequence needs 0 edits/);
  const respondents = composedProgramRationale({ ...composed, edit: false, respondentForecasts: 3 }, evidence);
  assert.match(text(respondents), /visible sequence matches.*observed responses support 3 remaining forecasts/);
});
