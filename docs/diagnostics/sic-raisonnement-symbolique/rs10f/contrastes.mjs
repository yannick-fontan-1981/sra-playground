import { opening } from './premier.mjs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';
import { crossedPrefixSlot } from '../../../../src/logos-engine/v6-crossed-prefix-observation.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
async function observe(code) {
  const weave = code === 'WEAV';
  const rows = (await opening(code)).slice(0, weave ? 5 : 6);
  const { p, step, i, vary, state, seen } = rows.at(-1);
  const changed = weave
    ? vary(
        (s) => s.state.pairs.map((p) => p.commands),
        (a) => {
          const p = a[5];
          (p.route?.[i] ?? p.choice).interaction.input = 'ACTION5';
        },
      )
    : vary(
        (s) => s.known?.completed ?? null,
        (a) => {
          a[2].action_ref = 'ACTION6';
        },
      );
  const erased = weave
    ? vary(
        (s) => s.state.pairs.map((p) => p.commands),
        (a) => {
          a[5].local.commands = {};
        },
      )
    : vary(
        (s) => s.known?.completed ?? null,
        (a) => {
          a[7] = [];
        },
      );
  const score = weave ? state.state.pairs.map((p) => p.commands) : (state.known?.completed ?? null);
  const controls = [];
  for (const remove of weave ? [[2], [4], [5], [2, 4]] : [[2, 3], [4, 5], [2, 3, 4, 5], [6]]) {
    const host = createGameDispatcher(loadLegacy);
    let current = await host.dispatch({ type: 'load', code, level: 1 });
    let stats = [];
    for (const [j, { command }] of rows.entries()) {
      if (remove.includes(j + 1)) continue;
      current = await host.dispatch({
        type: 'action',
        actionId: Number(command.action_ref.slice(6)),
        data: command.data,
      });
      const slot = weave ? crossedPrefixSlot(current.frame, p.local.layout, step.cell) : [];
      stats.push({
        gesture: j + 1,
        frames: current.frames.length,
        level: current.levelsCompleted,
        hash: await publicFrameHash(current.frame),
        ...(weave ? { center: slot[Math.floor(slot.length / 2)][Math.floor(slot[0].length / 2)] } : {}),
      });
    }
    controls.push({ remove, stats });
  }
  return {
    code,
    commands: rows.map(({ command }) => command),
    trace: rows.map(({ after }) => after.observation_ref),
    score,
    changed,
    erased,
    observation: seen.resolutionCompletion ?? rows.at(-1).verdict.resolutionObservation,
    controls,
  };
}
const list = [];
for (const code of ['WEAV', 'MOTO']) {
  const item = await observe(code);
  list.push(item);
  console.log(
    code,
    item.score,
    item.changed,
    item.erased,
    item.controls.map((c) => [c.remove, c.stats.at(-1)]),
  );
}
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(list, null, 2) + '\n');
