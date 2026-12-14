import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs06v/native.mjs';
const report = globalThis.experimentAudit,
  record = globalThis.recordResource;
const balances = [],
  offers = new Map();
globalThis.experimentAudit = () => ({ ...report(), balances });
globalThis.saveBalanceOffers = (ref, plans) =>
  offers.set(
    ref,
    plans.map(({ steps: [step] }) => ({
      command: step.action,
      kind: step.kind,
      expected: step.projected_context,
    })),
  );
globalThis.recordResource = (before, after, p, index, read) => {
  if (p.balance) {
    const source = before.observation_ref;
    assert.equal(p.balance.source, source);
    balances.push({
      source,
      balance: p.balance,
      direct: p.move?.expected ?? p.prediction,
      offers: offers.get(source),
    });
  }
  record(before, after, p, index, read);
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (!url.endsWith('/sic/ordered-replenishment.ts')) return r;
    const src = String(r.source),
      at = 'const best = plans[0];';
    assert.equal(src.split(at).length, 2);
    return {
      ...r,
      source: src.replace(at, 'globalThis.saveBalanceOffers(observation.observation_ref,plans);' + at),
    };
  },
});
