import test from 'node:test';
import assert from 'node:assert/strict';
import { transport } from '../../../../../src/gsa/covariance.ts';
import cov from '../../../../../src/gsa/covariance.json' with { type: 'json' };
import folds from './I9-training.json' with { type: 'json' };
import { partition } from '../../../../../src/gsa/twins.ts';
import { reverseSites, projectRear } from '../../../../../src/gsa/delivery.ts';
import { simulate, relevance } from '../../../../../src/gsa/deliberate.ts';
const map = (axis, sign) => new Map([[axis, sign]]);
test('induce signed axes after excluding related levels and reject conflicting completions', () => {
  for (const x of cov) assert.equal(folds.index[x.code], x.group);
  assert.equal(
    cov.reduce((n, r) => n + r.support, 0),
    187,
  );
  const fold = folds.index.SKBN;
  assert.deepEqual(transport(fold, map(64, 1)), []);
  assert.equal(transport(fold, map(1, -1))[0].parity, 1);
  assert.deepEqual(transport(folds.index.M0R0, map(1, -1)), []);
  assert.deepEqual(transport(fold, map(64, -1)), []);
});
test('touching components need complete footprints and exposed previous site', () => {
  const pair = {
    value: 7,
    size: 2,
    boxes: [
      [0, 0, 1, 1],
      [0, 4, 1, 5],
    ],
  };
  const b = { rows: Array.from({ length: 2 }, () => [0, 0, 7, 7, 7, 7]) };
  assert.equal(partition(b, pair, [2, 4]).boxes.length, 2);
  assert(!partition(b, pair, [2, 2]));
  b.rows[1][0] = 7;
  assert(!partition(b, pair, [2, 4]));
  b.rows[1][0] = 0;
  b.rows[0][5] = 3;
  assert(!partition(b, pair, [2, 4]));
});
test('reverse contact requires space for the acting role', () => {
  const line = { 1: 1, 2: 1, 3: 1 };
  assert.equal(reverseSites(line, 3, false).get(2), 1);
  assert(!reverseSites(line, 3, false).has(1));
  assert(!reverseSites(line, 3, true).has(2));
});
const board = (start, ink, load, d) => ({
  positions: [start],
  active: 0,
  grid: { roles: [{ floor: ink, load, goal: start + d }] },
  cells: { [start]: ink, [start + d]: ink, [start - d]: load },
  delivery: {
    arrivals: [0],
    targets: [[start]],
    pulls: [0],
    ground: { [start - d]: ink, [start]: ink, [start + d]: ink },
  },
});
test('rebind rear contact and test predicted goal against omission on two recodings', () => {
  for (const args of [
    [8, 1, 7, -1],
    [131, 5, 2, 1],
  ]) {
    const b = board(...args),
      steps = [args[3]];
    const pr = projectRear(b, steps, folds.index.DIM5, 0);
    assert(pr && pr.distance === 1);
    assert(!projectRear(b, steps, folds.index.SS11, 0));
    const plan = relevance(b, steps, 'scene', 8);
    assert(plan.completed && plan.score > 0 && plan.coherences.includes('C14'));
    assert.equal(plan.gained.length, 2);
    assert.equal(simulate(b, steps).cells[args[0]], args[2]);
    assert(!relevance(b, steps, 'scene', 0));
  }
});

import { preference } from '../../../../../src/gsa/experiments.ts';
import grammar from '../../../../../src/gsa/methods.json' with { type: 'json' };
test('factor transfer only breaks ties and excludes the entire target group', () => {
  for (const x of grammar) assert.equal(x.group, folds.index[x.code]);
  for (const fold of new Set(Object.values(folds.index))) {
    assert.deepEqual(
      preference(fold, [2], [2, 1]),
      preference(
        fold,
        [2],
        [2, 1],
        grammar.filter((x) => x.group !== fold),
      ),
    );
    assert.equal(preference(fold, [2], [1]), undefined);
    assert.equal(preference(fold, [2], [1, 3]), undefined);
  }
});

import { Review } from '../../../../../src/gsa/review.ts';
test('recovery requires both refutation and silence and ends on a new observation', () => {
  const meta = new Review();
  const cmds = [1, 2].map((x) => ({ action_ref: 'ACTION6', data: { x, y: 1 } }));
  const scene = {
    inputs: cmds,
    o: {
      frame_hash: 'h',
      entities: cmds.map((c) => ({
        bbox: [c.data.x, 0, c.data.x, 3],
        mask: [0, 1, 2, 3].map((y) => [c.data.x, y]),
      })),
    },
  };
  const chosen = { rule: 'frontier', command: cmds[0] };
  for (let i = 0; i < 4; i++) meta.observe(scene, scene, chosen, undefined);
  assert(!meta.probe(scene, chosen));
  meta.observe(scene, scene, { ...chosen, rule: 'witness' }, false);
  assert(meta.priority({ rule: 'witness' }) < 0);
  assert.equal(meta.probe(scene, chosen).command, cmds[1]);
  meta.observe(scene, { o: { frame_hash: 'next' } }, chosen, true);
  assert(!meta.probe(scene, chosen));
});
