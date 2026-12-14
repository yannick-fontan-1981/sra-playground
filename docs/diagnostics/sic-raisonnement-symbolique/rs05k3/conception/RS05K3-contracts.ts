/**
 * RS-05K.3 — proposed design contracts, not a solver implementation.
 * Source baseline: 24be9c9fdfbda6947859f8293d4049f7af2e0e2f.
 *
 * Runtime invariants:
 * - Decision code consumes symbolic facts and public action handles only.
 * - Native coordinates and palette values belong to the observation adapter.
 * - Observation, derivation, assumption, prediction and outcome stay distinct.
 * - A missing measurement is never negative evidence without coverage.
 * - Each support is an AND; alternative supports are OR.
 * - Distinct roots need not be independent; copies never create new roots.
 * - Truncation records uncertainty; it never establishes impossibility.
 * - Every prediction is sealed before the native ticket is executed.
 * - Text rendering is an optional projection with no decision authority.
 */

export type Id<K extends string> = string & { readonly __kind: K };
export type SourceId = Id<'source'>;
export type FactId = Id<'fact'>;
export type AssumptionId = Id<'assumption'>;
export type ClaimId = Id<'claim'>;
export type HypothesisId = Id<'hypothesis'>;
export type WorldId = Id<'world'>;
export type RuleId = Id<'rule'>;
export type ProofId = Id<'proof'>;
export type ContextId = Id<'context'>;
export type ScopeId = Id<'scope'>;
export type EntityId = Id<'entity'>;
export type RoleId = Id<'role'>;
export type VariableId = Id<'variable'>;
export type ValueRef = Id<'observed-value'>;
export type RegionRef = Id<'observed-region'>;
export type TimeRef = Id<'public-time'>;
export type ActionRef = Id<'public-action'>;
export type ExperimentId = Id<'experiment'>;
export type PredictionId = Id<'prediction'>;
export type ObligationId = Id<'obligation'>;
export type DecisionId = Id<'decision'>;
export type PolicyId = Id<'policy'>;
export type PolicyNodeId = Id<'policy-node'>;
export type MemoryId = Id<'memory'>;
export type TicketId = Id<'ticket'>;
export type Digest = Id<'digest'>;
export type CoherenceId = 'C01' | 'C02' | 'C03' | 'C07' | 'C09' | 'C16'
  | 'C08' | 'C11' | 'C13' | 'C24' | 'C25' | 'C27' | 'C28';
export type PrincipleId = 'P01' | 'P02' | 'P05' | 'P24' | 'P26'
  | 'P30' | 'P31' | 'P32';
export type NodeId = SourceId | FactId | AssumptionId | ClaimId | RuleId
  | ObligationId | HypothesisId;
export type EpistemicStatus = 'supported' | 'refuted' | 'unknown' | 'conflict';
export type TestVerdict = 'confirmed' | 'contradicted' | 'unknown'
  | 'suspended' | 'not-tested';
export type Completeness = 'complete-within-scope' | 'truncated' | 'unknown';
export type Version = string;

export interface Scope {
  readonly id: ScopeId;
  readonly context: ContextId;
  readonly revision: number;
  readonly validFrom: SourceId;
  readonly validUntil?: SourceId;
  readonly interfaceDigest: Digest;
  readonly guards: readonly ClaimId[];
}
export interface Context {
  readonly id: ContextId;
  readonly revision: number;
  readonly scope: Scope;
  readonly sources: readonly SourceId[];
  readonly activeMemory: readonly MemoryId[];
  readonly changedPremises: readonly NodeId[];
}
export interface EvidenceRoot {
  readonly id: SourceId;
  readonly kind: 'public-observation' | 'executed-transition' | 'official-credit';
  readonly scope: ScopeId;
  readonly sourceOrder: number;
  readonly beforeRef: string;
  readonly afterRef?: string;
  readonly ticket?: TicketId;
  readonly sourceDigest: Digest;
  readonly correlationGroups: readonly string[];
  readonly quality: 'readable' | 'partial' | 'unreadable';
}
/** Operational equality is symbolic; constants reference observed values. */
export type Term =
  | { readonly kind: 'variable'; readonly id: VariableId }
  | { readonly kind: 'entity'; readonly id: EntityId }
  | { readonly kind: 'role'; readonly id: RoleId }
  | { readonly kind: 'region'; readonly id: RegionRef }
  | { readonly kind: 'action'; readonly id: ActionRef }
  | { readonly kind: 'time'; readonly id: TimeRef }
  | { readonly kind: 'observed-value'; readonly id: ValueRef };
