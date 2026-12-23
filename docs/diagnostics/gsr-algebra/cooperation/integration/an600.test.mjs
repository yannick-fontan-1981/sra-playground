import test from 'node:test';
import assert from 'node:assert/strict';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { context, forecast, trainLocal, timing } from '../../../../../src/gsa/goal-views.mjs';
import { temporalFacts, temporalRule } from '../../../../../src/gsa/ordered-trigger.mjs';
import { applies } from '../../../../../src/gsa/local-trigger.mjs';
import { evaluate, revise, choose, newStart } from '../../../../../src/gsa/finish-policy.mjs';
import { selectViews, fitViews } from '../../../../../src/gsa/finish-models.mjs';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
test('AN589 objects approach and touch by signature across palette changes', () => {
  for (const [x, y] of [
    [1, 2],
    [3, 4],
  ]) {
    const s = scene([
      [0, 0, 0, 0, 0],
      [0, x, 0, y, 0],
      [0, 0, 0, 0, 0],
    ]);
    const ctx = context(s, s, []);
    const q = forecast(
      ctx,
      {
        i: 0,
        best: new Map([
          [6, 0],
          [7, x],
        ]),
      },
      { id: 1 },
    );
    assert.ok(q.objects.moves && q.objects.contact && q.objects.approach && q.scene.touch);
    assert.equal(s.pixels[6], x);
  }
});
test('AN590 repeated signatures remain ambiguous', () => {
  const s = scene([
    [0, 0, 0, 0, 0],
    [0, 1, 0, 1, 0],
    [0, 0, 0, 0, 0],
  ]);
  const a = context(s, s, []);
  assert.ok(a.preparedObjects.ambiguous);
  assert.ok(!a.preparedObjects.moves);
});
test('AN591 positives cannot be separated by an unstable literal', () => {
  const e = (pass, scene) => ({ pass, i: 1, facts: { scene, objects: [], time: [] } });
  const rules = trainLocal([e(true, ['a', 'b']), e(true, ['b']), e(false, [])]);
  assert.deepEqual(rules, [{ kind: 'scene', i: 1, need: ['b'] }]);
  assert.deepEqual(trainLocal([e(true, ['a']), e(false, ['a'])]), []);
});
test('AN592 survivors resist every attempted refutation', () => {
  for (const j of [0, 1, 2])
    for (const g of unpack('AN592-' + j)) {
      for (const r of g.remaining)
        assert.ok(g.probes.every((t) => t.i !== r.i || t.votes[r.kind] === t.pass));
    }
});
test('AN593 reconstruct every model without target family or reserve', () => {
  const games = unpack('AN594'),
    fits = read('AN594.json').models;
  for (const f of fits)
    assert.deepEqual(
      JSON.parse(
        JSON.stringify(
          fitViews(
            games.filter((g) => g.split === 'development'),
            f.exclude,
          ),
        ),
      ),
      f,
    );
  for (const g of games) assert.ok(selectViews(fits, g.fold));
  assert.throws(() => selectViews([{ exclude: null, folds: ['x'] }], 'x'));
});
test('AN594 disagreements prompt investigation only early, revision is leaf-specific', () => {
  const a = { mean: 0.4, spread: 0.8, i: 0 },
    b = { mean: 0.5, spread: 0, i: 1 };
  assert.equal(choose([a, b], 'adaptive', 1).row.i, 0);
  assert.equal(choose([a, b], 'adaptive', 5).row.i, 1);
  assert.equal(choose([a, b], 'adaptive', 1, [0]).row.i, 1);
  const leaf = (p) => ({ path: [['x', p > 0.5]], p });
  const fork = { test: 'x', yes: leaf(0.8), no: leaf(0.2) };
  const tree = { scene: fork, objects: fork, time: fork };
  const menu = [true, false].map((x, i) => ({ i, scene: { x }, objects: { x }, time: { x } }));
  const misses = new Map(),
    prior = evaluate(menu, tree);
  revise(misses, prior[0]);
  const next = evaluate(menu, tree, misses);
  assert.ok(next[0].mean < prior[0].mean);
  assert.equal(next[1].mean, prior[1].mean);
  assert.equal(
    newStart(
      [
        { i: 0, volume: 5 },
        { i: 1, volume: 1 },
      ],
      [0],
    ),
    1,
  );
});
test('AN595-600 paired trajectories, counterfactuals and independent native replays', async () => {
  await import('./an595.mjs');
  await import('./an600.mjs');
  const r = read('AN600.json');
  assert.equal(r.campaigns.different, 128);
  assert.equal(r.controls.pass, 0);
  assert.equal(r.controls.alternateFinishes, 46);
  assert.ok(r.replay.passed > 0);
});
test('AN600 order can distinguish identical counts, even across a gap', () => {
  const positive = [2, 3, 1],
    negative = [1, 3, 2];
  assert.ok(temporalFacts(positive, 0).includes('order/2/1'));
  assert.ok(!temporalFacts(negative, 0).includes('order/2/1'));
  assert.equal(timing([], 0).again, false);
  const rule = temporalRule(
    [
      { i: 0, path: positive, pass: true },
      { i: 0, path: negative, pass: false },
    ],
    0,
  );
  assert.ok(applies(rule, temporalFacts(positive, 0)) && !applies(rule, temporalFacts(negative, 0)));
  for (const g of unpack('AN600-check'))
    for (const e of g.examples) assert.equal(applies(g.need, temporalFacts(e.path, g.i)), e.prediction);
});
