import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { peerChange, peerExperiment } from '../../../../src/sic/visible-peer-change.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';
const [dir, out] = process.argv.slice(2);
const reference = JSON.parse(readFileSync(new URL('../rs06m/resultats.json', import.meta.url)));
const hashes = new Map(
  readFileSync(new URL('../rs06m/jeux.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => [line.split(',')[0], line.split(',').at(-1)]),
);
const logs = readdirSync(dir)
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => {
    assert.equal(readFileSync(join(dir, f, 'source.sha'), 'utf8').trim(), reference.sha);
    return readFileSync(join(dir, f, 'strict.jsonl'), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  });
assert.equal(logs.length, 111);
assert.equal(new Set(logs.map((r) => r.code)).size, 111);
const engine = createGameDispatcher(loadLegacy);
async function observe(b, index) {
  return measureNativeObservation(
    {
      frame_rows: b.frame,
      frame_hash: await publicFrameHash(b.frame),
      level: b.level,
      levels_completed: b.levelsCompleted,
      state: b.state,
      palette: b.palette,
      available_action_refs: b.availableActionIds.map((i) => 'ACTION' + i),
    },
    index,
    'archive',
  );
}
// A single changed uniform rectangle and its disjoint controller in the
// same row or column must fit in a sequence of at least four equal boxes.
function possible([id, p, n, box, , credits], previous) {
  if (id !== 6 || !n || credits !== previous) return false;
  const [l, t, r, b] = box;
  const w = r - l + 1,
    h = b - t + 1;
  const x = p.x >= l && p.x <= r,
    y = p.y >= t && p.y <= b;
  return n === w * h && ((x && !y && h * 4 <= 64) || (y && !x && w * 4 <= 64));
}
const sampled = [];
let commands = 0;
for (const r of logs) {
  const { code, effects } = r;
  assert.equal(hashes.get(code), r.trace);
  assert.equal(effects.length, r.actions);
  commands += r.actions;
  const candidates = effects.flatMap((e, i) => (possible(e, effects[i - 1]?.[5] ?? 0) ? [i] : []));
  if (!candidates.length) continue;
  assert.equal(r.recoveries.reset + r.recoveries.undo, 0, code);
  let board = await engine.dispatch({ type: 'load', code, level: 1 });
  const trace = createHash('sha256'),
    matches = [];
  for (let i = 0; i < effects.length; i++) {
    const [id, data] = effects[i];
    const action = id === 6 ? { id, data } : { id };
    const before = board;
    board = await engine.dispatch({ type: 'action', actionId: id, ...(id === 6 ? { data } : {}) });
    trace.update(
      JSON.stringify([action, board.frame, board.frames, board.level, board.levelsCompleted, board.state]),
    );
    if (board.levelsCompleted > before.levelsCompleted)
      assert.equal(
        trace.copy().digest('hex'),
        r.levelStats[board.levelsCompleted - 1].prefixHash,
        code + ' L' + board.levelsCompleted,
      );
    if (!candidates.includes(i)) continue;
    const b = await observe(before, i + 1),
      a = await observe(board, i + 2);
    const change = peerChange(b, a, { action_ref: 'ACTION6', data }, before.frame, board.frame);
    if (change) {
      const { evaluation } = peerExperiment(change, a, board.frame, change.source);
      matches.push({
        order: i + 1,
        projection: change.projection,
        action: evaluation.selected?.edit.action ?? null,
        next: effects[i + 1]?.[7] ?? null,
      });
    }
  }
  assert.equal(trace.digest('hex'), r.trace, code);
  sampled.push({ code, commands: r.actions, candidates: candidates.map((i) => i + 1), matches });
  console.log(sampled.at(-1));
}
assert.equal(commands, reference.totals.current);
const report = { games: logs.length, commands, sampled };
const data = JSON.stringify(report, null, 2) + '\n';
if (out) {
  if (existsSync(out)) assert.equal(readFileSync(out, 'utf8').replaceAll('\r', ''), data);
  else writeFileSync(out, data, { flag: 'wx' });
}
