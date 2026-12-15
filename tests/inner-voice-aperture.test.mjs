import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readableAperture,
  supportedFrame,
} from '../docs/diagnostics/sic-raisonnement-symbolique/rs05v/layers.mjs';
const glyph = [3, 3, 0, 3, 0, 5, 0, 5, 5];
test('a single animated background pixel can sit on a measured boundary, never on a stroke', () => {
  const verify = (seen, source = 517, target = 391, range = 2) =>
    readableAperture(glyph, seen, 3, 6, source, target, range);
  assert.equal(verify(glyph), true);
  assert.equal(verify(glyph.with(0, 6)), true);
  assert.equal(verify(glyph.with(1, 6), 518), true);
  assert.equal(verify(glyph.with(0, 6), 518, 391, 3), false);
  assert.equal(readableAperture(glyph, glyph.with(0, 6), 3, 6, 518, 391, undefined), false);
  assert.equal(verify(glyph.with(0, 6), 518, 391, 0), false);
  assert.equal(verify(glyph.with(2, 6)), false);
  assert.equal(verify(glyph.with(0, 8)), false);
  assert.equal(verify(glyph.with(0, 6).with(1, 6)), false);
  assert.equal(verify(glyph.with(3, 6), 518), false);
});
test('a proposed access needs an unambiguous exposed rim and a single composite control', () => {
  const shape = { pitch: 3, floor: 3, backing: 4 },
    cells = [7, 7, 7, 7, 15, 7, 7, 7, 7];
  const tile = { actor: 1, cells: [15, 15, 7, 15, 15, 15, 7, 15, 7] };
  const match = (m, pattern = cells) => supportedFrame(644, 15, pattern, new Map(m), shape);
  assert.equal(match([]), undefined);
  assert.equal(
    match([
      [142, tile],
      [144, tile],
    ]),
    undefined,
  );
  assert.equal(match([[142, tile]], cells.with(0, 5)), undefined);
  assert.deepEqual(match([[142, tile]]), { cell: 644, control: 142, center: 15, rim: 7 });
});
