import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retainedSetting } from '../src/sic/retained-setting.ts';
// Enumerate individual consumers, including repeats and non-contiguous
// uses of the same setting. This oracle does not require grouping.
function brute(stages: number[][], held: number): number {
  const [first, ...rest] = stages;
  if (!first) return 0;
  if (!first.length) return brute(rest, held);
  return Math.min(
    ...first.map((x, i) => Number(x !== held) + brute([first.filter((_, k) => k !== i), ...rest], x)),
  );
}
test('all triples over three settings and every starting setting match exhaustive consumer order', () => {
  const groups = Array.from({ length: 8 }, (_, mask) => [0, 1, 2].filter((i) => mask & (1 << i)));
  for (const a of groups)
    for (const b of groups)
      for (const c of groups)
        for (const held of [-1, 0, 1, 2]) {
          const stages = [a, b, c];
          const p = retainedSetting(stages, held);
          assert.equal(p?.best.changes ?? 0, brute(stages, held));
          const renamed = retainedSetting(
            stages.map((g) => g.map((x) => 7 - x * 2)),
            7 - held * 2,
          );
          if (p) assert.equal(renamed?.best.setting, 7 - p.best.setting * 2);
        }
});
test('repeated requirements, intervening layers, equal costs and the last usable setting', () => {
  for (const a of [
    [1, 1, 2],
    [1, 2, 1],
    [1, 2, 2],
  ])
    for (const b of [[1], [1, 3, 1], [4, 3]])
      for (const held of [1, 2, 3]) {
        const stages = [a, [], b, [1, 4]];
        assert.equal(retainedSetting(stages, held)?.best.changes, brute(stages, held));
      }
  assert.equal(
    retainedSetting(
      [
        [1, 2, 3],
        [1, 4],
      ],
      0,
    )?.best.setting,
    2,
  );
  assert.equal(retainedSetting([[1, 2], [3]], 2)?.best.setting, 2);
  assert.equal(retainedSetting([[1, 2], [3]], 0)?.best.setting, 1);
});
