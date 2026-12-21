import { packet, measure } from './an396-measure.mjs';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { replays } from './an289-receipts.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';

import { advance } from '../../../../../src/gsa/event-accumulation.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';

const results = [];
for await (const g of replays()) {
  for (const { code, winner, protocol } of read('AN396-accumulator.json').results.filter(
    (t) => t.code === g.code,
  )) {
    const { refs, best } = read('AN389.json').laws.find((t) => t.code === code);
    const lag = best[0].lag;
    const arms = [];
    for (const [context, ref] of refs.entries())
      for (const sequence of protocol) {
        const start = ref - lag;
        const game = createGameDispatcher(loadLegacy);
        let b = await game.dispatch({ type: 'load', code, level: 1 });
        const act = (c) => game.dispatch({ type: 'action', actionId: c.id, data: c.data });
        for (const e of g.effects.slice(0, start)) b = await act(e[1]);
        assert.equal(hash(packet(b)), hash(g.packets[start]));
        const events = [],
          trial = { context, sequence, events };
        arms.push(trial);
        for (let i = 0; i < lag; i++) {
          const c = i < sequence.length ? { id: sequence[i] } : g.effects[start + i][1];
          if (b.state !== 'NOT_FINISHED' || !b.availableActionIds.includes(c.id)) {
            trial.invalid = true;
            break;
          }
          const prev = b.frame;
          b = await act(c);
          if (i < sequence.length) events.push(measure(prev, b.frame));
        }
        if (trial.invalid || hash(packet(b)) !== hash(g.packets[ref])) continue;
        trial.comparable = true;
        trial.predicted = advance(winner, events);
        trial.first = advance(winner, events.slice(0, 1));
        trial.last = advance(winner, events.slice(-1));
        const old = b.frame;
        b = await act(g.effects[ref][1]);
        trial.actual = measure(old, b.frame);
      }
    const scored = arms.filter((a) => a.actual && a.predicted);
    const stats = {
      trials: arms.length,
      comparable: arms.filter((a) => a.comparable).length,
      scored: scored.length,
      exact: scored.filter((a) => equal(a.predicted, a.actual)).length,
      constant: scored.filter((a) => equal(winner.intercept, a.actual)).length,
      first: scored.filter((a) => equal(a.first, a.actual)).length,
      last: scored.filter((a) => equal(a.last, a.actual)).length,
      distinct: new Set(scored.map((a) => JSON.stringify(a.actual))).size,
    };
    results.push({ code, arms, stats });
    console.log(JSON.stringify(stats));
  }
}
publish('AN396-triples.json', { results });
