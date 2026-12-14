import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
await import('../rs05o/native.mjs');
const decisions = [],
  checks = [],
  audit = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...audit(), decisionsG: decisions, checksG: checks });
globalThis.inspectSuccess = (runtime, family, witness, contribution) => {
  const knowledge = runtime.knowledge;
  const sample = Object.values(knowledge.memory.nodes)
    .filter((n) => n.kind === 'prefix_evidence' && n.family === family.id)
    .reverse()
    .map((n) => knowledge.value(n.id))
    .find((p) => p.composed_reconciliation?.boundary_refs?.length);
  checks.push({
    family: family.id,
    witness: !!witness,
    contribution: !!contribution,
    score: witness?.score,
    entry: sample?.sic_family_selection?.selected,
    official: sample?.composed_reconciliation?.boundary_refs?.length,
    refs: sample?.composed_reconciliation?.boundary_refs?.map((b) => b.after),
    success: witness?.success_ref,
  });
};
globalThis.executedG = (p, b, a, step) => {
  const receipt = p.strategy_receipt?.native_coordination?.find(
    (t) => t.rule === 'current_acquired_continuation_before_unacquired_exploration',
  );
  if (receipt) {
    assert.equal(receipt.observation_ref, p.binding.observation_ref);
    assert.equal(
      receipt.acquired_kernel_contribution.after_observation_ref,
      receipt.acquired_continuation.success_ref,
    );
    assert.ok(
      receipt.acquired_continuation.evidence_refs.includes(receipt.acquired_continuation.success_ref),
    );
    assert.equal(receipt.preferred_family, p.kind);
    assert.equal(receipt.acquired_kernel_contribution.levels_completed_after, b.levels_completed);
    assert.equal(receipt.acquired_kernel_contribution.levels_completed_before + 1, b.levels_completed);
    assert.equal(receipt.physical_action_authorized, false);
    assert.equal(receipt.guard_reason, 'slot_permutation_bound');
    assert.equal(receipt.unacquired_inquiry.evidence_refs.length, 0);
  }
  decisions.push({
    level: b.level_epoch,
    ref: b.observation_ref,
    point: p.route[step].control,
    step,
    credit: b.levels_completed < a.levels_completed,
    coverage: receipt?.acquired_continuation,
    source: receipt?.acquired_kernel_contribution?.prefix_evidence_ref,
    deferred: receipt?.deferred_family,
  });
};
function change(src, token, out) {
  assert.equal(src.split(token).length, 2, token);
  return src.replace(token, out);
}
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/slot-permutation.ts')) {
      const t = 'record(before, after, _command, _first, second, proposal, index, frames = []) {';
      r.source = change(
        String(r.source),
        t,
        t + '\n      globalThis.executedG(proposal,before,after,index);',
      );
    }
    if (url.endsWith('/logos-engine/v6-native-runtime.ts')) {
      const t = 'const contribution = this.acquiredContribution(family, retained, entry ?? null);';
      r.source = change(
        String(r.source),
        t,
        t + '\n      globalThis.inspectSuccess(this,family,retained,contribution);',
      );
    }
    return r;
  },
});
