import assert from 'node:assert/strict';
import test from 'node:test';
import { orderEffectOffers, recordEffectUsefulness, revisitedEffect, type EffectUsefulnessMemory } from '../src/sic/effect-usefulness.ts';

const sample = { before: 'held', after: 'held', outcome: 'arrival', reference: 'return_1',
  confirmed: true, satisfiesObligation: false };

test('changes the priority after two distinct confirmed arrivals under the same premises', () => {
  const memory: EffectUsefulnessMemory = {};
  recordEffectUsefulness(memory, sample);
  recordEffectUsefulness(memory, sample);
  assert.equal(revisitedEffect(memory, 'held', 'arrival'), undefined);

  recordEffectUsefulness(memory, { ...sample, reference: 'return_2' });
  const references = revisitedEffect(memory, 'held', 'arrival');
  assert.deepEqual(references, ['return_1', 'return_2']);
  const arrival = { score: 720, steps: [1], repeatedEffect: references };
  const inspect = { score: 240, steps: [2] };
  assert.deepEqual(orderEffectOffers([arrival, inspect], offer => offer === inspect), [inspect, arrival]);
  assert.deepEqual(orderEffectOffers([arrival, inspect], () => false), [arrival, inspect]);
  assert.deepEqual(orderEffectOffers([arrival], () => true), [arrival]);
});

test('does not apply a previous measurement after a premise or the outcome has changed', () => {
  const memory: EffectUsefulnessMemory = {};
  recordEffectUsefulness(memory, sample);
  recordEffectUsefulness(memory, { ...sample, reference: 'return_2' });
  assert.equal(revisitedEffect(memory, 'released', 'arrival'), undefined);
  assert.equal(revisitedEffect(memory, 'held', 'other_arrival'), undefined);
});

test('occultation, an incomplete effect, material change and successful progress do not make an arrival redundant', () => {
  const memory: EffectUsefulnessMemory = {};
  recordEffectUsefulness(memory, sample);
  recordEffectUsefulness(memory, { ...sample, reference: 'partial', confirmed: false });
  recordEffectUsefulness(memory, { ...sample, reference: 'moved_support', after: 'released' });
  recordEffectUsefulness(memory, { ...sample, reference: 'goal', satisfiesObligation: true });
  assert.equal(revisitedEffect(memory, 'held', 'arrival'), undefined);
});
