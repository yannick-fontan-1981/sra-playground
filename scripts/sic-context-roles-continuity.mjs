import assert from 'node:assert/strict';
import { createDimsBackend } from '../src/games/dims/backend.ts';
import { createDim2Backend } from '../src/games/dim2/backend.ts';

export function measureAssignedDelivery(issued, continued) {
  assert.ok(issued.length <= 15 && continued >= 3);
  const backend = createDim2Backend();
  let state = backend.dispatch({ type: 'load', code: 'DIM2', level: 1 });
  const events = [];
  for (const [i, t] of issued.entries()) {
    assert.equal(t.resets, 0);
    assert.equal(state.levelsCompleted, 0);
    assert.ok(t.outcome?.matched);
    assert.match(t.action, /^ACTION[1-5]$/);
    const actionId = Number(t.action.slice(6));
    const next = backend.dispatch({ type: 'action', actionId, data: {} });
    const equal = next.frame.every((row, y) => row.every((value, x) => state.frame[y][x] === value));
    const kind = actionId === 5 ? 'switch' : equal ? 'obstruction' : 'translation';
    assert.equal(
      t.outcome.reason,
      i === issued.length - 1 ? 'official_boundary' : 'observed_contextual_' + kind,
    );
    if (actionId === 5) {
      assert.ok(!equal);
      events.push({ kind: 'transfer control', first: i + 1, last: i + 1 });
    }
    state = next;
  }
  assert.ok(events.length >= 2);
  assert.equal(state.levelsCompleted, 1);
  assert.equal(state.level, 2);
  return events;
}

// Replay the issued controls against another live palette. The verifier has
// no access to the planner, the board decoder or the level layout.
export function measureContextRoles(issued, continued) {
  assert.ok(issued.length <= 34 && continued > 0);
  const backend = createDimsBackend();
  let state = backend.dispatch({ type: 'load', code: 'DIMS', level: 1 });
  let switches = 0;
  for (const [i, t] of issued.entries()) {
    assert.equal(t.resets, 0);
    assert.ok(t.outcome?.matched);
    assert.equal(
      t.outcome.reason,
      i === issued.length - 1 ? 'official_boundary' : 'observed_contextual_translation',
    );
    assert.match(t.action, /^ACTION[1-5]$/);
    const actionId = Number(t.action.slice(6));
    const next = backend.dispatch({ type: 'action', actionId, data: {} });
    assert.equal(state.levelsCompleted, 0);
    assert.notDeepEqual(next.frame, state.frame);
    if (actionId === 5) switches++;
    state = next;
  }
  assert.ok(switches >= 1);
  assert.equal(state.levelsCompleted, 1);
  assert.equal(state.level, 2);
  return [{ kind: 'verified contextual relay', first: 0, last: issued.length - 1, switches, continued }];
}
