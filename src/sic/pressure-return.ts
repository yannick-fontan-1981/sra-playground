import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { arbitrateReturn, recoverInference } from './inner-voice-return.ts';
import { examineRecovery, compareRecovery } from './inner-voice-recovery-value.ts';
import { explainJointCondition } from './inner-voice-joint-condition.ts';
import {
  observePressureCircuit,
  planPressureCircuit,
  pressureGroupStatus,
  type PressureMemory,
  type PressureCircuit,
  type PressureCheck,
} from './pressure-group-transfer.ts';

const scope = (c: PressureCircuit) => JSON.stringify([c.epoch, c.gate, c.plates, c.closed]);
function circuitReadings(n: number, checks: readonly PressureCheck[]) {
  const proof = explainJointCondition(
    'circuit',
    Array.from({ length: n }, (_, i) => i),
    checks,
  );
  if (proof.status !== 'verified') return;
  return proof.required.flatMap((p) =>
    p.refs.map((source, index) => ({ claim: 'role/' + p.role + '/reading/' + index, source })),
  );
}

export function pressureReturnOptions(
  memory: PressureMemory,
  c: PressureCircuit,
  before: NativeObservation,
  after: NativeObservation,
  rows: NativeRows,
  next: NativeRows,
  check: PressureCheck,
  undo: boolean,
  reset: boolean,
  budget: number,
  executed: string,
) {
  const prior = observePressureCircuit(memory, c, rows, before.observation_ref);
  const n = c.plates.length;
  if (
    before.level_epoch !== after.level_epoch ||
    before.state !== after.state ||
    before.levels_completed !== after.levels_completed ||
    before.observation_ref === after.observation_ref ||
    check.ref !== after.observation_ref ||
    prior.gate !== 'open' ||
    prior.held.length !== n ||
    check.gate !== 'closed' ||
    check.held.length !== n - 1 ||
    check.active.length !== n - 1 ||
    pressureGroupStatus(n, c.checks) !== 'supported'
  )
    return;
  const uses = circuitReadings(n, [...c.checks, check]);
  if (!uses) return;
  const recovery = examineRecovery(
    {
      before: before.observation_ref,
      after: after.observation_ref,
      priorImage: before.frame_hash,
      returnedImage: after.frame_hash,
      executed,
      uses,
    },
    undo,
  );
  const evidence = [before.observation_ref, after.observation_ref];
  // Re-plan from the *actual* return. An opposite direction alone is no
  // evidence that the crate would follow. Require an actual cargo solution.
  let repair: number | null = null;
  planPressureCircuit(memory, { ...c, checks: [...c.checks, check] }, after, next, 16, (n) => {
    repair = n;
  });
  const comparison = compareRecovery(repair, 0, budget, {
    ...(!recovery.opposite ? { afterFailedControl: null } : {}),
    ...(!recovery.transferable ? { afterLostEvidence: null } : {}),
  });
  const plans = arbitrateReturn(
    [
      { method: 'continue', available: false, steps: null, evidence },
      { method: 'inverse', available: repair === 1, steps: repair === 1 ? 1 : null, evidence },
      {
        method: 'route',
        available: repair !== null && repair !== 1,
        steps: repair !== 1 ? repair : null,
        evidence,
      },
      { method: 'undo', available: undo && comparison.undo, steps: 0, evidence },
      {
        method: 'reset',
        available: reset && !!c.entry && recovery.transferable,
        steps: c.openedIn ?? null,
        evidence: [...evidence, c.checks[0]!.ref],
      },
    ],
    budget,
  );
  return { ...plans, recovery, comparison };
}

// Carry the tested relation as historical evidence. The occupancy and
// selected actor come from the restored observation, never from that history.
export function restoreCircuit(
  source: PressureCircuit,
  target: PressureCircuit,
  observed: string,
  restored: string,
) {
  const checks = source.checks.filter((c) => c.gate !== 'unresolved');
  if (source.checks.at(-1)?.ref !== observed || source.checks.at(-1)?.gate === 'unresolved') return;
  const uses = circuitReadings(source.plates.length, checks);
  if (!uses) return;
  const refs = checks.map((c) => c.ref);
  const recovered = recoverInference(
    { kind: 'relation', scope: scope(source), verdict: 'confirmed', refs },
    uses,
    { observed, restored, scope: scope(target), rebound: source.epoch === target.epoch },
  );
  if (!recovered) return;
  return {
    ...target,
    checks,
    returnRefs: [...recovered.refs, restored],
  };
}
