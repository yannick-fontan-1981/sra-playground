import test from 'node:test';
import assert from 'node:assert/strict';
import { compileAtlas } from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import { account } from '../../../src/gsa/knowledge/atlas/consult.mjs';
import { directAccount } from '../../../src/gsa/knowledge/atlas/direct.mjs';
import { compareCommitments } from '../../../src/gsa/knowledge/atlas/commitments.mjs';
import { discrepancy } from '../../../src/gsa/knowledge/atlas/habitat.mjs';
import { diversify } from '../../../src/gsa/knowledge/atlas/projects.mjs';

import { connected, distances, get } from '../../../src/gsa/knowledge/atlas/lattice.mjs';
import { createLearner } from '../../../src/gsa/knowledge/atlas/learner.mjs';

const atlas = compileAtlas();
test('a pairwise path certificate agrees with all distances even on blocked endpoints', () => {
  for (const [w, h] of [
    [3, 2],
    [1, 6],
    [6, 1],
    [2, 3]
  ]) {
    const coords = Array.from({ length: 6 }, (_, i) => [i % w, Math.floor(i / w)]);
    for (let mask = 0; mask < 64; mask++) {
      const g = Array.from({ length: h }, (_, y) =>
        Array.from({ length: w }, (_, x) => 1 & (mask >> (x + w * y)))
      );
      for (const p of coords) {
        const d = distances(g, [p], (x) => x === 1);
        for (const q of coords) assert.equal(connected(g, p, q, [1]), get(d, q) >= 0);
        assert.equal(connected(g, p, [w, 0], [1]), undefined);
        assert.equal(connected(g, [-1, 0], p, [1]), undefined);
      }
    }
  }
});
test('a comparison never both postpones a check and charges it', () => {
  assert.throws(() => createLearner({ keepUntilConflict: true, revalidate: true }));
  assert.throws(() => createLearner({ essentialOnly: true }));
  assert.throws(() => createLearner({ direct: true, withdraw: ['world.goal.links'] }));
});
const acc = (withdraw = [], limit = 32) => account(atlas, { withdraw, limit });
test('the conclusion asks for a proof and finds the comparison of its premises recursively', () => {
  const q = acc();
  const r = compareCommitments(['a', 'b'], ['a', 'b'], [true, true], q);
  assert(r.keep);
  assert.deepEqual(q.records[0].used.sort(), [
    'mobilization.oversight.survive',
    'reasoning.revision.scope'
  ]);
  assert.equal(q.cost.branches, 2);
  for (const why of [['mobilization.oversight.survive'], ['reasoning.revision.scope']]) {
    assert(!compareCommitments([0], [0], [true], acc(why)).keep);
  }
  assert(!compareCommitments([0], [0], [true], acc([], 1)).keep);
});
test('a changed last step, a revoked safety condition and an optional alternate proof are distinct', () => {
  const cases = [
    { next: ['a', 'b'], required: [true, true], exact: true, loose: true },
    { next: ['x', 'b'], required: [true, true], exact: false, loose: true },
    { next: ['a', 'x'], required: [true, false], exact: false, loose: false },
    { next: ['a', 'b'], required: [false, true], exact: false, loose: false }
  ];
  for (const { next, required, exact, loose } of cases)
    for (const relaxed of [true, false]) {
      const a = compareCommitments(['a', 'b'], next, required, acc(), relaxed);
      const b = compareCommitments(['a', 'b'], next, required, directAccount({ limit: 32 }), relaxed);
      assert.equal(a.keep, relaxed ? loose : exact);
      assert.deepEqual(a, b);
    }
});
test('a failed route does not prove a disconnection and a budget limit gives no negative certificate', () => {
  const m = {
    g: {
      w: 3,
      h: 1,
      cells: [0, 1, 2].map((x) => ({ p: [x, 0] })),
      wall: [0, 0, 0],
      water: [0, 1, 0],
      barrier: []
    },
    state: { agents: [0], turn: 0, bridges: [] },
    version: 0
  };
  const profile = { dynamicAccess: true },
    goal = { missing: [2] },
    memo = {};
  assert.equal(discrepancy(m, goal, acc([], 1), profile, memo).kind, 'unresolved');
  assert(!memo.access);
  assert.equal(discrepancy(m, goal, acc(), profile, memo).kind, 'support');
  m.state.bridges = [1];
  m.version++;
  const changed = discrepancy(m, goal, acc(), profile, memo);
  assert.equal(changed.kind, 'connected');
  assert(!changed.carried);
  m.state.agents = [1];
  m.version++;
  const q = acc(),
    next = discrepancy(m, goal, q, profile, memo);
  assert.equal(next.kind, 'connected');
  assert.equal(next.carried.from, 0);
  assert.equal(q.cost.branches, 0);
  m.state.agents = [0];
  m.state.bridges = [];
  m.g.wall[1] = 1;
  m.version++;
  assert.equal(discrepancy(m, goal, acc(), profile, memo).kind, 'disconnected');
});
test('a complete pair of projections can still omit twenty joint laws', () => {
  const live = Array.from({ length: 2 }, () => [
    {},
    { from: [-1, 0], to: [0, 0], translation: true },
    { from: [1, 0], to: [2, 0], translation: true },
    { from: [1, 0], to: [0, 0], permute: true },
    { from: [1, 0], to: [0, 0], permute: true, range: 1 }
  ]);
  const m = { state: { turn: 0, crates: [1] }, g: { base: { turn: 0 } }, live };
  const gap = { kind: 'support' },
    menu = [1, 2, 3, 4, 6];
  const a = diversify(m, gap, menu, acc());
  assert.equal(a.aligned, 5);
  assert.equal(a.missing, 20);
  assert(a.laws[0].translation && a.laws[1].permute);
  m.state.turn = 1;
  const b = diversify(m, gap, menu, acc());
  assert(b.laws[1].translation && b.laws[0].permute);
  for (const id of ['reasoning.factor.rectangular', 'reasoning.constraints.inject'])
    assert.equal(diversify(m, gap, menu, acc([id])), undefined);
  assert.equal(diversify(m, gap, [1, 2, 3, 4], acc()), undefined);
  assert.equal(diversify({ ...m, live: [live[0], [live[1][0]]] }, gap, menu, acc()), undefined);
  assert.equal(m.live[0].length, 5);
});
test('independently implemented assignment reproduces every small three-role case', () => {
  const domains = Array.from({ length: 8 }, (_, i) => [0, 1, 2].filter((j) => i & (1 << j)));
  for (const a of domains)
    for (const b of domains)
      for (const c of domains) {
        const x = { 'coupling.domains': [a, b, c] };
        assert.deepEqual(
          acc().ask('coupling.distinct', x).value,
          directAccount({ limit: 32 }).ask('coupling.distinct', x).value
        );
      }
});
