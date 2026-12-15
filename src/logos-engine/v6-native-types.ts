/** Shared public contracts for the native TypeScript transfer of V6. */
import type { ObservedInputDomain } from './v6-native-observer.ts';
import type { KnowledgeMemory } from './kernel.ts';
import type { ExecutionOptions, JsonObject, JsonValue, Primitive } from './ir.ts';
import type { NativeSrcReceipt } from './v6-src-program.ts';
import type { NativeClickReturn } from './v6-native-click-return.ts';
import type { FamilyAgendaReceipt } from '../sic/family-agenda.ts';
export type NativeRows = readonly (readonly number[])[];
export type NativePoint = readonly [x: number, y: number];
export type NativeBox = readonly [left: number, top: number, right: number, bottom: number];
export type NativeRecord = Record<string, unknown>;
export type NativeMaybePromise<T> = T | Promise<T>;

export interface NativeSelectionGroup {
  readonly id: string;
  readonly families: readonly string[];
  /** Aligned with families, without adding duplicate memory/activation owners. */
  readonly entryPoints?: readonly (string | null)[];
}

export interface SicActionCoverage {
  readonly contactRecovery: number;
  readonly configurableFrontier: number;
  readonly fixedFrontier: number;
  readonly viewAccess: number;
  readonly information: number;
  readonly native: number;
  readonly sicOnly?: number;
}

/** Public transport attributes retain the original V6 spelling and meaning. */
export interface NativePublicObservation {
  readonly palette?: readonly string[];
  readonly frame_rows: NativeRows;
  readonly frame_packet: readonly NativeRows[];
  readonly level: number;
  readonly levels_completed: number;
  readonly state: string;
  readonly step_index: number;
  readonly available_action_refs: readonly string[];
  readonly frame_hash: string;
}

export interface NativeEntity extends NativeRecord {
  readonly id: string;
  readonly signature: string;
  readonly position: NativePoint;
  readonly bbox: NativeBox;
  readonly area: number;
  readonly scale: number;
  readonly mask: readonly NativePoint[];
  readonly palette_value: number;
  readonly rectangular: boolean;
  readonly identity_ambiguous: boolean;
  readonly identity_scope: string;
}

export interface NativeObservation extends NativeRecord {
  readonly palette?: readonly string[];
  readonly revision: number;
  readonly level_epoch: number;
  readonly frame_hash: string;
  readonly observation_ref: string;
  readonly coordinate_basis: 'screen';
  readonly entities: readonly NativeEntity[];
  readonly available_action_refs: readonly string[];
  readonly state: string;
  readonly levels_completed: number;
  readonly unknowns: readonly unknown[];
  readonly provenance: string;
}

export interface NativeCommand {
  readonly action_ref: string;
  readonly data: Readonly<Record<string, number>>;
}

/** Family-specific witnesses remain in their original JSON fields. */
export interface NativeProposal extends NativeRecord {
  readonly viability?: import('../sic/inner-voice-continuations.ts').Viability;
  readonly phasePlan?: import('../sic/decision-phases.ts').PhasePlan;
  readonly contrasts?: readonly (import('../sic/contrast-trial.ts').ContrastTrial | null)[];
  readonly inputTrial?: import('../sic/input-trial-evidence.ts').InputTrial;
  readonly seriesTest?: import('../sic/series-effect.ts').SeriesTest;
  readonly scopeQuestion?: import('../sic/functional-memory.ts').ScopeQuestion;
  readonly status: string;
  readonly kind: string;
  readonly actions: readonly NativeCommand[];
  readonly steps?: readonly NativeRecord[];
  readonly binding?: NativeRecord;
  readonly prepared_control_continuation?: { readonly observation_ref: string; readonly level_epoch: number; readonly command: NativeCommand };
  readonly facts?: NativeRecord;
  readonly compositions?: readonly NativeRecord[];
}

export interface NativeBeforeResult {
  readonly admitted: boolean;
  readonly reason: string;
  /** Explicit native current-binding evidence; it never claims an action effect. */
  readonly native_binding_receipt?: NativeRecord;
}

