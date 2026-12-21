import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { blindInput, discoveryBranches, discoveryEpisode } from './an313-input.mjs';
import { GapTree, distinguish } from '../../../../../src/gsa/knowledge-gaps.mjs';
import manifest from './AN313.json' with { type: 'json' };
import extra from './AN314.json' with { type: 'json' };
import survey from './AN315.json' with { type: 'json' };

test('No fold crosses the split. Do not return reserved or substituted episodes', () => {
  const all = Object.values(manifest.partitions).flat();
  assert.equal(all.length, 80);
  assert.equal(new Set(all).size, 80);
  for (const g of manifest.games) {
    assert.ok(manifest.partitions[g.split].includes(g.fold));
    assert.throws(
      () => discoveryEpisode({ code: g.code, packets: [], effects: [] }).next(),
      g.split === 'development' ? /Unverified/ : /Reserved/,
    );
  }
});
test('A pending command sees public history only, with no derived features', () => {
  const packets = Array.from({ length: 5 }, (_, i) => [[[i]], 'secret']);
  const command = { id: 1, expectedSplit: true, model: 0 };
  const sample = blindInput(
    packets,
    packets.map(() => command),
  );
  assert.deepEqual(sample.observations, [[[1]], [[2]], [[3]], [[4]]]);
  assert.deepEqual(sample.actions.at(-1), { id: 1, data: null });
  packets[4][0][0][0] = 77;
  assert.deepEqual(sample.observations.at(-1), [[4]]);
  assert.throws(() => blindInput(packets, [command]));
  const branches = [...discoveryBranches()];
  assert.equal(branches.length, 66);
  for (const b of branches) {
    assert.deepEqual(Object.keys(b), ['observations', 'actions']);
    assert.equal(b.observations.length, 4);
    for (const a of b.actions) assert.deepEqual(Object.keys(a), ['id', 'data']);
  }
});
test('Separate changed context, differing past, indistinguishable causes and tracking failures', () => {
  const a = {
    ref: 1,
    frame: 'f',
    history: 'h',
    at: [0, 0],
    actual: [1, 0],
    command: { id: 1 },
    predicted: [1, 0],
  };
  const b = { ...a, ref: 2, actual: [0, 0] };
  assert.equal(distinguish(a, b), 'unresolved');
  assert.equal(distinguish(a, { ...b, history: 'j' }), 'history');
  assert.equal(distinguish(a, { ...b, frame: 'g' }), 'context');
  assert.equal(distinguish(a, { ...b, actual: null }), null);
  assert.equal(distinguish(a, { ...b, command: { id: 2 } }), null);
  assert.equal(distinguish(a, { ...b, at: [1, 0], actual: [2, 0] }), null);
  const tree = new GapTree();
  assert.throws(() => tree.open('history', 'obj', a, b));
  assert.throws(() => tree.open('unresolved', 'obj', a, a));
  assert.ok(tree.open('unresolved', 'obj', a, b));
  assert.equal(tree.open('unresolved', 'obj', a, b), false);
  b.actual[0] = 9;
  assert.deepEqual(tree.graph.nodes.get('gap/1/counterexample').properties.actual, [0, 0]);
});
test('Ten SS18 misses retain ten controls and four distinct questions', () => {
  const g = extra.games.find((g) => g.code === 'SS18');
  assert.equal(g.pairsFound.length, 10);
  assert.equal(new Set(g.pairsFound.map((p) => p[1])).size, 10);
  assert.equal(g.summary.questions, 4);
  assert.equal(g.summary.errorFrames, 4);
  assert.equal(
    extra.games.reduce((n, x) => n + x.summary.matched, 0),
    54,
  );
  assert.equal(
    extra.games.reduce((n, x) => n + x.exclusions.length, 0),
    12,
  );
});
test('Archive contains only development trees, each question has competing hypotheses and a witness', () => {
  const trees = JSON.parse(gunzipSync(readFileSync(new URL('AN315-trees.gz', import.meta.url))));
  assert.equal(trees.length, survey.splits.development.withQuestions);
  for (const { code, before, after } of [...trees, ...extra.games]) {
    assert.equal(manifest.games.find((g) => g.code === code).split, 'development');
    assert.equal(before.nodes.length, 1);
    const ids = new Map(after.nodes);
    const questions = after.nodes.filter(([, node]) => node.type === 'contrast');
    const counts = new Map();
    for (const { subject, object, relation } of after.edges) {
      assert.ok(ids.has(subject) && ids.has(object));
      const key = subject + '/' + relation;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    for (const [id, node] of questions) {
      assert.equal(node.properties.status, 'open');
      assert.equal(counts.get(id + '/alternative'), 2);
      assert.equal(counts.get(id + '/counterexample'), 1);
      if (node.properties.kind !== 'transport') assert.equal(counts.get(id + '/support'), 1);
    }
  }
});

test('SS11 divergence survives full public packet comparison and identical commanded action', () => {
  const example = survey.games
    .find((g) => g.code === 'SS11')
    .revisited.find((r) => r.refs.join(',') === '85,136');
  assert.ok(example.samePacket && example.sameCommand);
  assert.equal(example.differentCells, 2);
  assert.equal(example.level, 2);
  assert.deepEqual(
    example.history.map((h) => h.sameFrame),
    [true, true, false],
  );
  assert.ok(example.history.every((h) => !h.sameCommand));
});
test('All 137 games accounted for, with missing identities outside the score', () => {
  assert.equal(survey.games.length, 137);
  assert.equal(survey.total.counts.joint, 1686);
  for (const g of survey.games) {
    const spec = manifest.games.find((s) => s.code === g.code);
    assert.equal(spec.steps, (g.stats.steps ?? 0) + spec.excluded.length);
    assert.equal(
      g.questions,
      ['history', 'unresolved', 'transport', 'context'].reduce((n, k) => n + (g.stats[k] ?? 0), 0),
    );
  }
});
