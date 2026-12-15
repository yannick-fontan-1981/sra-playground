import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import '../rs05o/native.mjs';

// Observe the proposals and committed proof without altering selection.
const audit = globalThis.experimentAudit;
const placements = [];
globalThis.experimentAudit = () => ({ ...audit(), placements });
globalThis.capturePlacement = (before, after, proposal, next, rows) => {
  const { local, choice } = proposal;
  if (choice.value === null) return;
  const plan = proposal.placements.find((p) => p.row.y === next.active?.y)?.plan;
  const measured =
    next.active && local.layout.xs.slice(0, local.layout.count).map((x) => rows[next.active.y][x]);
  placements.push({
    level: before.levels_completed + 1,
    before: before.observation_ref,
    after: after.observation_ref,
    plan,
    measured,
    previous: local.placementProof,
    proof: next.placementProof,
    stopped: next.stopped,
  });
};
registerHooks({
  load(url, context, nextLoad) {
    const mod = nextLoad(url, context);
    if (!url.endsWith('/src/sic/feedback-trial.ts')) return mod;
    const source = String(mod.source);
    const at = 'state = next;';
    assert.equal(source.split(at).length, 2);
    return {
      ...mod,
      source: source.replace(at, at + ' globalThis.capturePlacement(before,after,proposal,next,second);'),
    };
  },
});
