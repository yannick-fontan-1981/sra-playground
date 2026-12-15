import assert from 'node:assert/strict';

// A final exploratory contact may have matched=null. Every intermediate
// return must be confirmed, and all actual commands are reconciled once.
export function requireExecutedPrefix(code, group) {
  for (const ticket of group) {
    assert.equal(ticket.outcomeCount, 1, code + ' requires exactly one actual return per ticket');
    assert.ok(typeof ticket.planId === 'string' && ticket.planId.length > 0
      && ticket.outcome?.sic_plan === ticket.planId && ticket.outcome.index === ticket.actionIndex,
    code + ' actual return lost its executed ticket identity');
  }
  for (const ticket of group.slice(0, -1)) {
    assert.equal(ticket.sealCount, 0, code + ' reconciled before its series ended');
    assert.equal(ticket.outcome.matched, true, code + ' continued without a confirmed return');
    assert.equal(ticket.outcome.seal_prefix, false, code + ' continued after its owner closed the prefix');
  }
  assert.equal(group.at(-1).sealCount, 1, code + ' requires exactly one final reconciliation');
}

export function continuityObservation(ref) {
  const match = typeof ref === 'string' && /^(.*):epoch:(\d+):revision:(\d+):frame:([0-9a-f]+)$/.exec(ref);
  return match ? { scope: match[1], epoch: Number(match[2]), revision: Number(match[3]), frame: match[4] } : null;
}

// Check the chronological identity of public receipts before using them
// as a substitute for a second execution in a continuity regression test.
export function requireRecordedTrajectory(code, trajectory, { verifiedCut } = {}) {
  assert.ok(trajectory[0]?.level === 1 && trajectory.every((r) => r.digest));
  let next;
  for (const [i, t] of trajectory.entries()) {
    const o = continuityObservation(t.ref);
    assert.ok(o && o.revision === i + 1 && o.epoch === t.level);
    if (i) assert.equal(next, t.ref);
    assert.ok(t.index >= 0 && t.index < t.length);
    next = t.actual.outcome.observation_ref;
    assert.equal(t.actual.outcome.family, t.family);
    assert.equal(t.index + t.decisionRevision, o.revision);
    if (t.index) assert.equal(trajectory[i - 1]?.index, t.index - 1);
    if (t.index === 0) {
      assert.ok(Number.isSafeInteger(t.length) && t.length >= 1 && t.length <= 16);
      const proposed = trajectory.slice(i, i + t.length);
      const end = proposed.findIndex(r => r.actual.sealCount === 1);
      assert.ok(end >= 0);
      const plan = proposed.slice(0, end + 1);
      if (plan.length !== t.length) {
        // Require explicit, independently measured evidence for a discarded suffix.
        const last = plan.at(-1);
        assert.equal(last.actual.outcome.seal_prefix, true);
        assert.equal(verifiedCut?.(t, last), true, code + ' shortened without physical evidence');
      }
      assert.ok(
        plan.every(
          (r, n) =>
            r.index === n &&
            r.decisionRevision === t.decisionRevision &&
            r.level === t.level && r.length === t.length && r.family === t.family &&
            r.actual.planId === t.actual.planId,
        ),
      );
      requireExecutedPrefix(
        code,
        plan.map((r) => ({ ...r.actual, actionIndex: r.index })),
      );
      assert.equal(plan.at(-1).actual.sealed, plan.length);
    }
  }
}
