// Ablation of a single constraint on candidate assignments. Ordinary
// transitions, reference checks and the native command issuer stay intact.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/relay-requirements.ts') && !url.endsWith('/rs05k3/levels.mjs')) return mod;
    const src = String(mod.source);
    const [from, to] = url.endsWith('/sic/relay-requirements.ts')
      ? ['holds: (positions) => new Set(positions).size === positions.length', 'holds: () => true']
      : ['const target=board.levelCount;', 'const target=6;'];
    assert.equal(src.split(from).length, 2);
    return { ...mod, source: src.replace(from, to) };
  },
});