export interface NativeAfterResult {
  readonly returnReview?: ReturnType<typeof import('../sic/inner-voice-return.ts').arbitrateReturn>;
  readonly matched: boolean | null;
  readonly seal_prefix: boolean;
  readonly reason: string;
  /** A bounded description of an actual public measurement, when the checker can report one. */
  readonly observed?: string;
  /** Immediate public return facts; available before a retained prefix is sealed. */
  readonly resolutionObservation?: Readonly<Record<string, unknown>>;
  /** Public verdict when the checked evidence establishes less than the whole projected effect. */
  readonly experimentVerdict?: 'supported' | 'refuted' | 'undecided';
  readonly controlHoldingClaim?: import('./v6-control-language.ts').ControlHoldingClaim;
  readonly experimentReturn?: import('../sic/experiment-grammar.ts').ExperimentReturn;
  readonly actorMotion?: { readonly ink: number; readonly from: NativePoint; readonly to: NativePoint };
}

export interface NativeBoardFocus {
  readonly label: string;
  readonly box: NativeBox;
}

export interface NativeProjectedMove {
  readonly from: NativePoint;
  readonly to: NativePoint;
  readonly label: string;
}

export interface NativeCompletionWitness {
  /** Null witnesses a visible arrangement at submission, rather than a later animation frame. */
  readonly frameIndex: number | null;
  /** Compare against an earlier frame of the same action when it shows the cause of the final effect. */
  readonly beforeFrameIndex?: number;
  /** The image establishes a visible effect while the winning condition remains open. */
  readonly effectOnly?: true;
  /** This frame matches the settled board after the game is won on the same level. */
  readonly settled?: true;
  readonly bounds: NativeBox;
  /** Label the compared regions in the winning evidence. */
  readonly focus?: readonly NativeBoardFocus[];
  /** Draw the planned move on the last observed board when the effect is unobserved. */
  readonly projectedMove?: NativeProjectedMove;
  /** A verified earlier return on this level can support the projected effect. */
  readonly supportingObservationRef?: string;
}

export interface NativeAnimationWitness {
  readonly frameIndex: number;
  readonly bounds: NativeBox;
}

export type NativeReturnAnimation = (NativeAnimationWitness & {
  readonly comparison?: 'tracked_sites' | 'level_transition';
  readonly beforeFrameIndex?: number;
} | {
  readonly frameIndex: null;
  readonly bounds: NativeBox;
  readonly comparison: 'settled_board';
  readonly beforeFrameIndex?: never;
}) & {
  /** The same board regions can be compared in the two displayed frames. */
  readonly focus?: readonly NativeBoardFocus[];
  /** A visible earlier result on this level supports the observed effect. */
  readonly supportingObservationRef?: string;
};

export interface NativeRecordResult extends NativeRecord {
  readonly contrastAnswer?: import('../sic/contrast-trial.ts').ContrastAnswer;
  readonly events: readonly unknown[];
  /** Measured return facts for explanation only. They never alter the native verdict. */
  readonly resolutionObservation?: Readonly<Record<string, unknown>>;
  readonly resolutionCompletion?: NativeCompletionWitness;
  readonly resolutionAnimation?: NativeReturnAnimation;
  readonly resolutionFinding?: {
    readonly verdict: 'supported' | 'refuted' | 'undecided';
    readonly observed: string;
  };
}

/** A conditional justification from actual acquired state, never an action ticket. */
export interface NativeLearnedPreparationWitness {
  readonly status: 'conditional_acquired_preparation';
  readonly kind: 'program_model' | 'occurrence_correspondence' | 'radial_point_method' | 'radial_point_method_revalidation';
  readonly observation_ref: string;
  readonly model_ids: readonly string[];
  readonly evidence_refs: readonly string[];
  readonly qualification: string;
}

/** Acquired context can support a new question without claiming its effect. */
export interface NativeGroundedInquiryWitness {
  readonly status: 'acquired_context_for_unknown_effect';
  readonly observation_ref: string;
  readonly context_model_ids: readonly string[];
  readonly evidence_refs: readonly string[];
  readonly qualification: string;
}

