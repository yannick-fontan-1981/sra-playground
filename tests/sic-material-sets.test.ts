import assert from 'node:assert/strict';
import test from 'node:test';
import { keyFor } from '../src/sic/context-delivery.ts';
import { advance, type Board } from '../src/sic/context-board.ts';

for (const mirror of [false, true]) {
  test('load bands require a consistent oriented key ' + mirror, () => {
    const input = Array.from({ length: 8 }, (_, y) =>
      Array.from({ length: 8 }, (_, x) => (y >= 4 ? (y >= 6 ? 10 : 9) : x < 4 ? 1 : x - 2)),
    );
    const rows = mirror ? input.map((row) => row.reverse()) : input;
    const piece = { x: mirror ? 4 : 0, y: 0, size: 4, ink: 1, marked: false };
    const read = (axis: number) => keyFor(rows, [piece], 1, false, { axis, multiple: true });
    assert.equal(keyFor(rows, [piece], 1, false), undefined);
    assert.deepEqual(read(1)?.loads, [2, 3, 4, 5]);
    assert.deepEqual(read(1)?.surfaces, [9, 10]);
    assert.equal(read(-1), undefined);
    rows[3]![mirror ? 1 : 6] = 14;
    assert.equal(read(1), undefined);
  });
}
test('a secondary load retains its actual material and exposes the previous surface', () => {
  const role = {
    floor: 1,
    pass: 2,
    surfaces: [1, 2, 3],
    ink: 4,
    load: 5,
    loads: [5, 6],
    goal: 2,
    cue: 'key' as const,
  };
  const start: Board = {
    grid: { pitch: 3, left: 0, top: 0, tip: 0, roles: [role] },
    positions: [0],
    active: 0,
    cells: { 0: 1, 1: 6, 2: 3, 3: 2, 4: 7 },
  };
  const first = advance(start, { actor: 0, axis: 1 })!;
  assert.equal(first.cells[2], 6);
  const second = advance(first, { actor: 0, axis: 1 })!;
  assert.equal(second.cells[2], 3);
  assert.equal(second.cells[3], 6);
  assert.equal(advance(second, { actor: 0, axis: 1 }), undefined);
  assert.equal(start.cells[2], 3);
});
