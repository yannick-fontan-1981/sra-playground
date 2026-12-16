import assert from 'node:assert/strict';
import test from 'node:test';
import { advance, connectRoles, type Board } from '../src/sic/context-board.ts';
import { planSuppliedPassages } from '../src/sic/context-passages.ts';

// The active role must first fill another lane. Its own crossing is
// still missing. A third participant can make that return possible.
function crossing(turn: boolean) {
  const n = (x: number, y: number) => (turn ? 8 + y + 64 * (10 - x) : 10 + x + 64 * (8 + y));
  const [a, b, c] = turn ? ([8, 13, 4] as const) : ([1, 2, 3] as const);
  const roles = [
    { floor: a, load: b, goal: n(1, -1), ink: 5, cue: 'key' as const },
    { floor: b, load: c, goal: n(3, 1), ink: 6, cue: 'key' as const },
    { floor: c, load: a, goal: n(0, -1), ink: 7, cue: 'key' as const },
  ];
  const cells = {
    [n(1, -1)]: a,
    [n(1, 0)]: c,
    [n(1, 1)]: a,
    [n(1, 2)]: a,
    [n(2, 2)]: b,
    [n(3, 2)]: a,
    [n(3, 3)]: b,
    [n(3, 1)]: b,
    [n(-1, 0)]: c,
    [n(0, 0)]: a,
    [n(0, -1)]: c,
  };
  const board: Board = {
    active: 0,
    grid: { roles, pitch: 3, tip: 0, left: 0, top: 0 },
    cells,
    positions: [n(1, 2), n(3, 3), n(-1, 0)],
  };
  return { board, n, a, b, c };
}
for (const turn of [false, true]) {
  test('supply first, then return to a goal made reachable by a peer ' + turn, async () => {
    const { board, n, a, b } = crossing(turn);
    const original = structuredClone(board);
    const plan = await connectRoles(board);
    assert.ok(plan?.length);
    let pose = board;
    const order: number[] = [];
    for (const step of plan) {
      if (step.actor !== order.at(-1)) order.push(step.actor);
      const next = advance(pose, step);
      assert.ok(next);
      if (next.positions[1] === n(3, 2)) assert.equal(next.cells[n(3, 2)], b);
      if (next.positions[0] === n(1, 0)) assert.equal(next.cells[n(1, 0)], a);
      pose = next;
    }
    assert.deepEqual(order, [0, 1, 2, 0]);
    assert.deepEqual(
      pose.positions,
      board.grid.roles.map((r) => r.goal),
    );
    assert.deepEqual(board, original);
  });
}
test('a relaxed crossing cannot justify an action without a movable supply', async () => {
  const { board, n, c } = crossing(false);
  board.cells[n(0, 0)] = c;
  assert.equal(await planSuppliedPassages(board, advance), undefined);
});
test('an ambiguous producer cannot be used to fill a missing crossing', async () => {
  const { board, n, c } = crossing(true);
  board.grid.roles.push({ ...board.grid.roles[2]!, goal: n(8, 3), ink: 12 });
  board.positions.push(n(8, 2));
  board.cells[n(8, 2)] = board.cells[n(8, 3)] = c;
  assert.equal(await planSuppliedPassages(board, advance), undefined);
});
test('a request to stop also cancels the new supply search', async () => {
  const { board } = crossing(false);
  const controller = new AbortController();
  controller.abort();
  assert.equal(
    await planSuppliedPassages(board, advance, { signal: controller.signal, yieldControl: async () => {} }),
    undefined,
  );
});
