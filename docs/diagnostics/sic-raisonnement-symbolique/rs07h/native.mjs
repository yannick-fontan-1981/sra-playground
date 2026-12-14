import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import '../rs05o/native.mjs';

globalThis.noteConfiguration = (b, a, op, trial, m, plan) => {
  appendFileSync(
    process.env.RS_QUESTIONS,
    JSON.stringify({
      step: b.revision,
      source: b.observation_ref,
      at: a.observation_ref,
      op,
      trial,
      comparison: m.comparison,
      config: m.configurations,
      opportunity: m.configurationOpportunity,
      plan,
    }) + '\n',
  );
};
globalThis.auditPair = (b, a, op, comparison, priority, control) =>
  appendFileSync(
    process.env.RS_QUESTIONS + '.pairs',
    JSON.stringify({
      step: b.revision,
      source: b.observation_ref,
      at: a.observation_ref,
      op,
      comparison,
      priority,
      control,
    }) + '\n',
  );
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/preparation-experiments.ts')) {
      const compare =
        'const priority=comparison && prioritizeComparison(comparison,op,b,local.steps.at(-1));';
      assert.equal(String(r.source).split(compare).length, 2);
      r.source = String(r.source).replace(
        compare,
        compare + 'if(comparison)globalThis.auditPair(b,a,op,comparison,priority,local.steps.at(-1));',
      );
      const token = '} else m.configurationOpportunity=false;';
      assert.equal(String(r.source).split(token).length, 2);
      r.source = String(r.source).replace(
        token,
        'globalThis.noteConfiguration(b,a,op,trial,m,nextConfiguration(configurations,next,a.available_action_refs));' +
          token,
      );
    }
    return r;
  },
});
