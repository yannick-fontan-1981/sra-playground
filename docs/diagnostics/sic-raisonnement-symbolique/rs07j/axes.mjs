import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import './native.mjs';
assert.equal(process.env.RS_WITHOUT, 'C03');
// Keep half-turn, periodicity, and every other reader intact.
registerHooks({
  load(url, context, next) {
    const r = next(url, context);
    if (!url.endsWith('/sic/learn-correspondence.ts')) return r;
    const token =
      "const transforms = ['horizontal', 'vertical', 'half_turn', 'diagonal', 'antidiagonal'] as const;";
    assert.equal(String(r.source).split(token).length, 2);
    r.source = String(r.source).replace(token, "const transforms = ['half_turn'] as const;");
    return r;
  },
});
