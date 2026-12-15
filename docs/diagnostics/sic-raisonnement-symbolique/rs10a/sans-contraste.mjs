import './observer.mjs';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/inner-voice-experiment-comparison.ts')) return mod;
    const source = String(mod.source),
      key = 'if (groups.size > 1) {';
    assert.equal(source.split(key).length, 2);
    return {
      ...mod,
      source: source.replace(key, key + ' if(globalThis.suppressContrast) return unresolved;'),
    };
  },
});
globalThis.suppressContrast = true;
