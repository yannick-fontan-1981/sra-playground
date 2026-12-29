import assert from 'node:assert/strict';
import test from 'node:test';
import { finish } from '../src/gsa/search-coordinator.ts';
import { featureCells } from '../src/gsa/feature-cells.ts';
import { relayPortfolio } from '../src/gsa/relay-portfolio.ts';
import { relayTransport, circularTransport } from '../src/sic/relay-transport.ts';
import { closedBranches } from '../src/gsa/closed-branches.ts';
import { board } from '../src/games/pico/board.ts';
import { evacuationPlan, packingTrial, pairSideProof } from '../src/gsa/packing-trial.ts';
import { transportGraph } from '../src/gsa/push-portfolio.ts';

test('Global and weighted local queues share tickets across cells', () => {
  const cells = featureCells();
  cells.push('delayed', 3, 'a', 1);
  cells.push('advisor', 4, 'a', 0);
  cells.push('leader', 1, 'b', 1);
  cells.push('alternate', 6, 'b', 2);
  assert.deepEqual(
    Array.from({ length: 5 }, () => cells.pop()),
    ['leader', 'advisor', 'delayed', 'alternate', undefined],
  );
});

test('Macro pulls can reach a separated base before the single-step budget', () => {
  const b = board('############\n#@ $     . #\n# ##########\n#  $     . #\n############');
  const options = { weighted: true, connectivity: true, explorer: true, pullFreeze: true };
  const plan = evacuationPlan(b, b.start, 8, options);
  assert.ok(plan.complete);
  assert.deepEqual([...plan.order].sort(), [...b.goals].sort());
  assert.equal(evacuationPlan(b, b.start, 8, { ...options, macro: false }).complete, false);
});

test('Closed cycles propagate to multiple parents but partial cycles retain exits', () => {
  const graph = { root: ['a', 'b', 'goal'], a: ['c'], b: ['c'], c: ['a'], goal: [] };
  const proof = closedBranches({ key: String, terminal: (s) => s === 'goal', next: (s) => graph[s] });
  assert.equal(proof.blocked('a', 1), false);
  assert.equal(proof.known('a'), false);
  assert.equal(proof.blocked('root', 5), false);
  for (const k of ['a', 'b', 'c']) assert.ok(proof.known(k));
  assert.equal(proof.known('goal'), false);
});

test('Touching loads lock in a one-way passage but can separate in an open room', () => {
  const blocked = board('#########\n#@ $$ ..#\n#########');
  const open = board('#########\n#@    ..#\n#  $$   #\n#       #\n#########');
  assert.ok(pairSideProof(blocked)(blocked.start));
  assert.equal(pairSideProof(open)(open.start), false);
});

test('Circular play explicitly requires leaving and recovering a complete position', () => {
  const b = board('#######\n#     #\n# @*  #\n#     #\n#######');
  const result = circularTransport(b, b.start, 5000, 8 * 1024 * 1024);
  let moved = false,
    s = b.start;
  for (const id of result.moves) {
    s = b.step(s, id);
    moved ||= !b.solved(s);
  }
  assert.ok(moved && b.solved(s));
});

test('Evacuation uses each loading site once and only real pushes reach the returned plan', () => {
  const b = board('############\n#@ $     . #\n# ##########\n#  $     . #\n############');
  const order = evacuationPlan(b, b.start, 100);
  assert.ok(order.complete);
  assert.deepEqual([...order.order].sort(), [...b.goals].sort());
  assert.equal(evacuationPlan(b, b.start, 1).complete, false);
  const result = finish(packingTrial(b)(b.start, undefined, 5000, { bytes: 16 * 1024 * 1024, mail: [] }));
  assert.equal(result.status, 'solved');
  const graph = transportGraph(b);
  let state = b.start;
  for (const a of result.actions) {
    const edge = [...graph.edges(state, false)].find(([p]) => p.from === a.from && p.delta === a.delta);
    assert.ok(edge);
    state = edge[1];
    assert.equal(state.boxes.length, b.start.boxes.length);
  }
  assert.ok(b.solved(state));
});

for (const reverse of [false, true])
  test('A relay trial keeps a verified ' + (reverse ? 'suffix' : 'prefix'), () => {
    const model = {
      key: String,
      restore: Number,
      solved: (s) => s === 6,
      apply: (s, a) => (s === a ? s + 1 : undefined),
    };
    const calls = [];
    function* run(from, to, limit) {
      calls.push([from, to, limit]);
      if (calls.length === 1) {
        yield {
          stored: 24,
          request: 48,
          expanded: 1,
          witnesses: [
            { reverse, key: '3', actions: [9] },
            { reverse, key: '3', actions: reverse ? [3, 4, 5] : [0, 1, 2] },
          ],
        };
        return { status: 'budget', expanded: 2 };
      }
      if (limit < 3) return { status: 'budget', expanded: limit };
      return { status: 'solved', expanded: 3, actions: reverse ? [0, 1, 2] : [3, 4, 5] };
    }
    const result = finish(relayPortfolio(model, 0, [run], { limit: 16, bytes: 128, slice: 2 }));
    assert.deepEqual(result, { status: 'solved', actions: [0, 1, 2, 3, 4, 5], expanded: 7 });
    assert.deepEqual(
      calls.slice(1),
      [2, 4].map((n) => [reverse ? 0 : 3, reverse ? 3 : undefined, n]),
    );
  });

test('Alternating engines retain progress and never exceed the shared reservation', () => {
  const log = [];
  const run = (id) =>
    function* (_start, _end, limit, lease) {
      for (let i = 1; i <= limit; i++) {
        assert.ok(lease.bytes >= 32);
        log.push(id);
        yield { expanded: i, stored: 32, request: 64, witnesses: [] };
      }
      return { status: 'budget', expanded: limit };
    };
  const search = relayPortfolio({ key: String, solved: () => false }, 0, [run(0), run(1)], {
    limit: 12,
    bytes: 80,
    slice: 1,
    relayShare: 0,
  });
  for (let step = search.next(); ; step = search.next()) {
    if (step.done) {
      assert.deepEqual(step.value, { status: 'budget', expanded: 12 });
      break;
    }
    assert.ok(step.value.stored <= 80);
  }
  assert.deepEqual(log, [0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1, 1]);
});

test('The transport adapter reconstructs real walks after a join', () => {
  const b = board('#########\n#   .   #\n#  $  $ #\n# @   . #\n#       #\n#########');
  const plan = relayTransport(b, b.start, 500, 4 * 1024 * 1024);
  assert.equal(plan.strategy, 'relay');
  assert.ok(b.solved(plan.moves.reduce((s, id) => b.step(s, id), b.start)));
});
