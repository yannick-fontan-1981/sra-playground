import test from 'node:test';
import assert from 'node:assert/strict';
import { opening, opportunity, preparation } from '../src/sic/access-questions.ts';
import { preparationOrder } from '../src/sic/preparation-order.ts';
import { inventoryExpectations } from '../src/sic/inventory-expectations.ts';
import { observedPassageContinuation, type SurfaceView } from '../src/sic/observed-surfaces.ts';
import { observeUse } from '../src/sic/inner-voice-prerequisite.ts';

test('a potential composition can survive the loss of evidence of absence', () => {
  const offer = { producer: 'set', produces: 'red' };
  for (const present of [true, false, null]) {
    const r = preparation('now', 'paint', 'red', present, offer);
    assert.equal(r.use?.priorMissing, present === false);
    assert.deepEqual(
      r.questions.map((q) => q.id),
      present === false ? ['C21', 'C28'] : ['C21'],
    );
    if (present === false)
      assert.deepEqual(r.questions[1]!.forecasts, [
        ['admisAprès', 'paint', 'set'],
        ['admisAvant', 'paint', 'set'],
      ]);
  }
  for (const invalid of [
    { ...offer, produces: 'blue' },
    { ...offer, producer: 'paint' },
  ])
    assert.equal(preparation('now', 'paint', 'red', false, invalid).questions.length, 0);
  const use = preparation('now', 'paint', 'red', false, offer).use!;
  const effect = {
    scope: 'now',
    before: 'now',
    after: 'next',
    condition: 'red',
    action: 'set',
    present: true,
  };
  const acquired = observeUse(use, effect);
  assert.equal(acquired.status, 'available');
  assert.equal(observeUse(use, { ...effect, present: false }).status, 'refuted');
  assert.equal(
    observeUse(acquired, { ...effect, action: 'paint', before: 'next', after: 'last', effect: true }).status,
    'used',
  );
});

test('withdrawal suspends a required preparation but cannot erase an observed ready option', () => {
  const request = (present: boolean | null) => [
    { condition: 'ink', producer: 'choose', consumer: 'apply', present },
  ];
  const decide = (states: (boolean | null)[], without?: 'C21' | 'C28') =>
    preparationOrder(states, request, 'now', without);
  for (const cut of ['C21', 'C28'] as const) {
    assert.equal(decide([false], cut), null);
    assert.equal(decide([false, true], cut)?.index, 1);
  }
  assert.equal(decide([null]), null);
  assert.deepEqual(decide([false])?.prerequisites, ['choose']);
  assert.equal(
    preparationOrder([0], () => [{ ...request(false)[0]!, produces: 'paper' }]),
    null,
  );
});

test('opening requires the link to this blocked address and retains the negative alternative', () => {
  const bound = [['press', 'gate']] as const;
  const q = opening('now', ['gate'], ['press'], bound);
  assert.deepEqual(q[0]?.forecasts, [
    ['praticable', 'gate'],
    ['impraticable', 'gate'],
  ]);
  assert.equal(opening('now', ['other'], ['press'], bound).length, 0);
  assert.equal(opening('now', ['gate'], ['other'], bound).length, 0);
  assert.equal(opening('now', ['gate'], ['press'], []).length, 0);
  assert.equal(opening('now', ['gate'], ['press'], bound, 'C26').length, 0);
});

test('consistent inventory roles survive object permutation and only a current arrival affords a pickup', () => {
  const moves = [{ input: 'move', delta: [0, 1] as const }];
  const map = {
    nodes: [
      { gate: null, at: [1, 1] as const, ordinary: false, charge: false },
      { gate: 0, at: [1, 2] as const, ordinary: false, charge: false },
    ],
    goal: 1,
    recharge: 0,
    gateKeys: [1],
  };
  const at = { at: 0, held: null, objects: [2, 0], opened: 0, charged: false, energy: 10 };
  const actions = ['move', 'take'];
  const read = (here: string) =>
    inventoryExpectations('now', map, at, moves, 'take', actions, { at: 0, ref: here });
  assert.deepEqual(
    read('now')
      .prerequisites.get(1)
      ?.map((q) => q.id),
    ['C21', 'C28'],
  );
  assert.equal(read('now').gates.size, 0);
  const pair = inventoryExpectations(
    'now',
    {
      ...map,
      gateKeys: [1, 1],
      nodes: [...map.nodes, { gate: 1, at: [1, 3], ordinary: false, charge: false }],
    },
    at,
    moves,
    'take',
    actions,
  );
  assert.deepEqual(
    pair.prerequisites
      .get(1)
      ?.filter((q) => q.id === 'C28')
      .map((q) => q.forecasts[0]![1]),
    ['gate/1', 'gate/2'],
  );
  assert.equal(read('now').access[0]?.id, 'C09');
  assert.equal(read('old').access.length, 0);
  const held = { ...at, objects: [2, -1], held: 1 };
  assert.equal(inventoryExpectations('now', map, held, moves, 'take', actions).gates.get(1)?.[0]?.id, 'C26');
  assert.equal(inventoryExpectations('now', map, held, moves, 'take', ['take']).gates.size, 0);
  assert.equal(
    inventoryExpectations('now', map, { ...held, opened: 1 }, moves, 'take', actions).gates.size,
    0,
  );
  assert.equal(inventoryExpectations('now', map, { ...held, held: 0 }, moves, 'take', actions).gates.size, 0);
});

test('an accessible first step can end in a dead end, and a mismatched interaction cannot open C09', () => {
  const before: SurfaceView = {
    address: { floor: 'a', cell: [0, 0] },
    surface: { gates: { '1,0': 2 }, free: ['0,0'], goal: null },
  };
  const after: SurfaceView = {
    address: { floor: 'b', cell: [1, 0] },
    surface: { gates: { '1,0': 3 }, free: ['2,0'], goal: null },
  };
  const q = opportunity('here', ['b/1,0'], [['ACTION4', 'b/1,0']]);
  assert.equal(q[0]?.status, 'possible');
  assert.equal(opportunity('here', ['b/1,0'], [['ACTION4', 'a/1,0']]).length, 0);
  assert.equal(observedPassageContinuation(before, after, 'ACTION4')?.onward, false);
  after.surface.goal = [2, 0];
  assert.equal(observedPassageContinuation(before, after, 'ACTION4')?.onward, true);
  assert.equal(observedPassageContinuation(before, after, 'ACTION3'), null);
});
