import test from 'node:test';
import assert from 'node:assert/strict';
import { schedule } from '../src/gsa/schedule-lab.mjs';

// Two disjoint tracks. The moving subject visits a switch once in each
// direction. Moving straight through is too early, so a detour is needed.
function crossing(a, b) {
  const edges = new Map();
  function connect(u, v, d1, d2) {
    for (const [from, to, d] of [
      [u, v, d1],
      [v, u, d2],
    ]) {
      if (!edges.has(from)) edges.set(from, []);
      edges.get(from).push({ v: to, d });
    }
  }
  connect('start', 'side', a, b);
  connect('side', 'gate', a, b);
  connect('gate', 'goal', a, b);
  connect('peer', 'next', b, a);
  connect('next', 'trigger', b, a);
  connect('trigger', 'end', b, a);
  return {
    edges,
    actions: new Map([
      ['trigger', { touch: true }],
      ['gate', { requires: 'trigger' }],
    ]),
    origin: 'start',
    other: 'peer',
    latches: ['trigger'],
    targets: ['goal'],
    holds: [],
  };
}
test('A timed crossing uses a detour, and the passage may close again', () => {
  for (const [a, b] of [
    [3, 4],
    [1, 2],
  ]) {
    const m = crossing(a, b),
      p = schedule(m, 5);
    assert.deepEqual(
      p.map((t) => t.d),
      [a, b, a, a, a],
    );
    assert.deepEqual(
      p.map((t) => t.bits),
      [0, 1, 1, 0, 0],
    );
    assert.equal(schedule(m, 4), undefined);
    m.actions.set('gate', { requires: 'absent' });
    assert.equal(schedule(m, 40), undefined);
  }
});
test('The choice to record an auxiliary path has its own cost and a playback delay', () => {
  const m = crossing(1, 2);
  m.latches = [];
  m.actions = new Map([
    ['gate', { requires: 'side' }],
    ['side', { operate: true }],
  ]);
  m.holds = ['side'];
  m.edges.set('side', [{ d: 2, v: 'start' }]);
  m.edges.set('start', [
    { d: 1, v: 'side' },
    { d: 4, v: 'mid' },
  ]);
  m.edges.set('mid', [{ d: 4, v: 'gate' }]);
  m.edges.set('gate', [{ d: 4, v: 'goal' }]);
  const p = schedule(m, 5);
  assert.deepEqual(
    p.map((t) => t.d),
    [1, 5, 4, 4, 4],
  );
  assert.deepEqual(p[2].echoes, ['side']);
  assert.equal(schedule(m, 4), undefined);
  assert.equal(schedule(m, 10, false), undefined);
});
