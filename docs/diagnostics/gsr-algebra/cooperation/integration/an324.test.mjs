import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './an316-io.mjs';
import { measure, grammar, value } from '../../../../../src/gsa/observable-properties.mjs';
import { consensus, fitClock } from '../../../../../src/gsa/event-state.mjs';
import { stop } from '../../../../../src/gsa/learn-motion.mjs';
test('Grammar covers only declared types and preserves unresolved comparisons', () => {
  const { programs, groups, truncated } = read('AN318.json');
  assert.equal(truncated, false);
  assert.equal(groups.flat().length, programs.length);
  assert.equal(new Set(groups.flat()).size, programs.length);
  for (const p of programs) {
    if (p.op !== 'read') assert.equal(p.a.split(':')[0], p.b.split(':')[0]);
    assert.equal(value(p, {}), null);
  }
  assert.ok(grammar({ 'tick:a': 0, 'tick:b': 1 }, { expressionsPerTarget: 1, maxDepth: 3 }).truncated);
  assert.equal(stop({ id: 0, yes: true, no: true, fallback: false }, programs, {}), false);
});
test('Learned diagonal response predicate is invariant to translation, ink and command renaming', () => {
  const p = read('AN324.json').probe.expression;
  function apply(offset, ink, id, d) {
    const input = { observations: [Array.from({ length: 9 }, () => Array(9).fill(ink))], actions: [{ id }] };
    const t = { bbox: Array(4).fill(offset), color: ink, step: [0, 0] };
    return value(p, measure(input, t, d, 2, new Map([[1, t]])));
  }
  for (const offset of [1, 4])
    for (const ink of [3, 6])
      for (const id of [1, 3]) {
        assert.equal(apply(offset, ink, id, [-1, 1]), true);
        assert.equal(apply(offset, ink, id, [1, 0]), false);
      }
});
test('Incompatible clocks keep the question open', () => {
  const clocks = fitClock(
    [
      { history: [1], outcome: true },
      { history: [0], outcome: false },
    ],
    [1],
  );
  assert.equal(consensus(clocks, [1, 1]), null);
  const { natural, challenge } = read('AN321.json');
  assert.equal(challenge.reused, 8);
  assert.ok(challenge.swapped < challenge.correct);
  assert.ok(natural[0].fitted.length > 1);
});
