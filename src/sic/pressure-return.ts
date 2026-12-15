import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { arbitrateReturn, recoverInference } from './inner-voice-return.ts';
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
    pressureGroupStatus(n, c.checks) !== 'supported' ||
    pressureGroupStatus(n, [...c.checks, check]) !== 'verified'
  )
    return;
  const evidence = [before.observation_ref, after.observation_ref];
  // Re-plan from the *actual* return. An opposite direction alone is no
  // evidence that the crate would follow. Require an actual cargo solution.
  let repair: number | null = null;
  planPressureCircuit(memory, { ...c, checks: [...c.checks, check] }, after, next, 16, (n) => {
    repair = n;
  });
  return arbitrateReturn(
    [
      { method: 'continue', available: false, steps: null, evidence },
      { method: 'inverse', available: repair === 1, steps: repair === 1 ? 1 : null, evidence },
      {
        method: 'route',
        available: repair !== null && repair !== 1,
        steps: repair !== 1 ? repair : null,
        evidence,
      },
      { method: 'undo', available: undo, steps: 0, evidence },
      {
        method: 'reset',
        available: reset && !!c.entry,
        steps: c.openedIn ?? null,
        evidence: [...evidence, c.checks[0]!.ref],
      },
    ],
    budget,
  );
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
  const roles = source.plates.map((_, i) => i);
  const proof = explainJointCondition('circuit', roles, checks);
  if (proof.status !== 'verified') return;
  const refs = checks.map((c) => c.ref);
  const uses = proof.required.flatMap((p) =>
    p.refs.map((source, index) => ({ claim: 'role/' + p.role + '/reading/' + index, source })),
  );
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
