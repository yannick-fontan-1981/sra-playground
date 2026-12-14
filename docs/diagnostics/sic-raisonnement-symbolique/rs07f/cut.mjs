import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import '../rs05o/native.mjs';

// Only share an execution when both withdrawals yield the same suspension.
// For ready items the two controls must agree on the original executable order.
const cuts = new Map(),
  summary = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...summary(), cuts: [...cuts.values()] });
globalThis.dropPreparation = (read, source, choice) => {
  const a = read('C21'),
    b = read('C28');
  const effect = (q) => (q ? [q.index, q.prerequisites, q.ties] : null);
  assert.deepEqual(effect(a), effect(b));
  if (!choice?.prerequisites.length) {
    assert.deepEqual(effect(a), effect(choice));
    return choice;
  }
  assert.equal(a, null);
  const cut = {
    source,
    index: choice.index,
    conditions: choice.conditions,
    questions: choice.questions,
    required: choice.prerequisites,
  };
  const key = JSON.stringify(cut);
  if (!cuts.has(key)) {
    cuts.set(key, cut);
    appendFileSync(process.env.RS_CUT, key + '\n');
  }
  return null;
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/preparation-order.ts')) {
      const token = 'if (!chosen) return null;';
      assert.equal(String(r.source).split(token).length, 2);
      r.source = String(r.source).replace(
        token,
        `
    if (!without && chosen?.prerequisites.length) return globalThis.dropPreparation(
      (rule)=>preparationOrder(options,read,source,rule),source,chosen);
    ` + token,
      );
    }
    return r;
  },
});
