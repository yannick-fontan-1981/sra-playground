import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { replenishmentClarityContext, replenishmentClarityRationale, type ReplenishmentClarityFacts } from '../src/sic/choice-replenishment-clarity.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const corpus = JSON.parse(readFileSync(new URL('./fixtures/sic-replenishment-clarity-f.json', import.meta.url), 'utf8'));
const sample = (sequence: number) => corpus.samples.find((row: { sequence: number }) => row.sequence === sequence);
// The F samples retain the exact choice/trace, but not the measured scene. These
// added scene positions and palette indices are synthetic test data, never native proof.
const palette = Array(16).fill('#000000');
Object.assign(palette, { 15: '#9e6bdb', 8: '#2765d3', 9: '#43d9eb', 10: '#ef4141', 11: '#50b848', 12: '#ffe14a' });
function fixture(sequence: number) {
  const row = sample(sequence), f = structuredClone(row.facts);
  const room = f.final ? 1 : 0;
  const colors = [15, 8, 9], opposing = [10, 11, 12];
  const scene = { current: room, order: [[0, 0, 20, 12], [24, 0, 44, 12]] as const,
    rooms: [0, 1].map(() => ({ left: f.own.map((type: number, i: number) => ({ value: colors[type]!, point: [4, 3 + i] as const })),
      right: f.enemy.map((type: number, i: number) => ({ value: opposing[type]!, point: [16, 3 + i] as const })) })),
    buttons: colors.map((value, type) => ({ value, type, point: [5 + type * 10, 54] as const })),
    legend: { pairs: colors.map((value, type) => [value, opposing[type]!]) } };
  const next = f.engage ? { room, phase: 'COMBAT', quota: null, queue: f.own, enemy: f.enemy } : f.forecast;
  const plan = { steps: [{ kind: 'engage', expected_context: next }], trace: f.trace };
  const removed = new Set(f.trace.flatMap((duel: { consumed_occurrence_refs: string[] }) => duel.consumed_occurrence_refs));
  const types = f.final ? f.own.filter((_: number, i: number) => !removed.has(`ally:${i}`)) : undefined;
  return { row, scene, plan, facts: { ...f, clarity: replenishmentClarityContext(scene, plan, types) } as ReplenishmentClarityFacts };
}
function text(facts: ReplenishmentClarityFacts, row = sample(1)) {
  const before = structuredClone(facts);
  const choice = replenishmentClarityRationale(facts, [row.decisionRef]);
  const captured = captureChoiceRationale(choice, { observationRef: row.decisionRef, sequence: row.sequence, level: row.level, stepIndex: 0 });
  assert.ok(captured); assert.ok(captured.expected);
  assert.doesNotThrow(() => retainNativeJson(captured));
  assert.deepEqual(facts, before, 'The composer cannot rewrite a selected route, duel or forecast');
  return { why: renderSentence(captured.clause, palette), check: renderSentence(captured.expected, palette), choice: captured };
}

test('the first encounter separates immediate two-piece order from the single final survivor', () => {
  const { facts, row } = fixture(1), out = text(facts, row);
  assert.match(out.why, /2 remaining pieces for the next stage/);
  assert.match(out.why, /1 remaining piece after the final encounter/);
  assert.match(out.why, /conditional model.*visible legend/);
  assert.match(out.why, /first comparison would remove the red opposing piece.*while the cyan controlled piece.*would remain in the controlled queue/);
  assert.match(out.check, /Begin the comparison at the marked front/);
  assert.match(out.check, /sequence of cyan and cyan/);
  assert.match(out.check, /allowance permits 1 reinforcement/);
  assert.doesNotMatch(out.why, /earlier return|confirmed rule/);
});

test('the selected recruit is linked to its later duel, complete route and next opposing order', () => {
  const { facts, row } = fixture(2), out = text(facts, row);
  assert.match(out.why, /purple reinforcement.*requires 2 commands/);
  assert.match(out.why, /1 viable reinforcement within 31 available commands/);
  assert.match(out.why, /purple controlled piece meets the green opposing piece/);
  assert.match(out.check, /purple controlled piece follows the earlier queue of the controlled pieces/);
  assert.match(out.check, /sequence of cyan, cyan, and purple/);
  assert.match(out.check, /opposing queue.*sequence of green and green/);
  assert.doesNotMatch(out.check, /allowance permits 0 reinforcement/);
});

