// Extract short relational witnesses only from public, already archived A12 effects.
// An unrecognized or unconfirmed effect is not a positive demonstration.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import a12 from './A12.json' with { type: 'json' };
import folds from './I9-training.json' with { type: 'json' };
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../../src/logos-engine/v6-native-observer.ts';
import { readActorField } from '../../../../../src/sic/observed-actor-composition.ts';
import { loadHandlePolicy } from '../../../../../src/logos-engine/v6-handle.ts';
import { startHandles } from '../../../../../src/sic/handle-study.ts';
const [dir, out] = process.argv.slice(2);
const files = readdirSync(dir, { recursive: true });
const hash = (b) =>
  createHash('sha256')
    .update(JSON.stringify([b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds]))
    .digest('hex');
const cell = (k) => {
  const [x, y] = k.split(',').map(Number);
  return y * 64 + x;
};
const records = [];
const dispatch = createGameDispatcher(async () => {
  throw Error('Expected a native source');
});
async function observe(b, revision) {
  return measureNativeObservation(
    {
      frame_rows: b.frame,
      frame_hash: await publicFrameHash(b.frame),
      level: b.level,
      levels_completed: b.levelsCompleted,
      state: b.state,
      available_action_refs: b.availableActionIds.map((i) => 'ACTION' + i),
    },
    revision,
    'isolated',
  );
}
for (const game of catalog) {
  const { code } = game;
  const levels = a12.levels.filter((l) => l.code === code && l.status === 'won' && l.coordination);
  if (!levels.length) continue;
  const file = files.find((f) => f.endsWith(code + '.active.json'));
  const { events } = load(join(dir, file.slice(0, -5)), game, 'active', true, undefined, a12.source, true);
  let board = await dispatch.dispatch({ type: 'load', code, level: 1 }),
    prior,
    handle,
    level,
    revision = 1;
  for (let i = 0; i < events.length; i++) {
    const [type, s, ticket, owner, from, to, credit] = events[i];
    if (type === 'level') {
      level = s;
      if (level > levels.at(-1).level) break;
      prior = undefined;
      const o = await observe(board, revision++);
      handle = startHandles(board.frame, o, await loadHandlePolicy());
    }
    if (type !== 'effect') continue;
    assert.equal(hash(board), from);
    const before = board;
    board = await dispatch.dispatch({ type: 'action', actionId: s.id, data: s.data });
    assert.equal(hash(board), to);
    const vote = events[i - 1][1],
      result = events[i + 1][1];
    assert.equal(ticket, vote.ticket);
    assert.equal(ticket, result.ticket);
    if (credit === level) continue;
    const common = { source: code, group: folds.index[code], ticket, from, to };
    if (vote.strategy.startsWith('team-')) {
      const f = readActorField(await observe(before, revision++), before.frame, prior);
      if (!f) continue;
      prior = { shape: f.shape, goals: f.scene.goals, plates: f.scene.plates };
      const next = readActorField(await observe(board, revision++), board.frame, prior);
      if (!next || result.outcome !== 'confirmed' || s.id > 4 || f.scene.active.ink !== next.scene.active.ink)
        continue;
      const at = cell(f.scene.active.cell),
        end = cell(next.scene.active.cell),
        d = end - at;
      if (![1, -1, 64, -64].includes(d)) continue;
      const cargo = (field) => [...field.scene.tiles].filter(([, t]) => t.object).map(([k]) => cell(k));
      const prev = cargo(f),
        post = cargo(next);
      const removed = prev.filter((n) => !post.includes(n)),
        added = post.filter((n) => !prev.includes(n));
      if (removed.length !== 1 || added.length !== 1 || added[0] - removed[0] !== d) continue;
      if (removed[0] !== end && added[0] !== at) continue;
      records.push({
        ...common,
        pitch: f.shape.pitch,
        kind: 'contact',
        actor: at,
        end,
        body: removed[0],
        dest: added[0],
      });
    }
    if (vote.strategy === 'grip-transfer' && handle?.access?.pair && result.outcome === 'confirmed') {
      const pair = handle.access.pair;
      // The two distinct sites must exchange occupancy on the actual frame.
      const points = pair.map((n) => [
        handle.grid.x + (n % 64) * handle.grid.pitch,
        handle.grid.y + (n >> 6) * handle.grid.pitch,
      ]);
      const tile = (b, [x, y]) =>
        b.frame.slice(y, y + handle.grid.pitch).flatMap((row) => row.slice(x, x + handle.grid.pitch));
      const occupant = (b, p) => {
        const colors = tile(b, p);
        const count = (c) => colors.filter((n) => n === c).length;
        return handle.colors.some((c) => count(c) > handle.grid.pitch)
          ? 'cargo'
          : count(handle.ink) > handle.grid.pitch
            ? 'actor'
            : null;
      };
      const names = points.map((p) => occupant(before, p)),
        after = points.map((p) => occupant(board, p));
      const j = names.findIndex(Boolean);
      if (j < 0 || names[1 - j] || after[j] || after[1 - j] !== names[j]) continue;
      records.push({
        ...common,
        kind: 'pair',
        pitch: handle.grid.pitch,
        entry: pair[j],
        exit: pair[1 - j],
        carrier: names[j],
      });
    }
  }
}
assert(records.length);
writeFileSync(out, JSON.stringify(records, null, 2) + '\n');
console.log(
  records.length,
  records.reduce((a, x) => {
    const k = x.source + '/' + (x.carrier ?? (x.end === x.body ? 'push' : 'pull'));
    a[k] = (a[k] ?? 0) + 1;
    return a;
  }, {}),
);
