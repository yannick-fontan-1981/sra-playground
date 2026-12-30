import assert from 'node:assert/strict';
import test from 'node:test';
import { finish } from '../src/gsa/search-coordinator.ts';
import { featureCells } from '../src/gsa/feature-cells.ts';
import { relayPortfolio } from '../src/gsa/relay-portfolio.ts';
import { relayTransport, circularTransport } from '../src/sic/relay-transport.ts';
import { closedBranches } from '../src/gsa/closed-branches.ts';
import { board } from '../src/games/pico/board.ts';
import { evacuationPlan, packingTrial, packingStream, pairSideProof } from '../src/gsa/packing-trial.ts';
import { planStream } from '../src/gsa/plan-stream.ts';
import { packingGuidance } from '../src/gsa/packing-guidance.ts';
import { routeDependencies } from '../src/gsa/route-dependencies.ts';
import { assignmentFamily } from '../src/gsa/assignment-family.ts';
import { componentCuts } from '../src/gsa/component-cuts.ts';
import { minimumAssignment } from '../src/sic/minimum-assignment.ts';
import { transportGraph } from '../src/gsa/push-portfolio.ts';

test('A weighted base search retains its frontier and receives the last four fifths', () => {
  const order = [],
    caps = [];
  const run = (id) =>
    function* (start, target, cap) {
      caps.push(cap);
      for (let i = 1; i <= cap; i++) {
        order.push(id);
        yield { expanded: i, stored: 1, request: 1, witnesses: [] };
      }
      return { status: 'budget', expanded: cap };
    };
  const search = (weights) =>
    finish(
      relayPortfolio({ key: String, solved: () => false }, 0, [run(0), run(1)], {
        limit: 11,
        bytes: 128,
        weights,
        slice: 1,
        relayShare: 0,
      }),
    );
  assert.equal(search([1, 4]).expanded, 11);
  assert.deepEqual(caps, [3, 8]);
  assert.deepEqual(order, [0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1]);
  for (const w of [[1], [0, 4], [1, -1], [1, 1.5]]) assert.throws(() => search(w), RangeError);
});

test('Different irreversible commitments get a first try, unreachable suffixes never run', () => {
  const calls = [];
  const model = {
    key: String,
    restore: Number,
    solved: (n) => n === 20,
    apply: (n, a) => n + a,
    canReach: (n) => n !== 15,
    group: (n) => (n < 3 ? 'low' : 'high'),
  };
  function* run(from, to) {
    calls.push([from, to]);
    if (calls.length === 1)
      yield {
        stored: 1,
        request: 1,
        expanded: 1,
        witnesses: [
          ...[3, 1, 2].map((n) => ({ key: String(n), actions: [n], reverse: false })),
          ...[12, 15].map((n) => ({ key: String(n), actions: [20 - n], reverse: true })),
        ],
      };
    return { status: 'budget', expanded: 1 };
  }
  const r = finish(relayPortfolio(model, 0, [run], { limit: 7, bytes: 100, slice: 1, freshFirst: true }));
  assert.equal(r.status, 'budget');
  assert.deepEqual(calls.slice(1, 5), [
    [2, undefined],
    [3, undefined],
    [1, undefined],
    [0, 12],
  ]);
  assert.equal(calls.filter(([_, to]) => to !== undefined).length, 1);
});

test('A stream builds sources in slices, deduplicates plans and prefers new credit', () => {
  const sequence = [];
  const run = planStream(
    ['a', 'b', 'b'].map(
      (plan) =>
        function* () {
          yield 1;
          return { plan, expanded: 1 };
        },
    ),
    {
      signature: String,
      slice: 1,
      credit: (w) => Number(w.key === 'b'),
      trial: (p) =>
        function* (from, target, cap, memory) {
          assert.equal(cap, 9);
          assert.equal(memory.bytes, 100);
          sequence.push(p);
          yield {
            stored: 10,
            request: 12,
            expanded: 2,
            witnesses: [{ key: p, actions: [1], reverse: false }],
          };
          sequence.push(p);
          return { status: 'budget', expanded: 3 };
        },
    },
  );
  const result = finish(run(0, undefined, 30, { bytes: 300, mail: [] }));
  assert.deepEqual(sequence, ['a', 'b', 'b', 'a']);
  assert.deepEqual(result, { status: 'budget', expanded: 9 });
});