export type Predicate = 'present' | 'occupies' | 'matches' | 'adjacent'
  | 'ordered-before' | 'mapped-to' | 'connected' | 'supports'
  | 'requires' | 'satisfies' | 'enables' | 'preserves' | 'exchanges-with'
  | 'transforms-to' | 'available' | 'changed' | 'same-role';
/** Negation is explicit evidence/assumption, never failure to find a proof. */
export type FormulaFor<T extends Term> =
  | { readonly op: 'atom'; readonly predicate: Predicate; readonly args: readonly T[] }
  | { readonly op: 'equal'; readonly left: T; readonly right: T }
  | { readonly op: 'not'; readonly value: FormulaFor<T> }
  | { readonly op: 'and' | 'or'; readonly values: readonly FormulaFor<T>[] }
  | { readonly op: 'implies'; readonly premise: FormulaFor<T>; readonly conclusion: FormulaFor<T> }
  | { readonly op: 'forall-bound' | 'exists-bound'; readonly variable: VariableId;
      readonly domain: readonly T[]; readonly value: FormulaFor<T> }
  | { readonly op: 'cardinality'; readonly relation: FormulaFor<T>;
      readonly comparison: 'eq' | 'lt' | 'gt'; readonly count: number };
export type Formula = FormulaFor<Term>;
export type SchemaTerm = Extract<Term, { readonly kind: 'variable' | 'role' }>;
export type SchemaFormula = FormulaFor<SchemaTerm>;
export type JudgementSubject = 'admission' | 'prediction' | 'effect'
  | 'progress' | 'transfer' | 'structure';
/** A confirmed admission never counts as a confirmed physical prediction. */
export interface Claim {
  readonly id: ClaimId;
  readonly subject: JudgementSubject;
  readonly statement: Formula;
  readonly support: readonly NodeId[];
  readonly scope: ScopeId;
}
export interface ClaimRegistry {
  get(id: ClaimId): Claim | undefined;
  list(subject: JudgementSubject): readonly Claim[];
}

