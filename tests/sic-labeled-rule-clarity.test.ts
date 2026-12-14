import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { labeledRuleChoiceRationale, type LabeledPredicate, type LabeledRuleChoiceFacts } from '../src/sic/choice-labeled-rule-rationale.ts';
import { renderSentence, isReasoningClause, action, count } from '../src/sic/reasoning-english.ts';

const current = 'labeled-clarity:epoch:1:revision:5:frame:abcdef02';
const palette = ['#FFFFFF', '#CCCCCC', '#999999', '#666666', '#333333', '#000000',
  '#E53AA3', '#FF7BCC', '#F93C31', '#1E93FF', '#88D8F1', '#FFDC00', '#FF851B', '#921231', '#4FCC30', '#A356D6'];
const model = 'measured-visible-examples';
const atom = (node_ref: string, feature_ref: string, comparator: string, value: unknown): LabeledPredicate =>
  ({ node_ref, kind: 'ATOM', child_refs: [], feature_ref, comparator, value });
const prediction = (predicate_ref: string, label: number) =>
  ({ model_ref: model, predicate_ref, predicted_label_ref: String(label), submission_precondition: true });

function countCase(red: number): LabeledRuleChoiceFacts {
  const label = red ? 15 : 12;
  return {
    models: 2, examples: 20, label, reused: false, domainComplete: true, robustAgreement: true,
    compatible: [{ model_ref: model, predicate_ref: 'some-red' }, { model_ref: model, predicate_ref: 'at-least-one-red' }],
    predictions: [prediction('some-red', label), prediction('at-least-one-red', label)],
    grammar: [atom('no-red', 'COUNT:8', 'EQ', 0),
      { node_ref: 'some-red', kind: 'NOT', child_refs: ['no-red'], feature_ref: null, comparator: null, value: null },
      atom('at-least-one-red', 'COUNT:8', 'GE', 1)],
    features: [{ feature_ref: 'COUNT:8', value: red }],
    positiveLabel: 15, negativeLabel: 12, controlPoint: [47, 55],
    queryValues: red ? [9, 8, 11] : [9, 11, 9], queryBounds: [20, 36, 43, 42],
  };
}

function conjunctionCase(equal: boolean, yellow: number): LabeledRuleChoiceFacts {
  const label = equal && yellow === 1 ? 15 : 12;
  return {
    ...countCase(0), models: 1, label,
    compatible: [{ model_ref: model, predicate_ref: 'both-conditions' }],
    predictions: [prediction('both-conditions', label)],
    grammar: [atom('equal-ends', 'ENDPOINT_EQUAL', 'EQ', true), atom('one-yellow', 'COUNT:11', 'EQ', 1),
      { node_ref: 'both-conditions', kind: 'AND', child_refs: ['equal-ends', 'one-yellow'], feature_ref: null, comparator: null, value: null }],
    features: [{ feature_ref: 'ENDPOINT_EQUAL', value: equal }, { feature_ref: 'COUNT:11', value: yellow }],
    queryValues: [9, ...Array(yellow).fill(11), equal ? 9 : 8],
  };
}

test('equivalent red-count predicates support one rule with the measured value and label mapping', () => {
  const raw = labeledRuleChoiceRationale(countCase(1), [current]);
  assert.ok(raw);
  const choice = captureChoiceRationale(raw, { observationRef: current, sequence: 4, level: 1, stepIndex: 0 });
  assert.ok(choice?.expected);
  const why = renderSentence(choice.clause, palette), expected = renderSentence(choice.expected, palette);
  assert.match(why, /1 compatible rule fits all 20 examples/);
  assert.match(why, /selects the purple label when the sequence contains a red symbol/);
  assert.match(why, /This sequence contains 1 red symbol/);
  assert.match(why, /condition holds, so this rule selects the purple label at pixel \(48, 56\)/);
  assert.doesNotMatch(why, /rules agree/);
  assert.equal(choice.facts.models, 2);
  assert.equal(choice.facts.supports, 1);
  assert.deepEqual(choice.facts.predicateGroups, [['some-red', 'at-least-one-red']]);
  assert.match(expected, /Select the purple label at pixel \(48, 56\)/);
  assert.match(expected, /next sequence.*or.*completes this level/);
  const witness = choice.facts.ruleWitness as { result: boolean; nodes: LabeledPredicate[]; positiveLabel: number };
  assert.equal(witness.result, true);
  assert.equal(witness.positiveLabel, 15);
  assert.deepEqual(witness.nodes.map(node => node.node_ref), ['some-red', 'no-red']);
});

