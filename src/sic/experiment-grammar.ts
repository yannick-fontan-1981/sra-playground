import { findRelayPlan, relayTransitionKey, type RelayModel, type RelayState, type RelayStep } from './observed-relay-plan.ts';
import { isJsonObject } from '../logos-engine/canonical.ts';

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
  return experimentInstruction(experiment, transition).terminal;
}

export const experimentEffects = ['select_actor', 'move_actor', 'move_reflector', 'move_load', 'check_holding',
  'check_transfer', 'check_destinations', 'check_separation'] as const;
export type ExperimentEffect = typeof experimentEffects[number];

export function experimentInstruction(experiment: SpatialExperiment, transition?: RelayStep) {
  const route = experimentTransitions(experiment.clause);
  const index = transition ? route.findIndex(part => experimentTransitionId(part) === experimentTransitionId(transition)) : -1;
  const terminal = index >= 0 && index === route.length - 1;
  const projected = transition?.projected.length ?? 0;
  const effect: ExperimentEffect = !transition ? 'select_actor'
    : terminal && experiment.goal.kind === 'gain_access' ? 'check_holding'
    : terminal && experiment.goal.kind === 'occupy_destinations' ? 'check_destinations'
    : terminal && experiment.goal.kind === 'separate_from_loss_risk' ? 'check_separation'
    : projected ? 'check_transfer'
    : transition.before.reflectors.some(cell => !transition.after.reflectors.includes(cell)) ? 'move_reflector'
    : transition.before.loads.some(cell => !transition.after.loads.includes(cell)) ? 'move_load' : 'move_actor';
  return { effect, terminal, projected, remaining: route.length - index - 1, next: route[index + 1] };
}

export type ExperimentReturn = ReturnType<typeof resolveExperiment> & {
  readonly experimentId: string;
  readonly effect: ExperimentEffect;
  readonly evidenceRef: string;
};

export function checkExperimentReturn(experiment: SpatialExperiment, instruction: ReturnType<typeof experimentInstruction>,
  evidenceRef: string, observation: Omit<Parameters<typeof resolveExperiment>[0], 'test'>): ExperimentReturn {
  return { ...resolveExperiment({ ...observation, test: instruction.terminal }),
    experimentId: experiment.id, effect: instruction.effect, evidenceRef };
}

const decisions = {
  completed: { verdict: 'supported', stop: true, reason: 'official_progress' },
  contradicted: { verdict: 'refuted', stop: true, reason: 'contradicted_prediction' },
  unobserved: { verdict: 'undecided', stop: true, reason: 'incomplete_observation' },
  changedPremise: { verdict: 'undecided', stop: true, reason: 'changed_premise' },
  supported: { verdict: 'supported', stop: true, reason: 'measured_target_effect' },
  preparation: { verdict: 'supported', stop: false, reason: 'verified_preparation' },
} as const;

export function readExperimentReturn(value: unknown, evidenceRef: unknown): ExperimentReturn | undefined {
  if (!isJsonObject(value) || typeof evidenceRef !== 'string' || !evidenceRef || value.evidenceRef !== evidenceRef
    || typeof value.experimentId !== 'string' || !value.experimentId || typeof value.effect !== 'string') return;
  const effect = experimentEffects.find(effect => effect === value.effect);
  const decision = Object.values(decisions).find(candidate => candidate.reason === value.reason
    && candidate.stop === value.stop && candidate.verdict === value.verdict);
  if (effect && decision) return { ...decision, experimentId: value.experimentId, evidenceRef, effect };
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
  if (official) return decisions.completed;
  if (failed || measured && !matches) return decisions.contradicted;
  if (!measured) return decisions.unobserved;
  if (premiseChanged) return decisions.changedPremise;
  return test ? decisions.supported : decisions.preparation;
}
