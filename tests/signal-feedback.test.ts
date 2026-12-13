import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSignalBackend } from '../src/games/signal/backend.ts';
import { apply, begin, layout, sameEffect, signalSide } from '../src/games/signal/round.ts';
import { draw } from '../src/games/signal/draw.ts';
import type { GameObservation } from '../src/runtime/browser-games.ts';
import { readChoices } from '../src/sic/conditional-choice.ts';

function verifyFrames(r: GameObservation) {
  assert.equal(r.framesOnly, true);
  assert.equal(r.enginePerceptions, undefined);
  assert.equal(r.palette?.length, 16);
  assert.deepEqual(r.frames.at(-1), r.frame);
  assert.equal(r.frameDurationsMs?.length, r.frames.length);
  assert.equal(r.frameDurationsMs?.at(-1), 0);
  for (const [i, frame] of r.frames.entries()) {
    if (i < r.frames.length - 1) assert.ok(r.frameDurationsMs![i]! > 0);
    assert.equal(frame.length, 64);
    for (const row of frame) {
      assert.equal(row.length, 64);
      assert.ok(row.every(v => Number.isInteger(v) && v >= 0 && v < 16));
    }
  }
}

function click(x: number, y: number) {
  return { type: 'action', actionId: 6, data: { x, y } } as const;
}

for (const code of ['RLAI', 'RSRV'] as const) {
  test(code + ' reveals exactly the effects supported by the clicked card', async () => {
    for (const side of [0, 1] as const) {
      const game = createSignalBackend(code, { level: 2, seed: 409, side });
      const initial = await game.dispatch({ type: 'load', code });
      verifyFrames(initial);
      const board = layout(code, 2, 409);
      const index = board.cards.findIndex(pair => !sameEffect(board, pair));
      const [x, y] = board.points[index]!;
      const left = await game.dispatch(click(x + 2, y + 4));
      verifyFrames(left);
      const [u, v] = board.points[(index + 1) % board.cards.length]!;
      for (const half of [0, 1]) {
        const col = u + 2 + 6 * half;
        assert.notEqual(initial.frame[v + 1]![col], 5);
        assert.equal(left.frame[v + 1]![col] === 5, half === side);
      }
      assert.equal(readChoices(left.frame)?.offers.length, board.cards.length - 1);
      const undo = await game.dispatch({ type: 'undo' });
      assert.deepEqual(undo.frame, initial.frame);
      verifyFrames(undo);
      const right = await game.dispatch(click(x + 10, y + 4));
      assert.deepEqual(right, left);
      const reset = await game.dispatch({ type: 'reset' });
      assert.deepEqual(reset, initial);
    }
  });

  test(code + ' animates all six credits and holds the final board without a player', async () => {
    const sequence = code === 'RLAI'
      ? [[4,6], [5,7], [4,5,3], [7,4,2], [2,6,4], [4,1,5]]
      : [[1,3], [3,5], [1,2,7], [3,5,7], [1,4,6,2], [1,3,6,2]];
    const game = createSignalBackend(code);
    let r = await game.dispatch({ type: 'load', code });
    for (const [i, moves] of sequence.entries()) {
      const board = layout(code, i + 1);
      for (const card of moves) {
        const [x, y] = board.points[card - 1]!;
        r = await game.dispatch(click(x + 6, y + 5));
        verifyFrames(r);
      }
      assert.equal(r.levelsCompleted, i + 1);
      assert.ok(r.frames.length > 12);
      assert.equal(r.state, i === sequence.length - 1 ? 'WIN' : 'NOT_FINISHED');
      assert.equal(r.canUndo, false);
    }
    assert.deepEqual(r.availableActionIds, []);
    assert.ok(r.frame[0]!.every(v => v > 4));
  });

  test(code + ' learns nothing from identical effects and starts the next level blind', async () => {
    const game = createSignalBackend(code);
    const first = await game.dispatch({ type: 'load', code });
    verifyFrames(first);
    const moves = code === 'RLAI' ? [click(51, 39), click(21, 54)] : [click(38, 9), click(39, 23)];
    const partial = await game.dispatch(moves[0]!);
    verifyFrames(partial);
    assert.equal(partial.frames.length, 3);
    const second = await game.dispatch(moves[1]!);
    assert.equal(second.level, 2);
    assert.equal(second.levelsCompleted, 1);
    verifyFrames(second);
    assert.ok(new Set(second.frames.map(f => JSON.stringify(f))).size >= 14);
    const target = layout(code, 2);
    assert.deepEqual(second.frame, draw(target, begin(target), -1, false, 1));
    assert.equal(second.canUndo, false);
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

test('a single exhausted relay action returns a red pulse and a fully reset level without another request', async () => {
  const game = createSignalBackend('RLAI');
  await game.dispatch({ type: 'load', code: 'RLAI' });
  await game.dispatch(click(51, 39));
  const l2 = await game.dispatch(click(21, 54));
  await game.dispatch(click(6, 39));
  const retry = await game.dispatch(click(21, 39));
  verifyFrames(retry);
  assert.equal(retry.state, 'NOT_FINISHED');
  assert.deepEqual(retry.availableActionIds, [6]);
  assert.ok(retry.frames.some(f => f[0]!.every(v => v === 7)));
  assert.ok(new Set(retry.frames.map(f => JSON.stringify(f))).size >= 9);
  assert.equal(retry.levelsCompleted, 1);
  assert.equal(retry.level, 2);
  assert.equal(retry.canUndo, false);
  assert.deepEqual(retry.frame, l2.frame);
});
