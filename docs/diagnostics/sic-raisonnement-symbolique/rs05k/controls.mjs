// Keep the H transport, real tickets and dispatch unchanged. Compare the
// protected prefixes with the same caps as the continuity cohorts.
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const [file, code] = process.argv.slice(2);
const base = JSON.parse(readFileSync(new URL('../rs05h/controls.json', import.meta.url))).find(
  (r) => r.game === code,
);
assert.ok(['SS10', 'SS11', 'PRSM'].includes(code));
process.argv.splice(2, Infinity, file, 'full', String(base.credit), code);
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/rs05h/run.mjs')) {
      r.source = String(r.source)
        .replace("solver: 'sic'", "solver:'sic',relationMode:'active'")
        .replace('actionsPerLevel: 150', "actionsPerLevel: code==='SS11'?240:150")
        .replace(
          'service = new V6AgentService((recovery) => createNativeV6Runtime({ common, strategy }, { recovery }))',
          'service = new V6AgentService(async (recovery) => globalThis.engine=await createNativeV6Runtime({ common, strategy }, { recovery }))',
        )
        .replace(
          'mode, code, counts, credit:',
          'mode, code, relations:globalThis.engine.inspectRelations(), counts, credit:',
        );
    }
    return r;
  },
});
await import('../rs05h/run.mjs');
hook.deregister();
const result = JSON.parse(readFileSync(file));
assert.equal(result.relations.mode, 'active');
assert.equal(result.credit, base.credit);
assert.deepEqual(result.counts, base.counts.slice(0, base.credit));
