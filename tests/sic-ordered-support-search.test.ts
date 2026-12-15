import assert from 'node:assert/strict';
import test from 'node:test';
import { searchOrderedSupports, applySupportStep } from '../src/logos-engine/ordered-support-search.ts';
import { stackQuestions, conservedWidth } from '../src/sic/resource-questions.ts';

for (const [start, target] of [
  [[[12, 5], [], []], 2],
  [[[], [10, 8, 4], [], []], 0],
] as [number[][], number][]) {
  test('keep the transfer constraint local to the next action ' + target, () => {
    const order = [...start.keys()];
    const end = (state: number[][]) => state[target]!.length === start.flat().length;
    const solve = (permit?: (a: number, b: number) => boolean) =>
      searchOrderedSupports(start, order, end, 12000, Infinity, permit);
    const first = solve().path![0]!;
    const alternative = solve((a, b) => a !== first[1] || b !== first[2]).path;
    assert.ok(alternative);
    assert.notDeepEqual(alternative[0], first);
    const forced = solve((a, b) => a === alternative[0]![1] && b === alternative[0]![2]).path;
    assert.deepEqual(forced, alternative);
    const initial = structuredClone(start);
    let state = start;
    for (const step of alternative) {
      const [piece, source, destination] = step;
      const facts = stackQuestions('frame', state);
      assert.equal(conservedWidth(facts, source), piece);
      assert.equal(
        conservedWidth(
          facts.filter((q) => q.id !== 'C04'),
          source,
        ),
        undefined,
      );
      state = applySupportStep(state, step);
      assert.equal(state[destination]!.at(-1), piece);
    }
    assert.ok(end(state));
    assert.deepEqual(start, initial);
    assert.equal(solve(() => false).path, null);
    const bound = searchOrderedSupports(start, order, end, 1, 10);
    assert.equal(bound.stateBound, true);
    assert.equal(bound.expanded, 1);
    assert.equal(bound.path, null);
    assert.equal(searchOrderedSupports(start, order, end, 12000, 1).depthBound, true);
  });
}