test('two non-equivalent conditions can genuinely agree on the current label', () => {
  const base = countCase(1);
  const choice = labeledRuleChoiceRationale({ ...base,
    grammar: [...base.grammar.slice(0, 2), atom('long', 'LENGTH', 'GE', 2)],
    features: [...base.features, { feature_ref: 'LENGTH', value: 3 }],
    compatible: [base.compatible[0]!, { model_ref: model, predicate_ref: 'long' }],
    predictions: [base.predictions[0]!, prediction('long', 15)],
  }, [current]);
  assert.equal(choice?.facts.supports, 2);
  assert.match(renderSentence(choice!.clause, palette), /Both rules agree on the purple label/);
});

test('removing red changes the measured condition and group without treating a prediction as an accepted answer', () => {
  const choice = labeledRuleChoiceRationale({ ...countCase(0), reused: true,
    progress: { observationRef: current, filled: 1, marks: 8 } }, [current]);
  assert.ok(choice?.expected);
  const why = renderSentence(choice.clause, palette), expected = renderSentence(choice.expected, palette);
  assert.match(why, /examples stay unchanged/);
  assert.match(why, /This sequence contains 0 red symbols/);
  assert.match(why, /condition does not hold, so this rule selects the orange label/);
  assert.match(expected, /counter has 1 of 8 filled marks/);
  assert.match(expected, /next mark becomes orange/);
  assert.match(expected, /2 of 8 marks should be filled/);
  assert.doesNotMatch(why + expected, /accepted|completed|will/);
});

test('the conjunction retains each condition and its current value, including the failing endpoint condition', () => {
  const choice = labeledRuleChoiceRationale(conjunctionCase(false, 1), [current]);
  assert.ok(choice);
  const why = renderSentence(choice.clause, palette);
  assert.match(why, /first symbol and the last symbol have the same color and the sequence contains exactly 1 yellow symbol/);
  assert.match(why, /first symbol and the last symbol have different colors/);
  assert.match(why, /This sequence contains 1 yellow symbol/);
  assert.match(why, /condition does not hold.*orange label/);
  const witness = choice.facts.ruleWitness as { result: boolean; evaluations: { result: boolean }[] };
  assert.equal(witness.result, false);
  assert.deepEqual(witness.evaluations.map(row => row.result), [false, true, false]);

  const trueChoice = labeledRuleChoiceRationale(conjunctionCase(true, 1), [current]);
  assert.ok(trueChoice);
  assert.match(renderSentence(trueChoice.clause, palette), /condition holds.*purple label/);
});

test('the last submission checks both the last colored mark and the official completion', () => {
  const choice = labeledRuleChoiceRationale({ ...conjunctionCase(false, 0), reused: true,
    progress: { observationRef: current, filled: 7, marks: 8 } }, [current]);
  assert.ok(choice?.expected);
  const expected = renderSentence(choice.expected, palette);
  assert.match(expected, /counter has 7 of 8 filled marks/);
  assert.match(expected, /next mark becomes orange/);
  assert.match(expected, /All 8 marks should be filled/);
  assert.match(expected, /Check whether the game completes this level/);
  assert.match(renderSentence(choice.clause, palette), /This sequence contains 0 yellow symbols/);
});

test('unknown, contradictory or unsupported rule detail does not receive the stronger certificate', () => {
  const base = countCase(1);
  assert.equal(labeledRuleChoiceRationale({ ...base, features: [{ feature_ref: 'COUNT:8', value: null }] }, [current]), undefined);
  assert.equal(labeledRuleChoiceRationale({ ...base, domainComplete: false }, [current]), undefined);
  assert.equal(labeledRuleChoiceRationale({ ...base, predictions: [prediction('some-red', 12), prediction('at-least-one-red', 15)] }, [current]), undefined);
  assert.equal(labeledRuleChoiceRationale({ ...base, features: [{ feature_ref: 'COUNT:8', value: 0 }] }, [current]), undefined);
  const unsupported = { ...base, grammar: base.grammar.map(node => node.feature_ref ? { ...node, feature_ref: 'UNSUPPORTED' } : node),
    features: [{ feature_ref: 'UNSUPPORTED', value: 1 }] };
  assert.equal(labeledRuleChoiceRationale(unsupported, [current]), undefined);
});

