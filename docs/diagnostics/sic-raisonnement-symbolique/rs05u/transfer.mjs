import assert from 'node:assert/strict';
import { retainedSetting } from '../../../../src/sic/retained-setting.ts';
function simulate(stages, held, policy) {
  let changes = 0;
  const order = [];
  for (const [i, g] of stages.entries()) {
    let left = g.slice();
    while (left.length) {
      const following = stages[i + 1] ?? [];
      const choice =
        policy === 'common'
          ? retainedSetting([left, ...stages.slice(i + 1)], held).best.setting
          : left.includes(held)
            ? held
            : policy === 'direct'
              ? (left.find((x) => !following.includes(x)) ?? left[0])
              : left[0];
      changes += Number(choice !== held);
      order.push(choice);
      held = choice;
      left = left.filter((x) => x !== choice);
    }
  }
  return { changes, order };
}
const groups = Array.from({ length: 7 }, (_, n) => [0, 1, 2].filter((i) => (n + 1) & (1 << i)));
const result = [];
for (const depth of [2, 3, 4]) {
  const rows = [];
  const visit = (stages) => {
    if (stages.length < depth) {
      for (const group of groups) visit([...stages, group]);
      return;
    }
    for (const initial of [-1, 0, 1, 2]) {
      const common = simulate(stages, initial, 'common'),
        local = simulate(stages, initial, 'local'),
        direct = simulate(stages, initial, 'direct');
      assert.equal(common.changes, retainedSetting(stages, initial).best.changes);
      assert.ok(common.changes <= direct.changes && common.changes <= local.changes);
      rows.push({ initial, stages, common, direct, local });
    }
  };
  visit([]);
  const better = rows.filter((r) => r.common.changes < r.direct.changes);
  result.push({
    depth,
    cases: rows.length,
    betterThanLocal: rows.filter((r) => r.common.changes < r.local.changes).length,
    betterThanDirect: better.length,
    example: better[0],
  });
}
console.log(JSON.stringify(result, null, 2));
