import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preparationOrder } from '../src/sic/preparation-order.ts';
import { preserveChoice } from '../src/sic/inner-voice-preserve-choice.ts';
test('prefer the available operation in each order or preserve the first offer when none is available', () => {
  for (let n = 1; n <= 10; n++)
    for (let mask = 0; mask < 2 ** n; mask++) {
      const items = Array.from({ length: n }, (_, i) => ({ id: i, available: !!(mask & (1 << i)) }));
      const next = preparationOrder(items, (t) => [
        { condition: 'held', present: t.available, producer: 'select/' + t.id },
      ]);
      assert.equal(next?.option, items.find((t) => t.available) ?? items[0]);
      assert.equal(next?.ties, items.filter((t) => t.available).length || n);
    }
});
test('one operation can provide two requirements, a missing producer or unmeasured input cannot', () => {
  const make = (producer: string, condition: string) => ({ condition, producer, present: false });
  const plans = [
    [make('a', 'one'), make('b', 'two')],
    [make('c', 'one'), make('c', 'two')],
  ];
  assert.deepEqual(preparationOrder(plans, (x) => x)?.prerequisites, ['c']);
  for (const invalid of [
    [],
    [make('', 'one')],
    [{ condition: 'one', present: null }],
    [make('a', 'one'), make('b', 'one')],
  ])
    assert.equal(
      preparationOrder([invalid], (x) => x),
      null,
    );
});
test('an exclusive change needs an evidenced deferred use and a ready operation which it would displace', () => {
  const f = {
    at: 'frame',
    current: 'slot-A',
    offered: 'slot-B',
    exclusive: true,
    opportunities: [
      { input: 'take', needs: 'slot-A', ready: true, source: 'a' },
      { input: 'store', needs: 'slot-B', ready: false, source: 'b' },
    ],
    dependencies: ['store'],
  };
  assert.ok(preserveChoice(f).preserve);
  for (const remove of ['a', 'b', 'frame']) assert.ok(!preserveChoice(f, remove).preserve);
  for (const change of [
    { exclusive: false },
    { dependencies: [] },
    { current: 'slot-B' },
    { opportunities: f.opportunities.map((x) => ({ ...x, ready: true })) },
  ])
    assert.ok(!preserveChoice({ ...f, ...change }).preserve);
});
