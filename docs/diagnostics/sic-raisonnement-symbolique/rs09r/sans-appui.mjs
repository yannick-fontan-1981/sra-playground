import './observer.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
// Only remove C13 from the justification for reusing the retained reply.
// The earlier preference between input candidates, and all forecasts, remain intact.
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/pursuit-revision.ts')) return mod;
    const source = String(mod.source),
      key = 'explanationFor(review, contrast)';
    assert.equal(source.split(key).length, 2);
    return { ...mod, source: source.replace(key, 'explanationFor(review, false)') };
  },
});
