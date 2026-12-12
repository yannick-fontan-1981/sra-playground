import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewConfigurationTrial } from '../src/sic/configuration-trial-explanation.ts';
import { nextConfiguration, newConfigurationMemory, observeConfiguration } from '../src/sic/configuration-trials.ts';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { composePreparedReturn, readPreparedReturn } from '../src/sic/prepared-return.ts';
import { readNativeResolution } from '../src/sic/native-resolution.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { resultClauses } from '../src/sic/resolution-language-en.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';

const ref = (revision: number) => `s:epoch:1:revision:${revision}:frame:a`;
const board = (left: number, right: number) => [[left, 3, 3, 3, right]];
const observation = (revision: number) => ({ observation_ref: ref(revision), level_epoch: 1,
  levels_completed: 0, state: 'NOT_FINISHED' }) as NativeObservation;

test('a configuration explains the expected color separately from a contradicted return', () => {
  const memory = newConfigurationMemory();
  observeConfiguration(memory, board(3, 3), board(8, 3), 'ACTION6:0,0', ref(1));
  observeConfiguration(memory, board(8, 3), board(3, 3), 'ACTION6:0,0', ref(2));
  observeConfiguration(memory, board(3, 3), board(3, 6), 'ACTION6:4,0', ref(3));
  const trial = nextConfiguration(memory, board(3, 6), ['ACTION6'])!;
  const choice = preparedChoiceRationale({ phase: 'testConfiguration', origin: 0, a: trial.action, b: trial.action,
    refs: [], rule: 'test_an_unseen_configuration_of_observed_controls', configurationTrial: trial }, 0, [ref(3)], memory)!;
  assert.ok(choice.expected);
  const expected = renderSentence(choice.expected);
  assert.equal(memory.factors.length, 2);
  assert.equal(expected, 'Check whether the site at pixel (1, 1) becomes color 8 while 1 tracked site keeps its color.');
  const before = observation(4), after = observation(5);
  const result = reviewConfigurationTrial(trial, memory, before, after, board(3, 6), board(3, 6), []);
  const facts = readPreparedReturn(result?.resolutionObservation, ref(4), ref(5));
  assert.ok(facts);
  const text = renderSentence(composePreparedReturn(facts));
  assert.match(text, /expected color 8.*targeted site.*stayed color 3/);
  assert.match(text, /other sites kept their colors/);
  assert.equal(renderSentence(choice.expected), expected, 'Later contrary evidence cannot rewrite the captured check');
  assert.equal(readPreparedReturn(result?.resolutionObservation, ref(3), ref(5)), undefined);
});

test('a new board with the expected colors does not turn old-board failure into confirmation', () => {
  const memory = newConfigurationMemory();
  observeConfiguration(memory, board(3, 3), board(8, 3), 'ACTION6:0,0', ref(1));
  observeConfiguration(memory, board(8, 3), board(3, 3), 'ACTION6:0,0', ref(2));
  observeConfiguration(memory, board(3, 3), board(3, 6), 'ACTION6:4,0', ref(3));
  const first = board(3, 6), next = board(8, 6), trial = nextConfiguration(memory, first, ['ACTION6'])!;
  const before = observation(4), after = { ...observation(5), level_epoch: 2, levels_completed: 1 };
  const result = reviewConfigurationTrial(trial, memory, before, after, first, next, [first, next]);
  const facts = readPreparedReturn(result?.resolutionObservation, ref(4), ref(5));
  assert.ok(facts);
  const finding = composePreparedReturn(facts), text = renderSentence(finding);
  assert.match(text, /stayed color 3.*completed level 1.*did not confirm the expected combination/);
  const clauses = resultClauses({ reasoning: { finding, findingCoversObservation: true },
    changes: { pixels: 99 }, nativeCheck: { matched: true } } as any);
  assert.deepEqual(clauses, [finding], 'A complete physical finding must not gain a generic success label');
});

test('preview contradiction distinguishes a stationary piece from a missed arrival', () => {
  const measured = { schema: 'sic.preview-return.v1', beforeRef: ref(1), afterRef: ref(2),
    from: [8, 10], indicated: [8, 10], actual: [8, 10], status: 'contradicted', peers: 2 };
  const stationary = readPreparedReturn(measured, ref(1), ref(2));
  assert.ok(stationary);
  const text = renderSentence(composePreparedReturn(stationary));
  assert.match(text, /stayed in place.*did not predict a new arrival/);
  assert.doesNotMatch(text, /did not cover/, 'A piece already covering a mark has not made a new arrival');
  const missed = readPreparedReturn({ ...measured, actual: [14, 10] }, ref(1), ref(2));
  assert.ok(missed);
  assert.match(renderSentence(composePreparedReturn(missed)), /moved to pixel \(8, 6\).*did not cover.*pixel \(5, 6\)/);
  assert.equal(readPreparedReturn({ ...measured, status: 'realized' }, ref(1), ref(2)), undefined);
});

test('diagnostic observation facts bind to the acquired family, action index and observation without changing its verdict', () => {
  const payload = { schema: 'test.return', value: 3 };
  const state = (extra: any[]) => readNativeResolution({ sessionId: 's', sequence: 2, level: 1,
    lastDecision: 'family', phase: 'authorised_not_executed', proposal: { actions: [{ action_ref: 'ACTION1' }] },
    trace: [{ kind: 'proposal', family: 'family' },
      { kind: 'actual_outcome', family: 'family', index: 0, action: 2, matched: true, observation_ref: ref(2) }, ...extra] });
  const note = { kind: 'sic_resolution_observation', family: 'family', index: 0, observation_ref: ref(2), facts: payload };
  const accepted = state([note]);
  assert.equal(accepted?.outcome?.matched, true);
  assert.deepEqual(accepted?.outcome?.observationFacts, payload);
  for (const changed of [{ family: 'other' }, { index: 1 }, { observation_ref: ref(3) }]) {
    assert.equal(state([{ ...note, ...changed }])?.outcome?.observationFacts, undefined);
  }
});


test('a preview checks the count when no individual peer is tracked and the position when a peer is tracked', () => {
  const experiment: any = { phase: 'witnessedPreview', a: 'ACTION5', b: 'ACTION5', rule: 'subject_reaches_visible_indicator', refs: [],
    witnessedPreview: { basis: 'observed_in_previous_level', command: 'ACTION5', from: [8, 10], indicated: [14, 10], peers: [], witness: { before: ref(1), after: ref(2) } } };
  const one = preparedChoiceRationale(experiment, 0, [ref(2)])!;
  assert.match(renderSentence(one.clause), /arrival in an earlier level/);
  assert.deepEqual(one.facts.preview.peers, []);
  assert.equal(renderSentence(one.expected!),
    'Check whether the piece at pixel (5, 6) covers pixel (8, 6) while the count of the matching pieces stays unchanged.');
  assert.doesNotMatch(renderSentence(one.expected!), /[0-9]+ matching pieces?|in place/);
  experiment.witnessedPreview.peers = [[2, 4]];
  const two = preparedChoiceRationale(experiment, 0, [ref(2)])!;
  assert.deepEqual(two.facts.preview.peers, [[2, 4]]);
  assert.equal(renderSentence(two.expected!),
    'Check whether the piece at pixel (5, 6) covers pixel (8, 6) while 1 matching piece stays in place.');
});
