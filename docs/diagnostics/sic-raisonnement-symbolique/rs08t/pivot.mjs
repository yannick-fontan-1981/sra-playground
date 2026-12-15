import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';

const root = process.argv[2];
const log = (tag, ext) =>
  readFileSync(join(root, tag, 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const study = log('08T', '.reuse')[0].h.study;
const {
  pitch: p,
  phase: [x, y],
} = study.shape;
const { pivot, site, gate } = study.corner;
const sites = study.gates.find((g) => g.cell === gate).group.sites;
function read(rows, n) {
  const l = x + (n % 64) * p,
    t = y + (n >> 6) * p;
  return rows.slice(t, t + p).flatMap((r) => r.slice(l, l + p));
}
const out = [];
for (const tag of ['08S', '08T']) {
  const run = JSON.parse(readFileSync(join(root, tag, 'start', 'SS15-active.json')));
  const host = createGameDispatcher(async () => {
    throw Error('unexpected backend');
  });
  let board = await host.dispatch({ type: 'load', code: run.code, level: 1 });
  const trace = createHash('sha256');
  const events = log(tag, '');
  const changes = [];
  for (const l of run.levels) {
    const actions = events.filter((t) => t.level === l.level);
    assert.equal(l.reset + l.undo, 0);
    for (const [i, t] of actions.entries()) {
      const a = t.action,
        first = board.frame;
      board = await host.dispatch({ type: 'action', actionId: a.id, data: a.data });
      trace.update(
        JSON.stringify([a, board.frame, board.frames, board.state, board.level, board.levelsCompleted]) +
          '\n',
      );
      if (l.level !== 4) continue;
      const signature = (rows) => [pivot, site, gate].map((n) => read(rows, n));
      const before = signature(first),
        after = signature(board.frame);
      if (JSON.stringify(before) === JSON.stringify(after)) continue;
      const control = (rows) => sites.map((n) => read(rows, n));
      changes.push({
        gesture: i + 1,
        ref: t.ref,
        action: a,
        strategy: t.strategy,
        before,
        after,
        controls: control(board.frame),
        gateTouched: board.frames.some(
          (frame) => JSON.stringify(read(frame, gate)) !== JSON.stringify(before[2]),
        ),
      });
    }
    assert.equal(trace.copy().digest('hex'), l.trace);
  }
  console.log(
    tag,
    changes.map((t) => [
      t.gesture,
      t.action.id,
      t.after.map((tile) => tile.map((c) => c.toString(16)).join('')).join('/'),
    ]),
  );
  out.push({ tag, pivot, site, gate, sites, changes });
}
writeFileSync(new URL('pivot.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
