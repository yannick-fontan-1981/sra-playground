// Replay *only* the recorded native commands. Inspect the public perception
// offered to the composing family at the level boundary, in isolation.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { terrain } from '../rs05/terrain.mjs';
const [input, target] = process.argv.slice(2);
const r = JSON.parse(readFileSync(input));
const game = createGameDispatcher(async () => {
  throw Error('backend');
});
let board = await game.dispatch({ type: 'load', code: r.code, level: 1 });
const hook = registerHooks({
  load(url, ctx, next) {
    const result = next(url, ctx);
    if (url.endsWith('/sic/observed-actor-composition.ts')) {
      const key = 'let scene=decode(rows,shape,h);';
      assert.equal(String(result.source).split(key).length, 2);
      result.source = String(result.source).replace(
        key,
        key + 'globalThis.capture(scene,shape,o);return null;',
      );
    }
    return result;
  },
});
const { createObservedActorComposition } = await import('../../../../src/sic/observed-actor-composition.ts');
hook.deregister();
let scene, shape, obs;
globalThis.capture = (s, h, o) => {
  scene = s;
  shape = h;
  obs = o;
};
const seen = [];
for (const [i, t] of r.experiment.decisions.entries()) {
  const frame = board.frame,
    hash = await publicFrameHash(frame);
  assert.ok(t.ref.endsWith(hash));
  if (board.level === Number(target)) {
    const o = await measureNativeObservation(
      {
        frame_rows: frame,
        frame_hash: hash,
        level: board.level,
        levels_completed: board.levelsCompleted,
        state: board.state,
        palette: board.palette.map((x) => x.toUpperCase()),
        available_action_refs: board.availableActionIds.map((i) => 'ACTION' + i),
      },
      i + 1,
      'probe',
    );
    await createObservedActorComposition().propose(o, frame, {}, 240);
    const m = scene && terrain(scene, shape, o);
    const tiles = scene && [...scene.tiles];
    const classes = {};
    for (const [c, detail] of tiles ?? []) {
      const id = detail.pixels.map((n) => n.toString(16)).join('');
      (classes[id] ??= { detail, cells: [] }).cells.push(c);
    }
    console.log(
      JSON.stringify({
        hash,
        shape,
        scene: scene && { ...scene, tiles: undefined },
        classes,
        frame: frame.map((row) => row.map((x) => x.toString(16)).join('')),
        available: o.available_action_refs,
        recognized: !!m,
        seen,
        at: i + 1,
      }),
    );
    break;
  }
  seen.push(t.ref);
  board = await game.dispatch({ type: 'action', actionId: t.action.id, data: t.action.data });
}
