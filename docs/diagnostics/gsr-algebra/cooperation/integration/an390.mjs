import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { replays } from './an289-receipts.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import assert from 'node:assert/strict';
const packet = (b) => [b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds];
const { laws } = read('AN389.json');
const results = [];
for await (const g of replays()) {
  for (const { code, refs, protocol, best } of laws.filter((t) => t.code === g.code)) {
    const receipts = [];
    const outcomes = refs.map((r) => hash(g.packets[r + 1][0]));
    for (const { context, substitutions, expected } of protocol) {
      const ref = refs[context],
        other = refs[1 - context],
        span = Math.max(...substitutions);
      const game = createGameDispatcher(loadLegacy);
      let b = await game.dispatch({ type: 'load', code, level: 1 });
      const act = (c) => game.dispatch({ type: 'action', actionId: c.id, data: c.data });
      for (const e of g.effects.slice(0, ref - span)) b = await act(e[1]);
      assert.equal(hash(packet(b)), hash(g.packets[ref - span]));
      const record = { context, substitutions, expected, matched: 0, legal: true };
      for (let lag = span; lag > 0; lag--) {
        const c = g.effects[(substitutions.includes(lag) ? other : ref) - lag][1];
        if (b.state !== 'NOT_FINISHED' || !b.availableActionIds.includes(c.id)) {
          record.legal = false;
          break;
        }
        b = await act(c);
        record.matched = hash(packet(b)) === hash(g.packets[ref - lag + 1]) ? record.matched + 1 : 0;
      }
      if (record.matched && record.legal) {
        b = await act(g.effects[ref][1]);
        record.observed = outcomes.indexOf(hash(b.frame));
        record.credit = b.levelsCompleted - g.packets[ref][3];
      }
      receipts.push(record);
    }
    const valid = receipts.filter((t) => t.observed != null);
    const pairs = receipts.filter(
      (t, i) => i % 2 === 0 && t.observed != null && receipts[i + 1].observed != null,
    );
    const stats = {
      total: protocol.length,
      valid: valid.length,
      hit: valid.filter((t) => t.observed === t.expected).length,
      baseline: valid.filter((t) => t.observed === t.context).length,
      matchedPairs: pairs.length,
      reversals: pairs.filter(
        (t) => t.observed === 1 - t.context && receipts[receipts.indexOf(t) + 1].observed === t.context,
      ).length,
    };
    console.log(code, JSON.stringify(stats));
    results.push({ code, best, stats, receipts });
  }
}
publish('AN390.json', { results });
