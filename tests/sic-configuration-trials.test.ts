import assert from 'node:assert/strict';
import test from 'node:test';
import { nextConfiguration, newConfigurationMemory, observeConfiguration } from '../src/sic/configuration-trials.ts';
import { explainConfigurationTrial, reviewConfigurationTrial } from '../src/sic/configuration-trial-explanation.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';

const board = (left: number, right: number) => [[left, 3, 3, 3, right]];
const left = 'ACTION6:0,0', right = 'ACTION6:4,0';
function observedPair() {
  const memory = newConfigurationMemory();
  observeConfiguration(memory, board(3,3), board(8,3), left, 'left-out');
  observeConfiguration(memory, board(8,3), board(3,3), left, 'left-back');
  observeConfiguration(memory, board(3,3), board(3,6), right, 'right-out');
  observeConfiguration(memory, board(8,3), board(3,3), left, 'left-back');
  return memory;
}

test('predicts an unseen conjunction from independent changes with their public evidence', () => {
  const memory = observedPair();
  const trial = nextConfiguration(memory, board(3,6), ['ACTION6']);
  assert.ok(trial);
  assert.deepEqual([trial.action, trial.from, trial.expected, trial.target], [left, '01', '11', '11']);
  assert.deepEqual(trial.evidence, ['left-out', 'left-back', 'right-out']);
  observeConfiguration(memory, board(3,6), board(8,6), left, 'combined', trial);
  assert.equal(nextConfiguration(memory, board(8,6), ['ACTION6']), null);
});

test('records interference in its context and preserves a route from a different configuration', () => {
  const memory = observedPair();
  const trial = nextConfiguration(memory, board(3,6), ['ACTION6'])!;
  observeConfiguration(memory, board(3,6), board(8,3), left, 'interference', trial);
  assert.deepEqual(memory.failures, ['01/'+left]);
  assert.equal(nextConfiguration(memory, board(3,6), ['ACTION6'])?.action, right);
  assert.equal(nextConfiguration(memory, board(8,3), ['ACTION6'])?.action, right);
});

test('compares the actual combination, including interference outside the addressed site', () => {
  const memory = observedPair(), before = board(3,6);
  const trial = nextConfiguration(memory, before, ['ACTION6'])!;
  const observation = { level: 1, level_epoch: 1, levels_completed: 0, state: 'NOT_FINISHED' } as NativeObservation;
  const explanation = explainConfigurationTrial(trial, memory)!;
  assert.match(explanation.why, /untried combination with color 8 at column 1, row 1/);
  const accepted = reviewConfigurationTrial(trial, memory, observation, observation, before, board(8,6), [before, board(8,6)]);
  assert.equal(accepted?.resolutionFinding?.verdict, 'supported');
  assert.deepEqual(accepted?.resolutionAnimation, { frameIndex: 1, bounds: [0, 0, 4, 0] });
  const interference = reviewConfigurationTrial(trial, memory, observation, observation, before, board(8,3), []);
  assert.equal(interference?.resolutionFinding?.verdict, 'refuted');
  assert.match(interference?.reviewEvidence ?? '', /color 3 is visible at column 5, row 1/);
});

test('a matching new board cannot confirm the previous combination', () => {
  const memory = observedPair(), first = board(3,6), second = board(8,6);
  const trial = nextConfiguration(memory, first, ['ACTION6'])!;
  const before = { level: 1, level_epoch: 1, levels_completed: 0 } as NativeObservation;
  const after = { ...before, level: 2, level_epoch: 2, levels_completed: 1 };
  const review = reviewConfigurationTrial(trial, memory, before, after, first, second, [first, second]);
  assert.match(review?.reviewEvidence ?? '', /before that combination could be verified/);
  assert.match(review?.reviewEvidence ?? '', /the one frame from the preceding board, the targeted site stays color 3/);
  assert.equal(review?.resolutionCompletion, undefined);
  assert.deepEqual(review?.resolutionAnimation, { frameIndex: 0, bounds: [0, 0, 4, 0], comparison: 'tracked_sites' });
  const comparisonMissing = reviewConfigurationTrial(trial, memory, before, after, first, second, [second]);
  assert.equal(comparisonMissing?.resolutionAnimation, undefined);
});

test('preserves a reaction outside unchanged configuration sites before the board advances', () => {
  const memory = observedPair();
  const first = [...board(3,6), ...Array.from({ length: 4 }, () => Array<number>(5).fill(3))];
  const trial = nextConfiguration(memory, first, ['ACTION6'])!;
  const before = { level: 1, level_epoch: 1, levels_completed: 0 } as NativeObservation;
  const after = { ...before, level: 2, level_epoch: 2, levels_completed: 1 };
  const reaction = first.map(row => [...row]);
  reaction[2]![2] = 8;
  reaction[2]![3] = 8;
  const next = first.map(() => Array<number>(5).fill(9));
  const review = reviewConfigurationTrial(trial, memory, before, after, first, next, [first, reaction, first, next]);
  assert.deepEqual(review?.resolutionCompletion, { frameIndex: 1, bounds: [0, 0, 4, 2], effectOnly: true });
  assert.match(review?.reviewEvidence ?? '', /targeted site stays color 3/);
  assert.match(review?.reviewEvidence ?? '', /change elsewhere on the same board/);
  assert.match(review?.reviewEvidence ?? '', /expected combination could be verified/);
  assert.equal(review?.resolutionFinding, undefined);
});

test('requires two distinct controls, an available command and a known local value', () => {
  const memory = newConfigurationMemory();
  observeConfiguration(memory, board(3,3), board(8,3), left, 'left-out');
  observeConfiguration(memory, board(8,3), board(3,6), right, 'interfering-change');
  assert.equal(memory.factors.length, 1);
  assert.equal(nextConfiguration(memory, board(3,6), ['ACTION6']), null);
  const pair = observedPair();
  assert.equal(nextConfiguration(pair, board(3,6), ['ACTION1']), null);
  assert.equal(nextConfiguration(pair, board(0,6), ['ACTION6']), null);
});

test('learns a spatial binding for commands that contain no coordinates', () => {
  const m = newConfigurationMemory();
  observeConfiguration(m, board(3,3), board(8,3), 'ACTION1', 'left-out');
  observeConfiguration(m, board(8,3), board(3,3), 'ACTION1', 'left-back');
  observeConfiguration(m, board(3,3), board(3,6), 'ACTION2', 'right-out');
  const controls = ['ACTION1','ACTION2'];
  assert.equal(nextConfiguration(m, board(3,6), controls), null);
  observeConfiguration(m, board(3,6), board(3,3), 'ACTION2', 'right-back');
  assert.ok(nextConfiguration(m, board(3,3), controls));
});
