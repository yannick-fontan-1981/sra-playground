// Diagnostic only. Capture the public planner's inputs, never an environment's state.
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
if (process.env.SIC_REPLAY_CHILD === '1' || process.argv[1]?.endsWith('compare-source100.mjs')) {
  globalThis.recordAssignment = (model, pose, span, steps) => {
    appendFileSync(
      process.argv[4] + '.search',
      JSON.stringify({ model, pose, span, count: steps?.length ?? null }, (_key, value) =>
        value instanceof Set ? { set: [...value] } : value instanceof Map ? { map: [...value] } : value,
      ) + '\n',
    );
  };
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      if (url.endsWith('/sic/observed-hydraulic-relay.ts')) {
        const anchor = "if(steps?.length)return {steps,purpose:'load_the_platforms_for_permanent_crossing'};";
        assert.equal(String(r.source).split(anchor).length, 2);
        r.source = String(r.source).replace(
          anchor,
          "globalThis.recordAssignment({...held,trigger:''},pose,span,steps);" + anchor,
        );
      }
      return r;
    },
  });
}
