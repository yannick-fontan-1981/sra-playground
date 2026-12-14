// Reuse L's before-ticket measurements. Project a deposit, ignoring the
// selected command, its intended role, its result and the native plan.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
if (process.env.SIC_REPLAY_CHILD === '1') {
  globalThis.protection = (g) => {
    if (!g) return { pairs: [], risks: [] };
    const { actor, banks, bank, held } = g.at,
      destinations = [...banks];
    destinations[held] = bank;
    const terminal = bank === 1 && destinations.every((x) => x === 1);
    const pairs = g.hazards
      .filter(([i, j]) => destinations[i] === destinations[j])
      .map((pair) => {
        const shore = destinations[pair[0]];
        const range = Math.max(
          ...pair.map((i) =>
            Math.max(...g.ferry.cargo[i].centers[shore].map((n, j) => Math.abs(n - actor[j]))),
          ),
        );
        return { pair, shore, range, far: bank !== shore || range > g.radius };
      });
    return { bank, held, radius: g.radius, terminal, pairs, risks: pairs.map((p) => !terminal && p.far) };
  };
  const hook = registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      if (url.endsWith('/rs05l/transport.mjs')) {
        const token = 'pending.set(at, { level: obs.level_epoch,';
        const s = String(r.source);
        assert.equal(s.split(token).length, 2);
        r.source = s.replace(
          token,
          `const sight=globalThis.protection(g);
    const proximity=read({at,held,reached,dependency:dependency??'',takeover:takeover??'',risks:sight.risks});
    ${token} sight, proposed:proximity.forecast.decision,`,
        );
      }
      return r;
    },
  });
  await import('../rs05l/transport.mjs');
  hook.deregister();
}
