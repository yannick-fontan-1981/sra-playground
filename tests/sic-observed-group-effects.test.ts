import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativeBox } from '../src/logos-engine/v6-native-types.ts';
import { measureGroupResponse } from '../src/sic/observed-group-effects.ts';

test('scope evidence points to the frame that distinguishes a group response from a whole-board response', () => {
  const sites: NativeBox[] = [[1, 1, 1, 1], [4, 1, 4, 1], [1, 4, 1, 4], [4, 4, 4, 4]];
  const before = Array.from({ length: 7 }, () => Array<number>(7).fill(0));
  for (const [x, y] of sites) before[y]![x] = 2;

  const response = (...members: number[]) => {
    const frame = before.map(row => [...row]);
    for (const member of members) {
      const [x, y] = sites[member]!;
      frame[y]![x] = 5;
    }
    return frame;
  };

  const witnesses: number[] = [];
  const report = (index: number) => witnesses.push(index);
  assert.deepEqual(measureGroupResponse(before, [before, response(0, 1), response(1)], sites, report),
    { tested: [0, 1], reachesEverySite: false });
  assert.deepEqual(measureGroupResponse(before, [before, response(0, 1), response(0, 1, 2, 3)], sites, report),
    { tested: [0, 1], reachesEverySite: true });
  assert.equal(measureGroupResponse(before, [before, response(0, 1), response(0, 1, 2)], sites, report), null);
  assert.deepEqual(witnesses, [1, 2]);
});
