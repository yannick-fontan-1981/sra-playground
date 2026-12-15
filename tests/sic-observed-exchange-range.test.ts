import assert from 'node:assert/strict';
import test from 'node:test';
import { readStraightExchange } from '../src/sic/observed-exchange-range.ts';

function fixture(turn: number) {
  const pitch = turn === 0 ? 3 : 5,
    mid = pitch >> 1;
  const shade = (value: number) => value + 19 * turn;
  const ink = (i: number) => 'shade/' + i;
  const at = (n: number) =>
    [
      [5 + n, 7],
      [12, 11 - n],
      [18 - n, 4],
    ][turn]!.join(',');
  const axis = (
    [
      [1, 0],
      [0, -1],
      [-1, 0],
    ] as const
  )[turn]!;
  const uniform = (i: number) => Array(pitch * pitch).fill(shade(i)) as number[];
  const mask = uniform(0).flatMap((_, i) =>
    turn === 0
      ? i % pitch === mid || Math.floor(i / pitch) === mid
        ? [i]
        : []
      : i % pitch === Math.floor(i / pitch) || pitch - 1 - (i % pitch) === Math.floor(i / pitch)
        ? [i]
        : [],
  );
  const pattern = uniform(11);
  pattern[(pitch * pitch) >> 1] = shade(9);
  const g = { mask, pattern, reference: 'imprint' };
  const tile = (pixels: number[]) => ({
    pixels,
    uniform: new Set(pixels).size === 1,
    plate: false,
    preview: false,
    mirror: null as number[] | null,
    gate: null,
  });
  const active = { cell: at(0), ink: shade(8) },
    peer = { cell: at(7), ink: shade(12) };
  const grid = new Map(Array.from({ length: 8 }, (_, n) => [at(n), tile(uniform(n > 1 && n < 5 ? 4 : 1))]));
  grid.set(at(0), tile(uniform(8)));
  grid.set(at(6), tile(pattern.slice()));
  const before = { tiles: grid, actors: [active, peer], active };
  const after = structuredClone(before);
  after.active.cell = at(6);
  after.tiles.set(at(6), tile(uniform(8)));
  after.tiles.set(at(0), tile(pattern.map((v, i) => (mask.includes(i) ? v : shade(2)))));
  const dir = { axis, action: ['right', 'lift', 'toward'][turn]!, evidence: 'mapping' };
  const shape = { pitch, floor: shade(1), backing: shade(2) };
  const read = () => readStraightExchange(before, after, g, dir, shape, 'prior', 'returned', ink);
  return { before, after, at, dir, read, shade, tile, uniform, g };
}
for (const turn of [0, 1, 2]) {
  test('An exchange preserves its payload under a changed rim, geometry and control ' + turn, () => {
    const { read, before, after, at, dir, shade } = fixture(turn);
    assert.deepEqual(read(), {
      before: 'prior',
      after: 'returned',
      control: 'mapping',
      class: 'cargo',
      distance: 6,
      gap: 3,
      action: dir.action,
      medium: 'shade/' + shade(4),
    });
    after.tiles.get(at(0))!.pixels[after.tiles.get(at(0))!.pixels.length >> 1] = shade(1);
    assert.equal(read(), undefined);
    after.actors[1]!.cell = at(0);
    after.active.cell = at(7);
    assert.equal(read(), undefined); // the nearer load blocks this interpretation
    before.tiles.set(at(6), before.tiles.get(at(1))!);
    after.tiles.set(at(6), after.tiles.get(at(1))!);
    assert.equal(read()!.class, 'actor');
    after.actors[1]!.cell = at(1);
    assert.equal(read(), undefined);
  });
}
test('An opaque obstacle, mixed medium, ambiguous actor or missing direction suspends attribution', () => {
  for (const change of [
    ({ before, at }) => (before.tiles.get(at(2)).mirror = [1, 64]),
    ({ before, after, at, tile, uniform }) =>
      [before, after].forEach((s) => s.tiles.set(at(3), tile(uniform(6)))),
    ({ before, after }) => {
      before.actors.push(before.active);
      after.actors.push(after.active);
    },
    ({ dir }) => (dir.evidence = ''),
    ({ dir }) => (dir.axis = [-1, 0]),
    ({ after }) => (after.active.ink = 777),
    ({ g }) => (g.reference = ''),
    ({ after, at }) => after.tiles.delete(at(4)),
  ]) {
    const x = fixture(0);
    change(x);
    assert.equal(x.read(), undefined);
  }
});
