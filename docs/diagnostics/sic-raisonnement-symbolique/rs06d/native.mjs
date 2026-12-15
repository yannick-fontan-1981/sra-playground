// Observe executed tickets only. No change to the ranking or the observations.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
await import('../rs05o/native.mjs');
const audit = globalThis.experimentAudit,
  scopes = [];
globalThis.experimentAudit = () => ({ ...audit(), scopes });
globalThis.recordScope = (before, after, p) => {
  const { domain, choice, key, sicLocalDecision, steps } = p;
  const [focus, point, group] = JSON.parse(key);
  const earlier = domain.tried
    .map((k) => JSON.parse(k))
    .filter(([f, q]) => JSON.stringify([f, q]) === JSON.stringify([focus, point]));
  const ref = domain.navigation[choice.shape] ?? domain.press[choice.shape];
  const proof = steps[0].resolutionExplanation.evidence;
  if (ref) assert.ok(proof.includes(ref) || proof.includes(domain.press[choice.shape]));
  assert.ok(proof.includes(before.observation_ref));
  assert.ok(!domain.tried.includes(key));
  scopes.push({
    level: before.level_epoch,
    point,
    strategy: sicLocalDecision.strategy,
    n: domain.possible.length,
    focus: focus.length,
    group: group?.length ?? null,
    previous: earlier.map((t) => t[2]?.length ?? null),
    known: !!ref,
    credit: after.levels_completed > before.levels_completed,
  });
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/subset-experiment.ts')) {
      const line = 'memory = structuredClone(proposal.domain);',
        src = String(r.source);
      assert.equal(src.split(line).length, 2);
      r.source = src.replace(line, 'globalThis.recordScope(before,after,proposal);\n      ' + line);
    }
    return r;
  },
});