test('the captured rule, query features and query order remain the decision-time data', () => {
  const base = countCase(1);
  const features = [{ feature_ref: 'COUNT:8', value: 1 }];
  const values = [9, 8, 11];
  const choice = labeledRuleChoiceRationale({ ...base, features, queryValues: values }, [current]);
  assert.ok(choice);
  features[0]!.value = 0;
  values.reverse();
  const witness = choice.facts.ruleWitness as { features: { value: number }[] };
  assert.equal(witness.features[0]!.value, 1);
  assert.deepEqual(choice.facts.queryValues, [9, 8, 11]);
  assert.match(renderSentence(choice.clause, palette), /1 red symbol/);
});

test('consecutive positions describe the true property; one split color is sufficient to make it false', () => {
  const make = (queryValues: number[], value: boolean): LabeledRuleChoiceFacts => {
    const label = value ? 15 : 12;
    return {
      ...countCase(0), models: 1, label, queryValues,
      compatible: [{ model_ref: model, predicate_ref: 'one-group-per-color' }],
      predictions: [prediction('one-group-per-color', label)],
      grammar: [atom('one-group-per-color', 'ONE_CONTIGUOUS_RUN_PER_TYPE', 'EQ', true)],
      features: [{ feature_ref: 'ONE_CONTIGUOUS_RUN_PER_TYPE', value }],
    };
  };
  const grouped = labeledRuleChoiceRationale(make([8, 8, 9, 9, 11], true), [current]);
  assert.ok(grouped);
  const trueWhy = renderSentence(grouped.clause, palette);
  assert.match(trueWhy, /when the symbols of each color occupy consecutive positions/);
  assert.match(trueWhy, /The symbols of each color occupy consecutive positions/);
  assert.match(trueWhy, /condition holds.*purple label/);

  // Red is split into two groups, while both blue and yellow keep one group.
  // Negating "each color" in prose would incorrectly claim those are split too.
  const split = labeledRuleChoiceRationale(make([8, 9, 9, 8, 11], false), [current]);
  assert.ok(split);
  const falseWhy = renderSentence(split.clause, palette);
  assert.match(falseWhy, /The sequence has separate groups with the same color/);
  assert.match(falseWhy, /condition does not hold.*orange label/);
  assert.doesNotMatch(falseWhy, /each color (?:do not|does not|have|has) /);
  const witness = split.facts.ruleWitness as { result: boolean; features: { value: boolean }[] };
  assert.equal(witness.result, false);
  assert.equal(witness.features[0]!.value, false);
  assert.deepEqual(split.facts.queryValues, [8, 9, 9, 8, 11]);
});

test('an exact count must agree with the symbols visible before the choice', () => {
  const rule = conjunctionCase(true, 1);
  const asked = { ...rule, grammar: rule.grammar.map(node =>
    node.feature_ref === 'COUNT:11' ? { ...node, value: 2 } : node),
    features: rule.features.map(feature => feature.feature_ref === 'COUNT:11' ? { ...feature, value: 2 } : feature) };
  assert.equal(labeledRuleChoiceRationale(asked, [current]), undefined);
  const reason = labeledRuleChoiceRationale({ ...asked, queryValues: [9,11,11,9] }, [current]);
  assert.ok(reason && isReasoningClause(reason.clause));
  assert.match(renderSentence(reason.clause, palette), /The rule selects.*contains exactly 2 yellow symbols/);
  const opposite = { ...asked, queryValues: [9,11,11,9], grammar: asked.grammar.map(node =>
    node.feature_ref === 'COUNT:11' ? { ...node, comparator: 'NE' } : node) };
  assert.equal(labeledRuleChoiceRationale(opposite, [current]), undefined);
  for (const n of [-1, 1.5]) assert.equal(isReasoningClause(action('contain', {
    object: { ...count('symbol', n), quantity: 'exactly' } })), false);
});