/** Cooperative scheduling does not authorize extra actions or clear memory. */
export interface NativeExecution {
  readonly relations?: import('../sic/relation-engine.ts').RelationFrame;
  /** Host supports a reversible control. Availability is checked again after a real action. */
  readonly supportsUndo?: boolean;
  readonly recordRelationRead?: (rules: readonly import('../sic/coherence-library.ts').Coherence[], proposed?: string) => void;
  readonly recordProofRead?: (finding: import('../sic/inner-voice-proofs.ts').Finding) => void;
  readonly readFunctionalMemory?: () => import('../sic/functional-memory.ts').FunctionalView | undefined;
  readonly knownFatalCommand?: (command: NativeCommand) => number | undefined;
  readonly signal?: AbortSignal;
  readonly yieldControl: () => Promise<void>;
  /** Same active-level budget as the runtime, expressed on the supplied clock. */
  readonly deadlineMs?: number;
  readonly now?: () => number;
  /** Current level quota, separate from the remaining session/prefix allowance. */
  readonly remainingLevelActions?: number;
  readonly reasoningMode?: import('../sic/reasoning-mode.ts').ReasoningMode;
  readonly observedControlledMotion?: import('../sic/public-input-exploration.ts').ControlledMotion;
  readonly retainedCursorRoles?: ReturnType<typeof import('../sic/cursor-role-memory.ts').currentCursorRoles>;
  readonly readObservedMechanisms?: () => readonly import('../sic/mechanism-evidence.ts').ObservedMechanism[];
  readonly panelFrontier?: import('../sic/public-input-exploration.ts').PanelFrontier;
  readonly observedQueue?: ReturnType<typeof import('./v6-queued-field-models.ts').acquireQueuedField>;
  readonly regulatedTrialRef?: string;
  readonly readEncounterTransition?: () => { readonly beforeRef: string; readonly afterRef: string } | null;
  readonly readDirectionalMotion?: () => import('../sic/observed-translation.ts').DirectionalMotion | null;
  readonly readPriorDirectionalScene?: <T>(project: (rows: NativeRows, observation: NativeObservation) => T | null) => {
    readonly beforeRef: string;
    readonly afterRef: string;
    readonly levelEpoch: number;
    readonly family?: string;
    readonly command: string;
    readonly scene: T;
  } | null;
  readonly readDirectionalView?: (field: NativeBox, focus: number, references: readonly NativeBox[]) => {
    readonly beforeRef: string;
    readonly afterRef: string;
    readonly command: string;
    readonly exposed: readonly number[];
  } | null;
  readonly readClickFields?: () => import('../sic/field-isolation.ts').ClickFieldEvidence | null;
  readonly readPriorClickScene?: <T>(project: (rows: NativeRows, observation: NativeObservation, command: NativeCommand) =>
    NativeMaybePromise<T | null>) => Promise<{
    readonly beforeRef: string;
    readonly afterRef: string;
    readonly levelEpoch: number;
    readonly scene: T;
  } | null>;
  readonly readClickRegions?: (boxes: readonly NativeBox[]) => import('../sic/observed-click-regions.ts').ClickRegionEvidence | null;
  readonly readClickRegionChanges?: (boxes: readonly NativeBox[]) => import('../sic/observed-click-regions.ts').ClickRegionChanges | null;
  readonly readControlledClickRegions?: () => readonly NativeBox[];
  readonly readPriorFramedRows?: () => NativeBox[][] | null;
  readonly readClickMarker?: () => import('../sic/observed-click-regions.ts').ClickMarkerEvidence | null;
  readonly readWorkspaceClick?: (workspace: NativeBox) => import('../sic/workspace-click.ts').WorkspaceClickEvidence | null;
  readonly readAnimatedCells?: (points: readonly NativePoint[]) => import('../sic/observed-animation.ts').AnimatedCellEvidence | null;
  readonly readReturningTranslation?: (action: string, footprint: readonly NativePoint[]) =>
    import('../sic/observed-animation.ts').TransientTranslationEvidence | null;
  readonly readAnimatedContact?: () => import('../sic/observed-animation.ts').AnimatedContactEvidence | null;
}

export interface NativeProgramHandle {
  readonly workflowId: string;
  run(inputs: JsonObject, options?: ExecutionOptions): Promise<{ result: JsonValue; receipt: NativeSrcReceipt }>;
}

