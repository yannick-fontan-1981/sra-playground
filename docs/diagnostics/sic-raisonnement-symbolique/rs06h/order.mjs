import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
// Negative control. Reverse the horizontal tie breaker, keeping the same inputs and budget.
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/slot-permutation.ts')) {
      const src = String(r.source),
        token = 'const unmeasured = controls.filter(control => !models[key(control.key)]);';
      assert.equal(src.split(token).length, 2);
      r.source = src.replace(
        token,
        token + '\n unmeasured.sort((a,b)=>b.key[0]-a.key[0]||a.key[1]-b.key[1]);',
      );
    }
    return r;
  },
});
