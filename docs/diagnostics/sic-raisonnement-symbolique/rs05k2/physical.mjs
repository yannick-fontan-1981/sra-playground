// Reuse recorded commands, without invoking a planner or claiming a causal veto.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sourceBackend } from '../../../../scripts/sic-study-source-games.mjs';
const ref = readFileSync(process.argv[2], 'utf8')
  .trim()
  .split(/\r?\n/)
  .map(JSON.parse)
  .find((r) => r.code === 'FITE');
const engine = await sourceBackend(process.cwd());
const runs = [];
const actions = ref.effects.slice(0, ref.levelStats[0].actions);
for (const omit of [[], [1, 2, 3], [4]]) {
  let state = await engine.dispatch({ type: 'load', code: ref.code, level: 1 });
  let used = 0;
  for (const [i, [id, data]] of actions.entries()) {
    if (omit.includes(i + 1)) continue;
    assert.ok(state.availableActionIds.includes(id));
    state = await engine.dispatch({ type: 'action', actionId: id, ...(id === 6 ? { data } : {}) });
    used++;
    if (state.levelsCompleted) break;
  }
  runs.push({ omit, used, credits: state.levelsCompleted });
}
assert.deepEqual(
  runs.map((x) => x.credits),
  [1, 1, 0],
);
console.log(JSON.stringify(runs));