test('Streamed orders solve a transport problem through concrete pushes', () => {
  const b = board('############\n#@ $     . #\n# ##########\n#  $     . #\n############');
  const result = finish(packingStream(b)(b.start, undefined, 6000, { bytes: 24 * 1024 * 1024, mail: [] }));
  assert.equal(result.status, 'solved');
  assert.ok(result.expanded <= 6000);
  const graph = transportGraph(b);
  let state = b.start;
  for (const step of result.actions)
    state = [...graph.edges(state, false)].find(([a]) => a.from === step.from && a.delta === step.delta)[1];
  assert.ok(b.solved(state));
});

test('A blocked supporting stance costs a destination and early parking strands a load', () => {
  const b = board('##########\n#@ $$ . .#\n##########');
  const advice = packingGuidance(b, b.goals, 1024 * 1024);
  assert.equal(advice.hotspots(b.start.boxes), 2);
  assert.equal(advice.hotspots(b.goals), 0);
  assert.equal(advice.misplaced(b.start.boxes, 0), 2);
  assert.equal(advice.misplaced(b.goals, 2), 0);
  assert.equal(packingGuidance(b, b.goals, 32), undefined);
});

test('Later departures justify temporary placements while independent routes can finish out of order', () => {
  const events = [
    { from: 'stock', to: 'buffer', via: ['bridge'] },
    { from: 'buffer', to: 'dock', via: ['lane'] },
    { from: 'gate', to: 'bridge', via: [] },
    { from: 'yard', to: 'port', via: [] },
  ];
  const infer = routeDependencies(events);
  const complete = infer(new Set(['dock', 'bridge', 'port']));
  assert.equal(complete.credited, 4);
  assert.equal(complete.prefix, 4);
  const early = infer(new Set(['bridge', 'port']));
  assert.equal(early.credited, 1);
  assert.equal(early.prefix, 0);
  assert.deepEqual(early.ready, [events[0]]);
  assert.ok(early.blocked.has('bridge'));
  assert.equal(routeDependencies(events, 1), undefined);
  assert.equal(routeDependencies([...events, { from: 'other', to: 'dock', via: [] }]), undefined);
});

test('Incremental matching agrees with full assignment for sibling moves, including lost edges', () => {
  let seed = 76;
  const pick = (n) => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8) % n;
  for (let t = 0; t < 300; t++) {
    const n = 1 + pick(9);
    const rows = Array.from({ length: n }, (_, i) => i);
    const maps = rows.map(
      (j) => new Map([...rows, n].filter((i) => i === j || pick(3)).map((i) => [i, pick(20)])),
    );
    const family = assignmentFamily(rows, (p, j) => maps[j].get(p) ?? Infinity);
    assert.equal(family.total, minimumAssignment(rows, maps));
    for (const i of rows) {
      const modified = rows.with(i, n);
      assert.equal(family.replace(i, n), minimumAssignment(modified, maps));
      assert.equal(family.replace(i, i), family.total);
    }
  }
  assert.equal(
    assignmentFamily([1], () => Infinity),
    undefined,
  );
});

test('Single-vertex region counts agree with enumeration on all simple five-vertex graphs', () => {
  const vertices = new Set([0, 1, 2, 3, 4]);
  for (let mask = 0; mask < 1024; mask++) {
    const adjacency = Array.from(vertices, () => []);
    let bit = 0;
    for (const i of vertices)
      for (let j = 0; j < i; j++)
        if (mask & (1 << bit++)) {
          adjacency[i].push(j);
          adjacency[j].push(i);
        }
    const { count, cuts } = componentCuts(vertices, (p) => adjacency[p]);
    for (const omit of [-1, ...vertices]) {
      const left = new Set(vertices);
      left.delete(omit);
      let total = 0;
      for (const start of left) {
        total++;
        const queue = new Set([start]);
        for (const v of queue) {
          left.delete(v);
          for (const q of adjacency[v]) if (left.has(q)) queue.add(q);
        }
      }
      assert.equal(omit === -1 ? count : cuts.get(omit), total);
    }
  }
});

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
  assert.ok(plan.events.length > 0);
  assert.equal(routeDependencies(plan.events)(new Set(b.goals)).credited, plan.events.length);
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
