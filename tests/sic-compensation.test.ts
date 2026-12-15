import assert from 'node:assert/strict';
import test from 'node:test';
import {
  resourceQuestions,
  tokenQuestions,
  queueQuestions,
  queueBalance,
  tokenBalance,
  projectCompensation,
  assessCompensation,
} from '../src/sic/resource-questions.ts';

test('An intended debit is distinct from a visible variable and from evidence of balance', () => {
  const roles = { stock: 'unassigned', used: 'attached', pool: 'parts' };
  const questions = resourceQuestions('scene', { balances: [{ ...roles, variable: true }] });
  const forecast = projectCompensation('scene', questions, roles, [5, 3], 2);
  assert.deepEqual(forecast, { source: 'scene', ...roles, before: [5, 3], expected: [3, 5] });
  assert.equal(assessCompensation(forecast, [3, 5]), 'confirmed');
  assert.equal(assessCompensation(forecast, [3, 4]), 'contradicted');
  assert.equal(assessCompensation(forecast, [3, 6]), 'contradicted');
  assert.equal(assessCompensation(forecast, [4, 4]), 'different_amount');
  for (const after of [null, [null, 5], [5, 3], [-1, 9], [NaN, 2]] as const)
    assert.equal(assessCompensation(forecast, after), 'unknown');
  for (const debit of [0, -1, 6, 0.5, Infinity])
    assert.equal(projectCompensation('scene', questions, roles, [5, 3], debit), undefined);
  assert.equal(projectCompensation('scene', questions, roles, [null, 3], 2), undefined);
  assert.equal(assessCompensation(undefined, [3, 5]), 'unknown');
});
test('A forecast needs the current relation, the correct two roles and all four premises', () => {
  const q = queueQuestions('here', 2, ['north', 'west']);
  const [question] = q;
  assert.ok(question);
  assert.equal(question.evidence.length, 4);
  for (const i of question.evidence.keys()) {
    const partial = { ...question, evidence: question.evidence.filter((_, j) => i !== j) };
    assert.equal(projectCompensation('here', [partial], queueBalance, [2, 4], 1), undefined);
  }
  assert.equal(projectCompensation('old', q, queueBalance, [2, 4], 1), undefined);
  assert.equal(projectCompensation('here', q, tokenBalance, [2, 4], 1), undefined);
  assert.equal(projectCompensation('here', [...q, ...q], queueBalance, [2, 4], 1), undefined);
  assert.equal(
    projectCompensation(
      'here',
      q,
      { ...queueBalance, stock: queueBalance.used, used: queueBalance.stock },
      [2, 4],
      1,
    ),
    undefined,
  );
});
test('Different controls with the same unit cost give one prediction without ranking commands', () => {
  for (const [source, roles, questions] of [
    [
      'shifted',
      tokenBalance,
      tokenQuestions('shifted', ['red', 'red'], ['blue', 'red', 'red'], [false, true, true], [null, null]),
    ],
    ['rotated', queueBalance, queueQuestions('rotated', 2, ['east', 'south', 'north'])],
  ] as const) {
    const p = projectCompensation(source, questions, roles, [2, 0], 1);
    assert.deepEqual(p?.expected, [1, 1]);
    assert.equal(assessCompensation(p, [1, 1]), 'confirmed');
    assert.equal(assessCompensation(p, [1, 0]), 'contradicted');
  }
});
