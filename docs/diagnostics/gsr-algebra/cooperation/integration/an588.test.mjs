import test from 'node:test';
import assert from 'node:assert/strict';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { opportunities, relations, achieved } from '../../../../../src/gsa/objective-relations.mjs';
import { candidates, selectModel } from '../../../../../src/gsa/win-hypotheses.mjs';
import { trigger, applies } from '../../../../../src/gsa/local-trigger.mjs';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';

test('AN578 only a joint effect creates contact and it needs two gestures', () => {
  for (const [a, b] of [
    [1, 2],
    [4, 7],
  ]) {
    const s = scene([
      [0, 0, 0, 0, 0],
      [a, 0, 0, b, 0],
      [0, 0, 0, 0, 0],
    ]);
    const options = [
      { i: 0, best: new Map([[6, a]]) },
      { i: 1, best: new Map([[7, b]]) },
    ];
    const { rows, pairs } = opportunities(s, options, [], [{ id: 1 }, { id: 2 }]);
    const key = 'touch/' + a + '/' + b;
    assert.ok(!achieved(key, relations(s)));
    assert.ok(rows.every((r) => !r.goals.includes(key)));
    assert.ok(pairs[0].goals.includes(key));
    const ideas = { ranking: rows.map((r) => ({ ...r, score: 1, strength: 0 })), pairs };
    const includes = (p) => p.some((v) => v.goals.includes(key));
    assert.ok(includes(candidates(ideas, 2)));
    assert.ok(!includes(candidates(ideas, 1)));
    assert.ok(!includes(candidates(ideas, 2, new Set([key]))));
  }
});
test('AN582 family exclusion holds for every game, including every rule', () => {
  const fits = read('AN582.json').models;
  for (const { fold } of unpack('AN505')) {
    const m = selectModel(fits, fold);
    assert.ok(!m.folds.includes(fold));
    assert.ok(m.rules.every((r) => r.support.length >= 2 && !r.support.includes(fold)));
  }
  assert.throws(() => selectModel([{ exclude: null, folds: ['x'] }], 'x'));
});
test('AN584 scoring and fresh versus familiar menus are reproducible', async () => {
  await import('./an584.mjs');
  const s = read('AN584.json');
  assert.equal(s.paths, 274);
  assert.equal(s.all.repeated, 0);
  assert.equal(s.all.menus - s.all.seen, s.fresh.menus);
  assert.ok(s.all.reached > s.all.afterReached);
});
test('AN585 no separating rule for incompatible labels, conjunction and absence allowed', () => {
  assert.equal(trigger(['a'], [['a']]), null);
  assert.equal(trigger(['x'], []), null);
  const rule = trigger(['x'], [[], ['x', 'y']]);
  assert.equal(rule.length, 2);
  assert.ok(applies(rule, ['x']));
  assert.ok(!applies(rule, []) && !applies(rule, ['x', 'y']));
  for (const seed of unpack('AN585')) {
    if (!seed.need) continue;
    assert.ok(applies(seed.need, seed.positive.facts));
    assert.ok(seed.negatives.every((e) => !applies(seed.need, e.facts)));
    assert.ok(
      seed.hold.every(([k, e]) => k !== seed.positive.state && applies(seed.need, e.facts) === e.prediction),
    );
  }
});
test('AN586 lockstep, equal ceilings, no visual credit on transition and independent replay', async () => {
  await import('./an588.mjs');
  const { fixed } = read('AN588.json');
  assert.equal(fixed.witness.trials, 19);
  assert.deepEqual(fixed.investigate.added, ['SPOR']);
  assert.deepEqual(fixed.visual.added, ['LS19']);
  assert.equal(fixed.investigate.lost.length + fixed.visual.lost.length, 0);
  for (const i of [0, 1, 2])
    for (const g of unpack('AN586-' + i)) {
      for (const rs of Object.values(g.branches))
        for (const e of rs[2].events) {
          if (e.objective && e.pass) assert.equal(e.objective.hit, null);
        }
    }
  const replay = read('AN588-replay.json');
  assert.ok(replay.checks.every((r) => r.completed > 0));
});

test('AN588 local reuse requires earlier evidence and a native terminal response', () => {
  const reuse = read('AN588-reuse.json');
  assert.equal(reuse.length, 9);
  for (const game of reuse) {
    for (const event of game.trace) {
      if (event.expected) assert.ok(game.rules.some((r) => r.i === event.i));
      if (event.pass) assert.ok(event.completed > 0);
      if (!event.changed) assert.equal(event.pass, event.controlPass);
    }
  }
});
