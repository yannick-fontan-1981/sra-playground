import { observeUse, type anticipateUse } from './inner-voice-prerequisite.ts';
import { expectationFor } from './expected-coherences.ts';

export type Preparation = NonNullable<ReturnType<typeof anticipateUse>>;
type UseEvent = {
  before: string;
  after: string;
  action: string;
  present: (condition: string) => boolean | null;
  effect?: boolean | null;
  boundary?: boolean;
};

// Track the promise for EACH consumer. An actual use and the persistence
// of the resource for another use are two independent measurements.
export function reconcileUses(
  active: readonly Preparation[],
  offered: readonly Preparation[],
  event: UseEvent,
) {
  const next: Preparation[] = [];
  const settled = [];
  for (const prior of [...active, ...offered]) {
    const present = event.boundary ? null : event.present(prior.condition);
    const read = observeUse(prior, {
      scope: prior.scope,
      before: event.before,
      after: event.after,
      action: event.action,
      condition: prior.condition,
      present,
      effect: event.boundary ? null : event.effect,
    });
    if (read.status === 'available') next.push(read);
    else settled.push({ read, present });
  }
  return { next, settled };
}

// Bind the actual producer through its first receipt and every intervening
// reading. Never fall back to an older receipt for the same apparent role.
export function citePreparation(
  active: readonly Preparation[],
  at: string,
  consumer: string,
  condition: string,
) {
  const matches = active.filter(
    (x) => x.status === 'available' && x.consumer === consumer && x.condition === condition && x.last === at,
  );
  if (matches.length !== 1) return;
  const use = matches[0]!;
  const refs = [use.start, ...use.observations];
  if (
    !use.observations.length ||
    refs.some((x) => !x) ||
    refs.at(-1) !== at ||
    new Set(refs).size !== refs.length ||
    !use.sources.includes(use.start) ||
    !use.links.includes('C21')
  )
    return;
  for (const origin of refs.slice(0, 2)) {
    if (!expectationFor('C24', at, ['origine', condition, origin], ['utilisation', consumer, condition]))
      return;
  }
  return { use, refs };
}
