import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { stripTypeScriptTypes } from 'node:module';
import { diagonalAperture } from '../../../../src/sic/visible-reflection.ts';
const ref = '67fd9214d3c927636e7034eddeb0905d5bb1629d';
const src = execFileSync('git', ['show', ref + ':src/sic/observed-actor-composition.ts'], {
  encoding: 'utf8',
  maxBuffer: 4 * 1024 * 1024,
});
const method = src.slice(
  src.indexOf('function diagonalAperture('),
  src.indexOf('function decode(rows: NativeRows'),
);
assert.ok(method.startsWith('function diagonalAperture('));
const before = (
  await import('data:text/javascript,' + encodeURIComponent(stripTypeScriptTypes('export ' + method)))
).diagonalAperture;
let checked = 0,
  matches = 0;
for (const size of [3, 4]) {
  const mask = size === 3 ? [] : [0, 2, 6, 8];
  const ink = size === 3 ? undefined : 3;
  const indices = Array.from({ length: 9 }, (_, i) => i).filter((i) => !mask.includes(i));
  for (let sample = 0; sample < size ** indices.length; sample++) {
    const pixels = Array(9).fill(3);
    for (const [i, index] of indices.entries()) pixels[index] = Math.floor(sample / size ** i) % size;
    const args = [pixels, 3, 0, mask, ink];
    const expected = before(...args);
    assert.deepEqual(diagonalAperture(...args), expected);
    checked++;
    if (expected) matches++;
  }
}
console.log({ checked, matches });
