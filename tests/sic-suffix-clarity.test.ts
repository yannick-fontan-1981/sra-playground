import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativeCommand, NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import { type Step } from '../src/sic/composition-context.ts';
import { sequenceCompositionChoice } from '../src/sic/choice-composition-rationales.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { chooseSequence, createCompositionTrials, exhaustedGroup } from '../src/sic/test-observed-compositions.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const button = (id: number): NativeCommand => ({ action_ref: 'ACTION' + id, data: {} });
const click = (x: number): NativeCommand => ({ action_ref: 'ACTION6', data: { x, y: 1 } });
const ref = (revision: number) => 'suffix:epoch:1:revision:' + revision + ':frame:f00d';
const steps = (...keys: string[]): Step[] => keys.map((key, i) => ({
  key, source: 'old' + i, target: 'old' + (i + 1), repeated: false, effect: 'new', evidence: ref(i + 1),
}));
const history = steps('ACTION6:2,1', 'ACTION3', 'ACTION6:4,1', 'ACTION6:1,1', 'ACTION6:3,1', 'ACTION6:2,1');
const at = { observationRef: ref(7), sequence: 7, level: 1, stepIndex: 0 };
function render(choice: ChoiceRationale) {
  const captured = captureChoiceRationale(choice, at);
  assert.ok(captured);
  const why = resolutionSentence(captured.clause, [], captured);
  assert.ok(why);
  return why;
}

test('a real proposal compares command types after a click and leaves the inherited text untouched', async () => {
  const family = createCompositionTrials();
  family.restore!({ epoch: 1, history, motions: [], tests: {}, active: null, trials: 0 });
  const board: NativeObservation = { observation_ref: ref(6), level_epoch: 1, revision: 6, frame_hash: 'f00d',
    available_action_refs: ['ACTION3', 'ACTION6'], state: 'NOT_FINISHED', levels_completed: 0, unknowns: [],
    entities: [], provenance: 'public', coordinate_basis: 'screen' };
  const options = [click(5), button(3)];
  const offer = await family.proposeInGroup!(exhaustedGroup, board, [[0,0,0,0,0,0],[0,0,0,0,0,0]], options, 8);
  assert.deepEqual(offer?.actions, [button(3)]);
  const explanation = offer?.steps?.[0]?.resolutionExplanation as { choice: ChoiceRationale; why: string };
  const choice = explanation.choice;
  assert.match(explanation.why, /fewer returns for Left than for Click at row 2, column 6/);
  assert.equal(choice.criterion, 'composition.fewer_matching_suffix_trials');
  assert.deepEqual(choice.facts.matchingCommandTypes, ['ACTION6']);
  assert.deepEqual(new Set(choice.evidence), new Set(history.map(step => step.evidence)));
  const why = render(choice);
  assert.match(why, /Left and a click at pixel \(6, 2\) have no recorded tests on this board/);
  assert.match(why, /The last command was a click/);
  assert.match(why, /all positions/);
  assert.match(why, /Click followed a click in 3 trials/);
  assert.match(why, /Left followed a click in 1 trial, so SIC tests Left/);
  assert.equal(captureChoiceRationale({ ...choice, evidence: [...choice.evidence, ref(8)] }, at), undefined);
});

function rank(h: Step[], inputs: NativeCommand[]) {
  let choice: ChoiceRationale | undefined;
  const chosen = chooseSequence(h, 'new', inputs, (first, second, depth, suffix) => {
    choice = sequenceCompositionChoice(first, second, depth, h.map(s => s.evidence), suffix);
  });
  assert.deepEqual(chosen, chooseSequence(h, 'new', inputs));
  assert.ok(choice);
  return choice;
}

test('switching the addressed alternative changes the point, not the command totals', () => {
  const why = render(rank(history, [button(3), click(4)]));
  assert.equal(why.replace('(5, 2)', '(10, 2)'), render(rank(history, [click(9), button(3)])));
  const exact = rank(history, [click(4), click(9)]);
  assert.equal(exact.criterion, 'composition.fewer_total_trials');
  assert.equal(exact.facts.difference, Number(exact.facts.depth) + 3);
  assert.equal(exact.facts.matchingCommandTypes, undefined);
  assert.doesNotMatch(render(exact), /all positions/);
});

test('a tied one-command comparison can select the click on a longer history', () => {
  const h = steps('ACTION6:1,1','ACTION6:2,1','ACTION2','ACTION6:4,1','ACTION2','ACTION6:5,1','ACTION6:6,1');
  const choice = rank(h, [button(2), click(7)]);
  assert.equal(choice.facts.difference, 3);
  assert.deepEqual(choice.facts.matchingCommandTypes, ['ACTION6', 'ACTION6']);
  assert.deepEqual((choice.facts.chosen as { command: NativeCommand }).command, click(7));
  assert.match(render(choice), /so SIC tests a click at pixel \(8, 2\)/);
});

import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

test('a previous click proves only the earlier arrival, and the current click follows its role', () => {
  const preview = { basis: 'observed_here', gesture: { point: 'subject' }, command: 'ACTION6:6,2',
    from: [13,5], indicated: [19,9], peers: [], witness: { command: 'ACTION6:3,5',
      before: ref(1), after: ref(2), from: [7,11], indicated: [13,5], arrived: [13,5] } };
  const select = () => preparedChoiceRationale({ witnessedPreview: preview, a: preview.command, b: preview.command,
    phase: 'witnessedPreview', rule: 'subject_reaches_visible_indicator', refs: [] }, 0, [ref(6)])!;
  const first = select();
  assert.match(render(first), /reached the marked position at pixel \(7.5, 3.5\) after a click at pixel \(4, 6\)/);
  assert.match(render(first), /click at pixel \(7, 3\) on the piece/);
  assert.doesNotMatch(renderSentence(first.expected!), /matching pieces/);
  preview.gesture.point = 'indicator';
  assert.doesNotMatch(render(select()), /after a click/);
  preview.command = 'ACTION6:9,4';
  preview.witness.command = 'ACTION6:6,2';
  assert.match(render(select()), /click at pixel \(10, 5\) on the current indicator/);
  preview.witness.arrived = [14,6];
  assert.doesNotMatch(render(select()), /reached the marked position/);
  assert.equal(first.facts.preview.gesture.point, 'subject');
});
