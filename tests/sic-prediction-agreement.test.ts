import { test } from 'node:test';
import assert from 'node:assert/strict';
import { predictionAgreement } from '../src/sic/inner-voice-rivals.ts';
const a = { model: 'axis', basis: 'west', predicted: 'violet' };
const b = { model: 'rotation', basis: 'north', predicted: 'violet' };
const models = ['axis', 'rotation', 'period'];
test('Unmentioned cells are outside the scope of some models, explicit disagreements veto the prediction', () => {
  assert.equal(predictionAgreement('current', models, [a, b], 'all'), undefined);
  assert.deepEqual(predictionAgreement('current', models, [a, b], 'applicable'), {
    history: 'current',
    predicted: 'violet',
    supports: 2,
    missing: ['period'],
    rule: 'C15',
  });
  for (const scope of ['all', 'applicable'] as const) {
    assert.equal(
      predictionAgreement(
        'current',
        models,
        [a, b, { model: 'period', basis: 'south', predicted: 'green' }],
        scope,
      ),
      undefined,
    );
    assert.equal(predictionAgreement('current', models, [], scope), undefined);
    assert.equal(predictionAgreement('current', models, [a, a, b], scope), undefined);
    assert.equal(
      predictionAgreement('current', models, [a, b, { ...b, model: 'unknown' }], scope),
      undefined,
    );
  }
});
test('A shared witness counts once and still requires both predictions', () => {
  const alias = { ...a, model: 'rotation' };
  const select = (claims: (typeof a)[]) => predictionAgreement('current', models.slice(0, 2), claims, 'all');
  assert.equal(select([a]), undefined);
  assert.deepEqual(select([a, alias]), { history: 'current', predicted: 'violet', supports: 1, missing: [] });
  assert.equal(select([a, { ...alias, predicted: 'different' }]), undefined);
  assert.equal(select([a, b])?.rule, 'C15');
});
