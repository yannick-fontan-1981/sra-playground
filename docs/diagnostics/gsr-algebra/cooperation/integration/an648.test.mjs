import assert from 'node:assert/strict';
import test from 'node:test';
import { unpack } from './an352-io.mjs';
import { read } from './an316-io.mjs';
import { factorial, choices } from '../../../../../src/gsa/causal-links.mjs';
import { induce, recall, duration, dispatch, orient } from '../../../../../src/gsa/functional-relay.mjs';
const off = { bits: [0, 0], n: 0 },
  on = { bits: [1, 0], n: 1 };
function example() {
  const paths = choices([1, 2, 3], 0, 4, 5);
  return paths.map((path, r) =>
    path.map((i, j) => ({
      i,
      state: path.slice(0, j).join('/'),
      after: path.slice(0, j + 1).join('/'),
      pass: r === 0 && j === 2,
      effect: i === 2 && path[0] === 1 ? on : off,
    })),
  );
}
test('AN639–640 require both controlled effects with a fixed outcome gesture', () => {
  const e = example();
  assert.equal(factorial(...e, 0).chain, true);
  e[4][0].effect = on;
  assert.equal(factorial(...e, 0).chain, false);
  e[4][0].effect = off;
  e[3].at(-1).pass = true;
  assert.equal(factorial(...e, 0).necessary, false);
  e[3].pop();
  assert.equal(factorial(...e, 0), null);
  const f = example();
  f[2][2].i = 7;
  assert.equal(factorial(...f, 0), null);
  const g = example();
  g[1][0].state = 'unpaired';
  assert.equal(factorial(...g, 0), null);
});
test('AN641 exclude all related sources and give at most one vote per family', () => {
  const all = [0, 1, 2].flatMap((i) => unpack('AN640-' + i));
  const rule = induce(all, null);
  for (const s of all) {
    const rest = all.filter((r) => r.fold !== s.fold);
    assert.deepEqual(induce(all, s.fold), induce(rest, s.fold));
    assert.deepEqual(induce([{ ...s, split: 'validation' }], null), { returns: [], clocks: [] });
  }
  assert.equal(duration([]), null);
  assert.equal(duration([...rule.clocks, ...rule.clocks]), duration(rule.clocks));
  assert.equal(
    duration([
      { fold: 1, dose: 2 },
      { fold: 1, dose: 7 },
      { fold: 2, dose: 3 },
    ]),
    3,
  );
});
test('AN642 do not replay a return on a stale state or mistake a failed preparation for a contact', () => {
  const plan = {
    geometry: { a: 3, b: 4 },
    route: { path: [0, 1, 0], after: ['p', 'q'] },
    clocks: [{ fold: 5, dose: 2 }],
  };
  assert.equal(dispatch(plan, [{ after: 'stale' }], 'analogy'), null);
  const events = [{ after: 'p' }, { after: 'q' }];
  assert.equal(dispatch(plan, events, 'analogy').i, 0);
  assert.equal(dispatch(plan, events, 'wrong').i, 1);
  const timing = { ...plan, route: null };
  assert.equal(dispatch(timing, [{ i: 3, effect: off }], 'analogy'), null);
  assert.equal(
    dispatch(
      timing,
      [
        { i: 3, effect: on },
        { i: 3, effect: on },
      ],
      'analogy',
    ).i,
    4,
  );
  assert.equal(dispatch({ ...timing, clocks: [] }, [], 'analogy'), null);
  assert.equal(orient([[0]], [], []), null);
});
test('AN643 the return requires an observed contrast at the same initial state', () => {
  const t = { fold: 1, types: ['direction', 'direction'], effects: [on, on], signs: [1, 0, 1] };
  const a = { state: 's', after: 'p', i: 0, effect: on },
    b = { state: 'p', after: 'q', i: 1, effect: on };
  const control = { state: 's', i: 1, effect: off };
  const run = (c) => recall([t], [{ id: 1 }, { id: 2 }], [{ events: [a, b] }, { events: [c] }]);
  assert.deepEqual(run(control).path, [0, 1, 0]);
  assert.equal(run({ ...control, state: 'x' }), null);
  assert.equal(run({ ...control, effect: on }), null);
});
test('AN644–648 reconcile the paired receipts and retain the fixed-duration counterexample', async () => {
  const { default: r } = await import('./an648.mjs');
  for (const [j, s] of r.series.entries()) {
    assert.equal(s.games, 137);
    assert.equal(s.reserve, 35);
    assert.deepEqual(s.stats.analogy.gained, ['SP80']);
    assert.deepEqual(s.stats.analogy.lost, []);
    assert.deepEqual(s.stats.noSources.won, s.stats.analogy.won);
    assert.deepEqual(s.afterFixed, []);
    const check = read('AN647' + (j ? '-alt' : '') + '.json').checks[0];
    assert.equal(check.trials.length, 64);
    assert.ok(check.trials.every((t) => t.result.chain));
    assert.ok(check.doses.every((t) => !t.alone && t.outcomes.every((x) => x !== null)));
    assert.deepEqual(s.checks[0].finishes, [[3, 4]]);
    assert.ok(check.omissions.every((t) => !t.pass));
  }
});
