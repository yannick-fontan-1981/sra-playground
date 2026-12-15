import assert from 'node:assert/strict';
import test from 'node:test';
import { preparation } from '../src/sic/access-questions.ts';
import { citePreparation, reconcileUses } from '../src/sic/inner-voice-use-chain.ts';
import { inventoryExpectations } from '../src/sic/inventory-expectations.ts';
import { inventoryUse, reconcileInventoryUse } from '../src/sic/inventory-preparation.ts';
import type { InventoryPosition, InventoryRouteStep } from '../src/sic/inventory-route-plan.ts';

const propose = (at: string, consumer: string, present: boolean | null = false) =>
  preparation(at, consumer, 'available', present, { producer: 'collect', produces: 'available' }).use!;
const event = (
  before: string,
  after: string,
  action: string,
  held: boolean | null,
  effect?: boolean | null,
) => ({ before, after, action, present: () => held, effect });

test('C21 suggests use. Only observed absence can justify C28.', () => {
  for (const present of [true, null, false]) {
    const offer = propose('start', 'open', present);
    assert.equal(offer.priorMissing, present === false);
    assert.deepEqual(offer.links, present === false ? ['C21', 'C28'] : ['C21']);
  }
  assert.equal(
    preparation('start', 'open', 'available', false, { producer: 'p', produces: 'other' }).use,
    undefined,
  );
});

test('Changing the order alone changes the conclusion. Positive use may coexist with a spent resource.', () => {
  const prepare = propose('a', 'open');
  const reversed = reconcileUses([], [prepare], event('a', 'b', 'open', true, true));
  assert.equal(reversed.next.length, 0);
  assert.equal(reversed.settled[0]!.read.status, 'unknown');
  const deposit = reconcileUses([], [prepare], event('a', 'b', 'collect', true));
  assert.equal(deposit.next[0]!.status, 'available');
  const used = reconcileUses(deposit.next, [], event('b', 'c', 'open', false, true));
  assert.deepEqual(
    used.settled.map(({ read, present }) => [read.status, present]),
    [['used', false]],
  );
  assert.equal(used.next.length, 0);
  assert.equal(
    reconcileUses(deposit.next, [], event('b', 'c', 'open', true, false)).settled[0]!.read.status,
    'failed',
  );
  assert.equal(
    reconcileUses(deposit.next, [], event('b', 'c', 'open', false, null)).settled[0]!.read.status,
    'unknown',
  );
  assert.equal(
    reconcileUses([], [prepare], event('a', 'b', 'collect', false)).settled[0]!.read.status,
    'refuted',
  );
});

test('An uninterrupted proof is required for each consumer, with no borrowing from another branch', () => {
  const promises = ['first', 'second'].map((u) => propose('start', u));
  const { next } = reconcileUses([], promises, event('start', 'held', 'collect', true));
  assert.equal(next.length, 2);
  const same = reconcileUses(next, [], event('held', 'cross', 'first', true, true));
  assert.equal(same.settled[0]!.read.status, 'used');
  assert.equal(same.next.length, 1);
  const bind = (chain: typeof next) => citePreparation(chain, 'cross', 'second', 'available');
  assert.deepEqual(bind(same.next)!.refs, ['start', 'held', 'cross']);
  assert.equal(bind(next), undefined);
  assert.equal(bind([...same.next, ...same.next]), undefined);
  assert.equal(citePreparation(same.next, 'cross', 'first', 'available'), undefined);
  for (const e of [
    event('held', 'cross', 'pass', null),
    event('elsewhere', 'cross', 'pass', true),
    event('held', 'start', 'pass', true),
    { ...event('held', 'cross', 'pass', true), boundary: true },
  ]) {
    const gap = reconcileUses(next, [], e);
    assert.equal(gap.next.length, 0);
    assert.ok(gap.settled.every((t) => t.read.status === 'unknown'));
  }
  const spent = reconcileUses(next, [], event('held', 'cross', 'first', false, true));
  assert.equal(spent.next.length, 0);
  assert.deepEqual(
    spent.settled.map((t) => t.read.status),
    ['used', 'expired'],
  );
  const expired = reconcileUses(next, [], event('held', 'off', 'deposit', false));
  assert.equal(expired.next.length, 0);
  const fresh = reconcileUses(
    expired.next,
    [propose('off', 'second')],
    event('off', 'cross', 'collect', true),
  );
  assert.deepEqual(bind(fresh.next)!.refs, ['off', 'cross']);
});

for (const retained of [false, true])
  test('Concurrent gates recheck the same prepared item after a crossing, retained=' + retained, () => {
    const map = {
      nodes: [
        { at: [2, 3] as const, gate: null },
        { at: [2, 4] as const, gate: 0 },
        { at: [2, 5] as const, gate: 1 },
      ].map((n) => ({ ...n, ordinary: n.gate === null, charge: false })),
      goal: 2,
      recharge: 0,
      gateKeys: [0, 0],
    };
    const before: InventoryPosition = {
      at: 0,
      held: [null, 1],
      objects: [0, -1],
      opened: 0,
      energy: 9,
      charged: false,
    };
    const after: InventoryPosition = { ...before, energy: 8, objects: [-1, -1], held: [0, 1] };
    const step: InventoryRouteStep = { input: 'take', kind: 'pick', position: after };
    const state = { scene: { map }, position: before };
    const view = (ref: string, epoch = 1) => ({ observation_ref: ref, level_epoch: epoch });
    const questions = (ref: string, pos: InventoryPosition) =>
      inventoryExpectations(ref, map, pos, [{ delta: [0, 1], input: 'forward' }], 'take', [
        'forward',
        'take',
      ]);
    const offers = inventoryUse('a', state, step, questions('a', before))!.offers;
    assert.equal(offers?.length, 2);
    const align = (cmd: InventoryRouteStep) =>
      reconcileInventoryUse(state, cmd, after, view('a'), view('b'), offers);
    assert.equal(align({ ...step, input: 'other' }).next.length, 0);
    const ready = { ...state, position: after, active: align(step).next };
    const projected = { ...after, at: 1, opened: 1, energy: 7 };
    const use: InventoryRouteStep = { input: 'forward', kind: 'unlock', position: projected };
    assert.deepEqual(inventoryUse('b', ready, use, questions('b', after))?.cited?.refs, ['a', 'b']);
    const observed = { ...projected, held: retained ? [0, 1] : [null, 1] };
    const result = reconcileInventoryUse(ready, use, observed, view('b'), view('c'));
    assert.equal(result.settled[0]!.read.status, 'used');
    assert.equal(result.next.length, Number(retained));
    assert.equal(result.settled[0]!.present, retained);
    assert.equal(
      reconcileInventoryUse(ready, use, null, view('b'), view('c')).settled[0]!.read.status,
      'unknown',
    );
    assert.equal(
      reconcileInventoryUse(ready, use, observed, view('b'), view('c', 2)).settled[0]!.read.status,
      'unknown',
    );
  });
