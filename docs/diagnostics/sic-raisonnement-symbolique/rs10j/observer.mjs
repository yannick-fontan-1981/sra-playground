import '../rs10i/observer.mjs';
import { writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
const init = globalThis.issuedRS,
  end = globalThis.resultRS;
const snapshots = [],
  reviews = [];
globalThis.issuedRS = (cmd, board, proposal, plan) => {
  init(cmd, board, proposal, plan);
  const p = proposal?.fieldCarryPlan;
  if (!p || snapshots.at(-1)?.at === proposal?.binding?.observation_ref) return;
  snapshots.push({
    at: proposal.binding.observation_ref,
    level: board.level,
    steps: p.steps.map((s) => s.action.action_ref),
    memory: p.memory,
    start: p.start,
    proof: p.evidence,
    observing: p.observe,
    question: p.inventory,
    task: p.localRoute?.purpose,
  });
};
globalThis.resultRS = (code) => {
  end(code);
  writeFileSync(process.argv[4] + '.' + code + '.conversion', JSON.stringify({ snapshots, reviews }), {
    flag: 'wx',
  });
};
globalThis.checkReserve = (review) => {
  if (review) reviews.push(review);
  return review;
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/public-input-exploration.ts')) return m;
    const s = String(m.source),
      anchor = 'if (returnReview) return { matched: null, seal_prefix: true, returnReview,';
    assert.equal(s.split(anchor).length, 2);
    return { ...m, source: s.replace(anchor, 'globalThis.checkReserve(returnReview);' + anchor) };
  },
});
