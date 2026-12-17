import assert from 'node:assert/strict';
import { createDimsBackend } from '../src/games/dims/backend.ts';
import { createDim3Backend } from '../src/games/dim3/backend.ts';
import { createDim2Backend } from '../src/games/dim2/backend.ts';

function motionWitness(issued, events) {
  let previous;
  return (state, next, i) => {
    const t = issued[i],
      focus = t.action === 'ACTION5';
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
    // A push carries the focus AND the load across three adjacent tiles.
    // The terminal board change and selection changes cannot witness it.
    const span = (v) => Math.max(...v) - Math.min(...v) + 1;
    const [width, length] = [span(xs), span(ys)].sort((a, b) => a - b);
    const push = !focus && !end && width > 0 && length > 2 * width && length <= 3 * width;
    if (t.outcome.reason === 'observed_contextual_substrate') assert.ok(push);
    if (
      push &&
      previous?.action === t.action &&
      previous.width === width &&
      previous.horizontal === (span(xs) === length) &&
      (previous.horizontal
        ? Math.abs(Math.min(...xs) - previous.x) === width && Math.min(...ys) === previous.y
        : Math.abs(Math.min(...ys) - previous.y) === width && Math.min(...xs) === previous.x)
    ) {
      const continuous = t.actionIndex > 0 && t.decisionRevision === issued[i - 1].decisionRevision;
      events.push({ kind: 'consecutive load motion', first: i, last: i + 1, continuous });
    }
    previous = push
      ? { action: t.action, x: Math.min(...xs), y: Math.min(...ys), width, horizontal: span(xs) === length }
      : undefined;
    return !!xs.length;
  };
}

// Check co-location from the three public images, independently of the
// planner and its layer map. The surrounding token must reappear intact.
function sharedCell(before, middle, after) {
  const axes = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (let y = 2; y < middle.length - 2; y++)
    for (let x = 2; x < middle[y].length - 2; x++) {
      const carrier = before[y][x],
        rider = middle[y][x + 1],
        focus = middle[y][x];
      if (new Set([carrier, rider, focus]).size !== 3 || after[y][x] !== carrier) continue;
      if (
        !axes.every(
          ([dx, dy]) =>
            before[y + dy][x + dx] === carrier &&
            middle[y + dy][x + dx] === rider &&
            after[y + dy][x + dx] === carrier &&
            middle[y + 2 * dy][x + 2 * dx] === carrier,
        )
      )
        continue;
      const touches = (rows) =>
        axes.some(
          ([dx, dy]) => rows[y + 5 * dy]?.[x + 5 * dx] === focus && rows[y + 4 * dy]?.[x + 4 * dx] === rider,
        );
      if (touches(before) && touches(after)) return true;
    }
  return false;
}

export function measureLivingSupport(issued, continued, level, tickets) {
  const [max, minimum, supports, linked, pushes] = [
    [15, 2, 2, 1, 0],
    [44, 16, 5, 4, 0],
    [50, 37, 4, 4, 4],
  ][level - 1];
  assert.ok(issued.length <= max && continued >= minimum, 'DIM3 L' + level + ' lost executed continuity');
  const backend = createDim3Backend();
  let state = backend.dispatch({ type: 'load', code: 'DIM3', level: 1 });
  const play = (t) => backend.dispatch({ type: 'action', actionId: Number(t.action.slice(6)), data: {} });
  for (const t of tickets.filter((t) => t.level < level)) state = play(t);
  assert.equal(state.level, level);
  const events = [],
    frames = [state.frame],
    witness = motionWitness(issued, events);
  for (const [i, t] of issued.entries()) {
    assert.equal(t.resets, 0);
    assert.equal(state.levelsCompleted, level - 1);
    assert.match(t.action, /^ACTION[1-5]$/);
    assert.ok(t.outcome?.matched);
    const next = play(t);
    const changed = witness(state, next, i);
    const kind = t.action === 'ACTION5' ? 'switch' : changed ? 'translation' : 'obstruction';
    assert.equal(
      t.outcome.reason,
      i === issued.length - 1 ? 'official_boundary' : 'observed_contextual_' + kind,
    );
    frames.push(next.frame);
    if (i > 0 && sharedCell(frames[i - 1], frames[i], frames[i + 1]))
      events.push({ kind: 'shared support', first: i, last: i + 1, continuous: t.actionIndex > 0 });
    state = next;
  }
  assert.equal(state.levelsCompleted, level);
  assert.equal(state.level, level + 1);
  const crossings = events.filter((e) => e.kind === 'shared support');
  assert.ok(crossings.length >= supports && crossings.filter((e) => e.continuous).length >= linked);
  assert.ok(events.filter((e) => e.kind === 'consecutive load motion' && e.continuous).length >= pushes);
  return events;
}

