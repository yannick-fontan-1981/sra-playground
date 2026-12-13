// Disable only the opportunity to decline a diagnostic detour.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/pressure-group-transfer.ts')) {
      const line = "if (contrast && next?.total != null && verdict === 'supported' && !refused.length) {";
      assert.equal(String(r.source).split(line).length, 2);
      r.source = String(r.source).replace(line, 'if (false) {');
    }
    return r;
  },
});
await import('./run.mjs');
hook.deregister();