test('the final encounter checks the actual projected survivor types and empty opposing queue', () => {
  const { facts, row } = fixture(134), out = text(facts, row);
  assert.deepEqual(facts.clarity.finalTypes, [0, 2]);
  assert.match(out.why, /last encounter of the visible route/);
  assert.match(out.why, /first comparisons would remove 3 yellow opposing pieces.*while the blue controlled piece.*would remain in the controlled queue/);
  assert.match(out.why, /following comparison would remove the blue controlled piece.*and the green opposing piece/);
  assert.match(out.check, /opposing queue.*clears/);
  assert.match(out.check, /sequence of purple and cyan/);
  assert.doesNotMatch(out.why, /2 remaining pieces for the next stage/);
});

test('cost and survivor comparisons name both recruit options and never assert an untrue strict order', () => {
  const { facts, row } = fixture(2);
  facts.candidates = [...facts.candidates, { kind: 'assign', type: 1, cost: 3, survivors: 4 }];
  const shorter = text(facts, row).why;
  assert.match(shorter, /purple reinforcement.*ranks first before the route with the blue reinforcement/);
  assert.match(shorter, /2 commands are less than 3 commands/);
  facts.candidates = [{ kind: 'assign', type: 1, cost: facts.cost, survivors: 0 }];
  assert.match(text(facts, row).why, /1 remaining piece exceeds 0 remaining pieces/);
  facts.candidates = [{ kind: 'assign', type: 1, cost: facts.cost, survivors: facts.survivors }];
  assert.doesNotMatch(text(facts, row).why, /exceeds|are less than|ranks first before/);
  facts.candidates = [{ kind: 'assign', type: 1, cost: 1, survivors: facts.survivors }];
  assert.doesNotMatch(text(facts, row).why, /exceeds|are less than|ranks first before/);
});

test('an equal-type duel predicts both removals without asserting a colored survivor', () => {
  const { facts, row } = fixture(1);
  facts.trace = [{ duel_cursor: 0, left_head_ref: 'ally:0', right_head_ref: 'enemy:0', outcome: 'BOTH' }];
  const out = text(facts, row);
  assert.match(out.why, /first comparison would remove the cyan controlled piece.*and the red opposing piece/);
  assert.doesNotMatch(out.why, /predicts the cyan remaining piece/);
});

test('following ties name both colors, and a zero projected allowance remains an explicit check', () => {
  const { facts, row } = fixture(2);
  facts.offers = 2; facts.followingTypes = [0, 1];
  facts.forecast = { ...facts.forecast!, quota: 0, phase: 'RECRUIT' };
  const out = text(facts, row);
  assert.match(out.why, /2 tied plans agree on Click/);
  assert.match(out.why, /tied options include purple and blue for the next reinforcement/);
  assert.match(out.check, /allowance permits 0 reinforcements/);
});

test('the next encounter trace is bounded at its first cursor reset', () => {
  const { facts, row } = fixture(2);
  facts.trace = [{ duel_cursor: 0, left_head_ref: 'ally:0', right_head_ref: 'enemy:0', outcome: 'LEFT' },
    { duel_cursor: 0, left_head_ref: 'ally:2', right_head_ref: 'enemy:0', outcome: 'RIGHT' }];
  const out = text(facts, row);
  assert.match(out.why, /keeps the selected purple reinforcement.*after the next encounter/);
  assert.doesNotMatch(out.why, /purple controlled piece meets/);
});

