import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { retainedSetting } from '../../../../src/sic/retained-setting.ts';
const read = (f) => JSON.parse(readFileSync(f));
const common = read(new URL('active.json', import.meta.url));
const baseline = read(new URL('../rs05s/active.json', import.meta.url));
function collect(dir) {
  const g = read(dir + '/direct.jsonl');
  assert.equal(g.reason, 'target_levels_completed');
  assert.equal(g.authority, g.actions);
  assert.equal(g.levels, 6);
  return {
    version: readFileSync(dir + '/direct.sha', 'utf8').trim(),
    trace: g.trace,
    prefix: g.levelStats.map((l) => [l.actions, l.prefixHash]),
    commands: g.effects.map(([id, data]) => ({ id, data })),
    decisions: g.experiment.direct,
  };
}
const direct = process.argv[2] ? collect(process.argv[2]) : read(new URL('direct.json', import.meta.url));
assert.deepEqual(direct.prefix.slice(0, 5), baseline.prefix.slice(0, 5));
assert.equal(direct.commands.length, 75);
assert.equal(common.commands.length, 75);
assert.notEqual(direct.trace, common.trace);
const first =
  direct.commands.findIndex((c, i) => JSON.stringify(c) !== JSON.stringify(common.commands[i])) + 1;
const ties = [];
for (const r of direct.decisions) {
  const { options, best } = retainedSetting([r.pending, r.following], r.active);
  const cost = options.find((v) => v.setting === r.chosen).changes;
  if (r.chosen !== best.setting) ties.push({ at: r.at, cost, common: best.changes });
}
assert.ok(ties.every((t) => t.common === t.cost));
const summary = { first, ties, gestures: direct.commands.length };
if (process.argv[2]) console.log(JSON.stringify({ ...direct, summary }, null, 2));
else {
  assert.deepEqual(summary, direct.summary);
  console.log(summary);
}
