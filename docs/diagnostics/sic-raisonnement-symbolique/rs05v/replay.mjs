import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import {
  publicFrameHash,
  measureNativeObservation,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { learner } from '../rs05o/observe.mjs';
import { terrain } from '../rs05/terrain.mjs';
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/observed-actor-composition.ts')) {
      const t = 'let scene=decode(rows,shape,h);';
      assert.equal(String(r.source).split(t).length, 2);
      r.source =
        String(r.source).replace(t, t + 'globalThis.capture(scene,shape,o);return null;') +
        '\nexport {gateMark,occupiedControl,diagonalAperture,address};';
    }
    return r;
  },
});
const { createObservedActorComposition, gateMark, occupiedControl, diagonalAperture, address } = await import(
  '../../../../src/sic/observed-actor-composition.ts'
);
hook.deregister();
export { gateMark, occupiedControl, diagonalAperture, address };
export async function replay(r) {
  let memory;
  const prior = globalThis.capture;
  try {
    globalThis.capture = (scene, shape, o) => {
      const m = terrain(scene, shape, o);
      assert.ok(m);
      memory = learner(shape, m.motif);
    };

    const game = createGameDispatcher(async () => {
      throw Error('backend');
    });
    let b = await game.dispatch({ type: 'load', code: r.code, level: 1 });
    for (const [i, [ref, action]] of r.executed.entries()) {
      const first = b.frame,
        hash = await publicFrameHash(first),
        level = b.level;
      assert.ok(ref.endsWith(hash));
      if (i === 0) {
        const o = await measureNativeObservation(
          {
            frame_rows: first,
            frame_hash: hash,
            level,
            levels_completed: 0,
            state: b.state,
            palette: b.palette.map((x) => x.toUpperCase()),
            available_action_refs: b.availableActionIds.map((j) => 'ACTION' + j),
          },
          1,
          'probe',
        );
        await createObservedActorComposition().propose(o, first, {}, 240);
      }
      b = await game.dispatch({ type: 'action', actionId: action.id, data: action.data });
      if (b.level === level) memory.record(first, b.frame, 'ACTION' + action.id, ref, r.executed[i + 1]?.[0]);
    }
    assert.equal(b.levelsCompleted, r.credit);
    assert.ok(memory);
    return { memory, game, b };
  } finally {
    if (prior === undefined) delete globalThis.capture;
    else globalThis.capture = prior;
  }
}
