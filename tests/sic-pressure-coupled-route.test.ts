import assert from 'node:assert/strict';
import test from 'node:test';
import { measureHeldPressureMeeting, measurePressureField, pressureCellBox, projectPressureControl, readPressureResponse, verifyPressureFrame,
  type PressureField } from '../src/sic/pressure-coupled-route.ts';

const width = 5;
const index = (x: number, y: number) => y * width + x;
const plate = index(1, 3), gate = index(3, 2);
const terrain = Array<number>(25).fill(5);
terrain[plate] = 2;
terrain[gate] = 2;
terrain[index(1, 2)] = 8;
terrain[index(4, 2)] = 8;
const gates = Array<number>(25).fill(-1);
gates[gate] = 0;
const field: PressureField = { unit: 2, width, height: 5, origin: [0, 0], floor: 5, paint: 9,
  terrain, gateOf: gates, relations: [{ ink: 2, plates: [plate], gates: [gate] }] };

test('a winning return can show the vacated departure and the form at the held meeting tile', () => {
  const departure = index(1, 4);
  const prior = [departure, plate] as const;
  const projected = [plate, plate] as const;
  const board = () => Array.from({ length: 10 }, () => Array<number>(10).fill(field.floor));
  const draw = (rows: number[][], cell: number, ink: number) => {
    const [left, top, right, bottom] = pressureCellBox(field, cell);
    for (let row = top; row <= bottom; row++) rows[row]!.fill(ink, left, right + 1);
  };
  const before = board(), returned = board();
  draw(before, departure, field.paint);
  draw(before, plate, field.paint);
  draw(returned, plate, field.paint);
  draw(returned, gate, terrain[gate]!);

  assert.deepEqual(measureHeldPressureMeeting(before, returned, field, prior, projected),
    { departure, destination: plate });
  assert.equal(measureHeldPressureMeeting(before, returned, field, prior, [plate, gate]), undefined);

  draw(returned, departure, field.paint);
  assert.equal(measureHeldPressureMeeting(before, returned, field, prior, projected), undefined);
  draw(returned, departure, field.floor);
  draw(returned, plate, field.floor);
  assert.equal(measureHeldPressureMeeting(before, returned, field, prior, projected), undefined);
});

test('use a directional stop to keep one piece on its plate while the other crosses', () => {
  const start = [plate, index(3, 3)] as const;
  const moved = projectPressureControl(field, start, 'up', [[0, -1], [0, -1]]);
  assert.deepEqual(moved, { command: 'up', positions: [plate, gate], changes: [], gateCrossings: [0] });
  const leave = projectPressureControl(field, moved!.positions, 'leave', [[1, 0], [0, -1]]);
  assert.deepEqual(leave, { command: 'leave', positions: [index(2, 3), index(3, 1)], changes: [0], gateCrossings: [] });
});

test('an observed movable stop can hold one piece on its plate while the other enters a gate', () => {
  const stop = index(1, 2), start = [plate, index(3, 3)] as const;
  const layout = { ...field, unit: 4, terrain: terrain.map((ink, cell) => cell === stop ? field.floor : ink) };
  const directions = [[0, -1], [0, -1]] as const;
  assert.equal(projectPressureControl(layout, start, 'up', directions), null);
  const step = projectPressureControl(layout, start, 'up', directions, stop);
  assert.deepEqual(step, { command: 'up', positions: [plate, gate], changes: [], gateCrossings: [0] });
  assert.ok(step);
  const rows = Array.from({ length: 20 }, () => Array<number>(20).fill(field.floor));
  for (const [cell, ink] of layout.terrain.entries()) {
    const [l, t, r, b] = pressureCellBox(layout, cell);
    for (let y = t; y <= b; y++) rows[y]!.fill(step.positions.includes(cell) ? field.paint : ink, l, r + 1);
  }
  const [l, t] = pressureCellBox(layout, stop);
  for (let y = t + 1; y < t + 3; y++) rows[y]!.fill(4, l + 1, l + 3);
  const overlay = { cell: stop, ink: 4, memberInk: field.paint };
  assert.ok(verifyPressureFrame(rows, layout, step.positions, overlay));
  rows[t + 1]![l + 1] = field.floor;
  assert.equal(verifyPressureFrame(rows, layout, step.positions, overlay), false);
});

test('release an opening on entry to its plate and refuse to close a gate on an occupant', () => {
  const approach = projectPressureControl(field, [index(0, 3), index(3, 3)], 'approach', [[1, 0], [0, -1]]);
  assert.deepEqual(approach, { command: 'approach', positions: [plate, index(3, 3)], changes: [0], gateCrossings: [] });
  assert.equal(projectPressureControl(field, [plate, gate], 'release', [[1, 0], [1, 0]]), null);
});

test('a returned frame confirms both pieces and the held passage together', () => {
  const after = [plate, gate] as const, before = [plate, index(3, 3)] as const;
  const rows = Array.from({ length: 10 }, () => Array<number>(10).fill(field.floor));
  const paint = (cell: number, ink: number) => {
    const [l, t, r, b] = pressureCellBox(field, cell);
    for (let y = t; y <= b; y++) rows[y]!.fill(ink, l, r + 1);
  };
  terrain.forEach((ink, cell) => paint(cell, after.includes(cell) ? field.paint : ink));
  assert.ok(verifyPressureFrame(rows, field, after));
  assert.deepEqual(readPressureResponse(rows, field, before)?.positions, after);
  paint(gate, 2);
  assert.equal(verifyPressureFrame(rows, field, after), false);
});

test('pair geometry groups same-appearance plates and bars without palette identities', () => {
  const rows = Array.from({ length: 12 }, () => Array<number>(14).fill(7));
  const put = (x: number, y: number, ink: number) => {
    for (let row = 2 * y; row < 2 * y + 2; row++) rows[row]!.fill(ink, 2 * x, 2 * x + 2);
  };
  for (const [x, y, ink] of [[1, 1, 4], [3, 2, 4], [4, 2, 4], [6, 3, 8], [2, 4, 8], [3, 4, 8], [1, 5, 6], [5, 5, 6]]) {
    put(x!, y!, ink!);
  }
  const layout = measurePressureField(rows, { value: 6, size: 2, boxes: [[10, 2, 11, 3], [10, 10, 11, 11]] }, 7);
  assert.ok(layout);
  assert.deepEqual(layout.field.relations.map(item => [item.plates.length, item.gates.length]), [[1, 2], [1, 2]]);
  assert.ok(verifyPressureFrame(rows, layout.field, layout.positions));
});
