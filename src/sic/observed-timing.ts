import type { NativeCommand } from '../logos-engine/v6-native-types.ts';
import { phasePlan } from './decision-phases.ts';
import type { expectationFor } from './expected-coherences.ts';

// Only the selected timed operation may cite the measured rhythm. In
// particular neither obtaining the samples nor the rest of a route does.
export function timedOperation(
  family: string,
  source: string,
  actions: readonly NativeCommand[],
  cadence: ReturnType<typeof expectationFor>,
  prepare: boolean,
) {
  if (cadence?.id !== 'C12' || actions.length !== 1) return {};
  const origin = cadence.source;
  const plan = phasePlan(family, source, origin, [origin], actions, [
    {
      phase: prepare ? 'preparation' : 'intervention',
      rules: ['C12'],
      question: JSON.stringify([cadence.probe, cadence.forecasts, cadence.evidence]),
    },
  ]);
  // Native snapshots contain explicit JSON fields only.
  return plan ? { phasePlan: plan } : {};
}