export interface ObservedFact {
  readonly id: FactId;
  readonly kind: 'observed';
  readonly statement: Formula;
  readonly sources: readonly SourceId[];
  readonly scope: ScopeId;
}
export interface DerivedFact {
  readonly id: FactId;
  readonly kind: 'derived';
  readonly statement: Formula;
  readonly supports: readonly ProofId[];
  readonly scope: ScopeId;
}
export interface Assumption {
  readonly id: AssumptionId;
  readonly kind: 'assumption';
  readonly statement: Formula;
  readonly motivation: readonly NodeId[];
  readonly status: EpistemicStatus;
  readonly scope: ScopeId;
}
export type SymbolicFact = ObservedFact | DerivedFact;
export interface RoleBinding {
  readonly role: RoleId;
  readonly entity?: EntityId;
  readonly fulfilment: Formula; // may require not(occupies(x, region)): absence has a role
  readonly guards: readonly ClaimId[];
  readonly interfaceRequirements: readonly Formula[];
  readonly support: readonly ProofId[];
  readonly alternatives: readonly EntityId[];
  readonly status: EpistemicStatus;
}
/** Completeness only concerns this reader, region, type and instant. */
export interface CoverageWitness {
  readonly id: ClaimId;
  readonly region: RegionRef;
  readonly objectType: RoleId;
  readonly acquiredSamples: readonly { readonly source: SourceId; readonly time: TimeRef }[];
  readonly requestedInterval?: { readonly from: TimeRef; readonly until: TimeRef };
  readonly temporalCoverage: { readonly kind: 'instant' | 'samples-only' }
    | { readonly kind: 'continuous'; readonly closureCertificate: ProofId };
  readonly readerVersion: Version;
  readonly conditions: readonly ClaimId[];
  readonly status: 'covered' | 'occluded' | 'ambiguous' | 'partial';
}
/** A closed candidate domain is not proof that nature requires every member. */
export interface CoverageSchema {
  readonly id: ClaimId;
  readonly domain: readonly Term[];
  readonly satisfaction: Formula;
  readonly closure: 'public-enumeration' | 'learned-contract' | 'structural-conjecture';
  readonly assumptions: readonly AssumptionId[];
  readonly support: readonly ProofId[];
  readonly scope: ScopeId;
}
export interface ExpectedDomain {
  readonly schema: CoverageSchema;
  readonly roles: readonly RoleId[];
  readonly obligation?: ObligationId;
  readonly origin: 'structural-conjecture' | 'public-goal' | 'learned-necessity' | 'plan-conditional';
  readonly status: EpistemicStatus;
}
export interface DueWindow {
  readonly anchor: SourceId;
  readonly earliestStep: number;
  readonly latestStep: number | null; // null means no justified deadline
  readonly closeOn: 'settled-observation' | 'official-credit' | 'deadline';
}
export type NecessityScope =
  | { readonly kind: 'this-plan'; readonly plan: Digest }
  | { readonly kind: 'contract'; readonly contract: ClaimId }
  | { readonly kind: 'all-plans-in-closed-model'; readonly model: Digest;
      readonly exhaustiveCertificate: ProofId };
export interface AbsenceClaim {
  readonly id: ClaimId;
  readonly kind: 'observed-empty' | 'unmatched-role' | 'unobserved' | 'occluded';
  readonly expectedRole?: RoleId;
  readonly observedRegion?: RegionRef;
  readonly coverage?: CoverageWitness;
  readonly supportingFacts: readonly FactId[];
  readonly obligation?: ObligationId;
  readonly expectedDomain?: ExpectedDomain;
  readonly status: EpistemicStatus;
}
/** An obligation cannot be justified solely by the vacancy it would explain. */
export interface Obligation {
  readonly id: ObligationId;
  readonly origin: 'public-goal' | 'learned-necessity' | 'plan-conditional' | 'structural-conjecture';
  readonly necessity: NecessityScope;
  readonly due: DueWindow;
  readonly goal: Formula;
  readonly required: Formula;
  readonly guards: readonly ClaimId[];
  readonly assumptions: readonly AssumptionId[];
  readonly support: readonly ProofId[];
  readonly scope: ScopeId;
  readonly status: EpistemicStatus;
  readonly hypothetical: boolean; // must be true for structural-conjecture
}

export interface Justification {
  readonly id: ProofId;
  readonly conclusion: NodeId;
  readonly polarity: 'positive' | 'negative';
  readonly premises: readonly NodeId[]; // AND
  readonly assumptions: readonly AssumptionId[];
  readonly rule: RuleId;
  readonly ruleVersion: Version;
  readonly scope: ScopeId;
}
export interface SupportEnvironment {
  readonly roots: readonly SourceId[];
  readonly assumptions: readonly AssumptionId[];
  readonly ruleVersions: readonly { readonly rule: RuleId; readonly version: Version }[];
}
export interface SupportLabel {
  readonly claim: NodeId;
  readonly positive: readonly SupportEnvironment[]; // OR, minimal antichain
  readonly negative: readonly SupportEnvironment[]; // OR, minimal antichain
  readonly completeness: Completeness;
  readonly status: EpistemicStatus;
}
export interface Nogood {
  readonly premises: readonly NodeId[];
  readonly prediction: PredictionId;
  readonly counterEvidence: readonly SourceId[];
  readonly scope: ScopeId;
}
export interface Revision {
  readonly changed: readonly NodeId[];
  readonly suspended: readonly NodeId[];
  readonly retained: readonly NodeId[];
  readonly nogoods: readonly Nogood[];
  readonly firstAffectedDecision?: DecisionId;
}
/** Pure detached masks preserve the physical scene and foreign evidence. */
export interface SupportGraph {
  explain(node: NodeId): SupportLabel;
  rootsOf(node: NodeId): readonly SourceId[];
  withdraw(roots: readonly SourceId[]): SupportGraph;
  revise(judgements: readonly PredictionJudgement[]): Revision;
  checkGrounding(): { readonly ungroundedCycles: readonly (readonly NodeId[])[] };
}

