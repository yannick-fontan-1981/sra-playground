import { appendFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
// Collect only released moves at their return. Retain the action-indexed
// comparison built before the move, independent of the animation.
globalThis.recordResponse = (p, before, after, responses, reactions) => {
  if (!p.responseTests.length) return;
  appendFileSync(
    process.env.RS_RESPONSE,
    JSON.stringify({
      source: before.observation_ref,
      after: after.observation_ref,
      command: p.actions[0],
      move: p.move,
      questions: p.reciprocal,
      tests: p.responseTests,
      comparison: p.responseChoice,
      origin: p.phasePlan?.origin,
      choice: p.steps[0].resolutionExplanation.choice.facts.response,
      responses,
      reactions,
    }) + '\n',
  );
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/observed-rail-transfers.ts')) return mod;
    const s = String(mod.source),
      line = 'const confirmed = !!observed && matches(observed, proposal.projection);';
    assert.equal(s.split(line).length, 2);
    return {
      ...mod,
      source: s.replace(line, 'globalThis.recordResponse(proposal,before,after,responses,reactions);' + line),
    };
  },
});