/** Runtime injection: every run reads its actual IR from one common store. */
export interface NativeProgramRegistry {
  registerProgram(workflowId: string, callbacks: Readonly<Record<string, Primitive>>,
    localModule?: import('./ir.ts').CompiledModule): Promise<NativeProgramHandle>;
}

/**
 * Python-family boundary, with named public arguments and original proposal keys.
 * Family ports with a different internal signature use a small explicit adapter.
 */
export const sicObservedCoverageDeadlock = 'sic_observed_coverage_deadlock';
export const sicObservedWeightShortage = 'sic_observed_weight_shortage';
export const sicObservedTransportDeadlock = 'sic_observed_transport_deadlock';
export const sicObservedGameOver = 'sic_observed_game_over';
export const sicObservedRecoverableSupportRoute = 'sic_observed_recoverable_support_route';
export const sicObservedControlRecovery = 'sic_observed_control_recovery';
export const sicObservedMotionCycle = 'sic_observed_motion_cycle';
export const sicProbeReset = 'sic_restore_after_probe';
export const sicReversibleProbe = 'sic_reversible_probe';
export const sicObservedUnplannedMaterialLoss = 'sic_observed_unplanned_material_loss';
export const isSicLevelRecovery = (reason: string | null) =>
  reason === sicProbeReset || reason === sicObservedCoverageDeadlock || reason === sicObservedWeightShortage || reason === sicObservedTransportDeadlock
  || reason === sicObservedGameOver || reason === sicObservedMotionCycle || reason === sicObservedUnplannedMaterialLoss
  || reason === sicObservedRecoverableSupportRoute || reason === sicObservedControlRecovery;