export type Facet = 'correspondence' | 'closure' | 'occupancy'
  | 'function' | 'symmetry' | 'reciprocity' | 'temporal-phase';
export interface FacetAssignment {
  readonly facet: Facet;
  readonly value: Formula;
  readonly exclusiveWith: readonly HypothesisId[];
}
/** Different facets may coexist; do not normalize them as probability outcomes. */
export interface Hypothesis {
  readonly id: HypothesisId;
  readonly version: Version;
  readonly createdAtSourceOrder: number;
  readonly coherences: readonly CoherenceId[];
  readonly facets: readonly FacetAssignment[];
  readonly assumptions: readonly AssumptionId[];
  readonly supports: readonly ProofId[];
  readonly obligations: readonly ObligationId[];
  readonly status: EpistemicStatus;
  readonly predictions: readonly PredictionId[];
  readonly scope: ScopeId;
}
export interface UnknownModel {
  readonly retained: true;
  readonly missingMechanisms: readonly Facet[];
  readonly affectedClaims: readonly ClaimId[];
}
export interface ModelWorld {
  readonly id: WorldId;
  readonly compatibleHypotheses: readonly HypothesisId[];
  readonly assumptions: readonly AssumptionId[];
}
export interface ModelSet {
  readonly version: Version;
  readonly worlds: readonly ModelWorld[];
  readonly unknown: UnknownModel;
  readonly enumeration: Completeness;
  readonly exclusivityProof?: ProofId;
}

export interface Prediction {
  readonly id: PredictionId;
  readonly hypothesis: HypothesisId;
  readonly action: ActionRef;
  readonly guards: readonly ClaimId[];
  readonly expected: Formula;
  readonly observable: Formula;
  readonly horizon: DueWindow;
  readonly evaluatorVersion: Version;
}
export interface Interval {
  readonly low: number;
  readonly high: number;
}
export interface CostEstimate {
  readonly actions: { readonly access: Interval; readonly execute: Interval;
    readonly observe: Interval; readonly restore: Interval; readonly complete: Interval };
  readonly computeMs: Interval;
  readonly irreversibleLoss: { readonly amount: Interval;
    readonly unit: 'official-credits' | 'obligations' | 'resources'; readonly subject: ClaimId };
  // No implicit sum of action counts, compute time and losses.
}
export interface SearchResult {
  readonly status: 'witness-found' | 'exhausted-with-certificate' | 'interrupted' | 'unknown';
  readonly witness?: readonly ActionRef[];
  readonly certificate?: ProofId;
  readonly expanded: number;
}
/** One action for every identical PUBLIC history; never branch on a world ID.
 * A common first action only proves forall-world exists-suffix, not one
 * executable policy for all worlds. Unknown histories must suspend/replan. */
