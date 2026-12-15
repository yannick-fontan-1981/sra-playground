import './observer.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
// Test only the decision to count a newly learned command as a recurrence.
// All other exclusions, predictions, budgets and the actor policy remain live.
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/effect-usefulness.ts')) return mod;
    const key = 'if (!review?.redundant) return;';
    assert.equal(String(mod.source).split(key).length, 2);
    return {
      ...mod,
      source: String(mod.source).replace(
        key,
        "if (!review?.redundant && review?.information !== 'new') return;",
      ),
    };
  },
});
