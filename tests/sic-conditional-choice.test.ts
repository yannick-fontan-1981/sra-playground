import test from 'node:test';
import assert from 'node:assert/strict';
import { createSignalBackend } from '../src/games/signal/backend.ts';
import { campaign, layout } from '../src/games/signal/round.ts';
import { readChoices, freshBelief, compareReturns, rankChoices, type Scene } from '../src/sic/conditional-choice.ts';

const fork: Scene = {
  ink: [1, 2, 3], values: [0, 0, 0], capacity: [1, 1, 1], energy: 2,
  offers: [
    { box: [0, 0, 1, 1], effects: [[0], [1]] },
    { box: [2, 0, 3, 1], effects: [[1, 2], [1, 2]] },
    { box: [4, 0, 5, 1], effects: [[0, 2], [0, 2]] },
  ],
};

test('prefer less progress when the feedback unlocks two different continuations', () => {
  const prior = freshBelief();
  const { chosen } = rankChoices(fork, prior, 'adaptive');
  assert.equal(chosen.index, 0);
  assert.equal(chosen.wins, 2);
  assert.equal(chosen.cost, 4);
  assert.equal(rankChoices(fork, prior, 'fixed').chosen.wins, 1);
  assert.ok(rankChoices(fork, prior, 'direct').chosen.progress > chosen.progress);
  for (const side of [0, 1] as const) {
    const next = { ...fork, energy: 1, values: chosen.predictions[side]!, offers: fork.offers.slice(1) };
    const result = compareReturns(fork, 0, prior, next, 'before', 'after');
    assert.deepEqual(result.belief?.models, [side]);
    assert.equal(rankChoices(next, result.belief!, 'adaptive').chosen.index, side);
  }
  assert.deepEqual(prior, freshBelief());
});

test('prefer a sure finish to an experiment even with spare energy', () => {
  const scene = { ...fork, values: [1, 0, 0] };
  assert.equal(rankChoices(scene, freshBelief(), 'explore').chosen.index, 0);
  const { chosen } = rankChoices(scene, freshBelief(), 'adaptive');
  assert.equal(chosen.index, 1);
  assert.equal(chosen.informative, false);
  assert.equal(chosen.cost, 2);
});

test('retain indistinguishable worlds and suspend attribution for broken feedback', () => {
  const next = { ...fork, energy: 1, values: [0, 1, 1], offers: fork.offers.filter((_, i) => i !== 1) };
  const check = (scene?: Scene, after = 'b') => compareReturns(fork, 1, freshBelief(), scene, 'a', after).belief;
  assert.deepEqual(check(next)?.models, [0, 1]);
  assert.equal(check(next, 'a'), undefined);
  assert.equal(check(), undefined);
  assert.equal(check({ ...next, energy: 2 }), undefined);
  assert.equal(check({ ...next, values: [0, 1, 0] }), undefined);
  assert.equal(check({ ...next, offers: fork.offers.slice(1) }), undefined);
  assert.equal(readChoices([[1, 1], [0, 0]]), undefined);
});

for (const code of ['RLAI', 'RSRV'] as const) {
  test(code + ' hides the side, exposes all charges, consumes each card once and permits undo', async () => {
    for (const [i, seed] of campaign.entries()) {
      const level = i + 1;
      const start = async (side: 0 | 1) => {
        const game = createSignalBackend(code, { level, seed, side });
        return { game, initial: await game.dispatch({ type: 'load', code }) };
      };
      const { game, initial } = await start(0);
      assert.deepEqual(initial, (await start(1)).initial);
      const scene = readChoices(initial.frame)!;
      assert.equal(scene.energy, layout(code, level).cost);
      assert.equal(scene.offers.length, 8);
      const [x, y] = scene.offers[0]!.box;
      const action = { type: 'action', actionId: 6, data: { x: x + 6, y: y + 5 } } as const;
      const played = await game.dispatch(action);
      assert.equal(readChoices(played.frame)?.energy, scene.energy - 1);
      assert.deepEqual((await game.dispatch(action)).frame, played.frame);
      assert.deepEqual((await game.dispatch({ type: 'undo' })).frame, initial.frame);
      await game.dispatch(action);
      assert.deepEqual((await game.dispatch({ type: 'reset' })).frame, initial.frame);
      await assert.rejects(async () => game.dispatch({ type: 'load', code, level: 2 }), /level one/);
    }
  });
}
