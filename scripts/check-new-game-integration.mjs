/** One initial native load per newly registered game. No actions or replays. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { getPlaygroundGame } from '../src/games/playground-catalog.ts';
import { createGameDispatcher } from '../src/runtime/native-game-dispatcher.ts';
const codes = JSON.parse(process.argv[2] ?? '[]');
assert.ok(Array.isArray(codes) && codes.length && codes.every(code => /^[A-Z0-9]{4}$/.test(code)));
const rows = [];
for (const code of codes) {
  const entry = getPlaygroundGame(code);
  assert.equal(entry?.group, 'experimental');
  assert.equal(entry.availability, 'playable');
  const dispatcher = createGameDispatcher(async () => { throw Error('A new native game reached the legacy fallback.'); });
  const first = await dispatcher.dispatch({ type: 'load', code });
  assert.equal(first.gameCode, code);
  assert.equal(first.state, 'NOT_FINISHED');
  assert.equal(first.level, 1);
  assert.equal(first.levelsCompleted, 0);
  assert.equal(first.levelCount, entry.levels);
  assert.equal(first.framesOnly, true);
  assert.ok(first.frames.length > 0);
  assert.deepEqual(first.frames.at(-1), first.frame);
  for (const frame of first.frames) {
    assert.equal(frame.length, 64);
    for (const row of frame) {
      assert.equal(row.length, 64);
      assert.ok(row.every(pixel => Number.isInteger(pixel) && pixel >= 0 && pixel < 16));
    }
  }
  assert.equal(first.frameDurationsMs?.length, first.frames.length);
  assert.equal(first.frameDurationsMs.at(-1), 0);
  rows.push({ code, category: entry.group, level: first.level, levelCount: first.levelCount, state: first.state, frames: first.frames.length, actionsSent: 0 });
}
const receipt = { schema: 'sra.new-game-initial-load.v1', sha: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), rows, campaignRun: false };
writeFileSync('new-game-initial-load.json', JSON.stringify(receipt, null, 2) + '\n');
console.log(JSON.stringify(receipt, null, 2));
