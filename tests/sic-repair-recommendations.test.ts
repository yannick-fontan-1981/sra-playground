import assert from 'node:assert/strict';
import test from 'node:test';
import { repairRecommendations } from '../src/sic/repair-recommendations.ts';
import { commonRecommendation, sharedRecommendations } from '../src/sic/inner-voice-rivals.ts';

for (const [x, y, ink] of [
  [1, 5, 7],
  [11, 2, 3],
] as const) {
  test('Keep different evidence while grouping equivalent presentations at ' + x + ',' + y, () => {
    const key = (i: number) => JSON.stringify([[x + i, y], [2, 1], ink]);
    const point = (i: number) => ({ point: [x + i, y + 1] as const, value: ink });
    const entry = (i: number, ...ids: number[]) => [key(i), { before: 0, sources: ids.map(point) }] as const;
    const a = new Map([entry(1, 2, 3), entry(4, 5)]);
    const alias = new Map([entry(4, 5), entry(1, 3, 2)]);
    const other = new Map([entry(4, 6), entry(1, 9)]);
    const single = repairRecommendations('seen', [a, alias]);
    assert.deepEqual(single, { supports: 1, shared: [key(1), key(4)] });
    assert.deepEqual(repairRecommendations('seen', [a, alias, other]), {
      supports: 2,
      shared: single.shared,
    });
    other.delete(key(1));
    assert.deepEqual(repairRecommendations('seen', [a, alias, other]), { supports: 2, shared: [key(4)] });
    other.clear();
    assert.deepEqual(repairRecommendations('seen', [a, other]).shared, []);
  });
}
test('A possible agreement does not choose between equally supported commands or override a conflicting model', () => {
  const view = (model: string, ...allowed: string[]) => ({ history: 'now', model, allowed });
  const a = view('a', 'u', 'v', 'w'),
    b = view('b', 'w', 'v');
  assert.deepEqual(sharedRecommendations('now', [a, b]), ['v', 'w']);
  assert.equal(commonRecommendation('now', a.allowed, ['a', 'b'], [a, b]), undefined);
  assert.deepEqual(sharedRecommendations('now', [a, b, view('c', 'u')]), []);
  assert.deepEqual(sharedRecommendations('now', [a, b, view('c', 'v')]), ['v']);
  assert.deepEqual(sharedRecommendations('now', [a, a]), []);
  assert.deepEqual(sharedRecommendations('now', [a, { ...b, history: 'old' }]), []);
});
