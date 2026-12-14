// Capture public models before a ticket without a pending leg or a chosen route.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const inputs = [],
    worlds = [],
    index = new Map();
  globalThis.stagedMeasurements = () => ({ inputs, worlds });
  globalThis.recordSituation = (ref, g) => {
    if (!g) return;
    const { model, graph, cargo, pickup } = g.ferry;
    const context = {
      motion: model.motion,
      interaction: model.interaction,
      graph,
      centers: cargo.map((c) => c.centers),
      pickup,
    };
    const k = JSON.stringify(context);
    if (!index.has(k)) {
      index.set(k, worlds.length);
      worlds.push(context);
    }
    inputs.push(
      structuredClone({
        ref,
        world: index.get(k),
        at: g.at,
        hazards: g.hazards,
        radius: g.radius,
        rejected: g.rejected,
      }),
    );
  };
  const hook = registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      if (url.endsWith('/rs05l/transport.mjs')) {
        let s = String(r.source);
        for (const [token, replacement] of [
          [
            'const at = obs.observation_ref;',
            'const at = obs.observation_ref;globalThis.recordSituation(at,g);',
          ],
          ['({ issued, consumed, rows })', '({ issued, consumed, rows,...globalThis.stagedMeasurements() })'],
        ]) {
          assert.equal(s.split(token).length, 2);
          s = s.replace(token, replacement);
        }
        r.source = s;
      }
      return r;
    },
  });
  await import('../rs05l/transport.mjs');
  hook.deregister();
  assert.deepEqual(globalThis.transportAudit().inputs, []);
}
