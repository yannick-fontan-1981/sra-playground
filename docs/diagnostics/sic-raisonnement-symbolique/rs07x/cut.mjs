import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import '../rs05o/native.mjs';
// Select a reference observation where the first surviving model admits
// more operations than the full intersection, without inspecting returns.
const ref = JSON.parse(readFileSync('.sic-iv08/07X/DNOI.jsonl'));
const target = ref.experiment.choices.find((t) => !t.index && t.keys[0].length > t.shared.length);
const frame = (s) => s.slice(s.indexOf(':epoch:'));
const policy = process.env.RS_CUT;
assert.ok(['first', 'silence'].includes(policy));
const audit = globalThis.experimentAudit,
  withdrawals = new Map();
globalThis.experimentAudit = () => ({ ...audit(), withdrawals: [...withdrawals.values()] });
globalThis.withdraw = (source, groups, shared) => {
  if (frame(source) !== frame(target.source) || groups.size !== target.supports) return shared;
  assert.deepEqual([...groups.values()], target.keys);
  assert.deepEqual(shared, target.shared);
  const allowed = policy === 'first' ? target.keys[0] : [];
  withdrawals.set(source, { source, policy, allowed });
  return allowed;
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (!url.endsWith('/sic/repair-recommendations.ts')) return r;
    const s = String(r.source),
      token = 'shared: sharedRecommendations(history, views)';
    assert.equal(s.split(token).length, 2);
    return {
      ...r,
      source: s.replace(
        token,
        'shared: globalThis.withdraw(history,groups,sharedRecommendations(history, views))',
      ),
    };
  },
});
