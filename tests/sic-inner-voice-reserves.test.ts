import assert from 'node:assert/strict';
import test from 'node:test';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { compareReserves, reserveFor } from '../src/sic/inner-voice-reserves.ts';
import { queueReserve, rankQueueReserves } from '../src/sic/queue-reserves.ts';
import { slotReserve } from '../src/sic/slot-reserves.ts';
import {
  projectCompensation,
  queueBalance,
  queueQuestions,
  tokenQuestions,
} from '../src/sic/resource-questions.ts';
const path = [
  { name: 'cross', take: { fuel: 2 }, give: { fuel: 1 } },
  { name: 'arrive', take: { fuel: 2 }, keep: { fuel: 1 } },
];
test('P13 finds the first compromised obligation and does not spend a refund early', () => {
  const reserve = (fuel: number | null) => reserveFor('now', { fuel }, path)!;
  assert.deepEqual(reserve(4).suffix, [{ fuel: 4 }, { fuel: 3 }]);
  for (const fuel of [2, 4, null])
    assert.doesNotThrow(() => splitNativeState({ reserve: reserve(fuel) }, 'reservation'));
  assert.equal(reserve(4).final?.fuel, 1);
  assert.deepEqual(reserve(1).gap, {
    index: 0,
    name: 'cross',
    resource: 'fuel',
    needed: 2,
    available: 1,
    when: 'before',
  });
  assert.equal(reserve(2).gap?.name, 'arrive');
  assert.equal(reserve(3).gap?.when, 'after');
  assert.equal(reserve(null).status, 'unknown');
  assert.equal(reserveFor('now', {}, path)?.status, 'unknown');
  assert.equal(reserveFor('', { fuel: 6 }, path), undefined);
  assert.equal(reserveFor('now', { fuel: 3 }, [{ name: 'bad', give: { fuel: -1 } }]), undefined);
  assert.equal(
    reserveFor('now', { fuel: Number.MAX_SAFE_INTEGER }, [{ name: 'bad', give: { fuel: 2 } }]),
    undefined,
  );
});
test('P13 never combines minima across alternatives; a missing reader preserves uncertainty', () => {
  for (const [keys, fuel, wanted] of [
    [0, 0, []],
    [1, 0, ['lock']],
    [0, 2, ['cross']],
    [1, 2, ['lock', 'cross']],
  ] as const) {
    const routes = [
      {
        route: 'lock',
        reserve: reserveFor('at', { keys, fuel, moves: 2 }, [
          { name: 'unlock', take: { keys: 1, moves: 1 } },
        ])!,
      },
      {
        route: 'cross',
        reserve: reserveFor('at', { keys, fuel, moves: 2 }, [
          { name: 'cross', take: { fuel: 2, moves: 1 } },
        ])!,
      },
    ];
    const p = compareReserves(routes, ['moves']);
    assert.deepEqual(p?.ties.map((r) => r.route) ?? [], wanted);
    assert.equal(
      compareReserves(
        [
          routes[0]!,
          { route: '?', reserve: reserveFor('other', { moves: 2 }, [{ name: 'test', take: { moves: 1 } }])! },
        ],
        ['moves'],
      ),
      undefined,
    );
  }
});
test('C04 and C18 keep token identity, availability, receiving slot and final command separate', () => {
  const a = [1, '1', 1],
    state = [[true, true, true], [null, null, null], 2] as const;
  const q = tokenQuestions('at', a, a, state[0], state[1]);
  const r = slotReserve('at', q, a, a, state, 6)!;
  assert.equal(r.reserve.status, 'covered');
  assert.deepEqual(r.reserve.final, { commands: 0, inventory: 0, placements: 3, 'mark/1': 0, 'mark/"1"': 0 });
  assert.equal(slotReserve('at', q, a, a, state, 5)?.reserve.gap?.name, 'submit');
  for (const id of ['C04', 'C18'])
    assert.equal(
      slotReserve(
        'at',
        q.filter((rule) => rule.id !== id),
        a,
        a,
        state,
        6,
      ),
      undefined,
    );
  assert.equal(slotReserve('later', q, a, a, state, 6), undefined);
  const b = [1, '1', '1'];
  const stock = slotReserve(
    'at',
    tokenQuestions('at', a, b, state[0], state[1]),
    a,
    b,
    [state[0], state[1], null],
    10,
  );
  assert.equal(stock?.reserve.gap?.resource, 'mark/1');
  assert.equal(stock?.reserve.gap?.index, 2);
  assert.equal(slotReserve('at', q, a, a, [[true, true, false], state[1], 2], 6), undefined);
});

test('P13 and C18 reject a changed queue and preserve the old cost and survival ordering', () => {
  const b = { phase: 'RECRUIT', quota: 1, queue: [3, 2], room: 0, enemy: [] },
    a = { phase: 'COMBAT', quota: null, queue: [3, 2, 4], room: 1, enemy: [1] };
  const steps = [
    { kind: 'assign', type: 4, expected_context: b, projected_context: a },
    { kind: 'engage', type: null, expected_context: a, projected_context: null },
  ] as const;
  const plan = { cost: 2, survivors: 2, steps },
    other = { ...plan, survivors: 1 },
    empty = { ...plan, survivors: 0 };
  const transfer = projectCompensation('at', queueQuestions('at', 1, ['x']), queueBalance, [1, 2], 1);
  assert.ok(transfer);
  const ranked = rankQueueReserves('at', b, 3, [other, empty, plan], transfer);
  assert.equal(ranked?.best.route, plan);
  assert.equal(ranked?.supported.length, 2);
  assert.equal(ranked?.best.reserve.final?.queue, 2);
  assert.equal(queueReserve('at', b, 1, plan, transfer)?.gap?.resource, 'commands');
  assert.equal(queueReserve('at', b, 2, empty, transfer)?.gap?.resource, 'queue');
  assert.equal(queueReserve('elsewhere', b, 2, plan, transfer), undefined);
  assert.equal(queueReserve('at', b, 2, plan, undefined), undefined);
  assert.equal(
    queueReserve(
      'at',
      b,
      2,
      { ...plan, steps: [{ ...steps[0], projected_context: { ...a, queue: [2, 3, 4] } }, steps[1]] },
      transfer,
    ),
    undefined,
  );
});
