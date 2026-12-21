import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read } from './an316-io.mjs';
import { arbitration } from '../../../../../src/gsa/model-arbitration.mjs';

test('Typed graph arbitration, missing input and contradictory outcomes', () => {
  const expression = read('AN324.json').probe.expression;
  const fields = { [expression.a]: 1, [expression.b]: 1 };
  const observation = { fields, step: [1, 1], actual: [0, 0] };
  const trial = { fields, step: [2, 2], expression, previous: [observation, observation] };
  assert.deepEqual(arbitration(trial).prediction, [0, 0]);
  assert.equal(arbitration({ ...trial, fields: {} }).prediction, null);
  assert.equal(arbitration({ ...trial, previous: [observation] }).prediction, null);
  assert.equal(
    arbitration({ ...trial, previous: [observation, { ...observation, actual: [1, 1] }] }).prediction,
    null,
  );
  for (const stage of ['V02', 'U03', 'U04']) {
    assert.equal(arbitration(trial, stage).prediction, null);
    assert.deepEqual(arbitration(trial, 'bypass:' + stage).prediction, [0, 0]);
  }
});
test('Every held out fold is accounted for, including all uncovered levels', () => {
  const { games } = read('AN313.json'),
    { results, partitions, total, gate } = read('AN348.json');
  assert.equal(results.length, games.length);
  for (const g of games) {
    const r = results.find((x) => x.code === g.code);
    assert.equal(r.fold, g.fold);
    assert.equal(r.split, g.split);
    for (const [, , level] of g.episodes) assert.ok(r.levels[level]);
  }
  for (const k of ['n', 'A', 'B', 'C', 'D', 'AMoving', 'DMoving', 'wins', 'losses'])
    assert.equal(
      total[k],
      Object.values(partitions).reduce((n, s) => n + s[k], 0),
    );
  assert.equal(total.D - total.A, total.wins - total.losses);
  assert.equal(gate.qualified, false);
});
test('Graph coverage does not inflate historical activations', () => {
  const { contracts, metrics } = read('AN345.json');
  assert.equal(contracts.length, 443);
  assert.deepEqual(
    contracts
      .filter((c) => c.linked)
      .map((c) => c.id)
      .sort(),
    ['U03', 'U04', 'V02'],
  );
  assert.ok(metrics.broken > 0 && metrics.corrected > 0);
  assert.ok(metrics.changedByBypass.every(([, v]) => !v));
});
