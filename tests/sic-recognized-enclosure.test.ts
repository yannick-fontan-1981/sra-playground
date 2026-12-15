import test from 'node:test';
import assert from 'node:assert/strict';
import { recognizeEnclosure } from '../src/sic/recognized-enclosure.ts';
import type { NativeBox, NativePoint } from '../src/logos-engine/v6-native-types.ts';

for (const [width, height, x0, y0, ink] of [
  [7, 5, 3, 2, 4],
  [4, 8, 6, 4, 10],
  [8, 4, 2, 9, 3],
] as const) {
  test('the measured area of an object is not a template for the enclosing control ' + width, () => {
    const rows = Array.from({ length: 22 }, () => Array<number>(22).fill(8));
    const outline = (left: number, top: number, wide: number, high: number) => {
      const mask: NativePoint[] = [];
      for (let y = 0; y < high; y++)
        for (let x = 0; x < wide; x++) {
          if (!x || x === wide - 1 || !y || y === high - 1) {
            mask.push([x, y]);
            rows[top + y]![left + x] = ink;
          }
        }
      return { bbox: [left, top, left + wide - 1, top + high - 1] as NativeBox, mask };
    };
    const one = outline(x0, y0, width, height);
    const sample = {
      bounds: [x0, y0, x0 + width - 2, y0 + height - 2] as NativeBox,
      pixels: rows.slice(y0, y0 + height - 1).map((row) => row.slice(x0, x0 + width - 1)),
      evidence: 'earlier',
    };
    const read = () => recognizeEnclosure(sample, 'current', rows, [one]);
    assert.deepEqual(read(), {
      before: 'earlier',
      source: 'current',
      bounds: one.bbox,
      sample: sample.bounds,
    });
    assert.equal(recognizeEnclosure(sample, 'earlier', rows, [one]), undefined);
    assert.equal(
      recognizeEnclosure(sample, 'current', rows, [{ ...one, mask: one.mask.slice(1) }]),
      undefined,
    );
    assert.equal(
      recognizeEnclosure(sample, 'current', rows, [{ ...one, mask: [one.mask[1]!, ...one.mask.slice(1)] }]),
      undefined,
    );
    const outside = outline(0, 0, 20, 20);
    assert.equal(recognizeEnclosure(sample, 'current', rows, [one, outside]), undefined);
    rows[y0 + 1]![x0 + 1] = ink;
    assert.equal(read(), undefined);
    rows[y0 + 1]![x0 + 1] = 8;
    rows[y0 + height - 1]![x0 + width - 1] = 8;
    assert.equal(read(), undefined);
  });
}
