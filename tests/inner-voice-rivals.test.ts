import test from 'node:test';
import assert from 'node:assert/strict';
import { publicHistory } from '../src/sic/inner-voice-experiment.ts';
import {
  compareExperiments,
  bindRivals,
  reviewRivals,
  commonChoices,
  selectionEffect,
  type Question,
} from '../src/sic/inner-voice-rivals.ts';

const stamp = {
  session: 'session',
  episodeNonce: 'epoch',
  revision: 5,
  observationRef: 'before',
  frameDigest: 'digest',
};
const context = {
  stamp,
  sealedAt: 4,
  hypothesisSince: 3,
  available: ['anchor', 'independent'],
  deadline: 6,
  guard: 'visible',
  binding: 'sites',
};
const ticket = { stamp, order: 5, id: 'issued', command: 'independent', index: 1, planDigest: 'prefix' };
const models = ['reflection', 'translation'];
const bounds = { models: 2, experiments: 2 };
const question = (command: string, point: number): Question => ({
  command,
  cost: 1,
  forecasts: [
    { model: 'reflection', outcome: String(-point) },
    { model: 'translation', outcome: String(point + 2) },
  ],
});
const questions = [question('anchor', -1), question('independent', 2)];
const result = compareExperiments(context, models, questions, bounds);
const sample = (q: Question, outcome: string) => {
  const bound = bindRivals(compareExperiments(context, models, [q], bounds), ticket)!;
  return reviewRivals(bound, {
    ticket,
    actualCommand: ticket.command,
    actualIndex: ticket.index,
    execution: 'executed',
    measuredAt: 6,
    outcome,
    guard: true,
    readable: true,
    binding: 'verified',
  });
};
test('T11: translation and reflection agree on the observed anchor and disagree on a new site', () => {
  assert.deepEqual(result.preferred, ['independent']);
  assert.equal(result.trials[0]!.partitions, 1);
  assert.equal(result.trials[1]!.predictions.length, 2);
  assert.deepEqual(sample(questions[1]!, '4').retained, ['translation']);
  assert.equal(bindRivals(result, { ...ticket, command: 'different' }), undefined);
});
test('T33: memory merge allows phase-specific choices only when public histories distinguish phases', () => {
  const h1 = publicHistory('initial', 'wait', 'image'),
    h2 = publicHistory(h1, 'wait', 'image');
  const views = [
    { history: h1, allowed: ['wait', 'exit'] },
    { history: h2, allowed: ['act', 'exit'] },
  ];
  assert.deepEqual(commonChoices(h1, views), ['wait', 'exit']);
  assert.deepEqual(commonChoices(h2, views), ['act', 'exit']);
  assert.deepEqual(
    commonChoices(
      h1,
      views.map((v) => ({ ...v, history: h1 })),
    ),
    ['exit'],
  );
  assert.deepEqual(
    commonChoices(h1, [
      { history: h1, allowed: ['act'] },
      { history: h1, allowed: ['wait'] },
    ]),
    [],
  );
});
test('T42: proposal coinciding with SIC gives no causal credit', () => {
  assert.deepEqual(selectionEffect('click:1', 'click:1', 'click:1', true), {
    proposed: true,
    changed: false,
    attributable: false,
  });
  assert.equal(selectionEffect('click:1', 'click:2', 'click:2', false).attributable, false);
  assert.equal(selectionEffect('click:1', 'click:2', 'click:2', true).attributable, true);
});
test('T45: two explanations survive a shared prediction', () => {
  const r = sample(question('independent', -1), '1');
  assert.deepEqual(r.confirmed, models);
  assert.deepEqual(r.retained, models);
  assert.equal(r.discriminated, false);
});
test('T46: unexpected effect reopens the model space, an unreadable witness leaves both live', () => {
  const r = sample(questions[1]!, '5');
  assert.ok(r.unexplained);
  assert.deepEqual(r.confirmed, []);
  assert.deepEqual(sample(questions[1]!, '').retained, models);
});
test('T55: model and trial exhaustion are reported and never increase certainty', () => {
  for (const limits of [
    { models: 1, experiments: 2 },
    { models: 2, experiments: 1 },
    { models: 0, experiments: 0 },
  ]) {
    const r = compareExperiments(context, models, questions, limits);
    assert.ok(r.truncated);
    assert.deepEqual(r.preferred, []);
    assert.equal(bindRivals(r, ticket), undefined);
  }
});
