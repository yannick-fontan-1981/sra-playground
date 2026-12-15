import assert from 'node:assert/strict';
import test from 'node:test';
import { commonRecommendation } from '../src/sic/inner-voice-rivals.ts';
import { predictPlacement, recommendPlacement } from '../src/sic/ordered-placement.ts';
import { labelRecommendation } from '../src/sic/labeled-sequence.ts';

test('a common command is unique, executable and endorsed separately by every live model', () => {
  const a = { history: 'h', model: 'a', allowed: ['left', 'right'] };
  const b = { history: 'h', model: 'b', allowed: ['right'] };
  const select = (...views: (typeof a)[]) => commonRecommendation('h', ['left', 'right'], ['a', 'b'], views);
  assert.deepEqual(select(b, a), { history: 'h', command: 'right', supports: 2, rule: 'C15' });
  assert.equal(select(a, { ...b, allowed: ['left'] })?.command, 'left');
  for (const invalid of [
    a,
    { ...b, history: 'past' },
    { ...b, allowed: [] },
    { ...b, allowed: ['other'] },
    { ...b, allowed: a.allowed },
    { ...b, model: 'c' },
  ])
    assert.equal(select(a, invalid), undefined);
  assert.equal(select(a), undefined);
  assert.equal(select(b, b, a), undefined);
  assert.equal(commonRecommendation('h', ['right'], ['b', 'b'], [b, b]), undefined);
  assert.deepEqual(commonRecommendation('h', ['right'], ['b'], [b]), {
    history: 'h',
    command: 'right',
    supports: 1,
  });
});

test('identical observed effect on a control does not imply common advice for a trial', () => {
  const palette = [8, 9, 7],
    cells = [0, 0, 0];
  const probe = predictPlacement({ before: 'h', action: '0', column: 0, value: 8 }, cells, 0)!;
  assert.deepEqual(probe.choices[0]!.cells, probe.choices[1]!.cells);
  const conflict = recommendPlacement('h', palette, cells, 0, [7, 9, 8])!;
  assert.deepEqual(
    conflict.views.map((v) => v.allowed),
    [['2'], ['1']],
  );
  assert.equal(conflict.recommendation, undefined);
  const agreement = recommendPlacement('h', palette, cells, 0, [8, 9, 7])!;
  assert.deepEqual(
    agreement.views.map((v) => v.allowed),
    [['0'], ['0', '1', '2']],
  );
  assert.equal(agreement.recommendation?.rule, 'C15');
  assert.equal(agreement.recommendation?.command, '0');
  const repeat = recommendPlacement('h', palette, cells, 0, [9, 9, 7])!;
  assert.equal(repeat.recommendation?.command, '1');
  assert.ok(
    predictPlacement({ before: 'h', action: '1', column: 1, value: 9 }, cells, 0)?.contrast,
    'a common useful move can still give opposite measurable predictions',
  );
});

test('a positional proof can complete a row with holes without changing the previous entries', () => {
  const proof = {
    before: 'a',
    after: 'b',
    column: 2,
    value: 7,
    action: '2',
    law: 'column' as const,
    pivot: 0,
    outcomes: [7, 0] as [number, number],
  };
  const source = { before: 'c', action: '0', column: 0, value: 8 };
  assert.equal(predictPlacement(source, [0, 0, 7], 0), undefined);
  assert.deepEqual(predictPlacement(source, [0, 0, 7], 0, proof)?.choices, [
    { law: 'column', cells: [8, 0, 7] },
  ]);
  assert.equal(recommendPlacement('c', [8, 9, 7], [0, 0, 7], 0, null, proof)?.recommendation?.command, '0');
  assert.equal(recommendPlacement('c', [8, 9, 7], [0, 0, 7], 0, null), undefined);
  assert.equal(recommendPlacement('c', [8, 9, 7], [0, 0, 7], 0, [8, 9, 8], proof), undefined);
});

test('multiple predicate fits must link to their own prediction on this query and to one measured control', () => {
  const buttons = [7, 9].map((label, i) => ({ label, point: [i, 1] as const, bbox: [i, 0, i, 2] as const }));
  const fits = ['horizontal', 'vertical'].map((predicate_ref) => ({
    model_ref: 'scene',
    predicate_ref,
    observation_check_complete: true,
  }));
  const grammar = fits.map((f) => ({
    node_ref: f.predicate_ref,
    kind: 'ATOM' as const,
    feature_ref: f.predicate_ref,
    comparator: 'EQ',
    value: true,
    child_refs: [],
  }));
  const predictions = fits.map((f) => ({
    ...f,
    query_ref: 'current_query',
    predicted_label_ref: '9',
    submission_precondition: true,
  }));
  const select = (rows: typeof predictions) => labelRecommendation('h', buttons, fits, rows, grammar);
  assert.equal(select(predictions)?.recommendation.rule, 'C15');
  assert.deepEqual(select(predictions.slice().reverse())?.control.point, [1, 1]);
  const alias = grammar.map((atom) => ({
    ...atom,
    feature_ref: 'COUNT:4',
    value: atom.node_ref === 'horizontal' ? 0 : 1,
    comparator: atom.node_ref === 'horizontal' ? 'NE' : 'GE',
  }));
  const reduced = labelRecommendation('h', buttons, fits, predictions, alias);
  assert.equal(reduced?.recommendation.supports, 1);
  assert.equal(reduced?.recommendation.predicates, 2);
  assert.equal(reduced?.recommendation.rule, undefined);
  assert.equal(labelRecommendation('h', buttons, fits, predictions.slice(1), alias), undefined);
  const [a, b] = predictions;
  for (const diff of [
    { query_ref: 'elsewhere' },
    { predicate_ref: a!.predicate_ref },
    { model_ref: 'other' },
    { submission_precondition: false },
    { predicted_label_ref: '7' },
    { predicted_label_ref: '15' },
  ])
    assert.equal(select([a!, { ...b!, ...diff }]), undefined);
  assert.equal(select([a!]), undefined);
  assert.equal(
    labelRecommendation(
      'h',
      buttons,
      [fits[0]!, { ...fits[1]!, observation_check_complete: false }],
      predictions,
      grammar,
    ),
    undefined,
  );
  assert.equal(labelRecommendation('h', [...buttons, buttons[1]!], fits, predictions, grammar), undefined);
});
