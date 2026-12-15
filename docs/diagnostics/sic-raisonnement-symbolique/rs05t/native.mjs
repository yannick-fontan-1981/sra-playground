// Record the arguments projected by each adapter. Do not feed the oracle
// into the planner or change the proposed action.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
const log = [];
globalThis.orderObserved = (viable, chosen) => {
  const ordered = viable.slice().sort((a, b) => a.index - b.index);
  const direct = ordered.find((t) => t.conditions[0].present) ?? ordered[0];
  assert.equal(direct.index, chosen.index);
  log.push({
    conditions: ordered.map((t) => t.conditions[0]),
    index: chosen.index,
    needs: chosen.prerequisites,
  });
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/preparation-order.ts')) {
      const token = 'if (!chosen) return null;',
        s = String(r.source);
      assert.equal(s.split(token).length, 2);
      r.source = s.replace(token, token + '\n globalThis.orderObserved(viable,chosen);');
    }
    return r;
  },
});
await import('../rs05s/native.mjs');
const audit = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...audit(), ordering: log });
