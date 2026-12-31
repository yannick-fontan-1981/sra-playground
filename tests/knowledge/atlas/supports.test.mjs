import test from 'node:test';
import assert from 'node:assert/strict';
import { compileAtlas } from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import { account } from '../../../src/gsa/knowledge/atlas/consult.mjs';
import { directAccount } from '../../../src/gsa/knowledge/atlas/direct.mjs';
import { supportProblem, recruit } from '../../../src/gsa/knowledge/atlas/supports.mjs';
import { initialEffort, experiment } from '../../../src/gsa/knowledge/atlas/projects.mjs';
import { indexWorld, identify } from '../../../src/gsa/factors/processes.mjs';
import { RoleDynamics, projection } from '../../../src/gsa/factors/role-dynamics.mjs';

const atlas = compileAtlas(),
  ledger = (withdraw = [], limit = 32) => account(atlas, { withdraw, limit });
const direct = () => directAccount({ limit: 32 });
const board = ['############', '#ca..~.t~~g#', '#....#..####', '#A...#######', '############'];
function scene(rows = board) {
  const w = rows[0].length,
    h = rows.length,
    s = rows.join(''),
    count = w * h;
  assert.equal(s.length, count);
  const find = (v) => Array.from(s, (c, i) => (c === v ? i : null)).filter(Number.isInteger);
  const mark = (c) => Uint8Array.from(s, (v) => +(v === c));
  const cells = Array.from({ length: count }, (_, i) => ({ p: [i % w, Math.floor(i / w)] }));
  const step = [
    [0, 0],
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0]
  ].map(([dx, dy]) =>
    Int16Array.from(cells, ({ p: [x, y] }) => {
      x += dx;
      y += dy;
      return x >= 0 && x < w && y >= 0 && y < h ? x + w * y : -1;
    })
  );
  const base = {
    turn: 0,
    agents: [...find('A'), ...find('a')],
    crates: find('c'),
    bridges: [],
    mirrors: [],
    threats: []
  };
  const condition = { plates: find('t'), linked: [] };
  const g = indexWorld({
    w,
    h,
    count,
    cells,
    wall: mark('#'),
    water: mark('~'),
    gates: [],
    step,
    base,
    sites: find('g'),
    tones: [4, 1],
    conditions: [condition],
    reflectors: []
  });
  const m = new RoleDynamics(g);
  const gap = { kind: 'support', start: base.agents[0], finish: g.sites[0] };
  const open = [{ i: 0, from: false, receivers: [], sites: condition.plates }];
  return { m, gap, open };
}
function question(model, book = ledger()) {
  return supportProblem(model.m, model.gap, model.open, book);
}
test('walk budget is an optimistic lower bound even when support is reusable', () => {
  // Independent oracle. Purchase subsets of water cells and flood-fill
  // ordinary terrain. Each purchased cell remains available at later visits.
  for (let n = 0; n < 81; n++) {
    const cells =
      'A' + Array.from({ length: 4 }, (_, i) => '.~#'[Math.floor(n / 3 ** i) % 3]).join('') + 'g';
    const model = scene([cells.slice(0, 3), cells.slice(3)]);
    const { g } = model.m;
    const wet = Array.from(g.water.keys()).filter((i) => g.water[i]);
    let best = Infinity;
    for (let set = 0; set < 2 ** wet.length; set++) {
      const used = wet.filter((_, i) => set & (1 << i));
      const seen = new Set([0]);
      for (const i of seen)
        for (const v of g.step.slice(1)) {
          const j = v[i];
          if (j >= 0 && !g.wall[j] && (!g.water[j] || used.includes(j))) seen.add(j);
        }
      if (seen.has(5)) best = Math.min(best, used.length);
    }
    const expected = best && isFinite(best) ? best : undefined;
    for (const acc of [ledger(), direct()])
      assert.equal(question(model, acc)?.explanation.required, expected, cells);
  }
});
test('the walk question finds three methods and debits its two contextual conversions', () => {
  const model = scene(),
    q = ledger(),
    a = question(model, q);
  assert.deepEqual([a.explanation.required, a.explanation.available], [3, 1]);
  assert.deepEqual(q.records[0].used, [
    'world.network.quotient',
    'reasoning.navigation.weighted',
    'world.flow.demand'
  ]);
  assert.equal(q.records[0].trace.length, 5);
  assert.equal(q.cost.branches, 5);
  for (const id of q.records[0].used) assert.equal(question(model, ledger([id])), undefined);
  for (let n = 0; n < 5; n++) assert.equal(question(model, ledger([], n)), undefined);
  assert.throws(() => q.ask('walk.batches', { 'walk.minimum': 20 }), /premise/);
  const blocked = account(atlas, {}, (id) => ({
    status: id === 'world.network.quotient' ? 'unknown' : 'hypothesis'
  }));
  assert.equal(question(model, blocked), undefined);
  model.m.state.bridges = [17, 20];
  assert.equal(question(model), undefined);
  model.m.state.bridges = [];
  model.open[0].receivers.push(20);
  assert.equal(question(model), undefined);
});
test('contact capabilities survive changes of position and orientation, never prune observed laws', () => {
  for (const flip of [false, true])
    for (const vertical of [false, true]) {
      const rows = board.map((row) => (flip ? [...row].reverse().join('') : row));
      const model = scene(vertical ? rows.reverse() : rows),
        { m, open } = model;
      const acc = ledger(),
        a = question(model, acc),
        budget = initialEffort(),
        before = identify(m.state);
      const staffed = recruit(m, a, open[0], acc, budget);
      assert.deepEqual(staffed.proof.options, [[2], [1, 3, 4]]);
      assert.equal(staffed.proof.release, 1);
      assert.equal(staffed.proof.deposit, 0);
      assert.deepEqual(
        m.live.map((v) => v.length),
        [5, 5]
      );
      assert.equal(before, identify(m.state));
      assert.deepEqual(recruit(m, a, open[0], direct(), initialEffort()).proof, staffed.proof);
      assert.equal(acc.cost.branches, 8);
      assert.equal(budget.probes, 11);
      assert(budget.tests < initialEffort().tests);
      const step = experiment(
        { ...m, live: staffed.live },
        open,
        32,
        [1, 2, 3, 4, 5, 6],
        new Set(),
        budget,
        true
      );
      assert(step?.path.length);
      let projected = m.state;
      for (const d of step.path)
        projected = projection(
          m.g,
          projected,
          d,
          m.candidates[projected.turn][step.assigned[projected.turn]]
        ).state;
      assert(
        projected.agents.some((t) => open[0].sites.includes(t)) ||
          projected.crates.some((t) => open[0].sites.includes(t))
      );
      assert.equal(before, identify(m.state));
      assert(initialEffort().edges - budget.edges <= 24000);
      assert(initialEffort().search - budget.search <= 1800);
    }
});
test('an observed exclusion changes the forecast path without an invented confirmation', () => {
  const model = scene(),
    { m, open } = model,
    q = question(model);
  const choose = (acc = ledger(), budget = initialEffort()) => recruit(m, q, open[0], acc, budget);
  for (const id of ['reasoning.factor.join', 'reasoning.constraints.inject'])
    assert.equal(choose(ledger([id])), undefined);
  assert.equal(choose(ledger([], 2)), undefined);
  const budget = { ...initialEffort(), tests: 1 };
  assert.equal(choose(ledger(), budget), undefined);
  assert.equal(budget.probes, 12);
  m.live[1] = m.live[1].slice(0, 3);
  assert.deepEqual(choose().proof.options, [[2], [1]]);
  m.live[1] = [m.live[1][0]];
  assert.equal(choose(), undefined);
  assert.equal(choose(direct()), undefined);
});
