import test from 'node:test';
import assert from 'node:assert/strict';
import { placementCorrection, stackCorrection } from '../src/sic/correction-readers.ts';
import { forecastCorrection, reviewCorrection } from '../src/sic/inner-voice-correction.ts';
import { composeVacancyMoves } from '../src/sic/vacancy-composition.ts';

type Cell = [number, number];
const key = (cell: Cell) => JSON.stringify(cell);
for (const [origin, delta, input] of [
  [[0, 0], [0, 1], 'east'],
  [[3, 8], [-1, 0], 'up'],
  [[9, 7], [0, -1], 'west'],
] as const) {
  test('a different piece restores the vacated role via ' + input, () => {
    const cells = Array.from(
      { length: 3 },
      (_, i): Cell => [origin[0] + delta[0] * i, origin[1] + delta[1] * i],
    );
    const targets = cells.slice(1);
    const moves = composeVacancyMoves(cells, cells.slice(0, 2), targets, { [input]: { delta: [...delta] } })!;
    const route = moves.flatMap((m) => [
      { cell: m.from, expected: null },
      { cell: m.from, expected: m.to },
    ]);
    const p = placementCorrection('view', 'board', cells.slice(0, 2), targets, route, 4)!;
    const first = key(cells[1]!),
      last = key(cells[2]!);
    const result = forecastCorrection(p)!;
    assert.deepEqual(result.gaps, [
      { role: first, left: 2, due: 4, from: first, by: key(cells[0]!), alternative: key(cells[0]!) },
    ]);
    assert.equal(forecastCorrection({ ...p, fixed: [first] }), null);
    assert.equal(forecastCorrection({ ...p, changes: p.changes.slice(0, 3) }), null);
    assert.equal(forecastCorrection({ ...p, remaining: 3 }), null);
    assert.equal(forecastCorrection({ ...p, occupants: [p.occupants[0]!, p.occupants[0]!] }), null);
    assert.equal(placementCorrection('view', 'board', cells, targets, route, 4), null);
    const measure = (tick: number, ...present: string[]) =>
      reviewCorrection(result, tick, { source: 'after', goal: 'board', present });
    assert.deepEqual(measure(1, last)?.lost, [first]);
    assert.deepEqual(measure(2, last)?.restored, []);
    assert.deepEqual(measure(3, last)?.due, []);
    assert.deepEqual(measure(4, last, key(cells[0]!))?.lost, [first]);
    assert.deepEqual(measure(4, first, last)?.restored, [first]);
    assert.equal(measure(4, last, last), null);
    assert.equal(reviewCorrection(result, 4, null), null);
    assert.equal(
      reviewCorrection(result, 4, { source: 'view', goal: 'board', present: [first, last] }),
      null,
    );
    assert.equal(
      reviewCorrection(result, 4, { source: 'after', goal: 'elsewhere', present: [first, last] }),
      null,
    );
  });
}

const transfer = (extent: number, source_support_index: number, destination_support_index: number) => ({
  extent,
  source_support_index,
  destination_support_index,
});
test('ordered support protects the settled base while allowing a measured upper piece to leave and return', () => {
  for (const scale of [1, 2, 7]) {
    const [a, b, c] = [9 * scale, 5 * scale, 2 * scale] as const;
    const route = [transfer(c, 1, 2), transfer(b, 0, 1), transfer(c, 2, 1)];
    const p = stackCorrection('measured', [[b], [a, c], []], 1, route, 6)!;
    const result = forecastCorrection(p)!;
    assert.deepEqual(result.fixed, [String(a)]);
    assert.deepEqual(result.gaps, [
      { role: String(c), left: 2, due: 6, from: String(c), by: String(c), alternative: String(b) },
    ]);
    const at = (tick: number, present: number[]) =>
      reviewCorrection(result, tick, { source: 'returned', goal: p.goal, present: present.map(String) });
    assert.equal(at(3, [a])?.matched, true);
    assert.deepEqual(at(4, [b, c])?.lost, [String(a)]);
    assert.deepEqual(at(6, [a, b, c])?.restored, [String(c)]);
    assert.equal(forecastCorrection({ ...p, fixed: result.held }), null);
    assert.equal(stackCorrection('measured', [[b], [a, c], []], 1, route.slice(1), 6), null);
    const lift = stackCorrection(
      'measured',
      [[b], [a], []],
      1,
      [transfer(a, 1, 2), transfer(a, 2, 1), transfer(b, 0, 1)],
      6,
    )!;
    assert.equal(forecastCorrection(lift), null);
    // Withdrawing the base protection alone still supplies no compensation.
    assert.equal(forecastCorrection({ ...lift, fixed: [] }), null);
  }
});

test('no presupposition with no visible acquisition or no defect, and no licence for an aliased member', () => {
  assert.equal(stackCorrection('v', [[5], [], [1]], 1, [transfer(5, 0, 1)], 2), undefined);
  const p = stackCorrection('v', [[1], [5], []], 1, [transfer(1, 0, 1)], 2)!;
  assert.deepEqual(forecastCorrection(p)?.gaps, []);
  assert.equal(forecastCorrection({ ...p, source: '' }), null);
  assert.equal(forecastCorrection({ ...p, required: ['5'] }), null);
  assert.equal(forecastCorrection({ ...p, changes: [null, { member: 'alias', at: '1' }] }), null);
  assert.equal(forecastCorrection({ ...p, changes: [null, { member: '1', at: '5' }] }), null);
});
