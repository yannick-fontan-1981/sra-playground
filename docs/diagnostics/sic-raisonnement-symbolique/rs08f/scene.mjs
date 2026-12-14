// Capture the first public decode before any action. Do not export a plan.
import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const [folder, , code] = process.argv.slice(2);
globalThis.captureScene = (scene, shape, o, rows) => {
  const record = {
    scene: scene && { ...scene, tiles: [...scene.tiles] },
    shape,
    source: o.observation_ref,
    available: o.available_action_refs,
    rows,
  };
  writeFileSync(join(folder, code + '.scene'), JSON.stringify(record), { flag: 'wx' });
  process.exit(0);
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/observed-actor-composition.ts') && !url.endsWith('/rs05k3/levels.mjs')) return m;
    const marker = url.endsWith('/levels.mjs')
      ? 'async dispatch(action){'
      : 'let scene=decode(rows,shape,h);';
    const src = String(m.source);
    assert.equal(src.split(marker).length, 2);
    return {
      ...m,
      source: src.replace(
        marker,
        marker +
          (url.endsWith('/levels.mjs')
            ? "throw new Error('No scene before dispatch')"
            : 'globalThis.captureScene(scene,shape,o,rows);'),
      ),
    };
  },
});
