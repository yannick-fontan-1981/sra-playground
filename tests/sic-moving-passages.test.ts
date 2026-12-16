import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, connectRoles, type Board } from '../src/sic/context-board.ts';

// Two separated paths borrow the same surface at different instants.
// A change of orientation, spacing or role index cannot fix the order.
function crossing(turn: boolean, gap: number) {
  const n = (x: number, y: number) => (turn ? 64 * (x + 7) + 23 - y : 64 * (y + 4) + x + 6);
  const symbols = turn ? [9, 6, 4, 14, 11, 2, 15, 13] : [1, 2, 3, 4, 5, 6, 7, 8];
  const [ground, load, hole, a, b, first, second, driver] = symbols as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  const cells: Record<number, number> = {};
  const lane = gap + 2;
  for (let y = 0; y <= lane + 1; y++) cells[n(4, y)] = ground;
  cells[n(4, lane)] = load;
  const roles = [{ floor: ground, pass: hole, load, ink: driver, goal: n(4, 1), cue: 'key' as const }];
  const positions = [n(4, lane + 1)];
  for (const [y, floor, ink] of [
    [1 + gap, a, first],
    [2, b, second],
  ] as const) {
    for (let x = 1; x <= 7; x++) cells[n(x, y)] = x === 4 ? hole : floor;
    roles.push({ floor, load: ground, pass: load, ink, goal: n(7, y), cue: 'key' });
    positions.push(n(1, y));
  }
  const board: Board = { grid: { roles, pitch: 3, left: 0, top: 0, tip: 0 }, positions, active: 0, cells };
  return { board, gate: n(4, 1 + gap), hole, load };
}
test('a carrier may finish to the side after the last required crossing', async () => {
  const { board } = crossing(false, 2);
  const driver = board.grid.roles[0]!;
  driver.goal += 1;
  board.cells[driver.goal] = driver.floor;
  const route = await connectRoles(board);
  assert.ok(route?.length);
  assert.deepEqual(route.at(-1), { actor: 0, axis: 1 });
  const final = route.reduce((pose, t) => advance(pose, t)!, board);
  assert.deepEqual(
    final.positions,
    board.grid.roles.map((r) => r.goal),
  );
});
for (const [turn, gap] of [
  [true, 4],
  [false, 2],
] as const) {
  test('a shared material must arrive before each crossing and restore the floor ' + turn, async () => {
    const { board, gate, hole, load } = crossing(turn, gap);
    const plan = await connectRoles(board);
    assert.ok(plan?.length);
    let pose = board,
      access = false;
    const sequence: number[] = [];
    for (const step of plan) {
      if (step.actor !== sequence.at(-1)) sequence.push(step.actor);
      const next = advance(pose, step);
      assert.ok(next);
      if (next.positions[1] === gate) {
        assert.equal(next.cells[gate], load);
        access = true;
      }
      pose = next;
    }
    assert.deepEqual(sequence, [0, 1, 0, 2, 0]);
    assert.ok(access);
    assert.equal(pose.cells[gate], hole);
    assert.deepEqual(
      pose.positions,
      pose.grid.roles.map((r) => r.goal),
    );
    assert.equal(board.cells[gate], hole);
  });
}
test('a missing surface or an incompatible legend cannot license a crossing', async () => {
  const a = crossing(true, 2);
  delete a.board.cells[a.gate];
  assert.equal(await connectRoles(a.board), undefined);
  const b = crossing(false, 3);
  b.board.grid.roles[1]!.pass = b.hole;
  assert.equal(await connectRoles(b.board), undefined);
});
test('an ambiguous supplier cannot certify a missing surface', async () => {
  const a = crossing(false, 3);
  const r = a.board.grid.roles;
  r[1]!.floor = r[2]!.floor;
  a.board.cells[a.gate] = r[1]!.floor;
  assert.equal(await connectRoles(a.board), undefined);
});
