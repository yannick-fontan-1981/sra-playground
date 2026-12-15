import './observer.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';

// Keep the charge, control, restoration, identity of the tried input,
// support history and both references. Only withhold directional reuse.
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/public-input-exploration.ts')) return m;
    const s = String(m.source),
      anchor = 'controls: { ...old?.controls, [acquired.action]: step },';
    assert.equal(s.split(anchor).length, 2);
    return { ...m, source: s.replace(anchor, 'controls: { ...old?.controls },') };
  },
});
