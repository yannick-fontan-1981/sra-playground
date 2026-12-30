import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boards } from '../src/games/pico/levels.ts';
import { World } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { basic } from '../src/gsa/transport/plan-basic.ts';
import { reserve, v2 } from '../src/gsa/transport/plan-v2.ts';
import { four, anytime } from '../src/gsa/transport/plan-four.ts';
import { EventOrder } from '../src/gsa/transport/placement.ts';
import { Rules } from '../src/gsa/transport/obligations.ts';
import { match } from '../src/gsa/transport/distances.ts';

const w = new World(readGrid(boards[0].split('\n')));
test('Planner phases and dependencies agree with 8664be2, including temporary parking', () => {
  for (const [search, options, expected] of [
    [basic, {}, [21, 0, 7, 6, 6]],
    [v2, {}, [7, 0, 8, 7, 4]],
    [four, {}, [21, 4, 8, 11, 12]],
    [four, { 'plan4-festsink': 1, 'plan4-roomsep': true }, [22, 4, 8, 11, 12]],
    [four, { 'plan4-revplay': true, 'plan4-pulldead': true, 'plan4-nonull': true }, [23, 4, 8, 11, 12]],
  ]) {
    const p = search(w, resolveOptions(options)),
      rules = Rules.compile(p);
    assert.equal(p.complete, true);
    assert.deepEqual([p.expanded, p.remaining, p.phases.length, rules.events.length, rules.edges], expected);
    assert.equal(rules.infer(w.mask(w.goals)).total, rules.events.length);
  }
});
test('A placement plan survives incremental construction, export and re-import', () => {
  const cfg = resolveOptions({ 'plan4-init-exp': 4 });
  let pending;
  assert.equal(anytime(w, cfg, { pending: (p) => (pending = p) }), undefined);
  assert.equal(pending.expanded, 4);
  while (pending.active) pending.step(3);
  const plan = pending.plan();
  assert.deepEqual(plan.phases, four(w, cfg).phases);
  const file = plan.order.write(w);
  const loaded = EventOrder.read(w, file);
  assert.deepEqual(loaded.entries, plan.order.entries);
  for (const { required } of plan.phases)
    assert.equal(loaded.count(w.mask(required)), plan.order.count(w.mask(required)));
  assert.throws(() => EventOrder.read(w, { ...file, E: [[0, -1]], init: 0 }), RangeError);
});
test('An alternating path answers every omission query of all 3 by 3 assignment graphs', () => {
  for (let mask = 0; mask < 512; mask++) {
    const rows = [0, 1, 2].map((i) => [0, 1, 2].filter((j) => mask & (1 << (3 * i + j))));
    const table = reserve(rows, 3);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const rest = rows.filter((_, p) => p !== i).map((a) => a.filter((q) => q !== j));
        assert.equal(table.allowed(i, j), match(rest, 3).size === 2);
      }
  }
});
