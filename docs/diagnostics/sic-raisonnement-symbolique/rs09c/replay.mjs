import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { loadLegacy } from '../rs05r/dispatch.mjs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { measureLogicCascade, readCascade } from '../../../../src/sic/logic-cascade.ts';

export const read = (tag) => JSON.parse(readFileSync(new URL(tag + '.json', import.meta.url)));
export const hash = (value) =>
  createHash('sha256')
    .update(
      JSON.stringify(value, (_, v) =>
        v && typeof v === 'object' && !Array.isArray(v)
          ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
          : v,
      ),
    )
    .digest('hex');
export async function replay(trial) {
  const { code, levels, actions, cascades, feedback } = trial;
  const host = createGameDispatcher(loadLegacy);
  let board = await host.dispatch({ type: 'load', code, level: 1 });
  const trace = createHash('sha256');
  const cases = [];
  let n = 0;
  for (const l of levels) {
    const samples = [],
      sources = [];
    let layout;
    for (let i = 0; i < l.actions; ++i) {
      const { ref, action, level } = actions[n++];
      assert.equal(board.level, level);
      assert.equal(level, l.level);
      const rows = board.frame;
      const frame_hash = await publicFrameHash(rows);
      assert.ok(ref.endsWith(':epoch:' + level + ':revision:' + n + ':frame:' + frame_hash), ref);
      const seen = cascades.find((s) => s.ref === ref);
      const input = feedback.find((s) => s.ref === ref);
      if (seen) {
        if (!layout) {
          const o = await measureNativeObservation(
            {
              frame_rows: rows,
              frame_hash,
              level,
              levels_completed: board.levelsCompleted,
              state: board.state,
              palette: board.palette,
              available_action_refs: board.availableActionIds.map((n) => 'ACTION' + n),
            },
            n,
            ref.split(':epoch:')[0],
          );
          layout = measureLogicCascade(o, rows);
          assert.ok(layout);
        }
        const current = readCascade(rows, layout);
        assert.ok(current);
        if (!samples.some((s) => s.setting === current.setting)) {
          samples.push(current);
          sources.push(ref);
        }
        assert.deepEqual(
          [hash(layout), hash(current), hash(samples)],
          [seen.layout, seen.current, seen.samples],
        );
        cases.push({
          n,
          level,
          rows,
          sources: [...sources],
          ...seen,
          layout,
          current,
          samples: [...samples],
          action,
        });
      }
      if (input) cases.push({ n, level, ref, rows, input, action });
      board = await host.dispatch({ type: 'action', actionId: action.id, data: action.data });
      trace.update(
        JSON.stringify([action, board.frame, board.frames, board.state, board.level, board.levelsCompleted]) +
          '\n',
      );
    }
    assert.equal(board.levelsCompleted, l.level - (l.won ? 0 : 1));
    assert.equal(trace.copy().digest('hex'), l.trace);
  }
  assert.equal(cases.length, cascades.length + feedback.length);
  assert.equal(actions.length, n);
  assert.equal(board.levelsCompleted, trial.credit);
  assert.equal(trace.digest('hex'), trial.trace);
  if (trial.credit === board.levelCount) assert.equal(board.state, 'WIN');
  return cases;
}

if (import.meta.main)
  for (const trial of read(process.argv[2] ?? 'frozen')) {
    const cases = await replay(trial);
    console.log(trial.code, trial.credit, trial.actions.length, cases.length);
  }
