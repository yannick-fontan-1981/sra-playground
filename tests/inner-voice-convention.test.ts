import assert from 'node:assert/strict';
import test from 'node:test';
import { conventionAfter, selectConvention } from '../src/sic/inner-voice-convention.ts';
import type { Scene } from '../src/sic/conditional-choice.ts';
const scene: Scene = {
  values: [0, 0],
  ink: [8, 9],
  capacity: [1, 2],
  energy: 3,
  offers: [
    { box: [0, 0, 1, 1], effects: [[0], [1]] },
    { box: [2, 0, 3, 1], effects: [[1], [1]] },
    { box: [4, 0, 5, 1], effects: [[1], [0]] },
  ],
};
const next = { ...scene, values: [1, 0], energy: 2, offers: scene.offers.slice(1) };
const contract = 'paired';
test('a received transition establishes the observed convention only after a discriminating outcome', () => {
  const evidence = conventionAfter(scene, 0, next, 'o0', 'o1', contract);
  assert.equal(evidence?.model, 0);
  assert.equal(conventionAfter(scene, 0, { ...next, values: [0, 1] }, 'o0', 'o1', contract)?.model, 1);
  for (const returned of [
    undefined,
    { ...next, energy: 3 },
    { ...next, values: [1, 2] },
    { ...next, offers: [] },
  ]) {
    assert.equal(conventionAfter(scene, 0, returned, 'o0', 'o1', contract), undefined);
  }
  assert.equal(conventionAfter(scene, 0, next, 'o0', 'o0', contract), undefined);
});
test('an older convention may break a tie but never closes the alternative in a new episode', () => {
  const prior = conventionAfter(scene, 0, next, 'o0', 'o1', contract)!;
  const p = selectConvention(scene, 12, contract, prior);
  assert.deepEqual(p.belief, { models: [0, 1], proof: [] });
  assert.equal(p.chosen.cost, p.base.cost);
  assert.equal(p.chosen.wins, p.base.wins);
  for (const old of [{ ...prior, interface: 'different' }, { ...prior, after: 'o0' }, undefined]) {
    const r = selectConvention(scene, 12, contract, old);
    assert.equal(r.chosen.index, r.base.index);
    assert.equal('used' in r, false);
  }
});
