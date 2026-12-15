import './observer.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
// Same candidate routes, costs, forecasts and action guards. Disable only the
// C13 comparison for the P23 decision; retain both forecasts for review.
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/inner-voice-reactions.ts')) return mod;
    const key = 'contrast: !!distinguishReaction(row)';
    assert.equal(String(mod.source).split(key).length, 2);
    return { ...mod, source: String(mod.source).replace(key, 'contrast: false') };
  },
});
