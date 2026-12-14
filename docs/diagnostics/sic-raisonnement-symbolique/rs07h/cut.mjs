import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import './native.mjs';

// Keep the questions for comparison but remove their right to start an early test.
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/preparation-experiments.ts')) {
      const token = 'if(priority)m.comparison=priority;';
      assert.equal(String(r.source).split(token).length, 2);
      r.source = String(r.source).replace(
        token,
        process.env.RS_PRIORITY === 'pair' ? 'if(comparison)m.comparison=comparison;' : 'void comparison;',
      );
    }
    return r;
  },
});
