// Diagnostic ablation. Leave perception, observations and command budgets intact.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
if (process.env.SIC_REPLAY_CHILD === '1') {
  registerHooks({
    load(url, context, next) {
      const result = next(url, context);
      if (url.endsWith('/sic/context-delivery.ts')) {
        const anchor = 'if (occupied >= 0) {';
        const text = String(result.source);
        assert.equal(text.split(anchor).length, 2);
        result.source = text.replace(anchor, 'if (occupied >= 0) return; ' + anchor);
      }
      return result;
    },
  });
}
