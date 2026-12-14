import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import '../rs05o/native.mjs';

const rule = process.env.RS_WITHOUT;
assert.ok(['C03', 'C10', 'C27'].includes(rule));
const original = globalThis.experimentAudit;
const cuts = new Set();
globalThis.experimentAudit = () => ({ ...original(), repairWithdrawal: { rule, scenes: [...cuts] } });
globalThis.compareFit = (ref, all, cut) => {
  if (all.length !== cut.length || all.some((model, i) => model !== cut[i])) cuts.add(ref);
  return cut;
};
globalThis.oneStep = (ref) => {
  cuts.add(ref);
  return true;
};
registerHooks({
  load(url, context, next) {
    const r = next(url, context);
    if (!url.endsWith('/sic/field-repair.ts')) return r;
    // If preservation of the prefix cannot be certified, yield after the
    // first action. Leave all checks on individual commands in place.
    const token =
      rule === 'C10' ? 'route.push(next);' : 'const undominated = correctionModels(models, without);';
    assert.equal(String(r.source).split(token).length, 2);
    r.source = String(r.source).replace(
      token,
      rule === 'C10'
        ? 'if(globalThis.oneStep(ref)) break; route.push(next);'
        : `const undominated = globalThis.compareFit(source,correctionModels(models,without),correctionModels(models,'${rule}'));`,
    );
    return r;
  },
});