export interface PolicyNode {
  readonly id: PolicyNodeId;
  readonly publicHistoryClass: Digest;
  readonly action?: ActionRef;
  readonly edges: readonly { readonly publicOutcome: Formula;
    readonly readerVersion: Version; readonly next: PolicyNodeId }[];
  readonly terminal: 'continue' | 'finish' | 'suspend-and-replan';
  readonly unmatchedOutcome: 'suspend-and-replan';
}
export interface CertifiedPolicy {
  readonly id: PolicyId;
  readonly root: PolicyNodeId;
  readonly nodes: readonly PolicyNode[];
  readonly coverageScope: { readonly worlds: readonly WorldId[];
    readonly modelVersion: Version; readonly context: ContextId; readonly horizon: number;
    readonly assumptions: readonly AssumptionId[]; readonly unknownResidual: 'outside-certificate' | 'bounded' };
  readonly coverageProof: ProofId;
  readonly nonAnticipationProof: ProofId; // also certifies public-only branch predicates
}
export interface ReferencePolicyClass {
  readonly id: Digest;
  readonly excludedInitialTest: { readonly experiment: ExperimentId;
    readonly prefixDigest: Digest; readonly includeEquivalentTests: true };
  readonly horizon: number;
  readonly enumeration: Completeness;
}
export interface OutcomeBranch {
  readonly outcome: Formula;
  readonly policy: PolicyId; // same executable policy may cover several worlds
  readonly reachedNode: PolicyNodeId;
  readonly survivingWorlds: readonly WorldId[];
  readonly decision: DecisionId;
  readonly continuation: SearchResult;
  readonly costs: CostEstimate;
  readonly prefixEffects: { readonly officialCredits: Interval;
    readonly obligations: readonly { readonly id: ObligationId; readonly change: Interval }[] };
}
export interface ExperimentDraft {
  readonly id: ExperimentId;
  readonly context: ContextId;
  readonly candidates: readonly ActionRef[];
  readonly predictions: readonly Prediction[];
  readonly branches: readonly OutcomeBranch[];
  readonly guards: readonly ClaimId[];
  readonly estimatedCosts: CostEstimate;
  readonly measuredClaims: readonly ClaimId[];
}
/** Deep-freeze and hash definitions, not mutable lookups behind model IDs. */
export interface FrozenReasoningBasis {
  readonly hypotheses: readonly Hypothesis[];
  readonly models: ModelSet;
  readonly assumptions: readonly Assumption[];
  readonly claims: readonly Claim[];
  readonly rules: readonly { readonly id: RuleId; readonly version: Version; readonly digest: Digest }[];
  readonly evidenceGraphDigest: Digest;
  readonly basisDigest: Digest;
}
export interface SealedExperiment extends ExperimentDraft {
  readonly reasoningBasis: FrozenReasoningBasis;
  readonly sealedAtSourceOrder: number;
  readonly contextDigest: Digest;
  readonly predictionDigest: Digest;
  readonly experimentDigest: Digest;
}
/** Selection chooses a sealed branch; no prediction is reconstructed afterwards. */
export interface BoundExperiment {
  readonly experiment: SealedExperiment;
  readonly chosenAction: ActionRef;
  readonly selectedPredictions: readonly PredictionId[];
  readonly ticket: NativeTicket;
}
export interface PredictionJudgement {
  readonly prediction: PredictionId;
  readonly claim: ClaimId; // must resolve to subject 'prediction' in the sealed registry
  readonly judgementRevision: number;
  readonly windowState: 'open' | 'qualified-closed' | 'not-applicable';
  // Immutable updates append sources. An open window cannot refute by silence;
  // a decisive observed event may support a prediction before the deadline.
  readonly verdict: TestVerdict;
  readonly testExecuted: boolean;
  readonly missingGuards: readonly ClaimId[];
  readonly evidence: readonly SourceId[];
  readonly violatedConjunction?: readonly NodeId[];
}
export interface ExperimentReturn {
  readonly experiment: ExperimentId;
  readonly ticket: TicketId;
  readonly attribution: 'bca-selected' | 'same-command-independent' | 'unselected';
  readonly execution: 'executed' | 'not-executed' | 'interrupted';
  readonly judgements: readonly PredictionJudgement[];
  readonly officialCredits: number;
  readonly progress: readonly { readonly obligation: ObligationId;
    readonly verdict: EpistemicStatus; readonly evidence: readonly SourceId[] }[];
  readonly information: { readonly eliminatedWorlds: readonly WorldId[];
    readonly affectedChoices: readonly DecisionId[] };
}

