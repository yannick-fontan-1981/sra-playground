import test from 'node:test';
import assert from 'node:assert/strict';
import { createLearner } from '../../../src/gsa/knowledge/atlas/learner.mjs';
import { account } from '../../../src/gsa/knowledge/atlas/consult.mjs';
import { directAccount } from '../../../src/gsa/knowledge/atlas/direct.mjs';
import { compileAtlas } from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import { initialEffort } from '../../../src/gsa/knowledge/atlas/projects.mjs';
import { obligations, routeTasks, step, accomplished } from '../../../src/gsa/knowledge/atlas/pledges.mjs';
import { jointPath, sustainedPath } from '../../../src/gsa/knowledge/atlas/leases.mjs';
import {
  forecastLayers,
  compareLayers,
  reviseLayer
} from '../../../src/gsa/knowledge/atlas/rival-support.mjs';
import { measuredIndices } from '../../../src/gsa/knowledge/atlas/contact-observation.mjs';
const book = compileAtlas(),
  menu = [1, 2, 3, 4, 6];
function smallScene({ pitch = 5, translate = 0, color = (x) => x } = {}) {
  const n = pitch,
    h = n >> 1;
  const frame = Array.from({ length: 64 }, () => Array(64).fill(color(8)));
  const fill = (x, y, fn) => {
    for (let i = -h; i <= h; i++)
      for (let j = -h; j <= h; j++)
        frame[y * n + h + j + translate][x * n + h + i + translate] = color(fn(i, j));
  };
  for (const [row, agent, cargo, floor] of [
    [1, 2, 3, 4],
    [4, 5, 6, 7]
  ]) {
    for (let x = 1; x <= 6; x++) fill(x, row, () => floor);
    fill(2, row, (i, j) =>
      Math.abs(i) === h && Math.abs(j) === h ? floor : !i && !j && row === 1 ? 0 : agent
    );
    fill(3, row, (i, j) => (i && j && Math.abs(i) < h && Math.abs(j) < h && row === 1 ? 8 : cargo));
    fill(4, row, (i, j) => (Math.abs(i) === Math.abs(j) ? agent : 0));
    fill(5, row, (i, j) => (Math.abs(i) === 1 && Math.abs(j) === 1 ? 0 : cargo));
  }
  return { frame, menu: [1, 2, 3, 4, 6], remaining: 25 };
}
function example() {
  const g = {
    w: 5,
    h: 2,
    owners: [0, 0, 1, 0, 0, 1, 1, 1, -1, -1],
    ties: [{ site: 7, receivers: [3] }],
    destinations: [4, null],
    cargo: [{ sites: [] }, { sites: [7] }],
    cells: Array.from({ length: 10 }, (_, i) => ({ p: [i % 5, Math.floor(i / 5)] }))
  };
  g.step = [
    [0, 0],
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0]
  ].map(([a, b]) =>
    g.cells.map(({ p: [x, y] }) =>
      x + a < 0 || x + a >= g.w || y + b < 0 || y + b >= g.h ? -1 : (y + b) * 5 + x + a
    )
  );
  return { g, state: { turn: 0, agents: [1, 5], boxes: [[], [6]] } };
}
test('two independent interpretations of colour under translation, palette and size changes', () => {
  for (const configuration of [
    {},
    { pitch: 7 },
    { translate: 1 },
    { translate: 3, color: (x) => (x * 3 + 2) % 16 }
  ]) {
    const start = smallScene(configuration);
    const m = createLearner({ silhouettes: true, exportEvidence: true, exportPlan: true });
    const x = m.consider(start);
    assert.equal(x.proof.world.surface, 'overlaid-supports');
    assert.deepEqual(x.command, { d: 4 });
    assert.deepEqual(x.proof.trajectory.ops, [4, 4, -2, 4, 4]);
    assert.equal(x.proof.evidence.scope.horizon, 5);
    assert.equal(x.proof.evidence.alternatives.length, 2);
    assert(x.proof.cost.branches <= 32);
    assert.notDeepEqual(
      x.proof.evidence.alternatives[0].positions,
      x.proof.evidence.alternatives[1].positions
    );
    const sealed = structuredClone(x.proof.evidence);
    x.proof.evidence.scope.states[0].agents.fill(999);
    x.proof.trajectory.ops.length = 0;
    assert.deepEqual(m.commit({ command: x.command }).evidence, sealed);
    m.receive({ credit: true });
    m.boundary();
    assert.deepEqual(m.consider(start).proof.evidence, sealed);
  }
});

test('actual intervention can differ from the proposal, so discard its supposed continuation', () => {
  const m = createLearner({ silhouettes: true, exportEvidence: true });
  const start = smallScene();
  m.consider(start);
  const c = m.commit({ command: { d: 1 } });
  assert.equal(c.evidence.op, 1);
  assert.equal(c.aligned, false);
  assert.equal(c.evidence.scope, null);
  const r = m.receive({ credit: false, frame: start.frame, menu });
  assert.equal(r.status, 'matched');
  assert.equal(r.continued, false);
  assert.equal(m.consider(start).proof.continuing, false);
});

