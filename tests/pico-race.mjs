import test from 'node:test';
import assert from 'node:assert/strict';
import { hubRace } from '../src/gsa/hub-race.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
import { board } from '../src/games/pico/board.ts';
import { relayTransport } from '../src/sic/relay-transport.ts';

const model = {
  key: String,
  restore: Number,
  apply: (n, d) => (d > 0 ? n + d : undefined),
  solved: (n) => n === 20,
  measure: (goal) => (n) => ({ remaining: Math.abs(goal - n), distance: Math.abs(goal - n) }),
  stratum: String,
};
const mark = (expanded, ...witnesses) => ({ expanded, stored: 8, request: 8, witnesses });
const suffix = (n) => ({ reverse: true, key: String(n), actions: [20 - n] });
function* discover() {
  yield mark(1, suffix(15), suffix(12), { ...suffix(9), actions: [0] });
  return { status: 'budget', expanded: 2 };
}
test('Race rejects a false join and tries a fresh stratum before retrying a failed one', () => {
  const targets = [];
  function* toward(from, to) {
    targets.push(to);
    return { status: 'solved', actions: [to === 15 ? 3 : to], expanded: 1 };
  }
  const r = finish(hubRace(model, 0, discover, toward, { limit: 12, bytes: 100, unit: 2 }));
  assert.deepEqual(targets, [15, 12]);
  assert.deepEqual(r, { status: 'solved', actions: [12, 8], expanded: 4 });
});
test('Late progress extends a retry, a stalled retry yields, and branches share a fixed ceiling', () => {
  for (const progress of [false, true]) {
    const history = new Map([['15', { attempts: 1, spent: 1, best: 0, next: 4 }]]);
    function* source() {
      yield mark(1, suffix(15));
      return { status: 'budget', expanded: 1 };
    }
    const budgets = [];
    function* trial(from, to, cap, lease) {
      budgets.push(cap);
      assert.ok(lease.bytes <= 100);
      for (let i = 1; i <= cap; i++) {
        if (i === 6 && progress) return { status: 'solved', actions: [15], expanded: 6 };
        yield mark(i, ...(progress && i === 3 ? [{ reverse: false, key: '4', actions: [4] }] : []));
      }
      return { status: 'budget', expanded: cap };
    }
    const steps = hubRace(model, 0, source, trial, { limit: 25, bytes: 100, history, unit: 4 });
    let point;
    do {
      point = steps.next();
      assert.ok(point.value.expanded <= 25);
      if (!point.done) assert.ok(point.value.stored <= 100);
    } while (!point.done);
    assert.equal(point.value.status, progress ? 'solved' : 'budget');
    assert.equal(point.value.expanded, progress ? 7 : 25);
    assert.equal(budgets[0], 16);
    assert.equal(budgets.length === 1, progress);
  }
});
test('Transport hub trials return executable primitive commands', () => {
  const b = board('############\n#@ $     . #\n# ##########\n#  $     . #\n############');
  const r = relayTransport(b, b.start, 5000, 8 * 1024 * 1024, true);
  assert.equal(r.strategy, 'hub-race');
  assert.ok(r.expanded <= 5000 && b.solved(r.moves.reduce((s, a) => b.step(s, a), b.start)));
});