export interface NativeFamily<P extends NativeProposal = NativeProposal> {
  readonly id: string;
  /** Observational effects from the retained family state, with their source references. */
  observedMechanisms?(): readonly import('../sic/mechanism-evidence.ts').ObservedMechanism[];
  attachPrograms?(registry: NativeProgramRegistry): NativeMaybePromise<void>;
  propose(observation: NativeObservation, rows: NativeRows, inputs: readonly NativeCommand[], remaining: number,
    execution?: NativeExecution): NativeMaybePromise<P | null>;
  /** One retained family can have distinct source entry points in two groups. */
  proposeInGroup?(group: string, observation: NativeObservation, rows: NativeRows, inputs: readonly NativeCommand[], remaining: number,
    execution?: NativeExecution): NativeMaybePromise<P | null>;
  /** Distinct ordered source entries can share one retained family owner. */
  proposeInSubquestion?(group: string, subquestion: string, observation: NativeObservation, rows: NativeRows,
    inputs: readonly NativeCommand[], remaining: number, execution?: NativeExecution): NativeMaybePromise<P | null>;
  /** A measured current abstention, such as an incomplete bounded search. */
  currentProposalRefusal?(observation: NativeObservation): NativeRecord | null;
  /** Source-local routing barrier, read only after this entry returned null.
   * A recognized interface may stop its remaining group without stopping later groups. */
  sourceGroupStop?(group: string, entry: string | null, observation: NativeObservation): NativeRecord | null;
  preservationObligations?(observation: NativeObservation, rows: NativeRows): NativeMaybePromise<readonly NativeRecord[]>;
  /** Public regions with a measured click role coupled to another part of the board. */
  controlledClickRegions?(observation: NativeObservation, rows: NativeRows): readonly NativeBox[];
  bind?(proposal: P, domain: ObservedInputDomain): NativeMaybePromise<void>;
  before(proposal: P, index: number, publicPacket: NativePublicObservation, observation: NativeObservation,
    execution?: NativeExecution): NativeMaybePromise<NativeBeforeResult>;
  after(proposal: P, index: number, before: NativeObservation, after: NativeObservation,
    firstRows: NativeRows, secondRows: NativeRows, frames?: readonly NativeRows[], undoAvailable?: boolean, returnControls?:{reset:boolean;budget:number}): NativeMaybePromise<NativeAfterResult>;
  record(before: NativeObservation, after: NativeObservation, command: NativeCommand,
    firstRows: NativeRows, secondRows: NativeRows, proposal: P, index: number,
    frames: readonly NativeRows[], execution?: NativeExecution): NativeMaybePromise<NativeRecordResult>;
  /** Retain evidence from a sealed public SIC action selected by another family. */
  observePublicOutcome?(before: NativeObservation, after: NativeObservation, command: NativeCommand,
    firstRows: NativeRows, secondRows: NativeRows, frames?: readonly NativeRows[]): NativeMaybePromise<void>;
  // execution is native scheduling context, never an extra Python source datum.
  /** Source refusal, read only after the real prefix has been fully acquired. */
  requestedStopReason?(observation: NativeObservation): string | null;
  /** Read-only evidence emitted by the same source that requested the stop. */
  requestedStopRationale?(observation: NativeObservation, reason: string): unknown;
  /** Transfer measured rules and recovery exclusions to an actual reset of this level. */
  stateAfterLevelReset?(observation: NativeObservation, rows: NativeRows, entry?: NativeRecord, cause?: string): NativeRecord | undefined;
  stateAfterActionUndo?(entry:NativeRecord, context:{cause:string; observed:NativeObservation; restored:NativeObservation}):NativeRecord|undefined;
  /** Read-only: proves acquisition separately from the current before-action guard. */
  learnedPreparationWitness?(proposal: P, observation: NativeObservation): NativeMaybePromise<NativeLearnedPreparationWitness | null>;
  groundedInquiryWitness?(proposal: P, observation: NativeObservation): NativeMaybePromise<NativeGroundedInquiryWitness | null>;
  /** Read-only current relation or acquired context, explicitly distinguished. */
  currentInquiryWitness?(proposal: P, observation: NativeObservation, rows: NativeRows): NativeMaybePromise<NativeRecord | null>;
  /** Native composition attention reads the existing acquired owner. It must
   * not retain a second domain model or invoke record to consume its returns. */
  compositionDependencyState?(): NativeRecord;
  /** A native facade may constrain a fresh source question to the retained
   * parent. Ordinary family binding, guards and WHY/ACT remain mandatory. */
  proposeForRetainedComposition?(binding: NativeRecord, observation: NativeObservation, rows: NativeRows,
    inputs: readonly NativeCommand[], remaining: number, execution?: NativeExecution): NativeMaybePromise<P | null>;
  /** Native coordination only: a source-declared current service may take
   * precedence over an independent unknown-effect question. The caller must
   * supply its real current trial scope; this witness releases no action. */
  currentRequiredServiceWitness?(proposal: P, observation: NativeObservation, rows: NativeRows,
    currentTrial: NativeRecord): NativeMaybePromise<NativeRecord | null>;
  /** Native coordination only: distinguish an unacquired question from a
   * current continuation supported by an actual official acquisition. These
   * read-only attestations never authorize a physical action. */
  unacquiredInquiryWitness?(proposal: P, observation: NativeObservation): NativeMaybePromise<NativeRecord | null>;
  retainedSuccessWitness?(observation: NativeObservation): NativeMaybePromise<NativeRecord | null>;
  acquiredContinuationWitness?(proposal: P, observation: NativeObservation): NativeMaybePromise<NativeRecord | null>;
  state(): NativeRecord;
  /** All persistent state is reconstructed from the authoritative shared nodes. */
  restore(state: NativeRecord): void;
  /** Opt-in internal checkpoint with validated immutable branches. Public state still copies. */
  nativeState?(): NativeRecord;
  /** Reads the actual hydrated V7 value; changed inputs still require complete validation. */
  restoreNative?(state: Readonly<NativeRecord>): void;
}

export interface NativeBudgets {
  readonly targetLevels: number;
  readonly levelActionCaps: readonly number[];
  readonly levelActiveTimeCapsMs?: readonly number[];
  readonly maxActions?: number;
  readonly parallelWorkers?: number;
}

