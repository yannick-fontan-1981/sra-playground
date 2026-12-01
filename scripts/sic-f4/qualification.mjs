/** Evaluator-only exhaustive checks on original synthetic maps. No SIC policy imports. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const same = (a, b) => a?.x === b?.x && a?.y === b?.y;
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const coordinate = (fixture, p) => p && ({
  x: p.x + Math.floor((20 - fixture.spec.rows[0].length) / 2),
  y: p.y + Math.floor((20 - fixture.spec.rows.length) / 2),
});
const eventNames = ['access_prepared', 'access_consumed', 'cargo_transmitted', 'two_arrivals'];

export function f4TransitionEvents(core, fixture, model, before, detail) {
  const source = fixture.meta.order === 'hold_cross_release' ? 'hold' : 'source';
  const access = coordinate(fixture, fixture.meta.accessGate);
  const finalPlate = coordinate(fixture, fixture.meta.finalPlate);
  const stateEvents = state => {
    const events = [];
    if (core.circuitPressed(model, state, source)) events.push('access_prepared');
    if (state.heroes.some(hero => hero.kind === fixture.meta.accessConsumer && same(hero.at, access))) events.push('access_consumed');
    if (finalPlate && state.stones.some(at => same(at, finalPlate))) events.push('cargo_transmitted');
    if (state.complete) events.push('two_arrivals');
    return events;
  };
  const batches = [{ phase: -1, events: stateEvents(before) }];
  for (const [phase, part] of detail.phases.entries()) {
    const events = new Set([...stateEvents(part.before), ...stateEvents(part.after)]);
    if (part.moves.some(move => move.actor === fixture.meta.accessConsumer
      && (same(move.from, access) || same(move.to, access)))) events.add('access_consumed');
    batches.push({ phase, events: [...events] });
  }
  batches.push({ phase: detail.phases.length, events: stateEvents(detail.state) });
  return batches;
}

export function searchF4Course(core, fixture, {
  stateCap = 250000, forbid = null, reverseOrder = null,
} = {}) {
  const model = core.compileLevel(fixture.spec);
  const initial = core.initialState(model);
  assert.equal(initial.mirrors.length, 0, 'This quotient is only qualified for mirror-free worlds');
  assert.equal(initial.monsters.length, 0, 'No autonomous monster transition is quotiented');
  const stateKey = state => [state.heroes.map(hero => [hero.kind, hero.at.x, hero.at.y, !!hero.dead]),
    state.active, state.stones, state.supports, state.gateClosed, state.platformActive, state.dead, state.complete];
  const key = item => JSON.stringify([stateKey(item.state), item.mask, item.reversed]);
  const queue = [{ state: initial, mask: 0, reversed: false, parent: -1, action: null, depth: 0 }];
  const seen = new Set([key(queue[0])]);
  let cursor = 0, transitions = 0, removedTransitions = 0;
  const bit = name => 1 << eventNames.indexOf(name);
  const recover = at => {
    const actions = [];
    for (let i = at; queue[i].parent !== -1; i = queue[i].parent) actions.push(queue[i].action);
    return actions.reverse();
  };
  while (cursor < queue.length) {
    const at = cursor++, node = queue[at];
    if (node.state.complete && (!reverseOrder || node.reversed)) return {
      won: true, exhausted: false, states: seen.size, transitions, removedTransitions,
      witnessOperations: node.depth, witness: recover(at), forbid, reverseOrder,
    };
    if (node.state.dead || node.state.complete) continue;
    const actions = [1, 2, 3, 4, 5].map(id => ({ id }));
    for (const hero of node.state.heroes) {
      const pixel = core.cellToPixel(hero.at);
      actions.push({ id: 6, data: { x: pixel.x + 1, y: pixel.y + 1 } });
    }
    for (const action of actions) {
      const detail = core.stepDetailed(model, node.state, action.id, action.data);
      transitions++;
      const batches = f4TransitionEvents(core, fixture, model, node.state, detail);
      if (forbid && batches.some(batch => batch.events.includes(forbid))) { removedTransitions++; continue; }
      let mask = node.mask, reversed = node.reversed;
      for (const batch of batches) {
        const bits = batch.events.reduce((sum, name) => sum | bit(name), 0);
        if (reverseOrder && !(mask & bit(reverseOrder.before))
          && (bits & bit(reverseOrder.after)) && !(bits & bit(reverseOrder.before))) reversed = true;
        mask |= bits;
      }
      const next = { state: detail.state, mask, reversed, parent: at, action, depth: node.depth + 1 };
      const stamp = key(next);
      if (seen.has(stamp)) continue;
      if (seen.size >= stateCap) return { won: false, exhausted: false, reason: 'state_cap',
        states: seen.size, transitions, removedTransitions, forbid, reverseOrder };
      seen.add(stamp); queue.push(next);
    }
  }
  return { won: false, exhausted: true, states: seen.size, transitions, removedTransitions,
    forbid, reverseOrder, reachableStatesSha256: digest([...seen].sort()),
    quotient: 'facing_and_failed_only_in_mirror_free_monster_free_untimed_world',
    recoveryClosure: 'Undo returns to an earlier reachable state and reset to the initial state; they cannot add a forward-unreachable state from the initial world.' };
}

export function physicalMapIdentity(fixture) {
  const { id, title, ...physical } = fixture.spec;
  return digest(physical);
}
