// Node 24. Three matched experiments, each from the first public observation.
import assert from 'node:assert/strict';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import audit from './A0.json' with { type: 'json' };

import folds from './I9-training.json' with { type: 'json' };

const inc = (obj, key, n = 1) => (obj[key] = (obj[key] ?? 0) + n);
export function experiment(root, source, both = false, arms = ['base', 'active'], inspect) {
  const files = readdirSync(root, { recursive: true });
  const reviews = {};
  for (const arm of arms) {
    const active = both || arm === 'active';
    const summary = { won: 0, attempted: 0, complete: 0, actions: 0, ms: 0, authority: 0 };
    const methods = {},
      operations = new Set(),
      tags = {},
      calls = {};
    const games = catalog.map((game) => {
      const { code, levels } = game;
      const found = files.filter(
        (f) => f.endsWith('/' + code + '.' + arm + '.json') || f.endsWith('\\' + code + '.' + arm + '.json'),
      );
      assert.equal(found.length, 1, code);
      const { meta, r, events, rows } = load(
        join(root, found[0].slice(0, -5)),
        game,
        arm,
        true,
        undefined,
        source,
        true,
      );
      assert.equal(meta.fold, folds.index[code]);
      assert.deepEqual([r.mode, r.authority, r.parallelWorkers, rows.length], ['gsa-only', 0, 1, 0]);
      let i = 0,
        n = 0;
      const take = (k) => {
        const evt = events[i++];
        assert.equal(evt[0], k);
        return evt;
      };
      const attempts = r.levelStats.map(({ level, actions, won }) => {
        let hash = take('level')[2],
          prev,
          last;
        const start = hash,
          used = {},
          outcomes = {},
          trace = [];
        for (let j = 0; j < actions; j++) {
          const [, v, record] = take('pilot');
          for (const [name, n] of Object.entries(record.calls)) inc(calls, name, n);
          const [, action, ticket, owner, pre, post, credit] = take('effect');
          assert.deepEqual([v.ticket, ticket, owner, pre], ['solo/' + ++n, 'solo/' + n, 'gsa-pilot', hash]);
          const ref = 'ACTION' + action.id;
          assert.equal(v.command, ref + (action.data ? ':' + action.data.x + ',' + action.data.y : ''));
          if (prev) assert.equal(v.source, prev);
          if (active) {
            assert.deepEqual([v.action.action_ref, v.action.data ?? {}], [ref, action.data ?? {}]);
            for (const id of v.operations) {
              assert(
                audit.capabilities.some((c) => c.id === id),
                id,
              );
              operations.add(id);
              inc(tags, id);
            }
            const result = take('result')[1];
            assert.equal(result.ticket, ticket);
            assert.equal(result.outcome === 'credit', credit === level);
            assert(['credit', 'refuted', 'confirmed', 'still', 'change'].includes(result.outcome));
            if (['confirmed', 'refuted'].includes(result.outcome)) assert(v.prediction);
            inspect?.({ code, level, arm, v, result, pre, post });
            prev = result.after;
            inc(outcomes, result.outcome);
          }
          hash = post;
          trace.push(both ? [v.command, post, v.strategy] : [v.command, post]);
          last = v.strategy;
          inc(used, last);
          const m = (methods[last] ??= { actions: 0, terminal: 0, alone: 0, participated: 0 });
          m.actions++;
        }
        if (won) {
          methods[last].terminal++;
          if (Object.keys(used).length === 1) methods[last].alone++;
          for (const k of Object.keys(used)) methods[k].participated++;
        }
        return { level, actions, won, used, outcomes, last, start, trace };
      });
      assert.deepEqual(take('tail').slice(1), [{}, [], [], {}]);
      assert.equal(events.length, i);
      assert.equal(n, r.actions);
      inc(summary, 'actions', n);
      inc(summary, 'won', r.levels);
      inc(summary, 'attempted', attempts.length);
      inc(summary, 'complete', Number(r.levels === levels));
      for (const l of r.levelStats) inc(summary, 'ms', l.ms);
      return { code, won: r.levels, reason: r.reason, attempts };
    });
    reviews[arm] = { summary, methods, calls, tags, operations: [...operations].sort(), games };
  }
  return { source, ...reviews };
}
