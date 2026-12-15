import '../rs09d/observe.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';

// Receipts are captured after comparison. No reader, result or ticket is edited.
registerHooks({
  load(url, context, next) {
    const mod = next(url, context);
    if (!url.endsWith('/sic/observed-actor-composition.ts')) return mod;
    const s = String(mod.source),
      anchor = 'if(proceed&&range.observed.length>n)';
    assert.equal(s.split(anchor).length, 2);
    return {
      ...mod,
      source: s.replace(
        anchor,
        "if(range.observed.length>n)globalThis.field9d('span',{proceed,last:range.observed.at(-1),retained:range.inquiry.domain,actual:read,step:step.relay});" +
          anchor,
      ),
    };
  },
});
