import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { replays } from './an289-receipts.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { impulse, forecastEffect } from '../../../../../src/gsa/delayed-vector.mjs';
import { add } from '../../../../../src/gsa/observable-properties.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
const movement = (before, after) => {
  const tree = new MotionTree(before);
  tree.forecast({ id: null });
  tree.observe(after);
  return [...tree.tracks.values()].filter((t) => t.step?.some(Boolean)).map((t) => t.step);
};

const measure = (a, b) => impulse(movement(a, b), hash(a) === hash(b));
const packet = (b) => [b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds];
const results = [];
for await (const g of replays()) {
  for (const { code, refs, rivals, protocol, lag } of read('AN396-hypotheses.json').laws.filter(
    (l) => l.code === g.code,
  )) {
    const arms = [],
      seen = new Set();
    for (const test of protocol) {
      const { context, id, extra, mode } = test;
      const ref = refs[context],
        other = refs[1 - context];
      const c = { id };
      const second =
        mode === 'repeat' ? c : mode === 'second input' ? { id: (id % 5) + 1 } : g.effects[other - extra][1];
      const sig = hash([context, c, extra, second]);
      if (
        seen.has(sig) ||
        g.effects[ref - lag][1].id === id ||
        hash(g.effects[ref - extra][1]) === hash(second)
      ) {
        arms.push({ ...test, excluded: 'duplicate or unchanged intervention' });
        continue;
      }
      seen.add(sig);
      const game = createGameDispatcher(loadLegacy);
      let b = await game.dispatch({ type: 'load', code, level: 1 });
      const act = (a) => game.dispatch({ type: 'action', actionId: a.id, data: a.data });
      for (const e of g.effects.slice(0, ref - lag)) b = await act(e[1]);
      assert.equal(hash(packet(b)), hash(g.packets[ref - lag]));
      const log = { ...test };
      arms.push(log);
      let total = [0, 0];
      for (let j = lag; j > 0; j--) {
        const action = j === lag ? c : j === extra ? second : g.effects[ref - j][1];
        if (b.state !== 'NOT_FINISHED' || !b.availableActionIds.includes(action.id)) {
          log.excluded = 'unavailable';
          break;
        }
        const old = b.frame;
        b = await act(action);
        if (j === lag || j === extra) {
          const delta = measure(old, b.frame);
          if (j === lag) {
            log.x = delta;
            log.predictions = rivals.map((l) => forecastEffect(l, delta));
          } else log.next = delta;
          total = total && delta && add(total, delta);
        }
      }
      if (log.excluded) continue;
      if (hash(packet(b)) !== hash(g.packets[ref])) {
        log.excluded = 'different scene';
        continue;
      }
      log.cumulative = forecastEffect(rivals[0], total);
      const old = b.frame;
      b = await act(g.effects[ref][1]);
      log.observed = measure(old, b.frame);
    }
    const valid = arms.filter((t) => t.observed);
    const paired = valid.filter((t) => t.predictions.every(Boolean));
    const summary = {
      attempts: arms.length,
      excluded: arms.filter((t) => t.excluded).length,
      valid: valid.length,
      scored: paired.length,
      correct: rivals.map((_, i) => paired.filter((t) => equal(t.predictions[i], t.observed)).length),
      constant: paired.filter((t) => equal(t.observed, rivals[0].offset)).length,
      cumulativeCoverage: paired.filter((t) => t.cumulative).length,
      cumulative: paired.filter((t) => t.cumulative && equal(t.cumulative, t.observed)).length,
    };
    results.push({ code, summary, arms });
    console.log(JSON.stringify(summary));
  }
}
publish('AN396-vector.json', { results });
