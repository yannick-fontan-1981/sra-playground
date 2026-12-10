import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import type { WorkshopLayout } from '../src/sic/stocked-service-turn.ts';
import { captureWorkshopSchedule, measureWorkshopStockReturn } from '../src/sic/stocked-workshop-explanation.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-stocked-workshop-choice-f.json.gz', import.meta.url))).toString());
const f = fixture.samples.find((s: any) => s.sequence === 67).facts;
// Stock counts and assignments are F67; this palette and all pixel sites are synthetic.
const layout: WorkshopLayout = { unit: 3, materials: [5, 6, 7], rooms: [8, 9, 10].map((marker, index) => ({ marker,
  places: [[2, 2 + index * 8], [6, 2 + index * 8], [10, 2 + index * 8]], slots: [1], fuel: 2, input: index % 2,
  output: (index + 1) % 3, furnace: [16, 2 + index * 8], cold: Array(9).fill(2), burn: [], rewrite: [] })) };
const before = { observation_ref: 's:epoch:6:revision:67:frame:a', level_epoch: 6, levels_completed: 5, state: 'NOT_FINISHED' } as NativeObservation;
const after = { ...before, observation_ref: 's:epoch:6:revision:68:frame:b' };
function raster() {
  const rows = Array.from({ length: 26 }, () => Array<number>(22).fill(0));
  layout.rooms.forEach((room, index) => {
    const pieces = f.requirements.projectedStock.stock[index].flatMap((n: number, material: number) => Array(n).fill(layout.materials[material]));
    room.places.forEach(([l, t], site) => {
      for (let y = t; y < t + 3; y++) for (let x = l; x < l + 3; x++) rows[y]![x] = pieces[site] ?? (x === l || y === t || x === l + 2 || y === t + 2 ? 1 : 0);
    });
    const [l, t] = room.furnace;
    for (let y = t; y < t + 3; y++) for (let x = l; x < l + 3; x++) rows[y]![x] = f.requirements.projectedStock.hot[index] ? 3 : 2;
  });
  return rows;
}
const args = () => ({ before, after, rows: raster(), layout,
  scene: { panels: layout.rooms.map(room => ({ room_marker: room.marker })), layout: null } as any,
  expected: f.requirements.projectedStock });

test('F67 assignments expose each panel, room and material instead of only three activities', () => {
  const current = structuredClone(f.requirements.stock);
  const result = captureWorkshopSchedule(layout, current, { jobs: f.requirements.jobs, expected: f.requirements.projectedStock, search: f.search });
  assert.ok(result);
  assert.deepEqual(result.assignments.map(a => [a.panel, a.room, a.kind, a.inputInk]), [[0, 0, 'rewrite', 5], [1, 1, 'rewrite', 6], [2, 2, 'burn', 7]]);
  assert.deepEqual(result.assignments.map(a => a.available), [2, 2, 2]);
  assert.equal(result.turns, 10); assert.equal(result.favorsRemainingWork, true);
  assert.deepEqual(current, f.requirements.stock);
});

test('the returned stock and cooldown are measured from pixels before comparison with the projection', () => {
  const measured = measureWorkshopStockReturn(args());
  assert.ok(measured); assert.equal(measured.predictionMatched, true);
  assert.deepEqual(measured.observed, f.requirements.projectedStock);
  assert.deepEqual(measured.rooms.map(room => room.receiver), ['ready', 'ready', 'cooling']);
  const wrongProjection = structuredClone(f.requirements.projectedStock); wrongProjection.stock[0] = [0, 0, 0];
  const contradicted = measureWorkshopStockReturn({ ...args(), expected: wrongProjection });
  assert.ok(contradicted); assert.equal(contradicted.predictionMatched, false);
  assert.deepEqual(contradicted.rooms[0]!.stock, [1, 2, 0], 'Observed never copies expected stock');
});

test('no frame, clipped stock or a level transition leaves the new workshop result unavailable', () => {
  for (const rows of [[], [[]], [[0]]]) assert.equal(measureWorkshopStockReturn({ ...args(), rows }), undefined);
  assert.equal(measureWorkshopStockReturn({ ...args(), after: { ...after, level_epoch: 7, levels_completed: 6 } }), undefined);
  const clipped = args(); clipped.layout = structuredClone(layout); clipped.layout.rooms[0]!.furnace = [21, 25];
  assert.equal(measureWorkshopStockReturn(clipped), undefined);
});

test('colors and positions remain measured data, and invalid assignments are rejected', () => {
  const recolored = structuredClone(layout); recolored.materials = [12, 13, 14]; recolored.rooms[0]!.marker = 15;
  const changed = captureWorkshopSchedule(recolored, f.requirements.stock, { jobs: f.requirements.jobs, expected: f.requirements.projectedStock });
  assert.ok(changed); assert.equal(changed.assignments[0]!.roomInk, 15); assert.equal(changed.assignments[0]!.inputInk, 12);
  assert.equal(captureWorkshopSchedule(layout, f.requirements.stock, { jobs: [null], expected: f.requirements.projectedStock }), undefined);
});
