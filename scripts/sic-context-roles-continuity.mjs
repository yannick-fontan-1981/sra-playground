import assert from 'node:assert/strict';
import { createDimsBackend } from '../src/games/dims/backend.ts';
import { createDim2Backend } from '../src/games/dim2/backend.ts';

export function measureAssignedDelivery(issued, continued, level, tickets) {
  const [max, minimum] = [
    [15, 3],
    [66, 34],
    [97, 61],
    [114, 80],
  ][level - 1];
  assert.ok(issued.length <= max && continued >= minimum);
  const backend = createDim2Backend();
  let state = backend.dispatch({ type: 'load', code: 'DIM2', level: 1 });
  const play = (t) => backend.dispatch({ type: 'action', actionId: Number(t.action.slice(6)), data: {} });
  for (const t of tickets.filter((t) => t.level < level)) state = play(t);
  assert.equal(state.level, level);
  const events = [];
  let previous;
  for (const [i, t] of issued.entries()) {
    assert.equal(t.resets, 0);
    assert.equal(state.levelsCompleted, level - 1);
    assert.match(t.action, /^ACTION[1-5]$/);
    const focus = t.action === 'ACTION5',
      next = play(t);
    const xs = [],
      ys = [];
    next.frame.forEach((row, y) =>
      row.forEach((v, x) => {
        if (state.frame[y][x] !== v) {
          xs.push(x);
          ys.push(y);
        }
      }),
    );
    const end = i === issued.length - 1;
    const kind = focus ? 'switch' : !xs.length ? 'obstruction' : 'translation';
    if (i === 0 && level > 1 && t.outcome?.reason === 'measure_prepared_return') {
      assert.equal(t.outcome.matched, null);
      assert.equal(kind, 'translation');
      events.push({ kind: 'prepared motion', first: 1, last: 1 });
    } else {
      assert.ok(t.outcome?.matched);
      if (t.outcome.reason === 'observed_contextual_substrate') {
        assert.equal(kind, 'translation');
        assert.ok(!end);
        events.push({ kind: 'revealed material', first: i + 1, last: i + 1 });
      } else assert.equal(t.outcome.reason, end ? 'official_boundary' : 'observed_contextual_' + kind);
    }
    if (focus) {
      assert.ok(xs.length > 0);
      events.push({ kind: 'transfer control', first: i + 1, last: i + 1 });
    }
    // A push carries the focus AND the load across three adjacent tiles.
    // The terminal board change and selection changes cannot witness it.
    const span = (v) => Math.max(...v) - Math.min(...v) + 1;
    const [width, length] = [span(xs), span(ys)].sort((a, b) => a - b);
    const push = !focus && !end && width > 0 && length > 2 * width && length <= 3 * width;
    if (t.outcome.reason === 'observed_contextual_substrate') assert.ok(push);
    if (
      push &&
      previous?.action === t.action &&
      Math.abs(Math.min(...xs) - previous.x) + Math.abs(Math.min(...ys) - previous.y) === width
    ) {
      events.push({ kind: 'consecutive load motion', first: i, last: i + 1 });
    }
    previous = push ? { action: t.action, x: Math.min(...xs), y: Math.min(...ys) } : undefined;
    state = next;
  }
  assert.ok(events.filter((t) => t.kind === 'transfer control').length >= (level === 1 ? 2 : 1));
  if (level >= 2) assert.ok(events.some((t) => t.kind === 'consecutive load motion'));
  if (level === 3) assert.ok(events.some((t) => t.kind === 'revealed material'));
  assert.equal(state.levelsCompleted, level);
  assert.equal(state.level, level + 1);
  return events;
}

// Replay the issued controls against another live palette. The verifier has
// no access to the planner, the board decoder or the level layout.
export function measureContextRoles(issued, continued, level, tickets) {
  assert.ok(level === 1 ? issued.length <= 34 && continued > 0 : issued.length <= 107 && continued >= 60);
  const backend = createDimsBackend();
  let state = backend.dispatch({ type: 'load', code: 'DIMS', level: 1 });
  for (const t of tickets.filter((t) => t.level < level))
    state = backend.dispatch({ type: 'action', actionId: +t.action.slice(6), data: {} });
  assert.equal(state.level, level);
  let switches = 0;
  const events = [];
  for (const [i, t] of issued.entries()) {
    assert.equal(t.resets, 0);
    assert.ok(t.outcome?.matched);
    assert.equal(
      t.outcome.reason,
      i === issued.length - 1
        ? 'official_boundary'
        : level > 1 && t.action === 'ACTION5'
          ? 'observed_contextual_switch'
          : 'observed_contextual_translation',
    );
    assert.match(t.action, /^ACTION[1-5]$/);
    const actionId = Number(t.action.slice(6));
    const next = backend.dispatch({ type: 'action', actionId, data: {} });
    assert.equal(state.levelsCompleted, level - 1);
    assert.notDeepEqual(next.frame, state.frame);
    if (actionId === 5) {
      switches++;
      const previous = issued[i - 1];
      if (
        t.actionIndex > 0 &&
        previous?.action === t.action &&
        previous.decisionRevision === t.decisionRevision
      )
        events.push({ kind: 'continued control cycle', first: i, last: i + 1 });
    }
    state = next;
  }
  assert.ok(switches >= 1);
  if (level === 2) assert.ok(events.length >= 4);
  assert.equal(state.levelsCompleted, level);
  assert.equal(state.level, level + 1);
  return [
    { kind: 'verified contextual relay', first: 0, last: issued.length - 1, switches, continued },
    ...events,
  ];
}
