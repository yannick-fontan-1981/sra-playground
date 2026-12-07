import assert from 'node:assert/strict';
import test from 'node:test';
import { inventoryStarts, planInventoryRoute, type InventoryPosition, type InventoryRouteMap } from '../src/sic/inventory-route-plan.ts';

test('a retained key serves two gates while a second key uses the free slot', () => {
  const map: InventoryRouteMap = {
    nodes: [null, 0, null, 1, 2, null].map((gate, column) => ({
      at: [0, column], ordinary: gate === null, gate, charge: false,
    })),
    goal: 5,
    recharge: 0,
    gateKeys: [0, 1, 0],
    reusable: [0],
  };
  const start: InventoryPosition = { at: 0, held: [null, null], objects: [0, 2], opened: 0, charged: false, energy: 8 };
  const moves: Parameters<typeof planInventoryRoute>[2] = [{ input: 'ACTION4', delta: [0, 1] }];
  const route = planInventoryRoute(map, start, moves, 'ACTION5', 7);
  assert.ok(route);
  assert.deepEqual(route.map(step => [step.kind, step.position.held]), [
    ['pick', [0, null]],
    ['unlock', [0, null]],
    ['walk', [0, null]],
    ['pick', [0, 1]],
    ['unlock', [0, null]],
    ['unlock', [0, null]],
    ['finish', [0, null]],
  ]);
  assert.equal(planInventoryRoute({ ...map, reusable: [] }, start, moves, 'ACTION5', 7), null);
});

test('the alternatives expose the same missing object and reserve limits as the route search', () => {
  const map: InventoryRouteMap = {
    nodes: [
      { at: [1, 1], ordinary: true, gate: null, charge: false },
      { at: [1, 2], ordinary: false, gate: 0, charge: false },
      { at: [1, 0], ordinary: true, gate: null, charge: false },
      { at: [2, 1], ordinary: true, gate: null, charge: true },
      { at: [2, 2], ordinary: true, gate: null, charge: false },
    ],
    goal: 4,
    recharge: 4,
  };
  const start: InventoryPosition = { at: 0, held: null, objects: [0], opened: 0, charged: false, energy: 1 };
  const moves: Parameters<typeof planInventoryRoute>[2] = [
    { input: 'ACTION4', delta: [0, 1] }, { input: 'ACTION3', delta: [0, -1] }, { input: 'ACTION2', delta: [1, 0] },
  ];
  assert.deepEqual(inventoryStarts(map, start, moves, 'ACTION5'), [
    { input: 'ACTION4', rejected: { kind: 'missing_object', at: 1, object: 0 } },
    { input: 'ACTION3', rejected: { kind: 'depleted', at: 2 } },
    { input: 'ACTION2', step: { input: 'ACTION2', kind: 'charge', position: { ...start, at: 3, charged: true, energy: 4 } } },
    { input: 'ACTION5', rejected: { kind: 'depleted', at: 0 } },
  ]);
  assert.deepEqual(planInventoryRoute(map, start, moves, 'ACTION5', 2)?.map(step => step.kind), ['charge', 'finish']);
});
