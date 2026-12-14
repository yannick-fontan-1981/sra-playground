import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs05o/native.mjs';

// Replace only the local proposal by its existing source-withdrawal control.
// All other readers and the actual action selector continue to run.
const trials = [];
const report = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...report(), withdrawals: trials });
globalThis.withholdSource = (ref, full, cut) => {
  assert.ok(full.selected && !cut.selected);
  trials.push({
    ref,
    action: full.selected.edit.action,
    options: full.alternatives,
    active: full.active,
    kept: cut.active,
  });
  return { ...cut, dependence: undefined };
};
registerHooks({
  load(url, context, nextLoad) {
    const mod = nextLoad(url, context);
    if (!url.endsWith('/src/sic/relation-hypotheses.ts')) return mod;
    const source = String(mod.source);
    const point = 'const {edit, trial} = full.selected;';
    assert.equal(source.split(point).length, 2);
    return {
      ...mod,
      source: source.replace(point, 'return globalThis.withholdSource(reading.reference,full,cut);'),
    };
  },
});
