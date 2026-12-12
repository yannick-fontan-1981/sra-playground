import test from 'node:test';
import assert from 'node:assert/strict';
import { cavityAccessChoice } from '../src/sic/choice-motion-rationales.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const comparison = { probe: 'ACTION2', alternative: 'ACTION3', criterion: 'fewer_returns',
  witnessedReturns: 0, alternativeReturns: 1, otherInputs: 1,
  nearestAlternatives: [{ action: 'ACTION3', returns: 1, deferred: false }] };
const boxes = [[2, 4, 3, 5], [8, 0, 9, 1]];
function check(openings: number[][], depth = 0, slots = openings.length) {
  const choice = cavityAccessChoice({ strategy: 'compare_access_to_slot', command: 'ACTION2',
    slots, openings, frontier: { comparison, depth } } as never, ['start']);
  assert.ok(isReasoningClause(choice.expected));
  return renderSentence(choice.expected!);
}
test('Two centers are enough to identify both sites without asserting entry', () => {
  assert.equal(check(boxes), 'Compare pixel (3, 5) and pixel (9, 1) during the animation. Check whether a matching piece crosses through a candidate opening, stops in it, or stays outside.');
  assert.match(check([...boxes].reverse()), /^Compare pixel \(9, 1\) and pixel \(3, 5\)/);
});
test('Require a direct test with exactly two measured openings', () => {
  assert.doesNotMatch(check(boxes, 1), /during the animation/);
  assert.doesNotMatch(check(boxes, 0, 3), /during the animation/);
  assert.match(check([...boxes, [0, 1, 1, 2]]), /^Compare the candidate openings/);
});
