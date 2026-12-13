import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSignalBackend } from '../src/games/signal/backend.ts';
import { apply, begin, layout, sameEffect, signalSide } from '../src/games/signal/round.ts';
import { draw } from '../src/games/signal/draw.ts';
import { readChoices } from '../src/sic/conditional-choice.ts';

function click(x: number, y: number) {
  return { type: 'action', actionId: 6, data: { x, y } } as const;
}

for (const code of ['RLAI', 'RSRV'] as const) {
  test(code + ' reveals exactly the effects supported by the clicked card', async () => {
    for (const side of [0, 1] as const) {
      const game = createSignalBackend(code, { level: 2, seed: 409, side });
      const initial = await game.dispatch({ type: 'load', code });
      assert.equal(initial.enginePerceptions?.signalSide, 'unknown');
      const board = layout(code, 2, 409);
      const index = board.cards.findIndex(pair => !sameEffect(board, pair));
      const [x, y] = board.points[index]!;
      const left = await game.dispatch(click(x + 2, y + 4));
      assert.equal(left.enginePerceptions?.signalSide, side ? 'right' : 'left');
      assert.equal(readChoices(left.frame)?.offers.length, board.cards.length - 1);
      const undo = await game.dispatch({ type: 'undo' });
      assert.deepEqual(undo.frame, initial.frame);
      assert.equal(undo.enginePerceptions?.signalSide, 'unknown');
      const right = await game.dispatch(click(x + 10, y + 4));
      assert.deepEqual(right, left);
      const reset = await game.dispatch({ type: 'reset' });
      assert.deepEqual(reset, initial);
    }
  });

  test(code + ' learns nothing from identical effects and starts the next level blind', async () => {
    const game = createSignalBackend(code);
    const first = await game.dispatch({ type: 'load', code });
    assert.equal(first.enginePerceptions?.signalSide, 'equal');
    const moves = code === 'RLAI' ? [click(51, 39), click(21, 54)] : [click(38, 9), click(39, 23)];
    const partial = await game.dispatch(moves[0]!);
    assert.equal(partial.enginePerceptions?.signalSide, 'equal');
    const second = await game.dispatch(moves[1]!);
    assert.equal(second.level, 2);
    assert.equal(second.levelsCompleted, 1);
    assert.equal(second.enginePerceptions?.signalSide, 'unknown');
    assert.equal(second.canUndo, false);
    assert.equal(second.frames.length, second.frameDurationsMs?.length);
    assert.deepEqual(second.frames.at(-1), second.frame);
  });
}

test('different pairs of cancelling relay impulses do not reveal the hidden side even during the flash', () => {
  const board = layout('RLAI', 2);
  board.cards[0] = [[1, 1], [2, 2]];
  assert.ok(sameEffect(board, board.cards[0]));
  const state = apply(board, begin(board), 0);
  assert.equal(signalSide(board, state), 'unknown');
  assert.deepEqual(draw({ ...board, side: 0 }, state, 0, true), draw({ ...board, side: 1 }, state, 0, true));
});

test('relay defeat is terminal for the agent and manual reset preserves previous credits', async () => {
  const game = createSignalBackend('RLAI');
  await game.dispatch({ type: 'load', code: 'RLAI' });
  await game.dispatch(click(51, 39));
  const l2 = await game.dispatch(click(21, 54));
  await game.dispatch(click(6, 39));
  const lost = await game.dispatch(click(21, 39));
  assert.equal(lost.state, 'GAME_OVER');
  assert.deepEqual(lost.availableActionIds, []);
  const retry = await game.dispatch({ type: 'reset' });
  assert.equal(retry.levelsCompleted, 1);
  assert.equal(retry.level, 2);
  assert.equal(retry.canUndo, false);
  assert.deepEqual(retry.frame, l2.frame);
});
