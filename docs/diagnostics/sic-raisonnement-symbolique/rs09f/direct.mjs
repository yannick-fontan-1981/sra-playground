import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
// Only replace the final preference. The actors, range receipts, possible
// continuations, candidate prices, budget and observation guards are identical.
registerHooks({
  load(url, context, next) {
    const mod = next(url, context);
    if (!url.endsWith('/sic/relay-range-inquiry.ts')) return mod;
    const s = String(mod.source),
      anchor = 'const judgment = preferSpan(inquiry, candidates);';
    assert.equal(s.split(anchor).length, 2);
    return { ...mod, source: s.replace(anchor, anchor + ' judgment.selected=judgment.direct;') };
  },
});
