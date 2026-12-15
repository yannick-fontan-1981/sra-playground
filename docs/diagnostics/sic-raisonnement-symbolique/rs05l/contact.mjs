// Bench with saved roles, for detector/return checks only. No continuous credit.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DuoPuzzleSession } from '../../../../experiments/sinking-star-ss11/src/core.ts';
import { SS11_LEVELS } from '../../../../experiments/sinking-star-ss11/src/levels.ts';
import {
  publicFrameHash,
  measureNativeObservation,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import './native.mjs';
const { createObservedActorComposition } = await import('../../../../src/sic/observed-actor-composition.ts');
const { source, transfer } = JSON.parse(readFileSync(process.argv[2]));
const game = new DuoPuzzleSession([SS11_LEVELS[6], SS11_LEVELS[0]]);
let n = 0;
async function read(board) {
  const rows = board.frame,
    hash = await publicFrameHash(rows);
  if (!n) assert.ok(source.endsWith(hash));
  const o = await measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash: hash,
      level: 7 + board.levelsCompleted,
      levels_completed: 6 + board.levelsCompleted,
      state: 'NOT_FINISHED',
      palette: board.palette.map((c) => c.toUpperCase()),
      available_action_refs: transfer.interface.split(','),
    },
    215 + n,
    'diagnostic',
  );
  return { rows, o };
}
const f = createObservedActorComposition();
f.restore({ transfer });
let b = await read(game.observe()),
  success = false;
while (n < 240 && !success) {
  const p = await f.propose(b.o, b.rows, {}, 240 - n);
  if (!p?.steps?.length || !f.state().relayField?.révision) break;
  for (const [i, t] of p.steps.entries()) {
    const ok = await f.before(p, i, { frame_rows: b.rows }, b.o);
    assert.ok(ok.admitted, ok.reason);
    const act = t.action;
    const board = game.action(Number(act.action_ref.slice(6)), act.data);
    n++;
    const a = await read(board);
    const v = await f.after(p, i, b.o, a.o, b.rows, a.rows, []);
    await f.record(b.o, a.o, act, b.rows, a.rows, p, i, []);
    b = a;
    success = !!board.levelsCompleted;
    if (!v.matched || v.seal_prefix || success) break;
  }
}
const { cases, returns } = globalThis.maintenanceAudit();
console.log(JSON.stringify({ n, success, cases, returns }, null, 2));
