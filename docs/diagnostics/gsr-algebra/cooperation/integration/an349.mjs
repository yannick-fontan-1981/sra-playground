import { games, read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { GapTree } from '../../../../../src/gsa/knowledge-gaps.mjs';
import assert from 'node:assert/strict';
const manifest = read('AN313.json'),
  previous = read('AN348.json');
const protocol = {
  base: '9c2f78ca2d9d3f0f635e73e74771a1216c79da6b',
  partitions: manifest.partitions,
  source: 'development only, subtract whole target fold and matching pre-action histories',
  holdout:
    'one fresh seeded trajectory from level 1 per game, no action 7, no reset; report unseen histories separately',
  reserved: 'validation + confirmation groups, fresh trajectories and new constructed laws separately',
  seeds: { trajectory: 'AN349/independent/1/', counterfactual: 'AN349/transport/1/' },
  budget: {
    actions: 40,
    history: 3,
    depth: 4,
    expressions: 4096,
    forecastHorizon: 4,
    episodeSeconds: 180,
    heapMiB: 4096,
  },
  variants: {
    A: 'fixed with local revision',
    B: 'A + local synthesis',
    C: 'A + supplied effects recalled',
    D: 'B + persistent induced laws',
    E: 'D linear scan',
    P: 'D scrambled role binding',
  },
  gate: {
    coverage: 'equal paired samples',
    motion:
      'D > A, B and C on exact mobile and total on fresh reserved trajectories with >=2 improving groups and no losing group',
    persistence:
      'D versus E, equal or better accuracy and fewer trials or more correct answers; report lookup work separately',
    player:
      'only if both gates and a positive utility experiment succeed. No new wins inferred from replays.',
  },
  inputs: Object.fromEntries(['AN313.json', 'AN314.json', 'AN348.json'].map((n) => [n, hash(read(n))])),
};
publish('AN349.json', protocol);
const source = games(),
  loss = [],
  retained = [];
for (const g of previous.results.filter((g) => g.split !== 'development')) {
  const rows = source.find((s) => s.code === g.code).rows;
  for (const c of g.changes.filter((c) => c.loss)) {
    const r = rows.find((r) => r.key === c.key);
    assert.deepEqual(r.step, r.actual);
    const near = rows.find(
      (q) =>
        q.level === r.level &&
        q.id === r.id &&
        q.start === r.start &&
        q.key &&
        q.key !== r.key &&
        hash(q.actual) === hash(q.step) &&
        !g.changes.some((x) => x.key === q.key),
    );
    loss.push({
      code: g.code,
      key: r.key,
      index: r.i,
      actual: r.actual,
      rejected: [0, 0],
      issue: 'false stop, latent cause unresolved',
      preserved: near?.key ?? null,
    });
    if (near) retained.push(near.key);
  }
}
assert.equal(loss.length, 11);
const trees = [];
for (const g of read('AN314.json').games) {
  const graph = new GapTree(),
    seen = new Set();
  for (const [positive, negative, kind] of g.pairsFound) {
    const a = g.records.find((r) => r.ref === positive),
      b = g.records.find((r) => r.ref === negative);
    if (seen.has(b.frame)) continue;
    graph.open(kind, 'target', a, b, 'driver');
    seen.add(b.frame);
  }
  if (seen.size) trees.push({ code: g.code, questions: seen.size, tree: graph.snapshot() });
}
assert.equal(
  trees.reduce((n, g) => n + g.questions, 0),
  4,
);
publish('AN351.json', { loss, distinctPreserved: new Set(retained).size, trees });
console.log(
  'AN349-351',
  loss.length,
  new Set(retained).size,
  trees.map((x) => [x.code, x.questions]),
);
