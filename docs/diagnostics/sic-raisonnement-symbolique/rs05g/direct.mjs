// Ablation of the optional contrast only. Never mark an untested rule as verified.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
const hook = registerHooks({
  load(url, ctx, next) {
    const source = next(url, ctx);
    if (url.endsWith('/sic/pressure-group-transfer.ts')) {
      const line = "if (current.gate === 'open' && verdict !== 'verified') {";
      assert.equal(String(source.source).split(line).length, 2);
      source.source = String(source.source).replace(line, 'if (false) {');
    }
    return source;
  },
});
await import('./run.mjs');
hook.deregister();
