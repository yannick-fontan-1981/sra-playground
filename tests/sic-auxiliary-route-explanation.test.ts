import assert from 'node:assert/strict';
import test from 'node:test';
import { explainAuxiliaryStep, rememberAuxiliaryClearance, type AuxiliaryRoute } from '../src/sic/auxiliary-coupled-route.ts';

test('a shared route cites the return that exposed its later crossing tile', () => {
  const initial = { members: [4, 8] as const, auxiliaries: [5], selected: 0 };
  const parked = { ...initial, auxiliaries: [7] };
  const resumed = { ...parked, selected: null };
  const route: AuxiliaryRoute = {
    epoch: 1, frame: 'public-board', evidence: ['latest-return'], position: initial,
    field: { top: 0, left: 0, pitch: 4, width: 4, height: 3, floor: Array(12).fill(true),
      floorColor: 1, auxiliaryColor: 5, pairColor: 2, controls: [] },
    steps: [
      { position: parked, direction: 3, auxiliary: 0, parking: 7 },
      { position: resumed, click: [0, 4, 3, 7] },
      { position: { ...resumed, members: [5, 9] }, direction: 3 },
      { position: { ...resumed, members: [6, 6] }, direction: 3 },
    ],
    startingChoices: {
      kind: 'parking',
      planLength: 4,
      alternatives: [{ first: { auxiliary: 0, destination: 11 }, commands: 6 }],
    },
    focusPaint: null,
  };
  const opening = explainAuxiliaryStep(route);
  assert.match(opening.alternatives?.[0]?.id ?? '', /column 13, row 9/);
  assert.match(opening.alternatives?.[0]?.reason ?? '', /6-command route.*needs 4 commands/);

  const returned = Array.from({ length: 12 }, () => Array<number>(16).fill(1));
  returned[4]![4] = 8;
  assert.deepEqual(rememberAuxiliaryClearance(route, returned, 'obstacle-return'), []);

  returned[4]![4] = 1;
  const clearances = rememberAuxiliaryClearance(route, returned, 'obstacle-return');
  assert.deepEqual(clearances, [{ cell: 5, evidence: 'obstacle-return' }]);
  const crossing = explainAuxiliaryStep({ ...route, position: resumed, steps: route.steps.slice(2), clearances });
  assert.match(crossing.why, /uses the tile at column 5, row 5/);
  assert.equal(crossing.primaryEvidence, 'obstacle-return');
  assert.equal(crossing.alternatives, undefined);
});