test('optional scene and final fields contain explicit JSON and preserve measured room/color mapping', () => {
  const { scene, plan, facts } = fixture(1), before = structuredClone({ scene, plan });
  const context = replenishmentClarityContext(scene, plan);
  assert.equal(context.finalTypes, null);
  assert.deepEqual(context.nextEncounter, plan.steps[0]!.expected_context);
  assert.deepEqual(context.lineup[0], { type: 0, controlledInk: 15, opposingInk: 10, button: [5, 54] });
  assert.doesNotThrow(() => retainNativeJson(context));
  assert.deepEqual({ scene, plan }, before);
  assert.deepEqual(context, facts.clarity);
});

test('the connection is confined to the dedicated family, retaining the prepared-encounter composer', () => {
  const source = readFileSync(new URL('../src/sic/ordered-replenishment.ts', import.meta.url), 'utf8');
  assert.match(source, /family === orderedReplenishmentId\s*\? replenishmentClarityRationale/);
  assert.match(source, /: replenishmentChoiceRationale\(choiceFacts, evidence\)/);
  assert.doesNotMatch(source, /gameCode|=== ['"]RECR['"]/);
});

test('ordered terminal comparisons explain why a first winner is absent from the final queue', () => {
  const { facts, row } = fixture(134), out = text(facts, row);
  const first = out.why.indexOf('first comparisons would remove 3 yellow opposing pieces');
  const loss = out.why.indexOf('following comparison would remove the blue controlled piece');
  assert.ok(first >= 0 && loss > first, 'Three victories precede the same blue occurrence being removed in the tie');
  assert.match(out.check, /sequence of purple and cyan/);
  assert.doesNotMatch(out.why, /blue remaining piece after this comparison/);
});

test('grouped duel counts never merge different surviving occurrences or different opposing colors', () => {
  const { facts, row } = fixture(1);
  facts.clarity.nextEncounter = { room: 0, phase: 'COMBAT', quota: null, queue: [2, 2], enemy: [0, 0] };
  facts.trace = [
    { duel_cursor: 0, left_head_ref: 'ally:0', right_head_ref: 'enemy:0', outcome: 'LEFT' },
    { duel_cursor: 1, left_head_ref: 'ally:1', right_head_ref: 'enemy:1', outcome: 'LEFT' },
  ];
  const differentWinner = text(facts, row).why;
  assert.match(differentWinner, /first comparison would remove the red opposing piece/);
  assert.match(differentWinner, /following comparison would remove the red opposing piece/);
  assert.doesNotMatch(differentWinner, /2 red opposing pieces/);
  facts.clarity.nextEncounter = { ...facts.clarity.nextEncounter, enemy: [0, 1] };
  facts.trace = [{ ...facts.trace[0]! }, { ...facts.trace[1]!, left_head_ref: 'ally:0' }];
  const differentColor = text(facts, row).why;
  assert.match(differentColor, /following comparison would remove the green opposing piece/);
  assert.doesNotMatch(differentColor, /2 red opposing pieces|2 green opposing pieces/);
});

test('engagement explanations end before the next encounter resets the retained duel cursor', () => {
  const { facts, row } = fixture(1);
  facts.trace = [
    { duel_cursor: 0, left_head_ref: 'ally:0', right_head_ref: 'enemy:0', outcome: 'LEFT' },
    { duel_cursor: 0, left_head_ref: 'ally:0', right_head_ref: 'enemy:0', outcome: 'BOTH' },
  ];
  const out = text(facts, row);
  assert.match(out.why, /first comparison would remove the red opposing piece/);
  assert.doesNotMatch(out.why, /following comparison|would remove the cyan controlled piece/);
  assert.match(out.why, /next reinforcement of the selected route is purple/);
});

test('a stopped encounter keeps its partial prediction without describing an invented continuation', () => {
  const { facts, row } = fixture(1);
  facts.trace = [
    { duel_cursor: 0, left_head_ref: 'ally:0', right_head_ref: 'enemy:0', outcome: 'LEFT' },
    { duel_cursor: 1, left_head_ref: 'ally:1', right_head_ref: 'enemy:1', outcome: 'STOP' },
  ];
  const out = text(facts, row);
  assert.match(out.why, /cyan remaining piece after this comparison/);
  assert.doesNotMatch(out.why, /following comparison|2 red opposing pieces/);
});
