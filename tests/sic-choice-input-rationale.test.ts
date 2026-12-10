import test from 'node:test';
import assert from 'node:assert/strict';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { observedCommandFrontier, type ObservedCommandGraph, type ObservedCommandChoice } from '../src/sic/observed-command-frontier.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
const ref = (n: number) => `session:epoch:1:revision:${n}:frame:abc`;
function select(graph: ObservedCommandGraph, actions: string[], deferred?: string) {
  let choice: ObservedCommandChoice | undefined;
  const result = observedCommandFrontier(graph, 'board', actions, 8, () => actions, deferred, value => { choice = value; });
  assert.ok(result && choice);
  return { result, choice };
}
test('changing a measured input count changes the actual selected input and its comparative reason', () => {
  const first = select({}, ['ACTION1', 'ACTION2']);
  const firstWhy = inputChoiceRationale(first.choice, first.result.depth, null, undefined, [ref(3)])!;
  assert.equal(first.result.action, 'ACTION1');
  assert.equal(firstWhy.criterion, 'input.encounter_order.input_order');
  assert.match(resolutionSentence(firstWhy.clause)!, /have no recorded test in this comparison/);
  assert.doesNotMatch(resolutionSentence(firstWhy.clause)!, /0 tests equal 0 tests/);
  assert.match(resolutionSentence(firstWhy.expected)!, /animation.*settled board.*available commands change/);
  const next = select({ other: [{ action: 'ACTION1', destination: 'elsewhere', evidence: ref(2) }] }, ['ACTION1', 'ACTION2']);
  const why = inputChoiceRationale(next.choice, next.result.depth, null, undefined, [ref(3)])!;
  assert.equal(next.result.action, 'ACTION2');
  assert.equal(why.criterion, 'input.fewer_returns');
  assert.match(resolutionSentence(why.clause)!, /0 tests.*less than 1 test/);
  assert.ok(why.evidence.includes(ref(2)));
  assert.notDeepEqual(firstWhy.clause, why.clause);
});
test('deferring the opposite direction cites the preceding change and keeps reversal hypothetical', () => {
  const next = select({}, ['ACTION1', 'ACTION2'], 'ACTION1');
  const why = inputChoiceRationale(next.choice, 0, { action: 'ACTION2', evidence: ref(2) }, undefined, [ref(3)])!;
  assert.equal(why.criterion, 'input.deferred');
  assert.match(resolutionSentence(why.clause)!, /may reverse the change/);
  assert.ok(why.evidence.includes(ref(2)));
  assert.equal(inputChoiceRationale(next.choice, 0, null, undefined, [ref(3)]), undefined);
});
test('a witnessed route is explained as preparation for an untested input at the nearest known board', () => {
  const graph = { board: [{ action: 'ACTION1', destination: 'next', evidence: ref(2) }] };
  const next = select(graph, ['ACTION1']);
  const why = inputChoiceRationale(next.choice, next.result.depth, null, undefined, [ref(3)])!;
  assert.equal(next.result.depth, 1);
  assert.match(resolutionSentence(why.clause)!, /1 observed step/);
  assert.match(resolutionSentence(why.clause)!, /nearest arrangement/);
  assert.equal(why.criterion, 'input.only');
});
test('visible tie breakers retain the measured center distance and shape area', () => {
  const choice: ObservedCommandChoice = { probe: 'ACTION6:4,4', alternative: 'ACTION6:0,0', criterion: 'encounter_order',
    witnessedReturns: 0, alternativeReturns: 0, otherInputs: 1, nearestAlternatives: [] };
  const marks = new Map([['ACTION6:4,4', { marker: true, repeated: true, markerDistanceToCenter: 0 }],
    ['ACTION6:0,0', { marker: true, repeated: true, markerDistanceToCenter: 8 }]]);
  const why = inputChoiceRationale(choice, 0, null, marks, [ref(1)])!;
  assert.equal(why.criterion, 'input.encounter_order.central_mark');
  const shapes = new Map([['ACTION6:4,4', { marker: false, repeated: false, shape: { color: 2, area: 12 } }],
    ['ACTION6:0,0', { marker: false, repeated: false, shape: { color: 3, area: 5 } }]]);
  const other = inputChoiceRationale(choice, 0, null, shapes, [ref(1)])!;
  assert.equal(other.criterion, 'input.encounter_order.larger_shape');
  assert.match(resolutionSentence(other.clause)!, /12 pixels exceed 5 pixels/);
});


test('direct click expectations name the pre-command shape and keep distant effects open', () => {
  const choice: ObservedCommandChoice = { probe: 'ACTION6:4,4', alternative: 'ACTION6:0,0', criterion: 'encounter_order',
    witnessedReturns: 0, alternativeReturns: 0, otherInputs: 1, nearestAlternatives: [] };
  const candidates = new Map([['ACTION6:4,4', { marker: false, repeated: false, shape: { color: 2, area: 12 } }],
    ['ACTION6:0,0', { marker: false, repeated: false, shape: { color: 3, area: 5 } }]]);
  const why = inputChoiceRationale(choice, 0, null, candidates, [ref(1)])!;
  const palette = ['#fff', '#000', '#ff0000', '#00ff00'];
  assert.match(resolutionSentence(why.expected, palette)!, /shape at pixel \(5, 5\).*or a different region changes/);
  assert.match(resolutionSentence(why.clause, palette)!, /larger.*shape.*ranks before.*because 12 pixels exceed 5 pixels/);
  assert.equal(inputChoiceRationale(choice, 1, null, candidates, [ref(1)])?.expected, undefined, 'A future probe does not assert a response to the current preparatory move');
});
