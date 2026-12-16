// Independent physical replay of the issued native tickets. Never imported by SIC.
import assert from 'node:assert/strict';
import { compileLevel, initialState, stepDetailed } from '../experiments/sinking-star-ss17/src/core.ts';
import { SS17_LEVELS } from '../experiments/sinking-star-ss17/src/levels.ts';

export function measureSharedCrossing(issued, continued) {
  const world = compileLevel(SS17_LEVELS[0]);
  let state = initialState(world);
  const same = (p, q) => p.x === q.x && p.y === q.y;
  const on = (bodies, site) => bodies.some((p) => same(p, site));
  const events = [];
  const mark = (kind, i) => events.push({ kind, first: i + 1, last: i + 1 });
  assert.ok(issued.length <= 201 && issued.every((t) => !t.resets), 'SS17 lost the first-level budget');
  assert.ok(201 * continued >= 157 * issued.length, 'SS17 lost continuous preparation');
  let held,
    gate,
    handover = false,
    stacked = false;
  for (const [i, t] of issued.entries()) {
    const next = stepDetailed(world, state, Number(t.action.slice(6)), t.data).state;
    if (t.outcome?.matched === false) assert.ok(t.sealed, 'Unsealed refutation');
    if (gate === undefined) {
      const index = state.gateClosed.findIndex((closed, k) => closed && !next.gateClosed[k]);
      if (index >= 0) {
        held = world.buttons.find(
          (p) => next.heroes.some((h) => same(p, h.at)) && !state.heroes.some((h) => same(p, h.at)),
        );
        assert.ok(held, 'Opening lacks the new observed contact');
        gate = index;
        mark('open under joint pressure', i);
      }
    }
    if (held) {
      assert.ok(!next.gateClosed[gate], 'Lost the opening');
      if (!handover && on(next.stones, held) && state.heroes.some((h) => same(held, h.at))) {
        handover = true;
        mark('replace actor by load', i);
      }
    }
    if (next.supports.length > state.supports.length) mark('create footing', i);
    if (!stacked && next.stones.some((p) => on(next.supports, p))) {
      stacked = true;
      mark('load on footing', i);
    }
    state = next;
  }
  assert.ok(
    handover && stacked && state.supports.length >= 3 && state.complete,
    'Incomplete physical crossing',
  );
  return events;
}
