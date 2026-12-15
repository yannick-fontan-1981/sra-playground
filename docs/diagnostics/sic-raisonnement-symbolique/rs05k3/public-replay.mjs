// Reconstruct public rasters only. Archived commands are never exposed to a planner.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
const [source, code, out] = process.argv.slice(2);
const r = readFileSync(source, 'utf8')
  .trim()
  .split(/\r?\n/)
  .map(JSON.parse)
  .find((x) => x.code === code);
assert.ok(r && !r.recoveries.reset && !r.recoveries.undo && r.reason === 'target_levels_completed');
import { sourceBackend } from '../../../../scripts/sic-study-source-games.mjs';
const host = createGameDispatcher(() => sourceBackend(process.cwd()));
let b = await host.dispatch({ type: 'load', code, level: 1 });
const trajectory = createHash('sha256'),
  entries = [];
for (const [id, data, , , count, credits] of r.effects) {
  const before = b;
  const action = data ? { id, data } : { id };
  b = await host.dispatch({ type: 'action', actionId: id, ...(data ? { data } : {}) });
  assert.equal(b.frames.length, count);
  assert.equal(b.levelsCompleted, credits);
  entries.push({
    level: before.level,
    frame: before.frame,
    actions: before.availableActionIds,
    action,
    after: b.frame,
    credit: b.levelsCompleted > before.levelsCompleted,
  });
  trajectory.update(JSON.stringify([action, b.frame, b.frames, b.level, b.levelsCompleted, b.state]));
}
assert.equal(entries.length, r.actions);
assert.equal(trajectory.digest('hex'), r.trace);
writeFileSync(out, JSON.stringify({ trace: r.trace, entries }), { flag: 'wx' });
console.log(code, r.trace, entries.length, b.levelsCompleted);
