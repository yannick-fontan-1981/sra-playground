import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import '../rs07h/native.mjs';

globalThis.recordContrast = (before, after, trial, review) => {
  if (trial?.questions)
    appendFileSync(
      process.env.RS_QUESTIONS + '.review',
      JSON.stringify({ source: before.observation_ref, after: after.observation_ref, trial, review }) + '\n',
    );
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/test-prepared-effects.ts')) {
      const token =
        'const configurationReview = reviewConfigurationTrial(trial.configurationTrial, m.configurations, b, a, r, n, frames);';
      assert.equal(String(r.source).split(token).length, 2);
      r.source = String(r.source).replace(
        token,
        token + 'globalThis.recordContrast(b,a,trial.configurationTrial,configurationReview);',
      );
    }
    return r;
  },
});
