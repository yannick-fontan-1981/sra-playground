import test from 'node:test';
import assert from 'node:assert/strict';
import { unpack } from './an352-io.mjs';
import { read } from './an316-io.mjs';
import { scene, fit } from '../../../../../src/gsa/effect-laws.mjs';
import { commonEffects, execute, synthesize, form } from '../../../../../src/gsa/effect-synthesis.mjs';
const support = (m) => new Map(m);
function context(atoms) {
  return {
    atoms,
    s: scene(Array.from({ length: 6 }, () => Array(8).fill(0))),
    cache: new Map(),
    vectors: {},
  };
}
test('AN543 shared pixels require two distinct witnesses with consistent values', () => {
  const a = support([
      [2, 5],
      [4, 2],
    ]),
    b = support([
      [2, 5],
      [4, 3],
    ]);
  assert.equal(commonEffects([a, null]).size, 0);
  assert.deepEqual([...commonEffects([a, b])], [[2, 5]]);
});
test('AN544 offsets rebind to unseen shapes and colours and never wrap at the boundary', () => {
  const learned = synthesize(context({ last: support([[0, 1]]) }), support([[1, 1]]));
  const node = learned.solutions[0].node;
  assert.deepEqual(node, ['move', 'last', [1, 0]]);
  for (const [i, c] of [
    [11, 3],
    [18, 7],
  ]) {
    const input = context({
      last: support([
        [i, c],
        [i + 8, c],
      ]),
    });
    assert.deepEqual(
      [...execute(node, input)],
      [
        [i + 1, c],
        [i + 9, c],
      ],
    );
  }
  assert.equal(execute(node, context({ last: support([[7, 2]]) })), null);
  assert.equal(execute(node, context({})), null);
});
test('AN545 conflicting writes abstain and subtraction can remove support regardless of colour', () => {
  const ctx = context({
    a: support([
      [2, 3],
      [4, 5],
    ]),
    b: support([[4, 7]]),
  });
  assert.equal(execute(['union', 'a', 'b'], ctx), null);
  assert.deepEqual([...execute(['except', 'a', 'b'], ctx)], [[2, 3]]);
});
test('AN546 recursive residual search can synthesize a third independent component', () => {
  const ctx = context({ a: support([[0, 1]]), b: support([[2, 2]]), c: support([[6, 3]]) });
  const goal = support([
    [0, 1],
    [2, 2],
    [6, 3],
  ]);
  assert.equal(synthesize(ctx, goal).solutions.length, 0);
  const { solutions } = synthesize(ctx, goal, 'closure');
  assert.ok(solutions.length);
  for (const { node } of solutions) assert.equal(fit(execute(node, ctx), goal), 1);
  assert.equal(form(['move', 'last', [2, 3]]), form(['move', 'last', [-1, 4]]));
});
test('AN548 no invention can explain its own training observation or survive a direct contradiction', () => {
  for (const id of ['AN548', 'AN551-closure'])
    for (const { events, births } of unpack(id)) {
      const born = new Set(),
        denied = new Set();
      for (const e of events) {
        for (const c of [e.strict, e.attempt].filter(Boolean)) {
          assert.ok(born.has(c.id));
          assert.notEqual(births[c.id].source, e.state);
          assert.ok(!denied.has(c.id + '/' + e.i));
        }
        for (const c of [e.strict, e.attempt].filter(Boolean)) if (!c.correct) denied.add(c.id + '/' + e.i);
        if (e.born?.length) assert.ok(!e.covered && e.hard && e.changed);
        for (const b of e.born ?? []) born.add(b);
      }
    }
});
test('AN549 public forks compare different commands and keep neutral effects separate', () => {
  for (const id of ['AN549', 'AN551-pairs']) {
    const { records, stats } = read(id + '.json');
    assert.equal(records.filter((r) => r.scores && r.sites > 0).length, stats.different);
    for (const r of records.filter((r) => r.scores)) {
      assert.notEqual(r.i, r.other);
      for (const s of Object.values(r.scores)) if (s.exact) assert.equal(s.different, r.sites > 0);
    }
  }
});
test('AN550-552 matched budget and replay of every winning native sequence', () => {
  const { total, rows } = read('AN552.json'),
    { checks } = read('AN552-replay.json');
  assert.equal(rows.length, 137);
  for (const [k, t] of Object.entries(total)) {
    const passed = checks.filter((c) => c.trials.some((x) => x.arm === k));
    assert.ok(passed.every((c) => c.completed > 0));
    assert.deepEqual([...new Set(passed.map((c) => c.code))].sort(), t.wins);
    assert.equal(passed.flatMap((c) => c.trials.filter((x) => x.arm === k)).length, t.episodes);
    for (const { paths } of rows) assert.equal(paths[k].runs[0].path, paths.baseline.runs[0].path);
  }
});
