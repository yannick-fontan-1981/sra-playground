import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { retainedSetting } from '../../../../src/sic/retained-setting.ts';
const reviewed = [];
globalThis.retentionOffer = (o, active, ready, unfinished) => {
  const pending = ready.map((b) => b.target),
    following = unfinished.filter((b) => !ready.includes(b)).map((b) => b.target);
  if (!pending.length || !following.length || active === null || pending.includes(active)) return ready;
  const p = retainedSetting([pending, following], active);
  const direct = pending.find((x) => !following.includes(x)) ?? pending[0];
  const changed = p.best.changes < p.local.changes;
  reviewed.push({ at: o.observation_ref, active, pending, following, ...p, direct, changed });
  if (!changed) return ready;
  const index = ready.findIndex((b) => b.target === p.best.setting);
  assert.ok(index > 0);
  return [ready[index], ...ready.slice(0, index), ...ready.slice(index + 1)];
};
registerHooks({
  load(url, context, next) {
    const r = next(url, context);
    if (url.endsWith('/sic/legend-recolor.ts')) {
      const s = String(r.source),
        token = 'const next = preparationOrder(pending,';
      assert.equal(s.split(token).length, 2);
      r.source = s.replace(
        token,
        'const next = preparationOrder(globalThis.retentionOffer(observation,active===local.active?active:null,pending,unfinished),',
      );
    }
    return r;
  },
});
await import('../rs05t/native.mjs');
const audit = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...audit(), reviewed });
