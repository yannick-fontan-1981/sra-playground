import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';
import { measureReflectedSupport, reflectionBetween } from '../src/sic/visible-reflection.ts';

for (const { pitch, inks, pivot, offset } of [
  { pitch: 3, inks: [3, 9, 4, 5, 0, 13, 1, 10], pivot: [2, 2], offset: 3 },
  { pitch: 5, inks: [4, 3, 7, 2, 14, 12, 0, 6], pivot: [3, 1], offset: 2 },
] as const) test(`binds a reflected support to the visible aperture on a ${pitch}-pixel grid`, () => {
  const [floor, medium, wall, dark, diagonal, solid, mark, support] = inks;
  const size = pitch * 8 + 4;
  const frame = () => Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => {
    if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) return wall;
    if (x >= 2 + 7 * pitch && y < 2 + 5 * pitch) return dark;
    return y < 2 + 5 * pitch && x < 2 + 4 * pitch ? floor : medium;
  }));
  const before = frame(), after = frame();
  const departure: NativePoint = [pivot[0], pivot[1] + offset];
  const arrival: NativePoint = [pivot[0] + offset, pivot[1]];
  const paint = (rows: number[][], [column, row]: NativePoint, pixel: (x: number, y: number) => number) => {
    for (let y = 0; y < pitch; y++) for (let x = 0; x < pitch; x++) {
      rows[2 + row * pitch + y]![2 + column * pitch + x] = pixel(x, y);
    }
  };
  const stripe = (x: number, y: number) => x + y < pitch - 1 ? dark : x + y > pitch - 1 ? floor : diagonal;
  const center = (x: number, y: number) => x === Math.floor(pitch / 2) && y === Math.floor(pitch / 2);
  for (const rows of [before, after]) {
    paint(rows, pivot, stripe);
    paint(rows, [1, 3], (x, y) => center(x, y) ? mark : floor);
    paint(rows, [1, 1], (x, y) => center(x, y) ? solid : floor);
  }
  paint(before, departure, (x, y) => center(x, y) ? dark : solid);
  paint(before, arrival, (x, y) => x > 0 && y > 0 && x < pitch - 1 && y < pitch - 1 ? medium : mark);
  paint(after, departure, () => floor);
  paint(after, arrival, (x, y) => (x + y) % 2 === 0 ? support : solid);

  const measured = measureReflectedSupport(before, after, []);
  assert.ok(measured);
  assert.equal(measured.distance, offset);
  assert.deepEqual(measured.pivot.slice(0, 2), pivot.map(coordinate => 2 + coordinate * pitch));
  assert.equal(measured.medium, medium);
  assert.equal(measureReflectedSupport(before, before, []), undefined);

  // A painted aperture is too weak without a measured return and a
  // separate forecast at the landing. Both readers use the same geometry.
  const tinted=(x:number,y:number)=> x===pitch-1 && y===pitch-1 ? mark : stripe(x,y);
  paint(before,pivot,tinted);
  paint(after,pivot,tinted);
  assert.deepEqual(measureReflectedSupport(before,after,[]),measured);
  assert.equal(reflectionBetween(before,undefined,measured.source,measured.landing,floor),undefined);
  paint(before,pivot,stripe);
  paint(after,pivot,stripe);
  // A similar new surface without a stationary connecting piece only proves a local change.
  paint(after, pivot, () => floor);
  assert.equal(measureReflectedSupport(before, after, []), undefined);
  assert.equal(reflectionBetween(before, after, measured.source, measured.landing, floor), undefined);

  // A second equally good corner leaves the location of the reflection ambiguous.
  paint(before, [arrival[0], departure[1]], (x, y) => stripe(pitch - 1 - x, pitch - 1 - y));
  assert.equal(reflectionBetween(before, undefined, measured.source, measured.landing, floor), undefined);
});
