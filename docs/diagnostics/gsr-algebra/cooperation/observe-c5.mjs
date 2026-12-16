// Remove hypotheses before planning. No injected actions, observations or budgets.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
if (process.env.SIC_REPLAY_CHILD === '1') {
  let captured = false;
  if (process.env.C5_CAPTURE_EPOCH)
    globalThis.captureScene = (o, s, g) => {
      if (captured || !s || o.level_epoch !== Number(process.env.C5_CAPTURE_EPOCH)) return;
      captured = true;
      writeFileSync(process.argv[4] + '.probe', JSON.stringify({ s: { ...s, tiles: [...s.tiles] }, g }));
    };
  const changes = {
    key: ['colorKey(rows, squares, token)', 'undefined'],
    local: ['surface(rows, grid, position, goal)', 'undefined'],
    joint: ['role.floor === source.load', 'false'],
    study: ['const board = readBoard(rows)', 'const board = undefined'],
  };
  registerHooks({
    load(url, ctx, next) {
      const result = next(url, ctx);
      if (process.env.C5_CAPTURE_EPOCH && url.endsWith('/sic/observed-actor-composition.ts')) {
        const anchor = 'if(scene&&!h.shape&&!h.study){';
        const source = String(result.source);
        assert.equal(source.split(anchor).length, 2);
        return {
          ...result,
          source: source.replace(anchor, 'globalThis.captureScene(o,scene,shape);' + anchor),
        };
      }
      // Hold the public colour draw fixed across arms. Nothing else in the
      // backend changes. The ordinary unseeded controls run without this hook.
      if (url.endsWith('/games/dims/backend.ts') && process.env.C5_DRAW) {
        const draw = Number(process.env.C5_DRAW);
        assert.ok(Number.isSafeInteger(draw) && draw >= 0);
        const call = 'crypto.getRandomValues(new Uint32Array(1))[0]!';
        const source = String(result.source);
        assert.equal(source.split(call).length, 2);
        return { ...result, source: source.replace(call, String(draw)) };
      }
      if (!/\/sic\/context-(route|board)\.ts$/.test(url)) return result;
      let source = String(result.source);
      for (const name of process.env.C5_REMOVE?.split(',').filter(Boolean) ?? []) {
        if ((name === 'study') !== url.endsWith('context-route.ts')) continue;
        const [from, to] = changes[name];
        assert.equal(source.split(from).length, 2, name);
        source = source.replace(from, to);
      }
      return { ...result, source };
    },
  });
}
