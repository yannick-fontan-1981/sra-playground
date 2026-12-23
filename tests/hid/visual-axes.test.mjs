import test from 'node:test';
import assert from 'node:assert/strict';
import { project, projections } from '../../scripts/hid/strategy-views.mjs';

const directions = [
  [0, 0],
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
];
const names = [
  'palette',
  'mirror',
  'transpose',
  'vertical',
  'halfturn',
  'clockwise',
  'counterclockwise',
  'anti',
  'combined',
];
const colour = (v, key) => (key === 'palette' ? (v * 5 + 3) % 16 : key === 'combined' ? (v + 7) % 16 : v);

test('Projection covers every square isometry once, with a second palette on a quarter-turn', async () => {
  const sample = new Set(),
    ids = [1, 4, 5, 6];
  const grid = Array.from({ length: 7 }, (_, y) => Array.from({ length: 7 }, (_, x) => x + 10 * y));
  assert.deepEqual(projections, names);
  for (const key of names) {
    // Distinct synthetic cell identifiers encode x and y. No real puzzle.
    const lens = project(
      { send: async (request) => ({ frame: grid, availableActionIds: ids, request }) },
      key,
    );
    const b = await lens.send({ type: 'load' });
    const cells = b.frame.flat();
    if (!['palette', 'combined'].includes(key)) {
      assert.deepEqual(cells.slice().sort(), grid.flat().sort());
      sample.add(JSON.stringify(cells));
    }
    for (const x of [0, 1, 4, 6])
      for (const y of [0, 1, 4, 6]) {
        const { request } = await lens.send({ type: 'action', actionId: 6, data: { x, y } });
        assert.equal(colour(grid[request.data.y][request.data.x], key), b.frame[y][x]);
      }
    for (const d of [1, 2, 3, 4]) {
      const { request } = await lens.send({ type: 'action', actionId: d, data: {} });
      assert.equal(b.availableActionIds.includes(d), ids.includes(request.actionId));
      const [dx, dy] = directions[d],
        [nx, ny] = directions[request.actionId];
      assert.equal(b.frame[3 + dy][3 + dx], colour(grid[3 + ny][3 + nx], key));
    }
    assert.deepEqual((await lens.send({ type: 'action', actionId: 5 })).request.actionId, 5);
  }
  assert(!sample.has(JSON.stringify(grid.flat())));
  assert.equal(sample.size, 7);
});
