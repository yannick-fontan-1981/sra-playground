import test from 'node:test';
import assert from 'node:assert/strict';
import {
  predictExperiment,
  compareExperiments,
  judgeExperiment,
} from '../src/sic/inner-voice-experiment-comparison.ts';
import { rankChoices, freshBelief, compareReturns, type Scene } from '../src/sic/conditional-choice.ts';
const domain = { source: 'prior', goal: 'open', horizon: 1, models: [2, 5, 7, 9], available: ['a', 'b'] };
const project = (
  action: string,
  readings: number[],
  effect: number[] = [0, 0, 0, 0],
  models: number[] = domain.models,
) =>
  predictExperiment(
    { ...domain, models },
    { action, readings: readings.map((n) => [n]), effects: effect.map((n) => [n]) },
  )!;
const first = project('a', [0, 0, 1, 1]);
const observe = { source: domain.source, after: 'seen', action: 'a', horizon: 1, effect: [0], reading: [1] };

test('P20: equal lasting effects and crossed observations; different effects and identical information', () => {
  const second = project('b', [0, 1, 0, 1]);
  assert.equal(first.remaining, second.remaining);
  assert.deepEqual(compareExperiments(first, second), {
    first: 'a',
    second: 'b',
    effect: 'same',
    information: 'crossed',
  });
  const recoded = project('b', [5, 5, 3, 3], [1, 1, 1, 1], [7, 9, 2, 5]);
  assert.deepEqual(compareExperiments(first, recoded), {
    first: 'a',
    second: 'b',
    effect: 'different',
    information: 'same',
  });
  const refined = project('b', [1, 2, 3, 3]);
  assert.equal(compareExperiments(first, refined)?.information, 'second-finer');
  assert.equal(compareExperiments(refined, first)?.information, 'first-finer');
  const silent = project('b', [0, 0, 0, 0]);
  assert.equal(silent.contrast, undefined);
  assert.deepEqual(JSON.parse(JSON.stringify(silent)), silent);
  assert.deepEqual(JSON.parse(JSON.stringify(first)), first);
  assert.equal(compareExperiments(first, silent)?.information, 'first-finer');
});

test('P20: require a common frame, horizon, obligation and model identities', () => {
  const b = project('b', [1, 1, 2, 2]);
  for (const other of [
    { source: 'elsewhere' },
    { goal: 'close' },
    { horizon: 2 },
    { models: [2, 5, 7, 8] },
    { action: 'a' },
  ])
    assert.equal(compareExperiments(first, { ...b, ...other }), undefined);
  const f = { action: 'a', effects: null, readings: [[1], [1], [2], [2]] };
  for (const change of [
    { source: '' },
    { goal: '' },
    { horizon: 0 },
    { horizon: 1.5 },
    { models: [1, 1] },
    { available: ['b'] },
    { available: ['a', 'a'] },
  ])
    assert.equal(predictExperiment({ ...domain, ...change }, f), undefined);
  const missing = predictExperiment(domain, { ...f, readings: [[1], [NaN], [2], [2]] })!;
  assert.equal(missing.contrast, undefined);
  assert.deepEqual(JSON.parse(JSON.stringify(missing)), missing);
  assert.equal(compareExperiments(missing, b)?.information, 'unknown');
  assert.equal(compareExperiments(missing, b)?.effect, 'unknown');
});

test('P20: first trial, known role and conflicting roles do not carry the same forecast', () => {
  const response = { role: 'spread', measured: [{ role: 'spread', source: 'earlier' }] };
  const compare = (measured: typeof response.measured) =>
    predictExperiment(domain, {
      action: 'b',
      effects: [[0], [0], [0], [0]],
      readings: [[2], [2], [3], [3]],
      response: { ...response, measured },
    })!;
  const provisional = compare([]);
  assert.equal(provisional.access, 'hypothetical');
  assert.ok(provisional.contrast);
  assert.equal(compareExperiments(first, provisional)?.effect, 'unknown');
  assert.equal(compareExperiments(first, compare(response.measured))?.effect, 'same');
  for (const incompatible of [
    [{ role: 'shift', source: 'previous' }],
    [...response.measured, { role: 'shift', source: 'another' }],
    [{ role: 'spread', source: '' }],
  ]) {
    const blocked = compare(incompatible);
    assert.equal(blocked.access, 'conflict');
    assert.equal(blocked.contrast, undefined);
    assert.equal(blocked.remaining, null);
  }
});

test('P20: a missing witness, a rejected forecast and a joint contradiction are different outcomes', () => {
  assert.deepEqual(judgeExperiment(first, observe), {
    effect: [2, 5, 7, 9],
    reading: [7, 9],
    joint: [7, 9],
    contradiction: false,
  });
  for (const patch of [
    { after: 'prior' },
    { after: '' },
    { action: 'b' },
    { horizon: 2 },
    { source: 'next' },
  ])
    assert.equal(judgeExperiment(first, { ...observe, ...patch }), undefined);
  for (const reading of [null, [NaN], [], [1, 2]]) {
    assert.deepEqual(judgeExperiment(first, { ...observe, reading }), {
      effect: [2, 5, 7, 9],
      reading: null,
      joint: null,
      contradiction: false,
    });
  }
  assert.deepEqual(judgeExperiment(first, { ...observe, reading: [9] }), {
    effect: [2, 5, 7, 9],
    reading: [],
    joint: [],
    contradiction: true,
  });
  const paired = project('a', [0, 0, 1, 1], [0, 0, 1, 1]);
  assert.deepEqual(judgeExperiment(paired, observe), {
    effect: [2, 5],
    reading: [7, 9],
    joint: [],
    contradiction: true,
  });
});

test('the issued conditional command is required to cash in its predicted groups', () => {
  const s: Scene = {
    ink: [1, 5],
    values: [0, 0],
    capacity: [2, 2],
    energy: 2,
    offers: [
      { box: [0, 0, 2, 2], effects: [[0], [1]] },
      { box: [5, 0, 7, 2], effects: [[1], [1]] },
    ],
  };
  const prior = freshBelief();
  const p = rankChoices(s, prior, 'adaptive', 2, 'first').options.find((o) => o.index === 0)!.projection!;
  const result = { ...s, energy: 1, values: [1, 0], offers: s.offers.slice(1) };
  const attempt = (action: string) =>
    compareReturns(s, 0, prior, result, 'first', 'second', { projection: p, action });
  assert.deepEqual(attempt('ACTION6:1,1').belief?.models, [0]);
  assert.equal(attempt('ACTION6:6,1').belief, undefined);
});
