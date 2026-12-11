import test from 'node:test';
import assert from 'node:assert/strict';
import { observeDirectionalReturn } from '../src/sic/directional-return.ts';
import type { DecisionSprites } from '../src/sic/native-resolution.ts';
const before = [[0,1,2,3],[4,5,6,7]];
const scope = { sessionId: 'test', sequence: 5, command: 3, fromLevel: 2, toLevel: 2,
  frameCount: 1, decision: {sprites: []} as unknown as DecisionSprites };
function compare(after: number[][], frames = [after], inputs = [1,2], next = scope) {
  return observeDirectionalReturn(next, before, after, false, undefined, {
    before: { availableActionIds: [1,2] }, after: { availableActionIds: inputs, frames }
  }).decision?.sprites;
}
test('the only returned frame independently supplies the unchanged board', () => {
  const after = structuredClone(before);
  const [image] = compare(after)!;
  assert.deepEqual(image, {label:'Unchanged board',before,after});
  assert.notEqual(image!.before, image!.after);
});
test('changes outside the subject, missing frames, changed inputs and transitions disallow the still comparison', () => {
  const changed = [[0,1,2,3],[4,5,6,8]];
  assert.deepEqual(compare(changed), []);
  assert.deepEqual(compare(before, []), []);
  assert.deepEqual(compare(before, [changed]), []);
  assert.deepEqual(compare(before, [changed,before]), []);
  assert.deepEqual(compare(before, [before], [1]), []);
  assert.deepEqual(compare(before, [before], [1,2], {...scope,toLevel:3}), []);
});
