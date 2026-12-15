import type { NativeCommand } from '../logos-engine/v6-native-types.ts';
import { phasePlan } from './decision-phases.ts';
import type { CadenceUse } from './inner-voice-cadence.ts';
import type { expectationFor } from './expected-coherences.ts';

// Only the selected timed operation may cite the measured rhythm. In
// particular neither obtaining the samples nor the rest of a route does.
export function timedOperation(
  family: string,
  source: string,
  actions: readonly NativeCommand[],
  cadence: ReturnType<typeof expectationFor>,
  prepare: boolean,
  use?: CadenceUse,
) {
  if (cadence?.id !== 'C12' || actions.length !== 1) return {};
  const origin = cadence.source;
  const current = use?.question ?? cadence;
  if (use && (use.origin !== origin || current.source !== source)) return {};
  const plan = phasePlan(family, source, origin, [origin], actions, [
    {
      phase: prepare ? 'preparation' : 'intervention',
      rules: ['C12'],
      question: JSON.stringify([current.probe, current.forecasts, current.evidence]),
    },
  ]);
  // Native snapshots contain explicit JSON fields only.
  return plan ? { phasePlan: plan } : {};
}
