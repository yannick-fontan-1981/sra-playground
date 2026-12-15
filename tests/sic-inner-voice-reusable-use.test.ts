import test from 'node:test';
import assert from 'node:assert/strict';
import { preparationOrder, type Requirement } from '../src/sic/preparation-order.ts';
import { reconcileUses } from '../src/sic/inner-voice-use-chain.ts';
import { learnReusableUse, tryReusableUse } from '../src/sic/inner-voice-reusable-use.ts';

const needs = (consumer: string, condition = 'ink', producer = 'control'): Requirement => ({
  consumer,
  producer,
  condition,
  present: false,
});
const read = (at: string, items: Requirement[][]) => preparationOrder(items, (x) => x, at);
const propose = (at: string, first: string, other: string, condition: string) =>
  read(at, [[needs(first, condition, other)]])!.group[0]!.use;
test('one real producer and a single missing condition are required for each distinct user', () => {
  const recipients = read('t', [
    [needs('a')],
    [needs('b', 'ink', 'other')],
    [needs('c', 'else')],
    [needs('d'), needs('d', 'key')],
    [needs('e')],
    [{ ...needs('f'), present: null }],
  ])!;
  assert.deepEqual(
    recipients.group.map((r) => r.use.consumer),
    ['a', 'e'],
  );
  assert.deepEqual(read('t', [[needs('a')], [needs('a')]])?.group, []);
  assert.equal(read('t', [[{ ...needs('a'), produces: 'other' }]]), null);
  assert.equal(read('t', [[needs('a')], [{ ...needs('b'), present: true }]])!.option[0]!.consumer, 'b');
});
test('transfer requires both observed effects, the common interface and a genuinely distinct form', () => {
  const first = propose('a', 'body', 'entry', 'mark');
  const obtained = reconcileUses([], [first], {
    before: 'a',
    after: 'b',
    action: 'entry',
    present: () => true,
  }).next;
  const profile = { shape: 'wide', port: 'rim' };
  assert.equal(learnReusableUse(obtained[0]!, true, profile), undefined);
  const result = (effect: boolean | null, present: boolean | null) =>
    reconcileUses(obtained, [], {
      before: 'b',
      after: 'c',
      action: 'body',
      present: () => present,
      effect,
    }).settled[0]!;
  for (const [e, p] of [
    [null, true],
    [false, true],
    [true, false],
    [true, null],
  ] as const) {
    const { read, present } = result(e, p);
    assert.equal(learnReusableUse(read, present, profile), undefined);
  }
  const { read: used, present } = result(true, true);
  const lesson = learnReusableUse(used, present, profile)!;
  assert.deepEqual(
    lesson.rule.needs.map((n) => n.pattern[0]),
    ['supplies', 'requires', 'targets'],
  );
  const fresh = propose('d', 'new', 'choose', 'second');
  const changed = { ...profile, shape: 'tall' };
  assert.deepEqual(tryReusableUse(lesson, fresh, changed), ['a', 'c', 'b']);
  assert.equal(tryReusableUse(lesson, fresh, profile), undefined);
  assert.equal(tryReusableUse(lesson, fresh, { ...changed, port: 'drag' }), undefined);
  for (const key of ['before', 'after', 'acquisition'])
    assert.equal(tryReusableUse({ ...lesson, [key]: '' }, fresh, changed), undefined);
  for (const x of [{ priorMissing: false }, { links: ['C21'] }, { links: ['C28'] }, { sources: [] }]) {
    assert.equal(tryReusableUse(lesson, { ...fresh, ...x }, changed), undefined);
    assert.equal(learnReusableUse({ ...used, ...x }, true, profile), undefined);
  }
  assert.equal(learnReusableUse({ ...used, observations: ['b', 'b', 'c'] }, true, profile), undefined);
});
