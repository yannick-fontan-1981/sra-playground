import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { createSicVerifyCrossingRows } from '../../../../src/sic/crossing-rows.ts';
import { createSicArrangeTurnPosts } from '../../../../src/sic/arrange-turn-posts.ts';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import assert from 'node:assert/strict';
import { NativeKnowledgeStore } from '../../../../src/logos-engine/v6-knowledge-store.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';

function make(code) {
  return code === 'WEAV' ? createSicVerifyCrossingRows() : createSicArrangeTurnPosts();
}
async function measure(o, n) {
  return measureNativeObservation(
    {
      frame_rows: o.frame,
      frame_hash: await publicFrameHash(o.frame),
      level: o.level,
      levels_completed: o.levelsCompleted,
      state: o.state,
      available_action_refs: o.availableActionIds.map((v) => 'ACTION' + v),
      palette: o.palette,
    },
    n,
    'opening',
  );
}
export async function opening(code) {
  const source = createGameDispatcher(loadLegacy);
  let current = await source.dispatch({ type: 'load', code }),
    n = 0;
  const family = make(code);
  await family.attachPrograms?.(new NativeKnowledgeStore('opening', 'cross'));
  const rows = [];
  while (current.levelsCompleted === 0 && n < 28) {
    const obs = await measure(current, n + 1),
      p = await family.propose(obs, current.frame, [], 100 - n);
    assert.ok(p?.actions?.length, 'at ' + (n + 1));
    for (const [i, command] of p.actions.entries()) {
      const step = p.route?.[i] ?? p.choice;
      const before = await measure(current, n + 1),
        board = current;
      current = await source.dispatch({
        type: 'action',
        actionId: Number(command.action_ref.slice(6)),
        data: command.data,
      });
      const after = await measure(current, ++n + 1);
      const args = [before, after, command, board.frame, current.frame, p, i, current.frames];
      const initial = structuredClone(family.state());
      const verdict = family.after(p, i, before, after, board.frame, current.frame, current.frames);
      const seen = family.record(...args);
      const state = structuredClone(family.state());
      const vary = (f, alter) => {
        const trial = make(code),
          input = structuredClone(args);
        trial.restore(structuredClone(initial));
        alter(input);
        const out = trial.record(...input);
        return f(trial.state(), out);
      };
      rows.push({ step, before, after, p, i, command, verdict, seen, initial, state, vary });
      if (verdict.seal_prefix || current.levelsCompleted !== 0) break;
    }
  }
  return rows;
}
