import { expectationFor } from './expected-coherences.ts';

// P04 compares only the prerequisites of a specific experiment.
// An agreement is permission to try the witness, not a positive verdict.
export type Requirements = Readonly<Record<string, string | null>>;
export type Restoration = {
  source: string;
  action: string;
  proof: string;
  required: Requirements;
  witness: string;
  effect: Requirements;
};
type Status = 'incompatible' | 'unknown' | 'ready' | 'restored' | 'untested';
type Comparison = { changed: string[]; missing: string[] };
type Check = { at: string; status: Status; changed: string[]; missing: string[] };
export type ReadyTest = { at: string; plan: Restoration };

function compare(wanted: Requirements, actual: Requirements | null): Comparison {
  const changed: string[] = [],
    missing: string[] = [];
  for (const [key, value] of Object.entries(wanted)) {
    const observed = actual && Object.hasOwn(actual, key) ? actual[key] : null;
    if (!key || !value || !observed) missing.push(key);
    else if (value !== observed) changed.push(key);
  }
  if (!Object.keys(wanted).length) missing.push('requirements');
  return { changed, missing };
}

export function checkRestoration(
  plan: Restoration,
  before: string,
  action: string,
  after: string,
  actual: Requirements | null,
  enabled: boolean | null,
): Check {
  if (
    !plan.proof ||
    !before ||
    before !== plan.source ||
    !action ||
    action !== plan.action ||
    !after ||
    before === after
  )
    return { at: after, status: 'untested', changed: [], missing: [] };
  const { changed, missing } = compare(plan.required, actual);
  if (!plan.witness || enabled == null) missing.push('witness');
  else if (!enabled) changed.push('witness');
  return {
    at: after,
    status: changed.length ? 'incompatible' : missing.length ? 'unknown' : 'ready',
    changed,
    missing,
  };
}

// Recheck both binding and conditions immediately before reuse. In particular
// a command that still exists on another board cannot resume this trial.
export function mayUseTest(
  ready: ReadyTest,
  source: string,
  actual: Requirements | null,
  available: readonly string[],
) {
  const { plan } = ready;
  if (ready.at !== source || !available.includes(plan.witness)) return false;
  return checkRestoration(plan, plan.source, plan.action, source, actual, true).status === 'ready';
}

export function checkWitness(
  ready: ReadyTest,
  before: string,
  input: string,
  after: string,
  actual: Requirements | null,
): Check {
  const { plan } = ready;
  if (!before || ready.at !== before || !after || after === before || !input || plan.witness !== input)
    return { at: after, status: 'untested', changed: [], missing: [] };
  const { changed, missing } = compare(plan.effect, actual);
  // A stationary reading alone cannot distinguish an inactive reader.
  const observable = Object.keys(plan.effect).some(
    (k) => plan.required[k] && plan.effect[k] && plan.required[k] !== plan.effect[k],
  );
  if (!observable) missing.push('observable-effect');
  return {
    at: after,
    status: changed.length ? 'incompatible' : missing.length ? 'unknown' : 'restored',
    changed,
    missing,
  };
}

// C17 opens at the measured transition, before the reverse action. Unknown
// effects and trial costs are not prerequisites for considering the relation.
export function oppositeTest(
  proof: string,
  source: string,
  witness: string,
  action: string,
  available: readonly string[],
  required: Requirements,
  effect: Requirements,
): Restoration | undefined {
  if (!available.includes(action)) return;
  const q = expectationFor(
    'C17',
    source,
    ['transition', proof, source, witness],
    ['opposé', witness, action],
    ['disponible', action],
  );
  if (!q) return;
  return { proof, source, action: q.probe[1]!, required, witness, effect };
}
