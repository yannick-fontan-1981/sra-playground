import '../rs08h/observe.mjs';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const observe = globalThis.observeRole;
globalThis.observeRole = (kind, o, m, refs) => {
  observe(kind, o, m, refs);
  if (m?.surfaces)
    appendFileSync(
      process.env.RS_PROGRESS + '.surface',
      JSON.stringify({ kind, source: o.observation_ref, surfaces: m.surfaces, refs }) + '\n',
    );
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/rs05k3/levels.mjs')) return m;
    const s = String(m.source);
    const target = 'const target=board.levelCount;';
    assert.ok(s.includes(target));
    return { ...m, source: s.replace(target, 'const target=Math.min(4,board.levelCount);') };
  },
});
