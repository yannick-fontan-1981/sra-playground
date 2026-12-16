// The only change to reasoning in the direct arm is to disallow relaxed
// search. Reuse the same observation reader and active time ceiling.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';

if (process.env.SIC_REPLAY_CHILD === '1') {
  const tag = process.env.ACCESS_ARM;
  assert.ok(['direct', 'repair'].includes(tag));
  globalThis.reportAccess = (ref, diagnosis) =>
    appendFileSync(process.argv[4] + '.access', JSON.stringify({ ref, diagnosis }) + '\n');
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      const change = (from, to) => {
        const source = String(r.source);
        assert.equal(source.split(from).length, 2, from);
        r.source = source.replace(from, to);
      };
      if (url.endsWith('/sic/access-diagnosis.ts') && tag === 'direct')
        change('const witness = await q.search(true);', 'const witness = undefined;');
      if (url.endsWith('/sic/context-route.ts'))
        change(
          'if (delivery) study =',
          'if(delivery)globalThis.reportAccess(ref,delivery.diagnosis); if (delivery) study =',
        );
      if (url.endsWith('/games/dim2/backend.ts') && process.env.ACCESS_DRAW) {
        const seed = Number(process.env.ACCESS_DRAW);
        assert.ok(Number.isSafeInteger(seed) && seed >= 0);
        change('crypto.getRandomValues(new Uint32Array(1))[0]!', String(seed));
      }
      return r;
    },
  });
}
