import assert from 'node:assert/strict';
import { createDimsBackend } from '../src/games/dims/backend.ts';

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
    assert.equal(t.outcome.reason, i === issued.length - 1 ? 'official_boundary' : 'observed_contextual_translation');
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