test('a small budget or an unlicensed parent is a reason to abstain', () => {
  assert.throws(() => createLearner({ globalOnly: true }));
  assert.throws(() => createLearner({ silhouettes: true, agentOnly: true, cargoOnly: true }));
  const input = smallScene();
  const a = createLearner({ silhouettes: true, limit: 2 });
  assert.equal(a.consider(input), undefined);
  assert(a.report().diagnostics[0].branches <= 2);
  for (const k of ['grid', 'finite', 'feedback', 'occupancy']) {
    const m = createLearner({ silhouettes: true, without: [k] });
    const r = m.consider(input);
    assert.equal(r, undefined, k);
  }
  assert.equal(createLearner({ silhouettes: true }).consider({ ...input, remaining: 4 }), undefined);
});

test('one agent cannot simultaneously bridge a cut and hold another site. A cargo can substitute', () => {
  const { g, state } = example();
  const a = obligations(g, state, account(book));
  assert.deepEqual(a, obligations(g, state, directAccount({ limit: 32 })));
  assert.equal(a.schedule[0].conflict, 1);
  assert.deepEqual(
    a.schedule[0].requirements.map((r) => r.holder),
    ['agent', 'cargo']
  );
  assert.equal(obligations(g, state, account(book), { noSubstitute: true }), undefined);
  assert.equal(
    obligations(g, state, account(book, { withdraw: ['reasoning.constraints.hall'] })),
    undefined
  );
  const budget = initialEffort();
  const r = routeTasks(g, state, a.schedule, menu, 9, budget);
  assert.deepEqual(
    r.program.map((t) => t.d),
    [-2, 4, 1, 4, -1, 4, 4, 4]
  );
  assert.equal(budget.investigations, 3);
  assert.equal(r.program[3].state.agents[1], 2);
  assert.deepEqual(r.program[3].state.boxes[1], [7]);
  assert.equal(r.program.at(-1).state.agents[0], 4);
  const onCut = r.program[5].state;
  assert.equal(step(g, onCut, 4).agents[0], 3);
  assert.equal(step(g, { ...onCut, boxes: [[], [6]] }, 4), undefined);
  assert.equal(step(g, { ...onCut, turn: 1 }, 2), undefined);
});

test('a joint direct calculation can also succeed. The limits apply to all simulated calls', () => {
  const { g, state } = example();
  for (const solve of [jointPath, sustainedPath]) {
    const b = initialEffort();
    const r = solve(g, state, menu, 12, b);
    assert(r.program.length <= 12);
    const last = r.program.at(-1).state;
    assert(last.agents.every((_, i) => accomplished(g, last, { i, kind: 'finish' }, {})));
    assert(0 <= b.edges && b.edges < 300000);
    const tiny = { ...initialEffort(), edges: 5, search: 1 };
    assert.equal(solve(g, state, menu, 12, tiny), undefined);
    assert.equal(tiny.edges, 0);
    assert.equal(tiny.search, 0);
  }
});
test('a refused move can disprove the floor without changing the assignment of the goal', () => {
  const { g, state } = example();
  g.destinations = [2, null];
  g.owners[2] = 0;
  g.owners[3] = 1;
  g.tones = [5, 6];
  const m = {
    g,
    state,
    live: [[1], [1]],
    rules: { laws: [1, 1], supports: [[{ role: 'ground', color: 6 }], []] }
  };
  const q = account(book),
    expected = forecastLayers(m, 4, q, {});
  assert.equal(expected.alternatives.length, 2);
  const before = structuredClone(expected);
  const v = compareLayers(expected, { state, latent: [] }, q);
  assert.deepEqual(v.survivors, [1]);
  const retained = structuredClone(g.destinations);
  const change = reviseLayer(m, v.candidate);
  assert.equal(change.kind, 'borrow');
  assert.deepEqual(g.destinations, retained);
  assert.deepEqual(expected, before);
  assert.equal(g.owners[2], 1);
  assert.equal(step(g, state, 4, m.rules), undefined);
  assert.equal(step(g, { ...state, agents: [1, 2] }, 4, m.rules).agents[0], 2);
});

test('when a same-coloured object is occulted the ranks of its whole row are uncertain', () => {
  const reading = { state: { turn: 1, agents: [1, 2], boxes: [[3, 5], [6]] }, latent: [[0, 3]] };
  assert.deepEqual(measuredIndices(reading), [0, 1, 2, 5]);
  const forecasts = [
    [1, 1, 2, 0, 4, 6],
    [1, 1, 2, 3, 5, 6]
  ];
  const r = compareLayers({ forecasts, alternatives: [{}, {}] }, reading, account(book));
  assert.deepEqual(r.survivors, [0, 1]);
  assert.equal(r.candidate, undefined);
  assert(!r.same);
});
