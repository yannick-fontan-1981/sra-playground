import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import {
  assessRetainedTransitionWithChecks,
  assessTransition,
  predictCandidateRule,
  captureReleasedRuleProjections,
  applyEmpiricalRule,
} from '../src/logos-engine/v6-transition-learning.ts';

const sample = JSON.parse(
  readFileSync(new URL('./fixtures/v6-transition-reference.json', import.meta.url), 'utf8'),
).cases.find((x) => x.name === 'changed_positions_acquire_translation');

test('Frozen retained projections can share a mask while public predictions and new coordinates remain independent', async () => {
  const [rule, start, end, action] = retainNativeJson(sample.args);
  const [first, second] = await Promise.all(
    [1, 2].map(() => captureReleasedRuleProjections([rule], start, action)),
  );
  const a = first.predictions[0],
    b = second.predictions[0];
  assert.strictEqual(a.conditions, rule.conditions);
  assert.strictEqual(a.predicted_entities[0].entity.mask, b.predicted_entities[0].entity.mask);
  assert.notStrictEqual(a.predicted_entities[0].entity.position, b.predicted_entities[0].entity.position);
  const plain = await predictCandidateRule(rule, start, action);
  assert.deepEqual(plain, a);
  plain.conditions.variables[0].measured_shape.mask[0][0] = 42;
  plain.predicted_entities[0].entity.mask[0][0] = 7;
  assert.equal(a.predicted_entities[0].entity.mask[0][0], 0);
  assert.equal(a.conditions.variables[0].measured_shape.mask[0][0], 0);
  const { assessment, predictionChecks } = await assessRetainedTransitionWithChecks(
    start,
    end,
    action,
    [rule],
    true,
    first,
  );
  assert.deepEqual(predictionChecks[0], sample.expected);
  const expected = await assessTransition(start, end, action, [rule]);
  assert.deepEqual(assessment, expected);
  assert.deepEqual(splitNativeState(assessment, 'acquisition'), splitNativeState(expected, 'acquisition'));
  const applied = await applyEmpiricalRule(predictionChecks[0], start, action);
  const retained = assessment.predictive_applications[0];
  assert.deepEqual(applied, retained);
  assert.strictEqual(retained.conditions, rule.conditions);
  applied.scope.kind = 'edited';
  assert.notEqual(retained.scope.kind, 'edited');
});

test('A shallow frozen observation cannot share caller-owned measurements', async () => {
  const [rule, start, end, action] = structuredClone(sample.args);
  const issued = await captureReleasedRuleProjections([rule], Object.freeze(start), action);
  const received = await assessRetainedTransitionWithChecks(start, end, action, [rule], true, issued);
  const snapshot = structuredClone({ issued, received });
  start.entities[0].position[0]++;
  start.entities[0].mask[0][0]++;
  start.entities[0].signature.shape[0][0]++;
  rule.scope.kind = 'edited';
  rule.conditions.variables[0].measured_shape.mask[0][0]++;
  assert.deepEqual({ issued, received }, snapshot);
});
