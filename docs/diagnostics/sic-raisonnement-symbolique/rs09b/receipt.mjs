import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
const doc = (name) => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url)));
const [result] = doc('resultat'),
  actions = doc('actions');
const host = createGameDispatcher(async () => {
  throw Error('unexpected backend');
});
let board = await host.dispatch({ type: 'load', code: result.code, level: 1 });
const trace = createHash('sha256');
const stamp = (a) =>
  trace.update(
    JSON.stringify([a, board.frame, board.frames, board.state, board.level, board.levelsCompleted]) + '\n',
  );
assert.deepEqual(
  result.levels.slice(0, 8).map((l) => l.actions),
  [45, 31, 68, 155, 53, 58, 122, 129],
);
assert.equal(
  actions.length,
  result.levels.reduce((s, l) => s + l.actions, 0),
);
for (const l of result.levels) {
  const steps = actions.filter(([i]) => i === l.level);
  assert.equal(l.actions, steps.length);
  let resets = 0;
  for (const [i, [, a]] of steps.entries()) {
    assert.equal(board.level, l.level);
    if (result.controls.some((c) => c.level === l.level && c.after === i)) {
      assert.equal(board.state, 'GAME_OVER');
      board = await host.dispatch({ type: 'reset' });
      resets++;
      stamp('reset');
    }
    board = await host.dispatch({ type: 'action', actionId: a.id, data: a.data });
    stamp(a);
  }
  assert.equal(resets, l.reset);
  assert.equal(trace.copy().digest('hex'), l.trace);
  if (l.level === 8) assert.equal(board.state, 'WIN');
  assert.equal(board.levelsCompleted, l.level - (l.won ? 0 : 1));
  console.log(l.level, steps.length, board.levelsCompleted, resets);
}
