import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
const movement = (before, after) => {
  const tree = new MotionTree(before);
  tree.forecast({ id: null });
  tree.observe(after);
  return [...tree.tracks.values()].filter((t) => t.step?.some(Boolean)).map((t) => t.step);
};
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { replays } from './an289-receipts.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { eventFacts, fitDelayed, predictDelayed } from '../../../../../src/gsa/delayed-model.mjs';
import assert from 'node:assert/strict';
const packet = (b) => [b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds];
const { laws } = read('AN389.json');
const results = [];
for await (const g of replays()) {
  for (const { code, refs, best } of laws.filter((t) => t.code === g.code && t.best.length === 1)) {
    const lag = best[0].lag;
    const trained = refs.map((j, outcome) => ({
      outcome,
      lagMotion: movement(g.packets[j - lag][0], g.packets[j - lag + 1][0]),
      effect: movement(g.packets[j][0], g.packets[j + 1][0]),
      facts: eventFacts(g.effects[j - lag][1], g.packets[j - lag][0], g.packets[j - lag + 1][0]),
    }));
    const programs = fitDelayed(trained, lag);
    const known = refs.map((j) => g.effects[j - lag][1]);
    const outcomes = refs.map((j) => hash(g.packets[j + 1][0]));
    const arms = [];
    for (const [context, ref] of refs.entries()) {
      const i = ref - lag,
        available = g.packets[i][5],
        grid = g.packets[i][0];
      const alternatives = available
        .filter((id) => id >= 1 && id <= 5 && !known.some((c) => c.id === id))
        .map((id) => ({ id }));
      if (available.includes(6)) {
        for (const p of known.filter((c) => c.data))
          for (const [dx, dy] of [
            [1, 0],
            [0, 1],
            [-1, 0],
            [0, -1],
          ]) {
            const x = p.data.x + dx,
              y = p.data.y + dy;
            if (grid[y]?.[x] != null) alternatives.push({ id: 6, data: { x, y } });
          }
      }
      for (const command of alternatives) {
        const game = createGameDispatcher(loadLegacy);
        let b = await game.dispatch({ type: 'load', code, level: 1 });
        const act = (c) => game.dispatch({ type: 'action', actionId: c.id, data: c.data });
        for (const e of g.effects.slice(0, i)) b = await act(e[1]);
        assert.equal(hash(packet(b)), hash(g.packets[i]));
        b = await act(command);
        const facts = eventFacts(command, grid, b.frame);
        const pending = {
          context,
          command,
          facts,
          lagMotion: movement(grid, b.frame),
          ...predictDelayed(programs, facts),
        };
        for (let k = i + 1; k < ref; k++) {
          const c = g.effects[k][1];
          if (b.state !== 'NOT_FINISHED' || !b.availableActionIds.includes(c.id)) {
            pending.invalid = true;
            break;
          }
          b = await act(c);
        }
        if (!pending.invalid && hash(packet(b)) === hash(g.packets[ref])) {
          b = await act(g.effects[ref][1]);
          pending.effect = movement(g.packets[ref][0], b.frame);
          pending.observed = outcomes.indexOf(hash(b.frame));
        }
        arms.push(pending);
      }
    }
    const usable = arms.filter((a) => a.observed != null);
    const summary = {
      total: arms.length,
      comparable: usable.length,
      novelReturn: usable.filter((a) => a.observed < 0).length,
      issued: usable.filter((a) => a.consensus != null).length,
      correct: usable.filter((a) => a.consensus === a.observed).length,
      byFeature: programs.map((p, j) => [p.name, usable.filter((a) => a.replies[j] === a.observed).length]),
    };
    results.push({ code, trained, programs, arms, summary });
    console.log(JSON.stringify(summary));
  }
}
publish('AN396-counterexamples.json', { results });