export interface CalibratedWeights {
  readonly weights: readonly { readonly world: WorldId; readonly probability: number }[];
  readonly calibrationSource: SourceId;
  readonly mutuallyExclusiveAndExhaustive: ProofId;
  readonly closureScope: ScopeId;
  readonly unknownResidual: { readonly status: 'excluded-within-certified-scope';
    readonly certificate: ProofId };
}
export interface InformationValue {
  readonly decisionGain: { readonly amount: Interval;
    readonly unit: 'official-credits' | 'obligations'; readonly goal: ClaimId };
  readonly additionalActionCost: Interval;
  readonly comparedHorizon: number;
  readonly comparison: 'robust' | 'minimax-regret' | 'calibrated-expectation' | 'unknown';
  readonly calibration?: CalibratedWeights;
  readonly admissible: boolean;
  readonly supports: readonly ProofId[];
}
/** Existing valueInformation remains a specialized exact-count backend. */
export interface ValueInformationInput {
  readonly worlds: ModelSet;
  readonly policies: readonly CertifiedPolicy[];
  readonly referenceClass: ReferencePolicyClass; // Pi_now excludes the initial test being valued
  readonly commonPolicy: readonly OutcomeBranch[];
  readonly conditionalPolicy: readonly OutcomeBranch[];
  readonly horizon: number;
  readonly utilityVersion: Version;
  readonly accounting: 'experiment-prefix-effects-credits-costs-and-continuation-once';
}
export interface Arbitration {
  readonly id: DecisionId;
  readonly action?: ActionRef;
  readonly experiment?: ExperimentId;
  readonly outcome: 'act' | 'probe' | 'defer' | 'delegate-to-sic';
  readonly coveredWorlds: readonly WorldId[];
  readonly obligations: readonly ObligationId[];
  readonly objections: readonly ClaimId[];
  readonly support: readonly ProofId[];
  readonly informationValue?: InformationValue;
  readonly unknownModelExposure: 'bounded' | 'unknown';
  readonly policyVersion: Version;
}
export interface SymbolicScene {
  readonly context: Context;
  readonly entities: readonly EntityId[];
  readonly facts: readonly SymbolicFact[];
  readonly roles: readonly RoleBinding[];
  readonly absences: readonly AbsenceClaim[];
  readonly expectedDomains: readonly ExpectedDomain[];
  readonly actions: readonly ActionRef[];
}
export interface ReasoningCore {
  generateHypotheses(scene: SymbolicScene, memory: readonly LearnedRule[]): readonly Hypothesis[];
  constructWorlds(hypotheses: readonly Hypothesis[]): ModelSet;
  proposeExperiments(scene: SymbolicScene, models: ModelSet): readonly ExperimentDraft[];
  valueInformation(input: ValueInformationInput): InformationValue;
  arbitrate(scene: SymbolicScene, models: ModelSet,
    experiments: readonly SealedExperiment[], mode: 'direct' | 'inner-voice'): Arbitration;
}

export interface LearnedRule {
  readonly id: RuleId;
  readonly version: Version;
  readonly variables: readonly VariableId[];
  readonly roleBindings: readonly { readonly role: RoleId; readonly variable: VariableId;
    readonly requirements: readonly SchemaFormula[] }[];
  readonly guards: readonly SchemaFormula[];
  readonly conclusion: SchemaFormula;
  readonly prediction: SchemaFormula;
  readonly assumptionSchemas: readonly SchemaFormula[];
  readonly remainingAssumptions: readonly AssumptionId[];
  readonly explanation: readonly ProofId[];
  readonly sourceExperiments: readonly ExperimentId[];
  readonly independentValidations: readonly ExperimentId[];
  readonly counterExamples: readonly ExperimentId[];
  readonly exclusions: readonly SchemaFormula[];
  readonly status: 'candidate' | 'supported-in-scope' | 'suspended' | 'refuted-in-scope';
  readonly constants: 'semantic-roles-and-variables-only';
}
/** Validate all variables, structural counts and role predicates before reuse.
 * Reject source-instance, region, action, time or palette constants in schemas.
 * Source IDs above provide provenance only; they cannot be consulted as guards. */