export function measureAssignedDelivery(issued, continued, level, tickets) {
  // C15 from L1. L4 formerly required 80/114 continued commands. Its
  // shorter route now requires 75/88 and 19 physically linked pushes.
  const [max, minimum, pairs] = [
    [15, 3, 0],
    [66, 56, 16],
    [89, 75, 13],
    [88, 75, 19],
    [63, 52, 9],
    [75, 59, 6],
    [91, 72, 6],
    [118, 86, 11],
  ][level - 1];
  assert.ok(issued.length <= max && continued >= minimum, 'DIM2 L' + level + ' lost executed continuity');
  const events = replayAssignedDelivery(issued, level, tickets);
  assert.ok(events.filter((e) => e.continuous).length >= pairs, 'DIM2 L' + level + ' lost linked pushes');
  return events;
}

export function replayAssignedDelivery(issued, level, tickets) {
  const backend = createDim2Backend();
  let state = backend.dispatch({ type: 'load', code: 'DIM2', level: 1 });
  const play = (t) => backend.dispatch({ type: 'action', actionId: Number(t.action.slice(6)), data: {} });
  for (const t of tickets.filter((t) => t.level < level)) state = play(t);
  assert.equal(state.level, level);
  const events = [];
  const witness = motionWitness(issued, events);
  for (const [i, t] of issued.entries()) {
    assert.equal(t.resets, 0);
    assert.equal(state.levelsCompleted, level - 1);
    assert.match(t.action, /^ACTION[1-5]$/);
    const focus = t.action === 'ACTION5',
      next = play(t);
    const changed = witness(state, next, i);
    const end = i === issued.length - 1;
    const kind = focus ? 'switch' : !changed ? 'obstruction' : 'translation';
    if (i === 0 && level > 1 && t.outcome?.reason === 'measure_prepared_return') {
      assert.equal(t.outcome.matched, null);
      assert.equal(kind, 'translation');
      events.push({ kind: 'prepared motion', first: 1, last: 1 });
    } else {
      assert.ok(t.outcome?.matched);
      if (t.outcome.reason === 'observed_contextual_substrate') {
        assert.equal(kind, 'translation');
        assert.ok(!end);
        assert.equal(t.sealed, t.actionIndex + 1, 'The prefix must end at a substrate revision');
        events.push({ kind: 'revealed material', first: i + 1, last: i + 1 });
      } else assert.equal(t.outcome.reason, end ? 'official_boundary' : 'observed_contextual_' + kind);
    }
    if (focus) {
      assert.ok(changed);
      events.push({ kind: 'transfer control', first: i + 1, last: i + 1 });
    }
    state = next;
  }
  assert.ok(events.filter((t) => t.kind === 'transfer control').length >= (level === 1 ? 2 : 1));
  if (level >= 2) assert.ok(events.some((t) => t.kind === 'consecutive load motion'));
  if (level === 3) assert.ok(events.some((t) => t.kind === 'revealed material'));
  assert.equal(state.levelsCompleted, level);
  if (level === state.levelCount) {
    assert.equal(state.level, level);
    assert.equal(state.state, 'WIN');
  } else assert.equal(state.level, level + 1);
  return events;
}

// Replay the issued controls against another live palette. The verifier has
// no access to the planner, the board decoder or the level layout.
export function measureContextRoles(issued, continued, level, tickets) {
  const [max, minimum, cycles, pairs] = [
    [34, 23, 0, 0],
    [107, 81, 4, 20],
    [171, 142, 1, 28],
    [198, 146, 27, 21],
    [123, 104, 0, 25],
    [325, 265, 27, 63],
    [169, 143, 1, 10],
  ][level - 1];
  assert.ok(issued.length <= max && continued >= minimum, 'DIMS L' + level + ' lost continuity');
  const backend = createDimsBackend();
  let state = backend.dispatch({ type: 'load', code: 'DIMS', level: 1 });
  for (const t of tickets.filter((t) => t.level < level))
    state = backend.dispatch({ type: 'action', actionId: +t.action.slice(6), data: {} });
  assert.equal(state.level, level);
  let switches = 0;
  const events = [];
  const witness = motionWitness(issued, events);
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
    assert.ok(witness(state, next, i));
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
  assert.ok(events.filter((e) => e.continuous).length >= pairs, 'DIMS L' + level + ' lost linked pushes');
  assert.ok(events.filter((e) => e.kind === 'continued control cycle').length >= cycles);
  assert.equal(state.levelsCompleted, level);
  assert.equal(state.level, level + 1);
  return [
    { kind: 'verified contextual relay', first: 0, last: issued.length - 1, switches, continued },
    ...events,
  ];
}
