import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs10g/observer.mjs';
// Run only against the prior SHA. Remove the local rule that forbids
// leaving every mark with a body. Keep all offered moves and returns.
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/observed-field-carry.ts')) return m;
    const s = String(m.source);
    const test =
      'if (!missingWeight && node.pose.bodies.some(cell => scene.marks[cell] && !next.bodies.includes(cell))) continue;';
    assert.equal(s.split(test).length, 2);
    return { ...m, source: s.replace(test, '') };
  },
});
