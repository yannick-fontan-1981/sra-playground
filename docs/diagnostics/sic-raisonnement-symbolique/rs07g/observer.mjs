import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
globalThis.readPigment = (before, after, from, to) =>
  appendFileSync(process.env.RS_CUT + '.shared', JSON.stringify({ before, after, from, to }) + '\n');
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/legend-recolor.ts')) {
      const token = 'state = { ...state, active: to, selectionRef: after.observation_ref,';
      assert.equal(String(r.source).split(token).length, 2);
      r.source = String(r.source).replace(
        token,
        'globalThis.readPigment(before.observation_ref,after.observation_ref,from,to);' + token,
      );
    }
    return r;
  },
});
