import assert from 'node:assert/strict';
import { entry } from './presentation.mjs';
import { x } from '../rs09d/lecteur.mjs';
import { save } from './source.mjs';
const { createGameDispatcher } = await import('../../../../src/runtime/native-game-dispatcher.ts');
const { measureNativeObservation, publicFrameHash } = await import(
  '../../../../src/logos-engine/v6-native-observer.ts'
);
async function simulate(v) {
  const init = entry(v),
    { ink, action, shape } = init;
  const host = createGameDispatcher(async () => {
    throw Error('no backend');
  });
  let board = await host.dispatch({ type: 'load', code: 'SS13', level: 5 });
  assert.equal(board.level, 5);
  const prior = board.levelsCompleted;
  const [u, w] = shape.phase,
    size = shape.pitch * Math.floor((board.frame.length - w) / shape.pitch);
  function present(rows) {
    const projected = rows.map((r) => r.map(ink));
    if (v)
      for (let y = 0; y < size; y++)
        for (let b = 0; b < size; b++) {
          const [i, j] = v === 1 ? [size - 1 - b, y] : [size - 1 - y, b];
          projected[w + j][u + i] = ink(rows[w + y][u + b]);
        }
    return projected;
  }
  const observe = async (rows, revision) =>
    measureNativeObservation(
      {
        frame_rows: rows,
        frame_hash: await publicFrameHash(rows),
        palette: init.o.palette,
        level: board.level,
        levels_completed: board.levelsCompleted,
        state: board.state,
        available_action_refs: board.availableActionIds.map((i) => action('ACTION' + i)),
      },
      revision,
      'variant-' + v,
    );
  globalThis.injectTransfer = init.memory;
  const family = x.createObservedActorComposition();
  delete globalThis.injectTransfer;
  const history = globalThis.actorHistory;
  let rows = present(board.frame),
    n = 0,
    o = await observe(rows, 1);
  assert.deepEqual(rows, init.rows);
  const steps = [];
  outer: while (board.level === 5 && board.levelsCompleted === prior && n < 55) {
    const p = await family.propose(o, rows, {}, 240 - n);
    if (!p?.steps.length || !history().relayField?.requirements?.signal) {
      console.log('ended', v, n, p?.offer?.kind);
      break;
    }
    const queue = [];
    for (const [i, s] of p.steps.slice(0, 16).entries()) {
      const guard = family.before(p, i, { frame_rows: rows }, o);
      if (!guard.admitted) {
        console.log(v, n, guard);
        break outer;
      }
      const id = board.availableActionIds.find((num) => action('ACTION' + num) === s.action.action_ref);
      let data = s.action.data;
      if (id === 6 && v) {
        const b = data.x - u,
          y = data.y - w;
        data = v === 1 ? { x: u + size - 1 - b, y: y + w } : { x: u + y, y: w + size - 1 - b };
      }
      board = await host.dispatch({ type: 'action', actionId: id, data });
      const next = present(board.frame),
        a = await observe(next, ++n + 1);
      const check = family.after(p, i, o, a, rows, next);
      queue.push([o, a, s.action, rows, next, p, i]);
      steps.push({
        n,
        id,
        index: i,
        admitted: guard.admitted,
        matched: check.matched,
        ref: o.observation_ref,
        after: a.observation_ref,
        ...(i === 0 ? { evidence: p.route_refs } : {}),
      });
      if (!check.matched && board.level === 5) {
        const h = history(),
          seen = x.decode(next, h.shape, h),
          pose = seen && x.relayPose(seen, h);
        console.log(v, n, check, s.relay?.after, pose);
        break outer;
      }
      o = a;
      rows = next;
      if (check.seal_prefix || board.level !== 5) break;
    }
    for (const args of queue) family.record(...args);
  }
  console.log(v, n, board.levelsCompleted);
  return { v, n, credit: board.levelsCompleted - prior, steps };
}
const data = [];
for (const v of process.argv.slice(2).map(Number)) data.push(await simulate(v));
if (data.length === 2 && data.every((r) => r.credit === 1)) save('transferts', data);
