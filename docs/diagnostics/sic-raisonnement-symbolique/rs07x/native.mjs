import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs05o/native.mjs';
const audit = globalThis.experimentAudit,
  choices = [];
globalThis.experimentAudit = () => ({ ...audit(), choices });
globalThis.alternatives = (alternatives, shared, supports) => {
  const keys = alternatives.map((a) => [...a.keys()]);
  const original = keys[0].filter((key) => keys.every((options) => options.includes(key)));
  assert.deepEqual(shared, original);
  return {
    keys,
    supports,
    shared,
    proofs: alternatives.map((a) => [...a].map(([key, p]) => [key, p.before, p.sources])),
  };
};
globalThis.logCorrection = (before, repair, index) => {
  const key = JSON.stringify([repair.point, repair.size, repair.expected]);
  assert.ok(repair.audit.shared.includes(key));
  choices.push({ source: before.observation_ref, index, key, ...repair.audit });
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (!url.endsWith('/sic/field-repair.ts')) return r;
    let source = String(r.source);
    function splice(a, b) {
      assert.equal(source.split(a).length, 2);
      source = source.replace(a, b);
    }
    splice(
      'return shared.map(key => ({ ...first.get(key)!, fits: supports }))',
      'const audit=globalThis.alternatives(alternatives,shared,supports); return shared.map(key => ({ ...first.get(key)!, fits: supports,audit }))',
    );
    const token = 'const repair = proposal.route?.[index] ?? proposal.repair;';
    const anchor = source.lastIndexOf(token);
    assert.ok(anchor >= 0);
    source =
      source.slice(0, anchor) +
      token +
      ' globalThis.logCorrection(before,repair,index);' +
      source.slice(anchor + token.length);
    return { ...r, source };
  },
});