/** Counts are reported only when they correspond to actual retained structures. */
export interface NativeRuntimeSnapshot extends NativeRecord {
  readonly actions: number;
  readonly cycles: number | null;
  readonly nodeCount: number | null;
  readonly hypothesisCount: number | null;
  readonly compositionCount: number | null;
  readonly levelsCompleted: number;
  readonly level: number;
  readonly activeSeconds: number;
  readonly lastDecision: string | null;
  readonly trace: readonly unknown[];
  readonly reason: string | null;
  readonly sourceCommit: string;
  readonly sourceDigest: string;
  readonly proposal: unknown;
  readonly canResetLevel?: boolean;
  readonly canUndoAction?: boolean;
  readonly graphChain?: string;
  readonly graphRevision?: number;
  readonly nativeExecutionDigest?: string;
  readonly lastClickReturn?: NativeClickReturn;
  readonly clickReturns?: readonly NativeClickReturn[];
  readonly omittedClickReturns?: number;
  readonly coverage?: { readonly sourceGroups: readonly NativeSelectionGroup[]; readonly [key: string]: unknown };
  readonly sicActionCoverage?: SicActionCoverage;
  readonly sicFamilySelection?: FamilyAgendaReceipt;
  readonly sicFamilyActions?: number;
  readonly victoryReviews?: readonly import('../sic/victory-review.ts').SicVictoryReview[];
}

export interface NativeAuthorization {
  readonly observation_ref: string;
  readonly decision_revision: number;
  readonly action_index: number;
}

/** Current authoritative graph/program identity, without diagnostic materialization. */
export interface NativeAuthorizationIdentity {
  readonly graphChain: string;
  readonly nativeExecutionDigest: string;
}

export interface NativeRuntimeYield {
  readonly kind: 'action' | 'boundary' | 'stopped';
  readonly reason: string | null;
  readonly command: NativeCommand | null;
  readonly authorization: NativeAuthorization | null;
  readonly snapshot: NativeRuntimeSnapshot;
}

export interface NativeInitialize {
  readonly sessionId: string;
  readonly observation: NativePublicObservation;
  readonly budgets: NativeBudgets;
}

export interface NativeOutcome {
  readonly undoAvailable?: boolean;
  readonly resetAvailable?: boolean;
  /** The service supplies the exact pending command, never a host substitute. */
  readonly command: NativeCommand;
  readonly observation: NativePublicObservation;
  readonly executionMs: number;
}

/** An edit is a graph transaction at a sealed prefix, never an action. */
export interface NativeGraphEdit {
  readonly expectedGraphChain: string;
  readonly reason: string;
  readonly changes: readonly (
    | { readonly type: 'set_family_enabled'; readonly familyId: string; readonly enabled: boolean }
    | { readonly type: 'replace_program'; readonly programId: string; readonly module: unknown }
  )[];
}

/** These rejections leave the graph, family memory and current session intact. */
export class NativeEditRejected extends Error {
  readonly code: 'stale_edit' | 'invalid_edit' | 'busy_edit';
  constructor(code: NativeEditRejected['code'], message: string) {
    super(message); this.name = 'NativeEditRejected'; this.code = code;
  }
}

/** No simulator or native-game handle crosses this backend boundary. */
export interface NativeV6Backend {
  readonly sourceCommit: string;
  readonly sourceDigest: string;
  initialize(input: NativeInitialize, execution: NativeExecution): Promise<NativeRuntimeYield>;
  advance(outcome: NativeOutcome, execution: NativeExecution): Promise<NativeRuntimeYield>;
  resetLevel?(observation: NativePublicObservation, execution: NativeExecution): Promise<NativeRuntimeYield>;
  undoAction?(observation: NativePublicObservation, execution: NativeExecution): Promise<NativeRuntimeYield>;
  resume(execution: NativeExecution): Promise<NativeRuntimeYield>;
  snapshot(): NativeRuntimeSnapshot;
  /** Opt-in read of current authority; backends without it retain snapshot validation. */
  authorizationIdentity?(): NativeAuthorizationIdentity;
  inspectKnowledge?(): KnowledgeMemory;
  edit?(input: NativeGraphEdit, execution: NativeExecution): Promise<NativeRuntimeYield>;
  close(reason: string): NativeMaybePromise<void>;
}

export type NativeBackendFactory = (recovery?: import('../sic/active-recovery.ts').RecoveryPack) => NativeMaybePromise<NativeV6Backend>;
