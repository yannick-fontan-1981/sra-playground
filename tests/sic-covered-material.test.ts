import assert from 'node:assert/strict';
import test from 'node:test';
import { advance, confirms, type Board } from '../src/sic/context-board.ts';
import { exposeGround } from '../src/sic/context-delivery.ts';

function uncover(size: number, base: number, pass: number) {
  const actor = 7,
    peer = 8,
    load = 11,
    tip = 0,
    stamp = 5;
  const before: Board = {
    active: 0,
    positions: [0, 4],
    cells: { 0: base, 1: load, 2: base, 3: base, 4: base },
    grid: {
      pitch: size,
      left: 0,
      top: 0,
      tip,
      roles: [
        { ink: actor, floor: base, pass, load, goal: 0, cue: 'key' },
        { ink: peer, floor: base, pass: actor, load: 13, goal: 4, cue: 'key' },
      ],
    },
    delivery: {
      owner: 0,
      targets: [[], []],
      sites: [],
      covered: [1],
      ground: { 0: base, 1: base, 2: base, 3: base, 4: base },
      arrivals: [],
      stamp,
    },
  };
  const expected = advance(before, { actor: 0, axis: 1 })!;
  const rows = Array.from({ length: size }, (_, y) =>
    Array.from({ length: size * 5 }, (_, n) => {
      const cell = Math.floor(n / size),
        x = n % size,
        m = size >> 1;
      if (cell === 1 || cell === 4) {
        if ((x === 0 || x === size - 1) && (y === 0 || y === size - 1)) return cell === 1 ? pass : base;
        if (cell === 1 && x === m && y === m) return tip;
        return cell === 1 ? actor : peer;
      }
      if (cell === 2) return Math.abs(x - m) === 1 && Math.abs(y - m) === 1 ? stamp : load;
      return base;
    }),
  );
  return { before, expected, rows };
}
for (const [size, base, pass] of [
  [5, 1, 8],
  [7, 4, 13],
] as const) {
  test('the observed substrate corrects only one hidden fact at pitch ' + size, () => {
    const { before, expected, rows } = uncover(size, base, pass);
    assert.equal(confirms(expected, rows), false);
    const result = exposeGround(before, expected, rows);
    assert.ok(result && confirms(result, rows));
    assert.equal(result.delivery!.ground[1], pass);
    assert.deepEqual(result.positions, expected.positions);
    assert.deepEqual(result.delivery!.covered, []);
    assert.equal(before.delivery!.ground[1], base);
    assert.equal(expected.cells[1], base);
    assert.equal(advance(result, { actor: 0, axis: -1 })?.cells[1], pass);
    const known = { ...before, delivery: { ...before.delivery!, covered: [] } };
    assert.equal(exposeGround(known, expected, rows), undefined);
  });
}
test('a partial corner, unknown surface or unrelated changed cell cannot be explained away', () => {
  for (const failure of ['corner', 'surface', 'unrelated']) {
    const { before, expected, rows } = uncover(5, 1, 8);
    if (failure === 'corner') rows[0]![5] = 1;
    if (failure === 'surface') for (const x of [5, 9]) for (const y of [0, 4]) rows[y]![x] = 15;
    if (failure === 'unrelated') rows[0]![0] = 2;
    assert.equal(exposeGround(before, expected, rows), undefined);
  }
});
