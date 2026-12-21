import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { integrate, relative, compose } from '../../../../../src/gsa/law-simulation.mjs';
import { alternatives } from '../../../../../src/gsa/identity-hypotheses.mjs';
import { vector, synthesize } from '../../../../../src/gsa/vector-laws.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { fitClock, consensus, stateOf } from '../../../../../src/gsa/event-state.mjs';
import assert from 'node:assert/strict';
const law = read('AN354.json').concept.meaning.law;
const add = ([a, b], [x, y]) => [a + x, b + y],
  neg = (d) => d.map((x) => -x),
  rotate = ([a, b]) => [-b, a];
const ex = (d, v, f) => ({
  vectors: { response: add(d, f), companion: add(v, f), drift: d, older: v, consensus: f },
  limits: [
    [-200, -200],
    [200, 200],
  ],
});
const second = [];
const tests = [];
for (let i = 0; i < 16; i++) {
  const d = [(i % 4) - 2, Math.floor(i / 4) - 2],
    v = [1 - (i % 3), 2 - (i % 4)],
    f = [1, 2];
  const x = ex(d, v, [0, 0]),
    shifted = ex(d, v, f);
  const truth = add(d, rotate(v));
  assert.ok(equal(relative(law, shifted, f, true), add(truth, f)));
  assert.equal(relative(law, shifted, f, false), null);
  assert.ok(equal(vector(law, ex(rotate(d), rotate(v), [0, 0])), rotate(truth)));
  const sim = integrate(law, x, 4);
  const raw = integrate('response', x, 4);
  const reflected = ex([d[0], -d[1]], [v[0], -v[1]], [0, 0]);
  const mirror = vector(law, reflected);
  let p = [0, 0],
    u = d;
  const scores = [];
  for (let n = 1; n <= 4; n++) {
    u = add(u, rotate(v));
    p = add(p, u);
    if (n !== 3) scores.push([+equal(sim[n - 1], p), +equal(raw[n - 1], p)]);
  }
  tests.push({ scores, mirror: equal(mirror, [truth[0], -truth[1]]) });
  // A second system subtracts a measured drift after the transported motion.
  const input = ex(d, v, [0, 0]);
  input.vectors.consensus = f;
  second.push({ ...input, relation: { edge: false }, actual: add(truth, neg(f)) });
}
const proposals = compose(law, ['drift', 'older', 'consensus', 'companion']);
const winner = synthesize(second.slice(0, 8), proposals)[0];
const check = second.slice(8).filter((r) => equal(vector(winner.law, r), r.actual)).length;
const horizons = [1, 2, 4].map((n, i) => ({
  n,
  learned: tests.filter((t) => t.scores[i][0]).length,
  without: tests.filter((t) => t.scores[i][1]).length,
}));
const grid = (pts) => {
  const rows = Array.from({ length: 12 }, () => Array(12).fill(0));
  for (const [x, y] of pts) rows[y][x] = 3;
  return rows;
};
const whole = grid([
    [3, 4],
    [4, 4],
    [5, 4],
    [6, 4],
  ]),
  parts = grid([
    [3, 4],
    [5, 4],
    [6, 4],
  ]),
  none = grid([]);
const shape = grid([
  [3, 4],
  [3, 5],
  [3, 6],
  [4, 6],
]);
const identity = {
  hidden: alternatives(whole, none),
  returned: alternatives(none, whole),
  split: alternatives(whole, parts),
  merge: alternatives(parts, whole),
  deformation: alternatives(whole, shape),
  ambiguous: alternatives(
    whole,
    grid([
      [2, 4],
      [6, 4],
    ]),
  ),
};
assert.ok(
  identity.merge.includes('merge') &&
    identity.split.includes('split') &&
    identity.ambiguous.includes('ambiguous'),
);
const natural = read('AN321.json').natural;
const ambiguity = natural.map((g) => {
  const trials = g.histories.map((history, i) => ({ history, outcome: i }));
  const rivals = fitClock(trials, [...new Set(g.histories.flat())]);
  const best = rivals.filter((m) => m.score === trials.length);
  // Seek a discriminating event history. Symbol sequences are hypotheses only.
  const symbols = [...new Set(g.histories.flat())];
  let query;
  for (const i of symbols)
    for (const j of symbols) {
      const votes = best.map((p) => p.table[stateOf(p, [i, j])]);
      const balance = Math.min(...[0, 1].map((k) => votes.filter((v) => v === k).length));
      if (!query || balance > query.balance)
        query = { history: [i, j], balance, abstention: consensus(best, [i, j]) };
    }
  return { code: g.code, count: best.length, query };
});
const latent = read('AN321.json').challenge;
const aggregate = {};
for (const g of read('AN352-history.json').summary)
  for (const [k, v] of Object.entries(g.stats)) aggregate[k] = (aggregate[k] ?? 0) + v;
publish('AN372.json', {
  horizons,
  mirrorHits: tests.filter((t) => t.mirror).length,
  composed: winner,
  check,
  identity,
  aggregate,
  ambiguity,
  latent,
});
console.log(horizons, check, identity, ambiguity[0]);
