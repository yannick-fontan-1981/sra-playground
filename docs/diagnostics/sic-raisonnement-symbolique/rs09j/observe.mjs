import '../rs09i/observe.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';

// Stop the diagnostic on the fifth official credit. Leave the original
// budget, decision authority, uninterrupted session and game untouched.
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/rs05k3/levels.mjs')) return mod;
    const src = String(mod.source),
      key = 'const target=board.levelCount;';
    assert.equal(src.split(key).length, 2);
    return {
      ...mod,
      source: src.replace(key, "const target=code==='SS13'?Math.min(board.levelCount,5):board.levelCount;"),
    };
  },
});
