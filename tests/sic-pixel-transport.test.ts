import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alternatingSurface, matchesLayeredSupport, uniqueCargoRay } from '../src/sic/observed-pixel-transport.ts';

test('assigns a ray to the nearest cargo and its empty exit', () => {
  const origin = 130, cargo = 2, landing = 132;
  const tiles = new Set([2, 66, 130, 131, 132, 133]);
  for (const arms of [[-64, 1], [1, -64]]) {
    assert.deepEqual(uniqueCargoRay(origin, arms, tiles, [cargo], [133], new Set([landing])), {source:cargo, landing});
    assert.equal(uniqueCargoRay(origin, arms, tiles, [cargo], [131], new Set([landing])), undefined);
    assert.equal(uniqueCargoRay(origin, arms, tiles, [cargo], [132], new Set([landing])), undefined);
    assert.equal(uniqueCargoRay(origin, arms, tiles, [cargo], [], new Set([133])), undefined);
    assert.equal(uniqueCargoRay(origin, arms, new Set([2, 130, 131, 132]), [cargo], [], new Set([landing])), undefined);
  }
});

test('refuses a wrap between consecutive raster rows', () => {
  const tiles = new Set([63, 127, 128]);
  assert.equal(uniqueCargoRay(127, [-64, 1], tiles, [63], [], new Set([128])), undefined);
});

test('recognizes a surface motif independently of its two pigments', () => {
  assert.ok(alternatingSurface([12, 3, 12, 3, 12, 3, 12, 3, 12], 3));
  assert.ok(alternatingSurface([2, 9, 2, 9, 2, 9, 2, 9, 2], 3));
  assert.equal(alternatingSurface([2, 9, 2, 9, 2, 9, 2, 9, 4], 3), false);
  assert.equal(alternatingSurface(Array(9).fill(2), 3), false);
});
test('binds the reflector and its support from the exposed two-pigment imprint', () => {
  const substrate = [10, 13, 10, 13, 10, 13, 10, 13, 10];
  const opaque = [0, null, null, 5, 0, null, 5, 5, 0];
  const pixels = opaque.map((ink, i) => ink ?? substrate[i]!);
  assert.ok(matchesLayeredSupport(pixels, substrate, opaque));
  assert.equal(matchesLayeredSupport(pixels.map((ink, i) => i === 1 ? 3 : ink), substrate, opaque), false);
  assert.equal(matchesLayeredSupport(opaque.map(ink => ink ?? 3), Array(9).fill(3), opaque), false);
});
