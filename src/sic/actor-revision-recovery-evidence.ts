import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';

export type RevisionCell = readonly [number, number];
export interface RevisionReflector {
  readonly at: RevisionCell;
  readonly arms: readonly RevisionCell[];
}
export interface RevisionReflectorObservation {
  readonly observation: string;
  readonly reflectors: readonly RevisionReflector[];
}
export interface RevisionRouteSearch {
  readonly observation: string;
  readonly actors: readonly RevisionCell[];
  readonly reflectors: readonly RevisionCell[];
  readonly goals: readonly RevisionCell[];
  readonly returnedMoves: number;
  readonly atDestinations: boolean;
  readonly attempts: readonly {
    readonly maxNodes: number;
    readonly cancelAdjacentSubjects: boolean;
    readonly returnedMoves: number;
    readonly result: 'route_found' | 'at_destinations' | 'model_exhausted' | 'state_limit' | 'interrupted';
  }[];
}
export interface ActorRevisionRecoveryDetail {
  readonly schema: 'sic.actor-revision-recovery.v1';
  readonly baseline: RevisionReflectorObservation;
  readonly current: RevisionReflectorObservation;
  readonly grid: { readonly phase: RevisionCell; readonly pitch: number };
  readonly checkedArrangements: number;
  readonly goals: readonly RevisionCell[];
  readonly searches: readonly RevisionRouteSearch[];
  readonly gateLaws: readonly {
    readonly control: RevisionCell;
    readonly passage: RevisionCell;
    readonly closedWhenOccupied: boolean;
    readonly evidence: readonly string[];
    readonly provisional: boolean;
    readonly pistonAxis?: RevisionCell;
  }[];
}

/** The producer supplies actual structured observations. The older serialized
 * mirror key is deliberately not accepted or decoded by this helper. */
export function withActorRevisionRecoveryEvidence(choice: ChoiceRationale, detail: ActorRevisionRecoveryDetail | undefined): ChoiceRationale {
  if (!detail || choice.criterion !== 'recovery.source_actor_revision_restart'
    || choice.facts.checked !== detail.checkedArrangements || choice.facts.laws !== detail.gateLaws.length) return choice;
  return choiceRationale(choice.criterion, choice.clause, { ...choice.facts, revisionDetail: detail },
    [...choice.evidence, detail.baseline.observation, detail.current.observation,
      ...detail.searches.map(search => search.observation),
      ...detail.gateLaws.flatMap(law => law.evidence)],
    { ...(choice.goal ? { goal: choice.goal } : {}), ...(choice.expected ? { expected: choice.expected } : {}) });
}
