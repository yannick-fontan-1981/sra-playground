import assert from 'node:assert/strict';
import test from 'node:test';
import { partitionControls, gateMatches } from '../src/sic/motion-transfer.ts';
import { pattern } from '../src/sic/motion-surface.ts';
import type { MotionStudy } from '../src/sic/motion-study.ts';

function example(q: number, pad: string, accent: number) {
  const mid = (q * q - 1) / 2,
    mask = [mid, mid + 1, mid - 1, mid + q, mid - q],
    floor = 20;
  const options = { pitch: q, phase: [0, 0], mask, floor, backing: 11, inks: [5, 8] };
  const pixels = (ink: number, center: number) =>
    Array.from({ length: q * q }, (_, i) => (i === mid ? center : ink));
  const load = (ink: number) => ({
    pixels: pixels(ink, 0),
    uniform: false,
    object: true,
    gate: null,
    mirror: null,
    plate: false,
    plateAccent: null,
  });
  const press = {
    ...load(accent),
    object: false,
    pixels: pixels(floor, floor).map((v, i) => (mask.includes(i) ? accent : v)),
  };
  const samples = new Map([
    ['0,0', load(1)],
    ['1,1', load(accent)],
    [pad, press],
  ]);
  const o = {} as Parameters<typeof partitionControls>[2];
  const motif = pattern(o, load(1).pixels);
  const read = () =>
    partitionControls(
      { goals: [], actors: [], tiles: samples } as unknown as Parameters<typeof partitionControls>[0],
      options,
      o,
      motif,
    );
  const frame = (center: number) => {
    const rows = Array.from({ length: 3 * q }, () => Array(3 * q).fill(floor));
    for (let i = 0; i < q * q; i++) rows[q + Math.floor(i / q)]![q + (i % q)] = i === mid ? center : accent;
    return rows;
  };
  return { read, samples, options, press, frame, load };
}
for (const [q, key, color] of [
  [3, '2,0', 12],
  [5, '0,2', 6],
] as const) {
  test('separates a repeated sign from a familiar load at pitch ' + q, () => {
    const { read, samples, press, load } = example(q, key, color);
    const found = read();
    assert.equal(found?.tiles.get('0,0')?.object, true);
    assert.equal(found?.tiles.get('1,1')?.object, false);
    assert.equal(found?.tiles.get(key)?.plateAccent, color);
    assert.equal(samples.get('1,1')?.object, true);
    samples.set('2,2', press);
    assert.equal(read(), undefined);
    samples.delete('2,2');
    samples.set('2,2', load(color));
    assert.equal(read(), undefined);
    samples.delete('2,2');
    samples.delete(key);
    assert.equal(read(), undefined);
  });
}
test('a masked return cannot prove an opening, and a closed return refutes it', () => {
  const { options, frame } = example(3, '2,0', 12);
  const gate = { cell: 65, control: 2, rim: 12, accent: 12, source: 'o' };
  const m = {
    shape: options,
    gates: [gate],
    projectionInquiry: {},
    inks: options.inks,
    contour: 4,
  } as unknown as MotionStudy;
  const p = { actors: [2], loads: [], reflectors: [], supports: [] };
  const masked = frame(4);
  for (const i of options.mask) masked[3 + Math.floor(i / 3)]![3 + (i % 3)] = 4;
  const open = frame(options.floor);
  open[3]![4] = options.floor;
  assert.equal(gateMatches(m, p, frame(0)), false);
  assert.equal(gateMatches(m, p, masked), false);
  assert.equal(gateMatches(m, p, open), true);
  m.gates![0]!.opened = 'evidence';
  assert.equal(gateMatches(m, p, masked), true);
  assert.equal(gateMatches(m, p, frame(0)), false);
  assert.equal(gateMatches(m, { ...p, actors: [1] }, open), false);
});
