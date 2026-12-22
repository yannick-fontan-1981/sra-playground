import test from 'node:test';
import assert from 'node:assert/strict';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { basis, context, compareActions } from '../../../../../src/gsa/intervention-effects.mjs';
import { proposal, judge } from '../../../../../src/gsa/causal-pair.mjs';
import { dependency, identify, locate, verify } from '../../../../../src/gsa/factorial-effects.mjs';
import { disproved } from '../../../../../src/gsa/pair-revision.mjs';
import { read } from './an316-io.mjs';
const block = (a, results) =>
  basis({
    origin: { frame: a, digest: 'origin' },
    results: results.map((frame) => ({ frame, comparable: true })),
  });
test('AN553-556 common drift cannot be a lever, transfer follows colour and shape instead of the command index', () => {
  for (const [x, c, n, flip] of [
    [1, 1, 1, false],
    [3, 7, 2, true],
    [2, 4, 3, false],
  ]) {
    const row = (pos) => [Array.from({ length: 14 }, (_, k) => (k >= pos && k < pos + n ? c : 0))];
    const l = row(x),
      r = row(x + 1);
    l[0][13] = r[0][13] = 9;
    const b = block(row(x), flip ? [r, l] : [l, r]);
    assert.equal(b.common.size, 1);
    const s = scene(row(x + 3));
    const z = compareActions(b, s, Number(flip), Number(!flip));
    assert.deepEqual(
      [...z.direct],
      [
        [x + 3, [c, 0]],
        [x + 3 + n, [0, c]],
      ],
    );
    assert.deepEqual(z.direct, z.separate);
  }
});
test('AN557 ambiguous alignment and unrelated alternatives do not license a certain effect', () => {
  const b = block([[1, 0, 0, 2, 0, 0]], [[[0, 0, 0, 0, 0, 0]], [[1, 0, 0, 2, 0, 0]]]);
  const shifted = scene([[0, 1, 2, 0, 0, 0]]);
  assert.equal(compareActions(b, shifted, 0, 1).direct.size, 0);
  assert.equal(compareActions(b, shifted, 0, 3), null);
  const second = { lead: 1, digest: 'origin' };
  assert.equal(context([b, second], 'origin', []), b);
  assert.equal(context([b, second], 'origin', [1]), second);
});
test('AN559-560 replacing either gesture is distinct from merely reaching two targets', () => {
  const b = block([[0, 0, 0]], [[[2, 0, 0]], [[0, 0, 4]]]);
  const plan = proposal(b, [[0, 0, 0]], [0, 1]);
  assert.deepEqual(plan.seq, [0, 1]);
  const f = { aa: [[2, 0, 0]], ab: [[2, 0, 4]], ba: [[2, 0, 4]], bb: [[0, 0, 4]] };
  assert.ok(judge(plan, f).selective);
  assert.equal(judge(plan, f).orderRequired, false);
  assert.equal(judge(plan, { ...f, bb: f.ab }).necessary, false);
  assert.equal(judge(plan, { ...f, bb: null }), null);
  assert.equal(judge(plan, { ...f, ba: null }).orderRequired, null);
  assert.equal(proposal(b, [[0, 0, 0]], [0]), null);
});
test('AN561-563 assignment survival, last command and ordered interaction have different truth tables', () => {
  assert.equal(dependency([1, 1, 1, 1]), 'constant');
  assert.equal(dependency([2, 2, 0, 0]), 'first');
  assert.equal(dependency([2, 0, 2, 0]), 'second');
  assert.equal(dependency([0, 3, 0, 0]), 'sequence');
  assert.equal(dependency([1, 0, 0, 1]), 'interaction');
  const m = identify([[[2, 0]], [[2, 0]], [[1, 0]], [[1, 0]]]);
  const a = scene([[1, 0]]),
    b = scene([[0, 1]]);
  const moved = locate(m.first, a, b, true);
  assert.deepEqual([...moved.keys()], [1]);
  assert.deepEqual(verify(moved, new Map([[1, [3, 3, 0, 0]]])), { role: true, values: false });
  assert.equal(verify(null, m.first), null);
});
test('AN564 a witnessed contradiction cancels the bonus, conflicting outcomes suspend the veto', () => {
  const s = scene([[0, 0]]),
    t = [[[0, 0, 1]]],
    a = { state: 'x', effect: 'a', p: { writes: new Map() } };
  assert.ok(disproved([a], 'x', s, t));
  assert.ok(!disproved([a], 'y', s, t));
  assert.ok(!disproved([a, { ...a, effect: 'b' }], 'x', s, t));
});
test('AN564 all paired native trials have an identical first command and a matching native replay for each pass', () => {
  const { total, rows } = read('AN564.json'),
    { checks } = read('AN564-replay.json');
  assert.equal(new Set(rows.map((t) => t.code)).size, 137);
  for (const { plans, code } of rows)
    for (const [arm, runs] of Object.entries(plans)) {
      assert.equal(runs.length, 3);
      for (const [i, r] of runs.entries()) {
        assert.equal(r.sequence.split('/')[0], plans.baseline[i].sequence.split('/')[0]);
        if (r.pass)
          assert.ok(
            checks.some(
              (c) =>
                c.code === code &&
                c.completed > 0 &&
                c.trials.some((t) => t.arm === arm && t.trial === i + 1),
            ),
          );
      }
    }
  assert.deepEqual(total.guard.wins, total.baseline.wins);
});
