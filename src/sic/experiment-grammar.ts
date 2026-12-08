import { findRelayPlan, relayTransitionKey, type RelayModel, type RelayState, type RelayStep } from './observed-relay-plan.ts';

export type ExperimentGoal =
  | { kind: 'separate_from_loss_risk'; before: number; expected: number }
  | { kind: 'gain_access'; expected: number; passage?: number; holder?: 'reflector' | 'load' }
  | { kind: 'occupy_destinations'; destinations: readonly number[] };

export type ExperimentClause =
  | { kind: 'prepare' | 'test'; transition: RelayStep }
  | { kind: 'sequence'; children: readonly ExperimentClause[] };

export interface SpatialExperiment {
  readonly id: string;
  readonly goal: ExperimentGoal;
  readonly basis: readonly string[];
  readonly clause: ExperimentClause;
  readonly transferred?: readonly ExperimentFact[];
}

export type ExperimentFact = {
  readonly kind: 'push' | 'pull' | 'transfer' | 'weighted_access';
  readonly evidence: string;
};

export function experimentTransitions(clause: ExperimentClause): RelayStep[] {
  return clause.kind === 'sequence' ? clause.children.flatMap(experimentTransitions) : [clause.transition];
}

export function prepareExperiment(id: string, goal: ExperimentGoal, basis: readonly string[], transitions: readonly RelayStep[],
  transferred?: readonly ExperimentFact[]): SpatialExperiment {
  return { id, goal, basis, ...(transferred?.length ? { transferred } : {}), clause: { kind: 'sequence', children: transitions.map((transition, index) => ({
    kind: index + 1 === transitions.length ? 'test' : 'prepare', transition,
  })) } };
}

export const experimentTransitionId = ({ before, actor, action, after }: RelayStep) => relayTransitionKey(before, actor, action, after);

export function isExperimentTest(experiment: SpatialExperiment, transition: RelayStep): boolean {
  const last = experimentTransitions(experiment.clause).at(-1);
  return !!last && experimentTransitionId(last) === experimentTransitionId(transition);
}

export async function planExperiment(goal: ExperimentGoal, model: RelayModel, pose: RelayState,
  search: Parameters<typeof findRelayPlan>[2]): Promise<RelayStep[]> {
  if (goal.kind === 'separate_from_loss_risk') {
    return await findRelayPlan(model, pose, { ...search, objective: {
      accept: state => (state.subjects?.length ?? 0) < goal.before,
      rank: state => (state.subjects?.length ?? 0) * 16,
    } }) ?? [];
  }
  const contract = goal.kind === 'gain_access' ? { trialControl: goal.expected, trialWeightOnly: true }
    : { goals: [...goal.destinations] };
  return await findRelayPlan({ ...model, ...contract }, pose, search) ?? [];
}

/** A recovery requires a counterfactual that is available from the observed entry,
 * plus negative reachability evidence under the current model. Hitting the search
 * limit is an undecided result and cannot authorize a restart. */
export async function recoverExperimentRoute(model: RelayModel, current: RelayState, entry: RelayState,
  entryActive: number, search: Parameters<typeof findRelayPlan>[2]): Promise<RelayStep[] | undefined> {
  let impossible = false;
  const exists = await findRelayPlan(model, current, { ...search, onExhausted: () => { impossible = true; },
    onUnreachableDestinations: () => { impossible = true; } });
  if (exists || !impossible || search.signal?.aborted) return;
  const route = await findRelayPlan({ ...model, activeActor: entryActive }, entry, search);
  return route?.length ? route : undefined;
}

export function resolveExperiment({ official, failed, measured, matches, test, premiseChanged }: {
  official: boolean; failed: boolean; measured: boolean; matches: boolean; test: boolean; premiseChanged?: boolean;
}) {
  if (official) return { verdict: 'supported', stop: true, reason: 'official_progress' } as const;
  if (failed || measured && !matches) return { verdict: 'refuted', stop: true, reason: 'contradicted_prediction' } as const;
  if (!measured) return { verdict: 'undecided', stop: true, reason: 'incomplete_observation' } as const;
  if (premiseChanged) return { verdict: 'undecided', stop: true, reason: 'changed_premise' } as const;
  return test ? { verdict: 'supported', stop: true, reason: 'measured_target_effect' } as const
    : { verdict: 'supported', stop: false, reason: 'verified_preparation' } as const;
}