export interface GeneralisationValidator {
  validate(rule: LearnedRule): { readonly valid: boolean; readonly violations: readonly string[] };
}
export interface RuleApplication {
  readonly rule: RuleId;
  readonly version: Version;
  readonly bindings: readonly { readonly variable: VariableId; readonly value: Term }[];
  readonly guardEvidence: readonly ProofId[];
  readonly prediction: PredictionId;
  readonly usedByDecision?: DecisionId;
}

/* Native boundary only: measured geometry is allowed here, never a template. */
export interface PublicEntity {
  readonly id: EntityId;
  readonly box: readonly [number, number, number, number];
  readonly paletteValue: number;
  readonly rectangular: boolean;
  readonly identity: 'stable' | 'ambiguous' | 'new';
}
export type PublicCommand =
  | { readonly action: 'ACTION6'; readonly x: number; readonly y: number }
  | { readonly action: 'ACTION1' | 'ACTION2' | 'ACTION3' | 'ACTION4'
      | 'ACTION5' | 'ACTION7'; readonly x?: never; readonly y?: never };
export interface NativeStamp {
  readonly session: string;
  readonly observationRef: string;
  readonly revision: number;
  readonly episodeNonce: string;
  readonly publicTime: TimeRef;
  readonly frameDigest: Digest;
}
export interface NativeTicket {
  readonly id: TicketId;
  readonly stamp: NativeStamp;
  readonly order: number;
  readonly planDigest: Digest;
  readonly index: number;
  readonly command: PublicCommand;
  readonly experimentDigest?: Digest;
}
export interface PublicSnapshot {
  readonly stamp: NativeStamp;
  readonly entities: readonly PublicEntity[];
  readonly rows: readonly (readonly number[])[];
  readonly availableCommands: readonly PublicCommand[];
  readonly uncertainty: readonly { readonly kind: 'occluded' | 'unknown'
    | 'identity-ambiguous' | 'partial-observation'; readonly region?: RegionRef;
    readonly entities: readonly EntityId[] }[];
}
/** At most one executed command per ticket; samples may span many frames. */
export type NativeReturn = {
  readonly ticket: TicketId;
  readonly before: NativeStamp;
  readonly after: NativeStamp;
  readonly observedSamples: readonly PublicSnapshot[];
  readonly settled: boolean;
  readonly officialCredits: number;
} & (
  | { readonly execution: 'executed'; readonly actualCommand: PublicCommand; readonly actualIndex: number }
  | { readonly execution: 'not-executed'; readonly actualCommand?: never; readonly actualIndex?: never }
  | { readonly execution: 'interrupted'; readonly actualCommand?: PublicCommand; readonly actualIndex?: number }
);
export interface NativeBridge {
  read(snapshot: PublicSnapshot): SymbolicScene;
  bind(action: ActionRef, stamp: NativeStamp): PublicCommand | undefined;
  seal(draft: ExperimentDraft, stamp: NativeStamp, basis: FrozenReasoningBasis): SealedExperiment;
  // Reject unless chosen is sealed, predicted, available and bind(chosen) equals
  // ticket.command at the identical stamp; ticket.order must follow sealing.
  attach(experiment: SealedExperiment, chosen: ActionRef, ticket: NativeTicket): BoundExperiment;
  matches(ticket: NativeTicket, returned: NativeReturn): boolean;
  qualify(experiment: BoundExperiment, returned: NativeReturn): ExperimentReturn;
}
/** Retain P30/provenance in both ablations; only rank/arbitrate policy changes. */
export interface DecisionComparison {
  readonly withMechanism: Arbitration;
  readonly withoutMechanism: Arbitration;
  readonly removedRoots: readonly SourceId[];
  readonly sameSceneDigest: Digest;
  readonly samePublicActionsDigest: Digest;
  readonly withCandidatesDigest?: Digest;
  readonly withoutCandidatesDigest?: Digest; // withdrawal may reopen a previously rejected action
  readonly firstChange: 'none' | 'hypothesis' | 'proposal' | 'ranking' | 'command';
}

