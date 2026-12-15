import { review } from './inner-voice-common.ts';

// A relation between a resource and an effect may outlive the need for the effect.
// Evidence identities describe observations, never the game, room or position.
export type ReleaseReading = {
  at: string;
  condition: string;
  resource: string;
  replacement: string;
  dependency: string;
  takeover: string;
  observed: boolean | null;
  alternatives: readonly {
    id: string;
    compatible: boolean | null;
    preserves: boolean | null;
    enables: boolean | null;
  }[];
};
export type Withdrawal = { source?: string; judgment?: boolean };
export type Operation = 'keep' | 'release';
export type Continuation<T> = { operation: Operation; cost: number; plan: T };

export function assessMaintenance(input: ReleaseReading, cut: Withdrawal = {}) {
  const { at, condition, resource, replacement, dependency, takeover, observed, alternatives } = input;
  if (
    !at ||
    !condition ||
    !resource ||
    !replacement ||
    resource === replacement ||
    alternatives.some((a) => !a.id) ||
    new Set(alternatives.map((a) => a.id)).size !== alternatives.length
  )
    throw Error('Ambiguous maintenance contract');
  const cited = (s: string) => !!s && s !== cut.source;
  const possible = alternatives.filter((a) => a.compatible !== false);
  // Absence of a test does not refute a competing explanation.
  const sound = possible.length > 0 && possible.every((a) => a.preserves === true && a.enables === true);
  const unsafe = possible.some((a) => a.preserves === false || a.enables === false);
  const premises = {
    dependency: cited(dependency),
    takeover: cited(takeover) && takeover !== dependency,
    feedback: cited(at),
    judgment: cut.judgment !== false,
  };
  const contract = {
    premises,
    claims: [
      {
        id: 'substitution',
        needs: ['dependency', 'takeover', 'feedback'],
        tested: observed !== null,
        witness: observed,
      },
      {
        id: 'expired',
        needs: ['dependency', 'takeover', 'feedback', 'judgment'],
        tested: observed === true && possible.length > 0,
        witness: sound ? true : unsafe ? false : null,
      },
    ],
    goal: 'expired',
    boundary: true,
    handled: false,
  };
  const result = review(contract);
  const endorsed = result.verdicts.substitution === 'confirmed' && result.verdicts.expired === 'confirmed';
  const decision = endorsed ? 'release' : result.verdicts.expired === 'contradicted' ? 'keep' : 'unresolved';
  return {
    condition,
    resource,
    replacement,
    at,
    dependency,
    takeover,
    alternatives,
    possible: possible.map((a) => a.id),
    missing: result.missing,
    verdicts: result.verdicts,
    decision,
  } as const;
}
export type MaintenanceAssessment = ReturnType<typeof assessMaintenance>;

// Only complete continuations are candidates. An unresolved case leaves the
// independently viable routes available, including the original free search.
export function chooseContinuation<T>(
  routes: readonly Continuation<T>[],
  assessment?: MaintenanceAssessment,
) {
  if (routes.some((r) => !Number.isSafeInteger(r.cost) || r.cost < 1)) throw Error('Invalid route cost');
  const eligible = routes.filter((r) => assessment?.decision !== 'keep' || r.operation === 'keep');
  const order = (r: Continuation<T>) => Number(r.operation !== assessment?.decision);
  return eligible.slice().sort((a, b) => a.cost - b.cost || order(a) - order(b))[0];
}

// A later public return judges a forecast, without rewriting its evidence.
export function verifyRelease(
  forecast: MaintenanceAssessment,
  after: string,
  retained: boolean | null,
  enabled: boolean | null,
) {
  if (!after || forecast.at === after) throw Error('Expected a distinct return');
  const result =
    retained === false || enabled === false
      ? 'contradicted'
      : retained === true && enabled === true
        ? 'confirmed'
        : 'unknown';
  return {
    before: forecast.at,
    after,
    retained,
    enabled,
    result,
    condition: forecast.condition,
    reopen: result !== 'confirmed',
    prior: forecast.decision,
  } as const;
}
