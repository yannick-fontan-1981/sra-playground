import type { NativeObservation } from '../logos-engine/v6-native-types.ts';
import { expectationFor } from './expected-coherences.ts';

// The reader attests the change and preservation of its context. Join the
// newly available condition to an independently identified use, and the
// fact needed by that use to its public origin. Neither predicts success.
export function effectHandoff(
  before: NativeObservation,
  after: NativeObservation,
  producer: string,
  opened: string,
  use: { action: string; needs: string; fact: string },
  origin: { fact: string; ref: string },
) {
  const source = after.observation_ref;
  if (
    !before.observation_ref ||
    !source ||
    before.observation_ref === source ||
    before.level_epoch !== after.level_epoch ||
    before.levels_completed !== after.levels_completed ||
    before.state !== after.state ||
    !before.available_action_refs.includes(producer.split(':')[0]!) ||
    !after.available_action_refs.includes(use.action.split(':')[0]!)
  )
    return;
  const access = expectationFor(
    'C09',
    source,
    ['nouvelAccès', opened],
    ['interaction', use.action, use.needs],
  );
  const provenance = expectationFor(
    'C24',
    source,
    ['origine', origin.fact, origin.ref],
    ['utilisation', use.action, use.fact],
  );
  if (access && provenance) return [access, provenance];
}
