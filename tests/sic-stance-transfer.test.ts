import assert from 'node:assert/strict';
import test from 'node:test';
import { advance, connectRoles, type Board } from '../src/sic/context-board.ts';

function relay(turn: boolean) {
  const n = (x: number, y: number) => (turn ? 6 + y + 64 * (8 - x) : 8 + x + 64 * (10 + y));
  const [a, b, c] = turn ? ([11, 4, 9] as const) : ([1, 2, 3] as const);
  const roles = [
    { floor: a, load: b, pass: c, ink: 6, goal: n(4, 4), cue: 'key' as const },
    { floor: b, load: c, ink: 7, goal: n(4, 1), cue: 'key' as const },
    { floor: c, load: 12, ink: 8, goal: n(3, 0), cue: 'key' as const },
  ];
  const board: Board = {
    grid: { roles, pitch: 3, left: 0, top: 0, tip: 0 },
    active: 0,
    positions: [n(3, 4), n(4, 2), n(1, 0)],
    cells: {
      [n(1, 0)]: c,
      [n(2, 0)]: b,
      [n(3, 0)]: c,
      [n(2, 1)]: c,
      [n(3, 1)]: a,
      [n(4, 1)]: b,
      [n(2, 2)]: b,
      [n(3, 2)]: a,
      [n(4, 2)]: b,
      [n(3, 3)]: b,
      [n(3, 4)]: a,
      [n(4, 4)]: a,
    },
  };
  return { board, n, a, b, c };
}
for (const turn of [true, false]) {
  test('a helper gives the producer a stance for somebody else’s crossing ' + turn, async () => {
    const { board, n, b, c } = relay(turn);
    const route = await connectRoles(board);
    assert.ok(route?.length);
    let state = board;
    for (const t of route) {
      if (t.actor === 1) assert.equal(state.cells[n(3, 2)], b);
      if (t.actor === 2) assert.equal(state.cells[n(2, 0)], c);
      const next = advance(state, t);
      assert.ok(next);
      state = next;
    }
    assert.deepEqual(
      state.positions,
      board.grid.roles.map((r) => r.goal),
    );
  });
}
test('an apparent stance without a producer cannot be used', async () => {
  const { board, n, a } = relay(false);
  board.cells[n(3, 3)] = a;
  assert.equal(await connectRoles(board), undefined);
});
