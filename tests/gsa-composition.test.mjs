import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Lines, slots } from '../src/gsa/insertion-model.mjs';
import { compose } from '../src/gsa/composition.mjs';
const board = (rows, refs = [6, 7], done = 0) => ({
  rows,
  left: 50,
  o: { available_action_refs: refs.map((i) => 'ACTION' + i), levels_completed: done, observation_ref: 'o' },
});
const range = (n) => Array.from({ length: n }, (_, i) => i);
function paired(w, h, p, color, free) {
  const image = range((h + 2) * p).map(() => range((2 * w + 4) * p).map(() => color[0]));
  for (const [i, x0] of [p, (w + 3) * p].entries())
    for (const y of range(h * p - 1))
      for (const x of range(w * p - 1)) {
        const col = Math.floor(x / p),
          occupied = y >= (h - 1) * p && (i ? col >= w - free : col < free);
        image[y + p][x + x0] =
          x % p === p - 1 ? color[1] : y % p === p - 1 ? color[2] : occupied ? color[3] : color[0];
      }
  return image;
}
test('An anonymous pair of mirrored examples determines the length, not the palette or the field size', () => {
  for (const n of [2, 3, 4]) {
    const p = 4,
      w = n + 4,
      rows = paired(w, n + 2, p, [9, 1, 6, 3], n);
    const agent = new Lines();
    agent.boundary();
    assert.equal(slots(rows).length, 2);
    const vote = agent.propose(board(rows));
    assert.equal(vote.trace.length, n + 1);
    assert.equal(vote.action.data.x, p + n * p + 1);
    assert.equal(vote.verify(board(rows), false), false);
    assert.equal(agent.propose(board(rows)), undefined);
  }
});
test('Refuse to infer a game from empty parallel fields or a missing instruction', async () => {
  const rows = paired(7, 6, 4, [3, 7, 2, 1], 0);
  const model = new Lines();
  model.boundary();
  assert.equal(model.propose(board(rows)), undefined);
  const stub = { boundary() {}, decide: () => ({ strategy: 'unmodified' }), feedback: () => 'change' };
  const agent = compose(stub);
  agent.boundary();
  assert.equal((await agent.decide(board(rows, [1, 2]))).strategy, 'unmodified');
  await assert.rejects(agent.decide(board(rows)), /feedback/);
  assert.equal(await agent.feedback(board(rows)), 'change');
  await assert.rejects(agent.feedback(board(rows)), /prior/);
});
