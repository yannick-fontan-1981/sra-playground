// Controlled ablation: remove only the estimate for a physical repair.
// The host also lacks Undo. Do not inject a reset or an action.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
assert.equal(process.argv[3], 'manual');
const hook = registerHooks({
  load(url, ctx, next) {
    const source = next(url, ctx);
    if (url.endsWith('/sic/pressure-return.ts')) {
      const pattern = /repair\s*=\s*n;/g;
      assert.equal(String(source.source).match(pattern)?.length, 1);
      source.source = String(source.source).replace(pattern, 'repair=null;');
    }
    return source;
  },
});
await import('./run.mjs');
hook.deregister();
