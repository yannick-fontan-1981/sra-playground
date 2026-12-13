import test from 'node:test';
import assert from 'node:assert/strict';
import { valueInformation } from '../src/sic/inner-voice-information.ts';
import { rankChoices, freshBelief, type Scene } from '../src/sic/conditional-choice.ts';

test('information needs a real improvement under the same forecast horizon', () => {
  const value = (wins: number, cost: number) => ({ wins, cost });
  const fixed = value(2, 8);
  assert.equal(valueInformation(2, fixed, value(2, 7)).decision, 'invest');
  assert.equal(valueInformation(2, fixed, value(2, 8)).decision, 'common');
  assert.equal(valueInformation(2, fixed, value(2, 9)).decision, 'common');
  assert.equal(valueInformation(2, fixed, value(1, 3)).decision, 'common');
  assert.equal(valueInformation(2, value(1, 2), value(2, 9)).decision, 'invest');
  for (const invalid of [value(3, 2), value(1, -1), value(1, NaN), value(0.5, 1)])
    assert.equal(valueInformation(2, fixed, invalid).decision, 'unknown');
  assert.equal(valueInformation(1, value(1, 1), value(1, 2)).decision, 'unknown');
});
test('same discriminating effect, different future use and no credit for a fictitious measurement', () => {
  const scene: Scene = {
    ink: [3, 4, 6],
    values: [0, 0, 0],
    capacity: [1, 1, 1],
    energy: 2,
    offers: [
      { box: [1, 0, 2, 1], effects: [[0], [1]] },
      {
        box: [3, 0, 4, 1],
        effects: [
          [1, 2],
          [1, 2],
        ],
      },
      {
        box: [5, 0, 6, 1],
        effects: [
          [0, 2],
          [0, 2],
        ],
      },
    ],
  };
  const prior = freshBelief();
  const fork = rankChoices(scene, prior, 'reversible', 2);
  assert.equal(fork.information?.decision, 'invest');
  assert.equal(fork.information?.rescued, 1);
  assert.equal(fork.chosen.index, 0);
  const common = rankChoices(
    { ...scene, offers: [...scene.offers, { box: [7, 0, 8, 1], effects: [[0], [0]] }] },
    prior,
    'reversible',
    2,
  );
  assert.equal(common.information?.decision, 'common');
  assert.equal(common.chosen.informative, false);
  assert.deepEqual(prior, freshBelief());
  assert.equal(rankChoices(scene, { models: [1], proof: ['r'] }).information, null);
});
