import { review } from './inner-voice-common.ts';
import { expectationFor } from './expected-coherences.ts';
export type Allocation = { occupant: 'actor' | 'load'; cost: number; available: number };

// Availability is a forecast, not a claim that an actor can never escape.
// Compare coverage of the remaining roles before breaking a tie by cost.
export function compareAllocations(
  source: string,
  site: number,
  required: number,
  budget: number,
  options: Allocation[],
  forms: readonly [string, string],
) {
  const ids = options.map((t) => t.occupant);
  if (
    !source ||
    !Number.isSafeInteger(required) ||
    required < 1 ||
    new Set(ids).size !== 2 ||
    ids.length !== 2 ||
    options.some(
      (t) =>
        !Number.isSafeInteger(t.cost) || t.cost < 1 || !Number.isSafeInteger(t.available) || t.available < 0,
    ) ||
    !expectationFor(
      'C20',
      source,
      ['forme', 'actor', forms[0]],
      ['forme', 'load', forms[1]],
      ['interface', 'actor', String(site)],
      ['interface', 'load', String(site)],
    )
  )
    return;
  const { propose } = review({
    premises: { costed: true },
    goal: ids[0]!,
    boundary: true,
    handled: false,
    claims: options.map((t) => ({
      id: t.occupant,
      needs: ['costed'],
      tested: true,
      witness: t.cost <= budget && t.available >= required,
    })),
  });
  const viable = options.filter((t) => propose.keep.includes(t.occupant)).sort((a, b) => a.cost - b.cost);
  if (!viable.length || viable[0]!.cost === viable[1]?.cost) return;
  return { source, site, required, budget, options, chosen: viable[0]!.occupant };
}
