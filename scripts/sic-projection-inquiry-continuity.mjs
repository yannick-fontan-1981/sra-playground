// Physical verification only. The controller never imports this module.
import assert from 'node:assert/strict';
import { compileLevel, initialState, stepDetailed } from '../experiments/sinking-star-ss12/src/core.ts';
import { SS12_LEVELS } from '../experiments/sinking-star-ss12/src/levels.ts';

const same = (p, q) => p.x === q.x && p.y === q.y;

export function measureProjectionInquiry(issued, continued) {
  const world = compileLevel(SS12_LEVELS[0]);
  let state = initialState(world);
  const moved = new Set(),
    events = [];
  const mark = (kind, index) => events.push({ kind, first: index + 1, last: index + 1 });
  let overlap = false,
    shifted = false;
  assert.ok(issued.length <= 77 && issued.every((t) => !t.resets), 'SS12 lost its first-level budget');
  assert.ok(77 * continued >= 50 * issued.length, 'SS12 lost its executed preparation');
  for (const [index, t] of issued.entries()) {
    const step = stepDetailed(world, state, Number(t.action.slice(6)), t.data);
    if (t.outcome?.matched === false) assert.ok(t.sealed, 'SS12 continued a refuted prediction');
    if (!overlap && step.state.stones.some((p) => step.state.supports.some((q) => same(p, q)))) {
      overlap = true;
      mark('load on support', index);
    }
    for (const phase of step.phases) {
      if (phase.kind === 'push' && phase.moves.some((m) => m.actor === 'mirror')) {
        shifted = true;
        mark('move reflector', index);
      }
      if (phase.kind !== 'reflect') continue;
      for (const move of phase.moves.filter((m) => m.actor === 'hero')) {
        const actor = state.heroes.findIndex((h) => same(h.at, move.from));
        assert.ok(
          actor >= 0 && t.outcome?.matched && same(step.state.heroes[actor].at, move.to),
          'SS12 missing confirmed transport',
        );
        moved.add(actor);
        mark('transfer actor ' + actor, index);
      }
    }
    state = step.state;
  }
  assert.ok(overlap && shifted, 'SS12 must retain the stacked load and the mobile reflector');
  assert.equal(moved.size, state.heroes.length, 'SS12 must transfer each controlled actor');
  assert.ok(state.complete, 'SS12 physical result does not match the level credit');
  return events;
}
