import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { replays } from './an289-receipts.mjs';
import { fitClock, stateOf } from '../../../../../src/gsa/event-state.mjs';
import { publicCommand } from './an313-input.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import assert from 'node:assert/strict';
// Factorial changes to the public history at a repeated scene. The judge can
// start an arm from scratch. No arm contains a reset, undo or state assignment.
const candidates = read('AN315.json').games.filter((g) => g.split === 'development' && g.revisited);
const result = [];
const packet = (b) => [b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds];
for await (const g of replays()) {
  const target = candidates.find((t) => t.code === g.code);
  if (!target) continue;
  for (const event of target.revisited) {
    const refs = event.refs;
    const actions = [],
      symbols = new Map();
    const trials = refs.map((ref, outcome) => {
      const history = g.effects.slice(ref - 3, ref).map((e) => {
        const c = publicCommand(e[1]),
          k = hash(c);
        if (!symbols.has(k)) {
          symbols.set(k, actions.length);
          actions.push(c);
        }
        return symbols.get(k);
      });
      return { history, outcome };
    });
    const outcomes = refs.map((j) => hash(g.packets[j + 1][0]));
    const rivals = fitClock(trials, [...symbols.values()]).filter((t) => t.score === trials.length);
    const arms = [];
    for (const [context, ref] of refs.entries()) {
      const control = trials[context].history;
      for (const mask of [0, 1, 2, 4, 7]) {
        const history = control.map((x, i) => (mask & (1 << i) ? trials[1 - context].history[i] : x));
        const votes = rivals.map((t) => t.table[stateOf(t, history)]);
        const game = createGameDispatcher(loadLegacy);
        let b = await game.dispatch({ type: 'load', code: g.code, level: 1 });
        const act = (c) => game.dispatch({ type: 'action', actionId: c.id, data: c.data });
        for (const e of g.effects.slice(0, ref - 3)) b = await act(e[1]);
        assert.equal(hash(packet(b)), hash(g.packets[ref - 3]));
        let feasible = true;
        for (const symbol of history) {
          const c = actions[symbol];
          if (!b.availableActionIds.includes(c.id)) {
            feasible = false;
            break;
          }
          b = await act(c);
        }
        const comparable = feasible && hash(packet(b)) === hash(g.packets[ref]);
        let observed = null;
        if (comparable) {
          b = await act(g.effects[ref][1]);
          observed = outcomes.indexOf(hash(b.frame));
        }
        if (!mask) assert.equal(observed, context);
        arms.push({ context, mask, history, comparable, observed, votes });
      }
    }
    // Independent diagnostic. Transplant successively longer suffixes from
    // the other occurrence. A failed public precondition remains unscored.
    const suffixes = [];
    for (const [context, ref] of refs.entries()) {
      const other = refs[1 - context];
      for (const length of [3, 4, 6, 8, 9, 10, 11, 12, 16, 24, 32]) {
        if (
          ref < length ||
          other < length ||
          [ref, other].some((i) => g.packets[i - length][2] !== g.packets[i][2])
        )
          continue;
        const game = createGameDispatcher(loadLegacy);
        let b = await game.dispatch({ type: 'load', code: g.code, level: 1 });
        const act = (c) => game.dispatch({ type: 'action', actionId: c.id, data: c.data });
        for (const e of g.effects.slice(0, ref - length)) b = await act(e[1]);
        assert.equal(hash(packet(b)), hash(g.packets[ref - length]));
        let matched = 0,
          legal = true;
        for (let k = other - length; k < other; k++) {
          const c = g.effects[k][1];
          if (b.state !== 'NOT_FINISHED' || !b.availableActionIds.includes(c.id)) {
            legal = false;
            break;
          }
          b = await act(c);
          matched = hash(packet(b)) === hash(g.packets[k + 1]) ? matched + 1 : 0;
        }
        const record = { context, length, legal, matched };
        if (legal && matched) {
          b = await act(g.effects[other][1]);
          record.observed = outcomes.indexOf(hash(b.frame));
        }
        suffixes.push(record);
      }
    }
    // Keep earlier and later commands fixed, substitute only the intervention.
    const single = [];
    for (const [context, ref] of refs.entries()) {
      const other = refs[1 - context];
      for (const lag of [8, 9, 10, 11, 12, 13]) {
        const game = createGameDispatcher(loadLegacy);
        let b = await game.dispatch({ type: 'load', code: g.code, level: 1 });
        const act = (c) => game.dispatch({ type: 'action', actionId: c.id, data: c.data });
        for (const e of g.effects.slice(0, ref - lag)) b = await act(e[1]);
        assert.equal(hash(packet(b)), hash(g.packets[ref - lag]));
        let matched = 0,
          legal = true;
        for (let k = lag; k > 0; k--) {
          const c = g.effects[(k === lag ? other : ref) - k][1];
          if (b.state !== 'NOT_FINISHED' || !b.availableActionIds.includes(c.id)) {
            legal = false;
            break;
          }
          b = await act(c);
          matched = hash(packet(b)) === hash(g.packets[ref - k + 1]) ? matched + 1 : 0;
        }
        const record = { context, lag, matched, legal };
        if (legal && matched) {
          b = await act(g.effects[ref][1]);
          record.observed = outcomes.indexOf(hash(b.frame));
        }
        single.push(record);
      }
    }
    const survivors = rivals
      .map((p, i) => ({ ...p, index: i }))
      .filter((p) => arms.every((a) => !a.comparable || a.votes[p.index] === a.observed));
    result.push({ code: g.code, refs, arms, survivors, suffixes, single });
  }
}
publish('AN388.json', { result });
for (const r of result)
  console.log(
    r.code,
    r.survivors.length,
    r.arms.map((a) => [a.context, a.mask, a.observed]),
  );
