import { channelProjectionRecord } from './channel-projection-return.ts';
import { markApproach, travelTrial } from './mark-approach.ts';
import { panelChoice, type PanelChoiceFacts } from './choice-panel-rationales.ts';
import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { action as reasonAction, compareTerms, count as reasonCount, noun as reasonNoun, sentences as reasonSentences } from './reasoning-english.ts';
import { inputChoiceRationale } from './choice-input-rationale.ts';
import { regionRecorder } from './restored-regions.ts';
import { measureInputReturn } from './input-return.ts';
import {bindWalkingSeries,describeInterruptedWalk,reviewInterruptedWalk,walkingPremise,walkingReturn,walkingRevision,type BoundWalkingStep} from './verified-walking-series.ts';
import { acquirePanelService, type PanelServiceAcquisition } from './observed-panel-services.ts';
import { acquireMarkedOutlet } from './marked-compartment-flow.ts';
import { acquireInstructionReturn, type SymbolAcquisition } from './symbol-contribution.ts';
import { observeSymbolPrefix, type SymbolPrefixAcquisition } from './parallel-symbol-prefixes.ts';
import { learnObservedProgram, type ProgramEdit, type ProgramWitness } from './observed-program-continuation.ts';
import { acquireCatalogueReturn, type CatalogueAcquisition } from './visible-configuration-coverage.ts';
import { acquireRelationReturn, observeSharedTrialCompletion, observeSharedTrialReturn, type RelationsAcquisition } from './observed-shared-relations.ts';
import { acquireRevealedNavigation, type NavigationAcquisition } from './navigate-revealed-grid.ts';
import { acquireRelayReturn, type RelayAcquisition } from './observed-relay-route.ts';
import { observeRelayTrialCompletion } from './relay-configuration.ts';
import { landingPeers, observeLandingOutline, reachedLandingOutline, selectionReachedPeer,
  type LandingOutline, type LandingPeer } from './visible-landing-outline.ts';
import { measureReflectedSupport, reflectionBetween } from './visible-reflection.ts';
import { inferFrameRoleGrid, proposeFrameRoles } from './frame-role-hypotheses.ts';
import type { ObservedMechanism } from './mechanism-evidence.ts';
import { observeSurvivalTrialCompletion } from './observed-survival.ts';
import { acquireDisplayReturn, type DisplayAcquisition } from './display-coupling.ts';
import { acquireCompartmentReturn, type CompartmentAcquisition } from './compartment-growth.ts';
import { acquireCaptureReturn, type CaptureRecollection } from './observed-capture-transfer.ts';
import { assessFallbackProjection, chooseFallbackProjection, observeFallbackAnimation, observeFallbackCompletion, retainFallbackLevelKnowledge, type FallbackLevelTransfer, type FallbackProjection, type FallbackProjectionMemory } from './fallback-projections.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { configuredScene } from '../logos-engine/v6-configured-arrivals.ts';
import { observeReceiverApproach } from './shared-receiver-evidence.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import type { NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRecordResult, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { measureComponentTranslations } from './observed-translation.ts';
import { componentCenterPoint } from './interior-shape-targets.ts';
import { compareControls } from './control-memory.ts';
import type { SeriesSource } from './functional-memory.ts';
import { checkSeries, compareSeries, learnSeries, type SeriesEvidence, type SeriesTest } from './series-effect.ts';
import { rankInputTrials, type InputTrial } from './input-trial-evidence.ts';
import { compareVisibleRole } from './visible-relations.ts';
import { compareProbeClasses, visibleControl, type ResponseSource, type Control } from './coherence-probe.ts';
import { observedCommandFrontier, observedCommandKey as commandKey, observedCommandState as interfaceKey, oppositeDirection, rememberCommandReturn,
  stationaryCommandEvidence, type ObservedCommandChoice, type ObservedCommandGraph } from './observed-command-frontier.ts';
import { addressedCommandLabel, boardPixelLocation, stationaryInputReport } from './public-command-label.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';
import { matchesCollectionEdit, proposeCollectionTrial, type CollectionTrial } from './collection-experiment.ts';
import { observedRepeatedInputChange, repeatedInputTargets, repeatedRectangleSize, repeatedSitePosition } from './repeated-input-targets.ts';
import { annotateTravelMarks, chooseAnnotatedMarkContact, chooseSeparationTrial, chooseTravelTrial, travelOccupies, travelSquare, observedTravelActor, observeTravel, reviewRankedTravel,
  readTravelGrid, type MarkContact, type ObservedTravel } from './observed-travel-frontier.ts';
import { chooseCoverage, coveragePullPremise, coveragePullReturn, coveragePushPremise, coveragePushReturn,
  describeCoveragePullRefutation, hasObservedCoverage,
  observeCoverage, observeCoverageCompletion, observedCoverageDeadlock, rememberCoverageWin, retainCoverageAfterReset, reviewCoverageMovement,
  type CoverageLearning, type CoverageMovementStep, type CoveragePullSeries, type CoverageTransfer, type PullStep } from './observed-coverage.ts';
import { measurePushAccessReturn, choosePushAccess, explainPushAccessStep, matchesPushAccess, observePushAccess, observedPushAccessStep, observePushAccessAnimation,
  observePushAccessCompletion, pushAccessBindingAfter, pushAccessBox, rebindPushAccess, rememberPushAccess,
  type PushAccessBinding, type PushAccessKnowledge, type PushAccessMemory, type PushAccessPlan } from './observed-push-access.ts';
import { matchesPullCircuit, observePullCircuitBinding, planPullCircuit, provesPullCircuitDeadlock, witnessedPullCircuitReturn,
  type PullCircuitBinding, type PullCircuitPlan, type PullKnowledge } from './observed-pull-circuits.ts';
import { describeCoveragePullReturn, describePullCircuitReturn, explainCoverageMovementStep, explainPullCircuitStep,
  observePullCircuitCompletion, observePullCircuitInteraction } from './pull-circuit-explanation.ts';
import { retainConversion, type Conversion } from './inner-voice-conversion.ts';
import { fieldControlPhases, fieldReserveReview, measureFieldConversion, admitFieldCarry, assessFieldResourceLoss, checkFieldCarryReturn, describeFieldCarryReturn, explainFieldCarrySteps,
  fieldResourceRestored, observeFieldCarry, observeFieldCarryAnimation, observeFieldCarryCompletion, observeFieldConsumption, planFieldCarry, planFieldRecoveryProbe,
  type FieldCarryMemory, type FieldCarryPlan, type FieldResourceConsumption,
  type FieldResourceLoss } from './observed-field-carry.ts';
import { assessExchange, chooseExchange, describeBoundExchangeReturn, describeExchangeSeriesReturn, exchangeReturnAnimation, explainBoundExchangeStep,
  explainExchangeSeriesStep, explainExchangeTrialStep, matchesBoundExchange, matchesExchangeSeries, observeExchange, observeExchangeArrival, observeExchangeThreat,
  observeLocalExchangeArrival, planBoundExchange, rememberExchangeVictory, witnessedExchangeStep, type BoundExchange, type BoundExchangePlan, type ExchangePlan, type ExchangeThreat,
  type ExchangeTransfer, type ObservedExchange } from './observed-exchange.ts';
import { bindContactPullSeries, checkContactPrediction, chooseContactExperiment, contactExperimentAt, contactPullPremise,
  contactPullReturn, observeContactExperiment, type ContactExperiment, type ContactMemory } from './contact-transfer.ts';
import { assessPressurePlan, choosePressureReserve, observePressureReserve, retainPressureReserve,
  type PressurePlan, type PressureReserve } from './observed-pressure-reserve.ts';
import { sicObservedGameOver, sicObservedWeightShortage, sicReversibleProbe } from '../logos-engine/v6-native-types.ts';
import { chooseObservedClickFocus, type ObservedClickFocus } from './observed-click-focus.ts';
import { chooseJointInput, observeJointInput, type JointProposal, type ObservedJointInput } from './observed-joint-input.ts';
import { chooseReferenceSearch, observeReferenceView, type ReferenceView } from './observed-reference-search.ts';
import { chooseLinkedTarget, observeLink, type MeasuredLink } from './observed-linked-target.ts';
import { choosePanelPreparation } from './observed-panel-preparation.ts';
import { chooseOrderedEntry, observeOrderedEntry, retainOrderedEntry, type EntryProposal, type OrderedEntry, type OrderedEntryTransfer } from './observed-ordered-entry.ts';
import { chooseVisibleSlotMove, matchesVisibleSlotMove, measureVisibleSlotLayout, slotTransferStrategies,
  type VisibleSlotLayout } from './slot-transfer.ts';
import { countChangesInside, workspaceClickCandidate } from './workspace-click.ts';
import { commandPanelState, visibleCommandPanel, type VisibleCommandPanel } from './visible-command-panel.ts';
import { canReachPanelMarker, confirmsPanelTranslation, containsBox, learnPanelDirection, learnPanelTerrain, matchesPanelTerrain, matchingPanelMarker, panelActor,
  panelFootingEvidence, panelMarkerCode, panelMarkerTrialKey, projectPanelContact, projectPanelFooting, projectPanelMarker, projectPanelTerrain, rememberPanelTerrain, sameBox,
  type KnownPanelSource, type PanelApproach, type PanelContactApproach, type PanelEffect, type PanelMarkerTrial,
  type PanelTerrain, type PanelTerrainStep, type PanelWalker, type TerrainProjection } from './panel-context-probe.ts';
import { sameLandingPixels } from './plan-step.ts';
import { measureReturningAnimation } from './observed-animation.ts';
import { observeFinalInputReaction, observedCompletionFrame, observedSettledRegions, observedTrackedRegions, projectedMoveBetween } from './completion-evidence.ts';
import { completionAnimationOnOldBoard } from './observed-role-completion.ts';
import { encloseReturnRegions, measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { centeredToolRegion, dockingDistance, findPanelDock, measureAlignedTool, measurePanelTransport, panelToolTranslation,
  panelTransportPose, unchangedPanelTransport } from './panel-mechanism-probe.ts';
import { comparePanelSupportAccess } from './panel-access-comparison.ts';
import { planPanelBridge, type PanelBridgeTarget } from './panel-bridge-planning.ts';
import { explainInputChoice, observeInputMovement } from './observed-command-explanation.ts';
import { observeMeasuredProfileDirection } from './periodic-profile-alignment.ts';

export const publicInputExplorationId = 'sic_public_input_exploration';
export const projectedPublicEffectsGroup = 'test_projected_public_effect';
export const observedPressureRecoveryGroup = 'continue_observed_pressure_recovery';
export const continueObservedPanelGroup = 'continue_observed_panel_interaction';
export const publicInputStrategies = {
  P05: 'Test a direction on the visibly changed piece',
  P07: 'Follow an observed return to an untested control',
  plan_observed_exchange: 'Use a measured exchange to move a piece or cross a gap',
  plan_observed_placement: 'Plan simultaneous placement from a measured interaction',
  test_mark_contact: 'Test the effect of reaching a visible marked cell',
  plan_pressure_reserve: 'Reserve a weight for the gate and use the observed crossing',
  test_emphasized_control: 'Test the visibly emphasized control after clicks leave the board unchanged',
  test_marked_edit: 'Test the edit suggested by the visible marks',
  test_edited_collection: 'Test the effect of the verified edit',
  test_repeated_target: 'Test a target from a repeated group',
  test_workspace_target: 'Test a target in the work area while preserving the example',
  recheck_controls_after_change: 'Recheck directional controls after an interface change',
  test_repeated_marker: 'Test a small marker in a repeated arrangement',
  compare_public_input: 'Test an available command on this board',
  revisit_input_frontier: 'Revisit a board with an untested command',
} as const;
const order = ['plan_pressure_reserve', 'plan_observed_exchange', 'plan_observed_placement', 'test_mark_contact', 'test_emphasized_control',
  'P05', 'recheck_controls_after_change',
  'test_marked_edit', 'test_edited_collection', 'test_workspace_target',
  'test_repeated_marker', 'test_repeated_target', 'compare_public_input', 'revisit_input_frontier'] as const;
const graph = compileStrategyGraph({ id: 'understand_public_controls', version: 12, order: 'FALLBACK', priorities: order,
  strategies: {
    plan_pressure_reserve: [{ fact: 'pressureReserveRoute', expected: true, label: 'Measured coupling and pressure provide a route to preserve a weight and use the crossing' }],
    plan_observed_exchange: [{ fact: 'exchangeRoute', expected: true, label: 'An observed exchange moves the two participants to each other’s previous position' }],
    plan_observed_placement: [{ fact: 'placementRoute', expected: true, label: 'Measured coupled movement permits a route to cover the visible targets' }],
    test_mark_contact: [{ fact: 'markedContactRoute', expected: true, label: 'An untested marked cell is reachable using measured movement' }],
    test_emphasized_control: [{ fact: 'emphasizedControl', expected: true, label: 'A single outlined control stands out on this board' }],
    P05: [{ fact: 'clickedControl', expected: true, label: 'A click changed a piece after directional commands failed to move it' }],
    recheck_controls_after_change: [{ fact: 'changedControlContext', expected: true, label: 'Previously stationary directions can be rechecked after a visible interface change' }],
    test_marked_edit: [{ fact: 'markedEdit', expected: true, label: 'A visible mark suggests a testable change to the collection' }],
    test_edited_collection: [{ fact: 'verifiedEdit', expected: true, label: 'The expected edit occurred and no mark requests another change' }],
    test_workspace_target: [{ fact: 'workspaceTarget', expected: true, label: 'A bounded work area offers a candidate matching the separate example' }],
    test_repeated_marker: [{ fact: 'repeatedMarker', expected: true, label: 'Several equal square arrangements of isolated markers are visible, and this marker is untested on this board' }],
    test_repeated_target: [{ fact: 'repeatedTarget', expected: true, label: 'The available non-point command and several clicks left the board unchanged, and a repeated group offers a distinct test' }],
    compare_public_input: [{ fact: 'untestedHere', expected: true, label: 'An available illustrated input has no return on this board' }],
    revisit_input_frontier: [{ fact: 'observedRoute', expected: true, label: 'Previously observed returns lead to an untested input' }],
  },
}, ['pressureReserveRoute', 'exchangeRoute', 'placementRoute', 'markedContactRoute', 'emphasizedControl', 'clickedControl', 'changedControlContext', 'markedEdit', 'verifiedEdit', 'workspaceTarget',
  'repeatedMarker', 'repeatedTarget', 'untestedHere', 'observedRoute']);
const explorationLimit = 40;
const clickLimit = 30;
const completion = 'G_official_completion';

type VisibleInput = { command: NativeCommand; box: NativeBox | null; marker: boolean; repeated: boolean; markerDistanceToCenter?: number;
  shape?: { color: number; area: number } };

type ClickedControl = { box: NativeBox; point: NativePoint; remaining: string[]; evidence: string; destination: string };
type RevealedControl = { command: NativeCommand; box: NativeBox; contact: NativeBox; before: string; observation: string; ink?: number };
type AnimatedPanelControl = { control: RevealedControl; region: NativeBox; frames: number[]; evidence: string; tested: string[];
  dock?: NativeBox; changedAtDock?: string; held?: { tool: NativeBox; support: NativeBox }; transport?: string;
  transportReturns?: ObservedCommandGraph; bridgeTarget?: PanelBridgeTarget; lastTestRef?: string };
type PanelMechanismMotion = { footing: RevealedControl; delta: NativePoint | null; tool: string; evidence: string };
type ObservedMarkerProgram = { selector: PanelEffect; source: KnownPanelSource; from: string; code: string | null; evidence: string };
type PanelAccessGoal = { peer: NativeBox; source: KnownPanelSource; tool: string;
  placement: { tool: NativeBox; support: NativeBox }; evidence: string;
  access: NonNullable<ReturnType<typeof comparePanelSupportAccess>> };
export type ControlledMotion = { from: NativeBox; to: NativeBox; command: string; evidence: readonly [string, string]; destination: string };
type State = { epoch: number; experiments: number; transitions: ObservedCommandGraph; options: Record<string, string[]>;
  lastWalkInterruption?: string;
  landingOutline?: { outline: LandingOutline; frame: string; evidence: string };
  reflectedSupport?: { site: NativeBox; mechanism: ObservedMechanism };
  reflectiveSelection?: { outline: LandingOutline; frame: string; trigger: string; outlineColor: string; evidence: string };
  reflectiveRoster?: ObservedMechanism;
  fieldCarry?: FieldCarryMemory;
  fieldConversion?: Conversion;
  fieldCarryMarks?: FieldCarryPlan['marks'];
  fieldCarryRefuted?: true;
  fieldCompositionsTested?: string[];
  fieldConsumption?: FieldResourceConsumption & { source: string; action: string };
  fieldLoss?: FieldResourceLoss & { ref: string };
  fieldRecovered?: string[];
  fieldRefutedLoss?: { source: string; action: string };
  seriesEffect?: SeriesEvidence;
  lastChange: { destination: string; action: string; evidence: string; clickEffect?: string; response?: ResponseSource } | null;
  clickedControl?: ClickedControl;
  controlledPiece?: ControlledMotion;
  directionHadLocalEffect?: true;
  testedDirections?: string[];
  panelTests?: string[];
  lastPanelInputWasClick?: boolean;
  lastPanelContext?: string;
  panelWalker?: PanelWalker;
  panelEffects?: PanelEffect[];
  panelMarker?: { trial: PanelMarkerTrial; observation: string };
  testedPanelMarkers?: string[];
  panelArrival?: string;
  testedPanelContacts?: string[];
  testedPanelTerrain?: string[];
  revealedPanelControl?: RevealedControl;
  revealedPanelControls?: RevealedControl[];
  animatedPanelControls?: Record<string, AnimatedPanelControl>;
  panelSources?: KnownPanelSource[];
  panelDestinations?: NativeBox[];
  panelPrograms?: ObservedMarkerProgram[];
  panelTerrain?: Record<string, PanelTerrain>;
  panelMechanismMotions?: PanelMechanismMotion[];
  testedMechanismMotions?: string[];
  panelAccessGoal?: PanelAccessGoal;
  collectionEdit?: readonly [string, string];
  travel?: ObservedTravel;
  coverage?: CoverageLearning;
  separationTests?: string[];
  coverageTransfer?: CoverageTransfer;
  pushAccess?: PushAccessKnowledge;
  pushAccessMemory?: PushAccessMemory;
  pushAccessBinding?: PushAccessBinding;
  contactMemory?: ContactMemory;
  pullKnowledge?: PullKnowledge;
  pullCircuit?: PullCircuitBinding;
  pullCircuitStart?: PullCircuitBinding['pose'];
  pullCircuitDeadlock?: { ref: string };
  pullCircuitRecovered?: true;
  pullCircuitRefuted?: true;
  exchange?: ObservedExchange;
  exchangeTransfer?: ExchangeTransfer;
  exchangeThreat?: ExchangeThreat;
  exchangeBinding?: BoundExchange;
  exchangeRefuted?: true;
  pressureReserve?: PressureReserve;
  fallbackProjection?: FallbackProjectionMemory;
  fallbackTransfer?: FallbackLevelTransfer;
  compartmentTransfer?: CompartmentAcquisition;
  captureTransfer?: CaptureRecollection;
  displayTransfer?: DisplayAcquisition;
  relayTransfer?: RelayAcquisition;
  navigationTransfer?: NavigationAcquisition;
  relationsTransfer?: RelationsAcquisition;
  catalogueTransfer?: CatalogueAcquisition;
  symbolTransfer?: SymbolPrefixAcquisition;
  programWitness?: ProgramWitness;
  outletWitness?: NonNullable<Awaited<ReturnType<typeof acquireMarkedOutlet>>>;
  instructionTransfer?: SymbolAcquisition;
  programEdits?: ProgramEdit[];
  learnedDirections?: Record<string, string>;
  directionHistory?: ObservedCommandGraph;
  directionTransfer?: { epoch: number; inputs: string[]; refs: string[] };
  orderedEntryTransfer?: OrderedEntryTransfer;
  clickFocus?: { accent: number; ref: string };
  jointInput?: ObservedJointInput;
  panelServiceTransfer?: PanelServiceAcquisition;
  jointTransfer?: { epoch: number; measured: ObservedJointInput };
  referenceView?: ReferenceView;
  measuredLink?: MeasuredLink;
  orderedEntry?: OrderedEntry;
  slotTransfer?: { layout: VisibleSlotLayout; ref: string };
  recheck: { until: number; evidence: readonly string[] } | null };
type Proposal = NativeProposal & { seriesTest?: SeriesTest; testedControl?: Control; walkingSeries?:BoundWalkingStep[]; walkingMark?: NativePoint; source: string; candidates: string[]; expected?: string; selectedBox?: NativeBox;
  replayedInput?: { test: string; setupCommands: number };
  rankedTravel?: { grid: ObservedTravel['grid']; actor: string; target: NativePoint; test?: 'control' | 'direction'; projectedLanding?: NativePoint };
  repeatedProbe?: { target: NativeBox; kind: 'marker' | 'rectangle'; comparison?: NativeBox };
  contextProbe?: { terrain?: NativeBox; actor?: NativeBox };
  landingOutline?: LandingOutline;
  landingPeer?: LandingPeer;
  fieldCarryPlan?: FieldCarryPlan;
  coveragePushSeries?: readonly CoverageMovementStep[];
  checkCoverageExit?: true;
  coveragePullSeries?: CoveragePullSeries;
  contactPullSeries?: CoveragePullSeries;
  pullCircuitPlan?: PullCircuitPlan;
  pushAccessPlan?: PushAccessPlan & { travel: ObservedTravel; roles: PushAccessKnowledge };
  coveragePlacement?: true;
  separationTest?: string;
  contactExperiment?: ContactExperiment;
  pullRoute?: readonly PullStep[];
  exchangePlan?: Omit<ExchangePlan, 'series'>;
  exchangeSeries?: ExchangePlan['series'];
  boundExchangePlan?: BoundExchangePlan;
  markContact?: MarkContact;
  pressurePlan?: PressurePlan;
  clickFocus?: ObservedClickFocus;
  jointPlan?: JointProposal;
  fallbackProjection?: FallbackProjection;
  entryPlan?: EntryProposal;
  slotPlan?: { layout: VisibleSlotLayout; move: NonNullable<ReturnType<typeof chooseVisibleSlotMove>> };
  clickedControl?: ClickedControl; collectionTrial?: CollectionTrial; workspaceTrial?: NativeBox; needId: string;
  panel?: Pick<VisibleCommandPanel, 'area' | 'panel'>; panelTest?: string; panelContinuation?: true;
  panelApproach?: PanelApproach; panelComparison?: PanelMarkerTrial; panelContact?: PanelContactApproach;
  markerProgramming?: NonNullable<ReturnType<typeof selectMarkerProgram>>;
  revealedControl?: RevealedControl; retestedControl?: AnimatedPanelControl; terrainStep?: PanelTerrainStep;
  mechanismMove?: { motion: PanelMechanismMotion; trial: string; toolFrom: NativeBox; toolTo: NativeBox };
  transportMove?: { tool: string; expected?: string }; accessGoal?: PanelAccessGoal;
  bridgeTarget?: { tool: string; target: PanelBridgeTarget } };
export type PanelFrontier = Pick<State, 'transitions' | 'options'>;
const initial = (epoch = 0): State => ({ epoch, experiments: 0, transitions: {}, options: {}, lastChange: null, recheck: null });
export function currentPanelFrontier(state: NativeRecord, observation: NativeObservation): PanelFrontier | undefined {
  const exploration = state as State;
  return exploration.epoch === observation.level_epoch && exploration.lastPanelContext
    ? { transitions: exploration.transitions, options: exploration.options } : undefined;
}
export function currentControlledMotion(state: NativeRecord, observation: NativeObservation): ControlledMotion | undefined {
  const exploration = state as State;
  const motion = exploration.controlledPiece;
  return exploration.epoch === observation.level_epoch && motion?.evidence[1] === observation.observation_ref
    && motion.destination === interfaceKey(observation) ? motion : undefined;
}

function panelPosition([left, top, right, bottom]: NativeBox) {
  return boardPixelLocation(Math.round((left + right) / 2), Math.round((top + bottom) / 2));
}

function shiftedPanelBox([left, top, right, bottom]: NativeBox, [x, y]: NativePoint): NativeBox {
  return [left + x, top + y, right + x, bottom + y];
}

function checkPanelToolMove(proposal: Proposal, before: NativeRows, after: NativeRows): NativeRecordResult['resolutionFinding'] {
  const { mechanismMove, panel } = proposal;
  if (!mechanismMove || !panel) return undefined;
  const { toolFrom, toolTo } = mechanismMove;
  if (!toolFrom || !toolTo) return undefined;
  const delta = panelToolTranslation(before, after, panel.area, toolFrom);
  if (!delta) return undefined;
  const arrived = shiftedPanelBox(toolFrom, delta);
  return {
    verdict: sameBox(toolTo, arrived) ? 'supported' : 'refuted',
    observed: `The tool moved from ${panelPosition(toolFrom)} to ${panelPosition(arrived)}.`,
  };
}

function observeWinningPanelWalk(proposal: Proposal, walker: PanelWalker, index: number, before: NativeObservation,
  after: NativeObservation, first: NativeRows, second: NativeRows, frames: readonly NativeRows[]) {
  const walk = proposal.panelApproach ?? proposal.panelContact;
  const step = walk?.route[index];
  if (!proposal.panel || !walk || !step) return undefined;
  const field = walk.field ?? walker.field ?? proposal.panel.area;
  const model = { ...walker, field };
  const origin = panelActor(model, first, field);
  if (!origin || !sameBox(origin, step.from)) return undefined;
  const active = completionAnimationOnOldBoard(before, after, first, second, frames);
  const completion = observedCompletionFrame(active, encloseReturnRegions(step.from, [step.to]), frame => {
    const landed = panelActor(model, frame, field);
    return !!landed && sameBox(landed, step.to) && confirmsPanelTranslation(model, first, frame, step.from, step.to);
  });
  const target = proposal.panelApproach?.target.marker ?? proposal.panelContact!.target.box;
  const arriving = sameBox(step.to, target);
  const destination = panelPosition(step.to);
  if (completion) return { events: [], resolutionCompletion: { ...completion, effectOnly: true as const },
    reviewEvidence: `The animation shows the piece reaching ${destination}${arriving ? ', the planned contact square' : ' on the measured approach'}. The exact winning condition remains open.` };
  return { events: [], ...(arriving ? { resolutionCompletion: { frameIndex: null, effectOnly: true as const,
    bounds: encloseReturnRegions(step.from, [step.to]),
    focus: [{ label: 'Controlled piece before the move', box: step.from }, { label: 'Visible target mark', box: step.to }],
    projectedMove: projectedMoveBetween(step.from, step.to, 'Projected move onto the mark'),
  } } : {}), reviewEvidence: arriving
    ? `The last move was expected to reach the contact square at ${destination}. The board transition leaves the contact unverified.`
    : `The level advanced during an approach to ${panelPosition(target)}. The predicted next position was ${destination}, which remains unverified in the return.` };
}

function observeWinningMarkedWalk(proposal: Proposal, travel: ObservedTravel | undefined, index: number,
  before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows, frames: readonly NativeRows[]) {
  const step = proposal.walkingSeries?.[index], mark = proposal.walkingMark;
  if (!travel || !step || !mark || step.to[0] !== mark[0] || step.to[1] !== mark[1]) return undefined;
  const location = travelSquare(travel.grid, mark);
  const active = completionAnimationOnOldBoard(before, after, first, second, frames);
  const bounds = encloseReturnRegions(step.from, [step.to]);
  const arrival = observedCompletionFrame(active, bounds, frame =>
    walkingReturn(step, first, frame, travelOccupies(travel, frame, step.to) && !travelOccupies(travel, frame, step.from)));
  const originObserved = travelOccupies(travel, first, step.from);
  return arrival ? { events: [], resolutionCompletion: { ...arrival, effectOnly: true as const },
    reviewEvidence: `The animation shows the piece reaching the mark at ${location} on the command that advanced the level.` }
    : { events: [], reviewEvidence: originObserved
      ? `On the last board, the piece is one measured step from the mark at ${location}. The predicted contact remains unverified in the returned images.`
      : `SIC projected that this move would reach the mark at ${location}. The predicted contact remains unverified in the returned images.`,
      ...(originObserved ? { resolutionCompletion: { frameIndex: null, effectOnly: true as const, bounds,
        focus: [{ label: 'Controlled piece before the move', box: step.from }, { label: 'Target tile before the move', box: step.to }],
        projectedMove: projectedMoveBetween(step.from, step.to, 'Projected move onto the mark'),
      } } : {}) };
}

function changedWithin(before: NativeRows, after: NativeRows, [l, t, r, b]: NativeBox) {
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) if (before[y]?.[x] !== after[y]?.[x]) return true;
  return false;
}

function panelChangeBounds(before: NativeRows, after: NativeRows, [l, t, r, b]: NativeBox): NativeBox | undefined {
  let left = r + 1, top = b + 1, right = l - 1, bottom = t - 1;
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
    if (before[y]?.[x] === after[y]?.[x]) continue;
    left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x); bottom = Math.max(bottom, y);
  }
  return right >= left ? [left, top, right, bottom] : undefined;
}

function describeContextClick(before: NativeRows, after: NativeRows, panel: VisibleCommandPanel | null, walker?: PanelWalker) {
  if (panel && walker) {
    const from = panelActor(walker, before, panel.area), to = panelActor(walker, after, panel.area);
    if (from && to && !sameBox(from, to)) return `moved the tracked piece from ${panelPosition(from)} to ${panelPosition(to)}`;
  }
  if (before.length !== after.length || before.some((row, y) => row.length !== after[y]?.length)) return;
  const region = measureChangedRegions(before, after, [], panel?.area).regions[0];
  if (region) {
    const [left, top] = region.box;
    return `changed the ${panel ? 'playing surface' : 'board'}, with the largest changed region beginning at ${boardPixelLocation(left, top)}`;
  }
  if (panel && changedWithin(before, after, panel.panel)) return 'changed the visible controls while the playing surface stayed the same';
}

function terrainTestKey(rows: NativeRows, effect: PanelEffect) {
  const [l, t, r, b] = effect.affected!;
  return symbolicDigest([commandKey(effect.command), effect.affected, rows.slice(t, b + 1).map(row => row.slice(l, r + 1))]);
}

function retainPanelEffect(state: State, panel: VisibleCommandPanel, command: NativeCommand,
  rows: NativeRows, afterRows: NativeRows, evidence: string, measureTerrain: boolean) {
  if (/^ACTION[1-4]$/.test(command.action_ref)) {
    const field = state.panelWalker?.field ?? panel.area;
    const walker = learnPanelDirection(state.panelWalker, field, command.action_ref, rows, afterRows, evidence);
    if (walker) state.panelWalker = state.panelArrival
      ? learnPanelTerrain(walker, field, panel.fieldInk, command.action_ref, rows, afterRows, evidence) : walker;
    return;
  }
  if (command.action_ref !== 'ACTION6' || !state.panelWalker || !changedWithin(rows, afterRows, panel.area)) return;
  const { x, y } = command.data;
  if (x === undefined || y === undefined) return;
  const button = panel.buttons.find(part => containsBox(part.bbox, [x, y, x, y]));
  const previous = button && panelActor(state.panelWalker, rows, panel.area);
  const current = previous && panelActor(state.panelWalker, afterRows, panel.area);
  if (!button || !previous || !current || !sameBox(previous, current)) return;
  const effects = state.panelEffects ??= [];
  const key = commandKey(command);
  const existing = effects.find(effect => effect.ink === button.color && commandKey(effect.command) === key);
  const affected = existing?.affected ?? (measureTerrain ? panelChangeBounds(rows, afterRows, panel.area) : undefined);
  if (!existing) effects.push({ command, box: button.bbox, ink: button.color, evidence, ...(affected ? { affected } : {}) });
  else if (!existing.affected && affected) existing.affected = affected;
}

function finishPanelTrial(state: State, key: string) {
  delete state.panelMarker;
  state.testedPanelMarkers = [...new Set([...(state.testedPanelMarkers ?? []), key])];
}

function newlyVisibleControls(first: VisibleCommandPanel | null, rows: NativeRows) {
  const next = first && visibleCommandPanel(rows);
  return next && first ? next.buttons.filter(button => !first.buttons.some(previous =>
    previous.color === button.color && previous.area === button.area && sameBox(previous.bbox, button.bbox))) : [];
}

function retainMarkerPrograms(state: State, effect: PanelEffect, before: NativeRows, after: NativeRows, evidence: string) {
  for (const source of state.panelSources ?? []) {
    if (!effect.affected || !containsBox(source.marker, effect.affected)) continue;
    const former = panelMarkerCode(before, source.marker), code = panelMarkerCode(after, source.marker);
    if (!former || !code) continue;
    const programs = state.panelPrograms ??= [];
    const known = programs.find(program => commandKey(program.selector.command) === commandKey(effect.command)
      && sameBox(program.source.marker, source.marker) && program.from === former);
    if (known) {
      if (known.code !== code) known.code = null;
    } else if (former !== code) programs.push({ selector: effect, source, from: former, code, evidence });
  }
}

const gap = (a: NativeBox, b: NativeBox) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);

function selectMarkerProgram(local: State, effects: readonly PanelEffect[], rows: NativeRows, field: NativeBox,
  attempted: ReadonlySet<string>, inputs: readonly NativeCommand[], remaining: number,
  phaseFor: (marker: NativeBox) => TerrainProjection | null, targetPeer?: NativeBox) {
  const available = new Set(effects.map(effect => commandKey(effect.command)));
  const offers: { program: ObservedMarkerProgram; peer: NativeBox; distance: number; depth: number }[] = [];
  for (const source of local.panelSources ?? []) {
    const start = panelMarkerCode(rows, source.marker), portal = effects.find(effect => commandKey(effect.command) === source.command);
    if (!start || !portal) continue;
    const transitions = local.panelPrograms?.filter(program => program.code && sameBox(source.marker, program.source.marker)
      && available.has(commandKey(program.selector.command)));
    if (!transitions?.length || (!canReachPanelMarker(local.panelWalker!, rows, field, inputs, source.marker, remaining - 2)
      && !phaseFor(source.marker))) continue;
    const queue: { code: string; first?: ObservedMarkerProgram; depth: number }[] = [{ code: start, depth: 0 }];
    const seen = new Set([start]);
    for (const step of queue) {
      for (const transition of transitions) {
        const code = transition.code!;
        if (step.code !== transition.from || seen.has(code) || (!step.first && attempted.has(commandKey(transition.selector.command)))) continue;
        seen.add(code);
        const first = step.first ?? transition, depth = step.depth + 1;
        queue.push({ code, first, depth });
        if (local.testedPanelMarkers?.includes(panelMarkerTrialKey(portal.command, source.marker, code))) continue;
        const peer = matchingPanelMarker(rows, field, source.marker, code);
        if (peer && (!targetPeer || sameBox(peer, targetPeer))
          && !local.panelDestinations?.some(destination => sameBox(destination, peer))) {
          offers.push({ program: first, peer, distance: gap(source.marker, peer), depth });
        }
      }
    }
  }
  const ranked = offers.sort((left, right) => left.distance - right.distance || left.depth - right.depth);
  const selected = ranked[0];
  return selected && { ...selected, comparison: ranked.map(({ distance, depth }) => ({ distance, depth })) };
}

function phasedMarker(local: State, effects: readonly PanelEffect[], rows: NativeRows, field: NativeBox,
  phaseFor: (marker: NativeBox) => TerrainProjection | null) {
  const offers: { target: PanelMarkerTrial; path: TerrainProjection }[] = [];
  for (const source of local.panelSources ?? []) {
    const code = panelMarkerCode(rows, source.marker);
    const control = effects.find(effect => commandKey(effect.command) === source.command);
    if (!code || !control) continue;
    const key = panelMarkerTrialKey(control.command, source.marker, code);
    if (local.testedPanelMarkers?.includes(key)) continue;
    const peer = matchingPanelMarker(rows, field, source.marker, code);
    if (!peer || local.panelDestinations?.some(destination => sameBox(destination, peer))) continue;
    const path = phaseFor(source.marker);
    if (path) offers.push({ target: { key, marker: source.marker, control, link: source.evidence, peer }, path });
  }
  return offers.sort((left, right) => left.path.distance - right.path.distance)[0];
}

function alignPanelMechanism(local: State, panel: VisibleCommandPanel, rows: NativeRows, inputs: readonly NativeCommand[],
  attempted: ReadonlySet<string>, budget: number) {
  if (!local.panelWalker || !local.panelMechanismMotions?.length) return;
  const actor = panelActor(local.panelWalker, rows, panel.area);
  if (!actor) return;
  const offers = local.panelMechanismMotions.flatMap<{
    motion: PanelMechanismMotion; mechanism: AnimatedPanelControl; distance: number; trial: string; route: PanelContactApproach | null;
  }>(motion => {
    const mechanism = local.animatedPanelControls?.[motion.tool];
    if (!motion.delta || !mechanism?.dock || mechanism.changedAtDock) return [];
    const distance = dockingDistance(mechanism.region, mechanism.dock, motion.delta);
    if (distance >= dockingDistance(mechanism.region, mechanism.dock)) return [];
    const key = commandKey(motion.footing.command);
    const trial = panelTestKey(key, rows, mechanism.region);
    if (local.testedMechanismMotions?.includes(trial)) return [];
    const atControl = sameBox(actor, motion.footing.contact);
    const visible = atControl && panel.buttons.some(button => sameBox(button.bbox, motion.footing.box) && button.color === motion.footing.ink);
    if (atControl) return visible && !attempted.has(key) ? [{ motion, mechanism, distance, trial, route: null }] : [];
    const route = projectPanelFooting(local.panelWalker!, rows, panel.area, inputs, motion.footing.contact, trial, budget - 1);
    return route ? [{ motion, mechanism, distance, trial, route }] : [];
  });
  const ranked = offers.sort((a, b) => a.distance - b.distance || (a.route?.route.length ?? 0) - (b.route?.route.length ?? 0));
  const selected = ranked[0];
  return selected && { ...selected, comparison: ranked.map(option => ({ distance: option.distance, depth: option.route?.route.length ?? 0 })) };
}

function transportCommand({ footing }: Pick<PanelMechanismMotion, 'footing'>) {
  return `${commandKey(footing.command)}@${footing.contact.join(',')}`;
}

function supportOpening(local: State, rows: NativeRows, field: NativeBox) {
  if (!local.panelWalker) return;
  const retained = local.panelAccessGoal;
  const mechanism = retained && local.animatedPanelControls?.[retained.tool];
  if (retained && mechanism?.held && sameBox(mechanism.held.tool, retained.placement.tool)
    && !local.panelDestinations?.some(destination => sameBox(destination, retained.peer))) {
    return { peer: retained.peer, source: retained.source, mechanism, access: retained.access, goal: retained };
  }
  const offers = [];
  for (const [tool, mechanism] of Object.entries(local.animatedPanelControls ?? {})) {
    if (!mechanism.transport || !mechanism.held) continue;
    for (const program of local.panelPrograms ?? []) {
      const peer = program.code && matchingPanelMarker(rows, field, program.source.marker, program.code);
      if (!peer || local.panelDestinations?.some(destination => sameBox(destination, peer))) continue;
      const access = comparePanelSupportAccess(local.panelWalker, rows, peer, mechanism.held);
      if (access && access.gain > 0) {
        const goal: PanelAccessGoal = { peer, source: program.source, tool, placement: mechanism.held,
          evidence: mechanism.transport, access };
        offers.push({ peer, source: program.source, mechanism, access, goal });
      }
    }
  }
  return offers.sort((a, b) => b.access.gain - a.access.gain)[0];
}

function uncoverPanelSource(local: State, rows: NativeRows, field: NativeBox, inputs: readonly NativeCommand[], remaining: number) {
  const walker = local.panelWalker, actor = walker && panelActor(walker, rows, field);
  if (!walker || !actor || !(local.panelSources?.some(source => sameBox(source.marker, actor))
    || local.panelDestinations?.some(destination => sameBox(destination, actor)))
    || !local.panelPrograms?.length) return null;
  for (const command of inputs) {
    const delta = walker.controls[command.action_ref]?.delta;
    if (!delta) continue;
    const next: NativeBox = [actor[0] + delta[0], actor[1] + delta[1], actor[2] + delta[0], actor[3] + delta[1]];
    if (containsBox(field, next) && panelFootingEvidence(walker, rows, next)) {
      return projectPanelFooting(walker, rows, field, inputs, next, `uncover:${actor.join(',')}`, remaining);
    }
  }
  return null;
}

function explorePanelTransport(local: State, panel: VisibleCommandPanel, rows: NativeRows, inputs: readonly NativeCommand[],
  budget: number) {
  const walker = local.panelWalker;
  const actor = walker && panelActor(walker, rows, panel.area);
  if (!walker || !actor) return;
  for (const [tool, mechanism] of Object.entries(local.animatedPanelControls ?? {})) {
    if (!mechanism.held || !mechanism.transport) continue;
    const options = new Map<string, { motion: PanelMechanismMotion; route: PanelContactApproach | null }>();
    for (const motion of local.panelMechanismMotions ?? []) {
      if (motion.tool !== tool || !motion.delta) continue;
      const { footing } = motion, key = transportCommand(motion);
      if (sameBox(actor, footing.contact)) {
        if (panel.buttons.some(button => sameBox(button.bbox, footing.box) && button.color === footing.ink)) {
          options.set(key, { motion, route: null });
        }
      } else {
        const route = projectPanelFooting(walker, rows, panel.area, inputs, footing.contact, key, budget - 1);
        if (route) options.set(key, { motion, route });
      }
    }
    const usable = [...options.keys()];
    const pose = panelTransportPose(mechanism.held);
    const peers = (local.panelPrograms ?? []).flatMap(program => {
      const marker = program.code && matchingPanelMarker(rows, panel.area, program.source.marker, program.code);
      return marker && !local.panelDestinations?.some(destination => sameBox(destination, marker))
        ? [{ marker, evidence: program.evidence }] : [];
    });
    const bridge = planPanelBridge(walker, rows, panel.area, mechanism.held, mechanism.transportReturns ?? {},
      [...options].map(([key, option]) => ({ key, delta: option.motion.delta!, accessCost: option.route?.route.length ?? 0 })),
      peers, budget, mechanism.bridgeTarget);
    if (bridge) {
      const option = options.get(bridge.first.move.key)!;
      const first = bridge.first.evidence
        ? { action: bridge.first.move.key, destination: bridge.first.to, evidence: bridge.first.evidence } : null;
      return { ...option, mechanism, first, bridge };
    }
    const next = observedCommandFrontier(mechanism.transportReturns ?? {}, pose, usable, budget);
    const option = next && options.get(next.action);
    if (next && option && (option.route?.route.length ?? 0) + next.depth < budget) {
      return { ...option, mechanism, first: next.first, bridge: undefined };
    }
  }
}

function translatedPiece(before: NativeRows, after: NativeRows, { point: [x, y], box: [l, t, r, b] }: ClickedControl) {
  const coversClick = ([left, top, right, bottom]: NativeBox) => x >= left && x <= right && y >= top && y <= bottom;
  const matches = measureComponentTranslations(before, after, part => part.area >= 6 && coversClick(part.bbox), part => part.area >= 6);
  const moves = matches.flatMap(({ from, to, displacement: [dx, dy] }) => {
    return (!!dx === !!dy || Math.max(Math.abs(dx), Math.abs(dy)) > Math.max(r - l + 1, b - t + 1)) ? []
      : [{ from: from.bbox, to: to.bbox, vector: `${dx},${dy}` }];
  });
  if (!moves.length || moves.some(move => move.vector !== moves[0]!.vector)) return null;
  return moves.reduce((a, b) => (b.from[2] - b.from[0] + 1) * (b.from[3] - b.from[1] + 1) >
    (a.from[2] - a.from[0] + 1) * (a.from[3] - a.from[1] + 1) ? b : a);
}

function repeatedInteriorMarkers(parts: ReturnType<typeof geometricComponents>, width: number, height: number, anchor?: string) {
  const byColor = new Map<number, NativePoint[]>();
  for (const { area, bbox: [x, y], color } of parts) {
    if (area !== 1 || x === 0 || x === width - 1 || y === 0 || y === height - 1) continue;
    const group = byColor.get(color) ?? [];
    group.push([x, y]);
    byColor.set(color, group);
  }
  const markers = new Set<string>();
  for (const group of byColor.values()) {
    if (group.length < 8 || group.length > clickLimit) continue;
    const occupied = new Set(group.map(point => point.join(',')));
    const squares = new Map<number, string[][]>();
    for (const [x, y] of group) for (const [right, otherY] of group) {
      if (otherY !== y || right <= x) continue;
      const span = right - x, bottom = y + span;
      if (!occupied.has(`${x},${bottom}`) || !occupied.has(`${right},${bottom}`)) continue;
      const corners = [`${x},${y}`, `${right},${y}`, `${x},${bottom}`, `${right},${bottom}`];
      const matching = squares.get(span) ?? [];
      matching.push(corners);
      squares.set(span, matching);
    }
    for (const matching of squares.values()) {
      const independent = matching.filter(corners => matching.some(other => corners.every(corner => !other.includes(corner))));
      if (anchor && !independent.some(corners => corners.includes(anchor))) continue;
      for (const corners of independent) for (const corner of corners) markers.add(corner);
    }
  }
  return markers;
}

function consecutiveReceipts(first: string, next: string) {
  const parse = (s: string) => /^(.*:epoch:\d+):revision:(\d+):frame:/.exec(s);
  const a = parse(first), b = parse(next);
  return !!a && !!b && a[1] === b[1] && Number(a[2]) + 1 === Number(b[2]);
}

function repeatedClickSites(probe: NonNullable<Proposal['repeatedProbe']>, before: NativeRows): NativeBox[] {
  const parts = geometricComponents(before);
  const selected = parts.find(part => sameBox(part.bbox, probe.target));
  if (!selected) return [];
  const width = before[0]!.length;
  const [x, y] = probe.target;
  const markers = probe.kind === 'marker' ? repeatedInteriorMarkers(parts, width, before.length, `${x},${y}`) : null;
  const size = markers ? null : repeatedRectangleSize(selected);
  return parts.filter(part => part !== selected && (markers
    ? part.area === 1 && markers.has(`${part.bbox[0]},${part.bbox[1]}`)
    : size !== null && repeatedRectangleSize(part) === size)).map(part => part.bbox);
}

function observeRepeatedClick(probe: NonNullable<Proposal['repeatedProbe']>, before: NativeRows, after: NativeRows) {
  if (before.length !== after.length || !before.every((row, y) => row.length === after[y]?.length)) return undefined;
  const sites = repeatedClickSites(probe, before);
  const requestedComparison = probe.comparison;
  const comparison = requestedComparison && sites.find(site => sameBox(site, requestedComparison));
  return observedRepeatedInputChange(before, after, probe.target, sites,
    probe.kind === 'marker' ? 'matching marks' : 'same-sized shapes', repeatedSitePosition, comparison);
}

function visibleInputs(observation: NativeObservation, rows: NativeRows, inputs: readonly NativeCommand[], includeRepeated: boolean) {
  const candidates = new Map<string, VisibleInput>(inputs.filter(command => /^ACTION[1-5]$/.test(command.action_ref))
    .map(command => [commandKey(command), { command, box: null, marker: false, repeated: false }]));
  if (!observation.available_action_refs.includes('ACTION6')) return candidates;
  const width = rows[0]!.length, height = rows.length;
  const components = geometricComponents(rows);
  const markers = repeatedInteriorMarkers(components, width, height);
  const isMarker = ({ area, bbox: [x, y] }: typeof components[number]) => area === 1 && markers.has(`${x},${y}`);
  const toCenter = ({ bbox: [left, top, right, bottom] }: typeof components[number]) =>
    Math.abs(left + right - width + 1) + Math.abs(top + bottom - height + 1);
  const parts = components.filter(component => isMarker(component) || (component.area >= 2 && component.area * 4 < width * height))
    .sort((a, b) => Number(isMarker(b)) - Number(isMarker(a))
      || (isMarker(a) && isMarker(b) ? toCenter(a) - toCenter(b) : b.area - a.area));
  const usual = new Set(parts.slice(0, clickLimit));
  const repeated = new Set(includeRepeated ? repeatedInputTargets(parts, usual, 6) : []);
  for (const part of new Set([...parts.filter(isMarker).slice(0, clickLimit), ...repeated, ...usual])) {
    const { bbox } = part;
    const [x, y] = componentCenterPoint(part);
    const command = { action_ref: 'ACTION6', data: { x, y } };
    const marker = isMarker(part);
    candidates.set(commandKey(command), { command, box: bbox, marker, repeated: repeated.has(part),
      ...(marker ? { markerDistanceToCenter: toCenter(part) } : {}),
      shape: { color: part.color, area: part.area } });
  }
  return candidates;
}

function sharedSeriesTest(shared:SeriesSource, keys:readonly string[],targets:ReadonlyMap<string,VisibleInput>,
  source:string,rows:NativeRows) {
  const {role,owner,alternative,objection}=shared;
  const graph={ [role.before]:[{action:role.actionTested,destination:role.after,evidence:role.evidence}] };
  const trial=compareSeries(keys,targets,graph,source,rows,role);
  const rival=alternative && compareSeries(keys,targets,graph,source,rows,alternative);
  if (trial && rival && trial.action===rival.action)return;
  const choice=trial??rival;
  if(choice)return {...choice,producer:owner,...(objection?{objection}:{}),
    ...(trial&&rival?{rival:rival.action}:{})};
}

// A group reader may leave the turn to an immediately available discriminating
// trial. The public input planner must independently bind the actual command.
export function hasSeriesAlternative(shared:SeriesSource,observation:NativeObservation,rows:NativeRows,
  inputs:readonly NativeCommand[]) {
  if(observation.available_action_refs.some(a=>/^ACTION[1-5]$/.test(a)))return false;
  const targets=visibleInputs(observation,rows,inputs,false);
  return !!sharedSeriesTest(shared,[...targets.keys()],targets,interfaceKey(observation),rows);
}

function explorationKey(observation: NativeObservation, rows: NativeRows, panel?: Proposal['panel']) {
  return panel ? commandPanelState(rows, panel, observation.available_action_refs) : interfaceKey(observation);
}

const panelPoint = (part: VisibleCommandPanel['buttons'][number]): NativeCommand => {
  const [x, y] = componentCenterPoint(part);
  return { action_ref: 'ACTION6', data: { x, y } };
};

function panelControlKey(command: string, control: VisibleCommandPanel['buttons'][number]) {
  // The control's mask excludes other components drawn within its bounding box.
  return `${command}:control:${JSON.stringify([control.bbox, control.color, control.mask])}`;
}

function panelTestKey(command: string, rows: NativeRows, box: NativeBox | null | undefined) {
  if (!box || !command.startsWith('ACTION6:')) return command;
  const [left, top, right, bottom] = box;
  return `${command}:${rows.slice(top, bottom + 1).map(row => row.slice(left, right + 1).join(',')).join('/')}`;
}

function comparePreviousControlTest(control: AnimatedPanelControl, rows: NativeRows) {
  const key = commandKey(control.control.command), prefix = key + ':';
  const previous = control.tested.at(-1);
  if (!previous?.startsWith(prefix)) return;
  const prior = previous.slice(prefix.length).split(/[,/]/);
  const current = panelTestKey(key, rows, control.region).slice(prefix.length).split(/[,/]/);
  const [left, top, right, bottom] = control.region, width = right - left + 1;
  if (prior.length !== current.length || prior.length !== width * (bottom - top + 1)) return;
  let count = 0, l = right, t = bottom, r = left, b = top;
  for (let index = 0; index < current.length; index++) {
    if (prior[index] === current[index]) continue;
    const x = left + index % width, y = top + Math.floor(index / width);
    l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x); b = Math.max(b, y);
    count++;
  }
  return count ? { box: [l, t, r, b] as NativeBox, count } : undefined;
}

export function createSicPublicInputExploration(fallback = false): NativeFamily<Proposal> {
  let state = initial();
  const recordRegions = regionRecorder();
  let decide: NativeProgramHandle | undefined;
  const entryReturns = new WeakMap<EntryProposal, Promise<OrderedEntry>>();
  const interruptedWalks = new WeakMap<Proposal, { ref: string; focus: NonNullable<ReturnType<typeof reviewInterruptedWalk>['focus']> }>();
  function fieldCarryForEpoch(epoch: number) {
    if (!state.fieldCarry || state.epoch === epoch) return state.fieldCarry;
    const { supportAt: _supportAt, seenFloor: _seenFloor, gateReturns: _gateReturns, releases: _releases, ...retained } = state.fieldCarry;
    return retained;
  }
  function enterEpoch(epoch: number): void {
    if (state.epoch === epoch) return;
    const fieldCarry = fieldCarryForEpoch(epoch);
    const { fallbackTransfer, compartmentTransfer, captureTransfer, displayTransfer, orderedEntryTransfer, relayTransfer, navigationTransfer, relationsTransfer, directionTransfer, catalogueTransfer, jointTransfer, panelServiceTransfer, symbolTransfer, programWitness, outletWitness, instructionTransfer } = state;
    state = { ...initial(epoch), ...(fallbackTransfer ? { fallbackTransfer } : {}),
      ...(fieldCarry ? { fieldCarry } : {}),
      ...(state.coverageTransfer?.epoch === epoch - 1 ? { coverageTransfer: state.coverageTransfer } : {}),
      ...(state.pullKnowledge ? { pullKnowledge: state.pullKnowledge } : {}),
      ...(state.exchangeTransfer ? { exchangeTransfer: state.exchangeTransfer } : {}),
      ...(state.exchangeThreat ? { exchangeThreat: state.exchangeThreat } : {}),
      ...(state.pushAccessMemory ? { pushAccessMemory: state.pushAccessMemory } : {}),
      ...(compartmentTransfer ? { compartmentTransfer } : {}), ...(captureTransfer?.proved ? { captureTransfer } : {}),
      ...(displayTransfer?.scored ? { displayTransfer } : {}), ...(orderedEntryTransfer ? { orderedEntryTransfer } : {}),
      ...(relayTransfer?.witness ? { relayTransfer } : {}), ...(navigationTransfer?.won ? { navigationTransfer } : {}),
      ...(relationsTransfer?.witness ? { relationsTransfer } : {}), ...(directionTransfer ? { directionTransfer } : {}),
      ...(catalogueTransfer?.witness ? { catalogueTransfer } : {}), ...(jointTransfer ? { jointTransfer } : {}), ...(panelServiceTransfer?.recall ? { panelServiceTransfer } : {}),
      ...(symbolTransfer?.retained ? { symbolTransfer } : {}), ...(programWitness ? { programWitness } : {}),
      ...(outletWitness ? { outletWitness } : {}), ...(instructionTransfer?.learned ? { instructionTransfer } : {}) };
  }
  function acquireCoverageTransfer(before: NativeObservation, after: NativeObservation, command: NativeCommand, rows: NativeRows) {
    if (state.epoch !== before.level_epoch || after.levels_completed <= before.levels_completed) return;
    const exchange = rememberExchangeVictory(state.exchange, state.travel, rows, command, after.observation_ref);
    if (exchange) {
      const prior = state.exchangeTransfer;
      const compatible = prior?.body === exchange.body && prior.wall === exchange.wall && prior.grid.pitch === exchange.grid.pitch
        && prior.grid.ink === exchange.grid.ink
        && prior.grid.floor === exchange.grid.floor;
      if (compatible) {
        const transmission = { ...prior.transmission, ...exchange.transmission };
        const reflections = [...prior.reflections ?? [], ...exchange.reflections ?? []].slice(-12);
        const openings = [...prior.openings ?? [], ...exchange.openings ?? []].slice(-8);
        state.exchangeTransfer = { ...exchange, ...(Object.keys(transmission).length ? { transmission } : {}),
          ...(reflections.length ? { reflections } : {}), ...(openings.length ? { openings } : {}) };
      } else state.exchangeTransfer = exchange;
    }
    const win = rememberCoverageWin(state.coverage, state.travel, rows, command, before.level_epoch, after.observation_ref);
    if (win) {
      state.coverageTransfer = win;
      if (win.motion === 'pull' && state.travel?.actor && state.coverage?.body) {
        const { grid, moves } = state.travel;
        const actorInkCount = readTravelGrid(rows, grid).cells.get(state.travel.actor)?.filter(ink => ink === grid.ink).length;
        if (actorInkCount) {
          const actuatorRef = state.pullKnowledge?.actuatorRef;
          state.pullKnowledge = { grid, moves, actorInkCount, body: state.coverage.body, ref: state.coverage.lastPull?.ref ?? win.ref,
            ...(actuatorRef ? { actuatorRef } : {}) };
        }
      }
      const memory = rememberPushAccess(state.pushAccess, state.travel, { rows, ref: before.observation_ref });
      if (memory) state.pushAccessMemory = memory;
    }
  }

  function acquireExchangeThreat(before: NativeObservation, after: NativeObservation,
    command: NativeCommand, rows: NativeRows, afterRows: NativeRows) {
    if (!state.exchangeTransfer || after.state !== 'GAME_OVER' || before.level_epoch !== after.level_epoch
      || before.levels_completed !== after.levels_completed) return;
    const threat = observeExchangeThreat(state.exchangeTransfer, rows, afterRows, command,
      [before.observation_ref, after.observation_ref]);
    if (threat) {
      enterEpoch(before.level_epoch);
      state.exchangeThreat = threat;
    }
  }

  function acquireFieldCarry(before: NativeObservation, after: NativeObservation, command: NativeCommand, rows: NativeRows, afterRows: NativeRows,
    marks?: FieldCarryPlan['marks']) {
    if (before.level_epoch !== after.level_epoch || before.state !== after.state) return;
    const prior = fieldCarryForEpoch(before.level_epoch);
    const knownMarks = marks ?? (state.epoch === before.level_epoch ? state.fieldCarryMarks : undefined);
    const next = observeFieldCarry(prior, rows, afterRows, command, after.observation_ref, before.available_action_refs, knownMarks, before.observation_ref);
    if (next && next !== state.fieldCarry) {
      enterEpoch(before.level_epoch);
      state.fieldCarry = next;
      if (marks && Object.keys(marks).length) state.fieldCarryMarks = marks;
      if (prior && next.supportRef === after.observation_ref && next.supportRef !== prior.supportRef) {
        const consumption = observeFieldConsumption(prior, rows, knownMarks);
        if (consumption) {
          state.fieldConsumption = { ...consumption, source: explorationKey(before, rows), action: commandKey(command) };
        }
      }
      if (state.fieldConsumption && !state.fieldLoss) {
        const loss = assessFieldResourceLoss(state.fieldConsumption, next, afterRows, after.available_action_refs, knownMarks);
        if (loss) state.fieldLoss = { ...loss, ref: after.observation_ref };
      }
    }
  }

  function proposeFieldCarry(observation: NativeObservation, rows: NativeRows, inputs: readonly NativeCommand[], remaining: number,
    compositionOnly = false): Proposal | null {
    const current = state.epoch === observation.level_epoch, ref = observation.observation_ref;
    const model = fieldCarryForEpoch(observation.level_epoch), marks = current ? state.fieldCarryMarks : undefined;
    const probe = !compositionOnly && current && state.fieldConsumption && model
      ? planFieldRecoveryProbe(state.fieldConsumption, model, rows, inputs, ref, remaining, marks) : undefined;
    if (!probe && !compositionOnly && current && state.fieldCarryRefuted) return null;
    const plan = probe ?? planFieldCarry(model, rows, inputs, ref, remaining,
      marks, current ? state.fieldCompositionsTested : undefined, compositionOnly);
    if (!plan) return null;
    if (current && state.fieldRefutedLoss?.source === explorationKey(observation, rows)
      && state.fieldRefutedLoss.action === commandKey(plan.steps[0]!.action)) return null;
    const target = pushAccessBox(plan.target, 3), actions = plan.steps.map(step => step.action);
    const goal = { kind: plan.bridge ? 'compose_reachable_crossing_with_support' : plan.gateProbe ? 'verify_alternative_to_lost_resource'
        : plan.composition ? 'test_reachable_object_composition' : 'compose_observed_local_carry',
      scope: ref.split(':revision:', 1)[0]!, subjects: plan.composition ? [...plan.composition.target] : [plan.target],
      parentObjective: completion, satisfactionContract: plan.bridge ? 'verify_support_motion_and_crossing' : plan.gateProbe ? 'observe_access_with_remaining_resources'
        : plan.composition ? 'observe_reachable_composition' : 'verify_coupled_directional_displacement' };
    const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence: plan.evidence };
    const id = `field-carry:${need.id}`;
    const explanations = explainFieldCarrySteps(plan, rows);
    const phases = fieldControlPhases(publicInputExplorationId, ref, plan);
    return { status: 'proposed', kind: publicInputExplorationId, actions, fieldCarryPlan: plan, ...(phases ? { phasePlan: phases } : {}),
      source: explorationKey(observation, rows), candidates: inputs.map(commandKey), needId: need.id,
      steps: plan.steps.map((step, index) => ({ action: step.action, expected_after: pushAccessBox(step.after.actor, 3),
        resolutionExplanation: explanations[index] })),
      binding: { observation_ref: ref, level_epoch: observation.level_epoch }, question: { reason: plan.label, hypothesis_refs: plan.evidence },
      route_refs: plan.evidence, compositions: [{ id, observed: false, open_question: plan.label, relations: [`contributes_to:${completion}`] }],
      sicSituationCard: { strategy: goal.kind, mode: plan.observe || plan.composition || plan.gateProbe ? 'exploration' : 'solving',
        need: plan.label, situation: plan.label, target, evidence: plan.evidence },
      sicLocalDecision: { strategy: goal.kind, objective: { id, label: plan.label, parent: completion }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: completion, purpose: plan.label,
        evidence: plan.evidence, preconditions: {}, preserve_refs: [], actions, outcome_guard: { path: ['value'], contains: id } } };
  }

  function proposeBoundExchange(observation: NativeObservation, rows: NativeRows, inputs: readonly NativeCommand[], remaining: number): Proposal | null {
    const { exchangeTransfer: roles } = state, current = state.epoch === observation.level_epoch;
    if (!roles || current && state.exchangeRefuted) return null;
    const plan = planBoundExchange(roles, rows, inputs, remaining, current ? state.exchangeBinding : undefined, state.exchangeThreat);
    if (!plan) return null;
    const ref = observation.observation_ref;
    const transmissionRefs = new Set((plan.field.transmission ?? []).flatMap(cell => {
      const witness = roles.transmission?.[plan.field.fixed[cell]!];
      return witness ? [witness] : [];
    }));
    const evidence: [string, ...string[]] = [ref, roles.exchangeRef, roles.scoreRef, ...Object.values(roles.moves).map(move => move.ref),
      ...(plan.field.threat?.evidence ?? []), ...(plan.field.mechanismRefs ?? []), ...transmissionRefs];
    const target = pushAccessBox(plan.bridgeTarget ?? plan.pressureTarget ?? plan.field.exit, roles.grid.pitch);
    const actions = plan.steps.map(step => step.action);
    const label = plan.revealControl ? 'Test the visible control to identify its hidden mechanism'
      : plan.bridgeTarget ? 'Use the observed press to turn a weight into a foothold'
      : plan.pressureTarget ? 'Place the movable weight on the matching control to hold the passage open'
      : plan.field.threat ? 'Reach the exit through exchanges whose arrivals avoid the observed threat'
      : 'Reach the exit using the verified exchange route';
    const goal = { kind: 'compose_observed_exchange_access', scope: ref.split(':revision:', 1)[0]!,
      subjects: [plan.field.exit, ...Object.keys(plan.field.marks)], parentObjective: completion,
      satisfactionContract: 'verify_each_exchange_and_door_then_reach_the_exit' };
    const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
    const id = `exchange-access:${need.id}`;
    return { status: 'proposed', kind: publicInputExplorationId, actions, boundExchangePlan: plan,
      source: explorationKey(observation, rows), candidates: inputs.map(commandKey), needId: need.id,
      steps: plan.steps.map((step, index) => ({ action: step.action, expected_after: pushAccessBox(step.after.actor, roles.grid.pitch),
        resolutionExplanation: explainBoundExchangeStep(plan, index, evidence) })),
      binding: { observation_ref: ref, level_epoch: observation.level_epoch }, question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${completion}`] }],
      sicSituationCard: { strategy: goal.kind, mode: 'solving', need: label, situation: label, target, evidence },
      sicLocalDecision: { strategy: goal.kind, objective: { id, label, parent: completion }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: completion, purpose: label,
        evidence, preconditions: {}, preserve_refs: [], actions, outcome_guard: { path: ['value'], contains: id } } };
  }

  async function acquireTransfer(before: NativeObservation, after: NativeObservation, command: NativeCommand, rows: NativeRows, afterRows: NativeRows, frames: readonly NativeRows[]) {
    if (!fallback) return;
    const services = acquirePanelService(state.panelServiceTransfer, before, after, command, rows, afterRows);
    if (services) state.panelServiceTransfer = services;
    const compartment = acquireCompartmentReturn(state.compartmentTransfer, before, after, command, rows, afterRows, frames);
    const instruction = acquireInstructionReturn(state.instructionTransfer, before, after, command, rows, afterRows);
    const outlet = after.levels_completed > before.levels_completed
      ? await acquireMarkedOutlet(state.outletWitness ?? null, before, after, command, rows, afterRows, frames) : null;
    const symbols = observeSymbolPrefix(state.symbolTransfer, before, after, command, rows, afterRows);
    const catalogue = before.available_action_refs.includes('ACTION6') && before.frame_hash !== after.frame_hash ? acquireCatalogueReturn(state.catalogueTransfer, before, after, command, rows, afterRows, frames) : undefined;
    const relations = acquireRelationReturn(state.relationsTransfer, before, after, command, rows, afterRows, frames);
    const relay = acquireRelayReturn(state.relayTransfer, before, after, command, rows, afterRows, frames);
    const navigation = acquireRevealedNavigation(state.navigationTransfer, before, after, command, rows, afterRows);
    const display = acquireDisplayReturn(state.displayTransfer, before, after, command, rows, afterRows, frames);
    const capture = await acquireCaptureReturn(state.captureTransfer, before, after, command, rows, afterRows);
    if (compartment) state.compartmentTransfer = compartment;
    if (capture) state.captureTransfer = capture;
    if (display) state.displayTransfer = display;
    if (outlet) state.outletWitness = outlet;
    if (instruction) state.instructionTransfer = instruction;
    if (symbols) state.symbolTransfer = symbols;
    if (catalogue) state.catalogueTransfer = catalogue;
    if (relations) state.relationsTransfer = relations;
    if (relay) state.relayTransfer = relay;
    if (navigation) state.navigationTransfer = navigation;
    if (before.available_action_refs.includes('ACTION6') && /^ACTION[1-4]$/.test(command.action_ref)) {
      const history = state.directionHistory ??= {};
      rememberCommandReturn(history, interfaceKey(before), interfaceKey(after), command.action_ref, after.observation_ref, 96);
    }
    if (before.available_action_refs.includes('ACTION6') && /^ACTION[1-4]$/.test(command.action_ref)
      && after.level_epoch === before.level_epoch && before.frame_hash !== after.frame_hash) {
      state.learnedDirections = { ...state.learnedDirections, [command.action_ref]: after.observation_ref };
    }
    const learned = Object.entries(state.learnedDirections ?? {});
    if (after.levels_completed > before.levels_completed && learned.length >= 3) {
      state.directionTransfer = { epoch: before.level_epoch, inputs: learned.map(([key]) => key),
        refs: [...learned.map(([, ref]) => ref), before.observation_ref, after.observation_ref] };
    }
  }
  const projectionReturns = new WeakMap<FallbackProjection, ReturnType<typeof assessFallbackProjection>>();

  function proposePushAccess(observation: NativeObservation, rows: NativeRows, inputs: readonly NativeCommand[], remaining: number): Proposal | null {
    const current = state.epoch === observation.level_epoch;
    if (current && state.pushAccess?.contradicted || state.coverageTransfer?.epoch !== observation.level_epoch - 1
      || observation.available_action_refs.length !== 4 || !observation.available_action_refs.every(input => /^ACTION[1-4]$/.test(input))) return null;
    const retained = rebindPushAccess(state.pushAccessMemory, rows, observation.available_action_refs);
    const travel = retained?.travel ?? (current ? state.travel : undefined);
    const roles = retained?.roles ?? (current ? state.pushAccess : undefined);
    const plan = choosePushAccess(roles, state.coverageTransfer, travel, rows, inputs, remaining, current ? state.pushAccessBinding : undefined);
    if (!plan || !travel || !roles) return null;
    const ref = observation.observation_ref;
    const pitch = travel.grid.pitch;
    const blocked = plan.blocked && pushAccessBox(plan.blocked.passage, pitch);
    const target = pushAccessBox(plan.goal, pitch);
    const uncovered = plan.field.marks.some(mark => !plan.start.bodies.includes(mark));
    const label = blocked
      ? 'Move a body aside from a reachable stance to preserve the only passage to the observed destination'
      : plan.plannedSupport
        ? uncovered ? 'Plan footholds, pushing stances and distinct weights for the pressure marks'
          : 'Build a foothold on the route to the observed destination'
        : uncovered
          ? 'Reach a pushing stance and hold the pressure mark to open access to the observed destination'
          : 'Reach the observed destination by combining verified walks and pushes';
    const evidence: [string, ...string[]] = [ref, ...new Set(plan.evidence.filter(item => item !== ref))];
    const goal = { kind: blocked ? 'preserve_push_passage' : plan.plannedSupport ? 'construct_observed_support' : 'reach_observed_push_destination',
      scope: ref.split(':revision:', 1)[0]!, subjects: [`visible_target:${plan.goal}`, ...(plan.blocked ? [`passage:${plan.blocked.passage}`] : [])],
      parentObjective: completion, satisfactionContract: 'observe_official_progress_after_preserving_access' };
    const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
    const id = `push-access:${need.id}`;
    const actions = plan.steps.map(step => step.command);
    return {
      status: 'proposed', kind: publicInputExplorationId, actions, pushAccessPlan: { ...plan, travel, roles },
      source: explorationKey(observation, rows), candidates: inputs.map(commandKey), needId: need.id,
      steps: plan.steps.map((step, index) => ({ action: step.command, expected_after: pushAccessBox(step.after.actor, pitch),
        resolutionExplanation: explainPushAccessStep(plan, index, evidence) })),
      binding: { observation_ref: ref, level_epoch: observation.level_epoch },
      question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${completion}`] }],
      sicSituationCard: { strategy: goal.kind, mode: 'solving', need: label, situation: label, evidence, target,
        ...(retained ? { priorLevelMechanism: 'Reuse the witnessed direction commands and compatible object roles' } : {}),
        ...(plan.plannedSupport ? { affectedSupport: pushAccessBox(plan.plannedSupport, pitch) } : {}),
        ...(blocked ? { blockedPassage: blocked, unsafePush: plan.blocked!.blockedBy.action_ref,
          unsafeStance: pushAccessBox(plan.blocked!.stance, pitch) } : {}) },
      sicLocalDecision: { strategy: goal.kind, objective: { id, label, parent: completion }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: completion, purpose: label,
        evidence, preconditions: {}, preserve_refs: [], actions, outcome_guard: { path: ['value'], contains: id } },
    };
  }

  function proposePullCircuit(observation: NativeObservation, rows: NativeRows, inputs: readonly NativeCommand[], remaining: number): Proposal | null {
    const { coverageTransfer, pullKnowledge } = state;
    const current = state.epoch === observation.level_epoch;
    if (!pullKnowledge || coverageTransfer?.epoch !== observation.level_epoch - 1 || current && state.pullCircuitRefuted) return null;
    const plan = planPullCircuit(pullKnowledge, coverageTransfer, rows, inputs, remaining, current ? state.pullCircuit : undefined);
    if (!plan) return null;
    const ref = observation.observation_ref;
    const evidence: [string, ...string[]] = [ref, ...new Set(plan.evidence)];
    const target = pushAccessBox(plan.field.goal, pullKnowledge.grid.pitch);
    const actions = plan.steps.map(step => step.action);
    const pressure = plan.field.gates.some(gate => 'pattern' in gate);
    const label = plan.route ? 'Release the matched control, position the movable pieces and trigger the press to open the exit'
      : plan.revelation ? 'Reveal the direction of the occupied gate with a guarded pull or displacement'
      : pressure ? 'Free the passages and hold the matched pressure controls to reach the exit'
      : 'Match the marked controls to the gates, then combine pulling and gate movement to reach the exit';
    const goal = { kind: plan.route ? 'compose_pull_press_relay' : pressure ? 'compose_pull_pressure_access' : 'compose_matched_pull_circuits',
      scope: ref.split(':revision:', 1)[0]!,
      subjects: [...new Set([plan.field.goal, ...plan.field.gates.flatMap(gate => [gate.at, ...gate.marks])])],
      parentObjective: completion, satisfactionContract: 'verify_each_gate_and_body_effect_then_reach_exit' };
    const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
    const id = `pull-circuit:${need.id}`;
    return { status: 'proposed', kind: publicInputExplorationId, actions, pullCircuitPlan: plan,
      source: explorationKey(observation, rows), candidates: inputs.map(commandKey), needId: need.id,
      steps: plan.steps.map((step, index) => ({ action: step.action, expected_after: pushAccessBox(step.after.actor, pullKnowledge.grid.pitch),
        resolutionExplanation: explainPullCircuitStep(plan, index, evidence) })),
      binding: { observation_ref: ref, level_epoch: observation.level_epoch }, question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${completion}`] }],
      sicSituationCard: { strategy: goal.kind, mode: 'solving', need: label, situation: label, target, evidence },
      sicLocalDecision: { strategy: goal.kind, objective: { id, label, parent: completion }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: completion, purpose: label,
        evidence, preconditions: {}, preserve_refs: [], actions, outcome_guard: { path: ['value'], contains: id } } };
  }

  function acquirePullCircuitOutcome(before: NativeObservation, after: NativeObservation, rows: NativeRows, afterRows: NativeRows) {
    const { pullKnowledge: roles, coverageTransfer: transfer } = state;
    if (!roles || transfer?.motion !== 'pull' || transfer.epoch !== before.level_epoch - 1
      || before.level_epoch !== after.level_epoch || after.state !== 'NOT_FINISHED') return;
    const retained = state.epoch === before.level_epoch ? state.pullCircuit : undefined;
    if (!retained && before.observation_ref !== transfer.ref) return;
    const prior = observePullCircuitBinding(roles, transfer, rows, retained);
    if (!prior) return;
    const current = observePullCircuitBinding(roles, transfer, afterRows, prior);
    if (!current) return;
    enterEpoch(before.level_epoch);
    if (before.observation_ref === transfer.ref) state.pullCircuitStart = prior.pose;
    state.pullCircuit = current;
    const start = state.pullCircuitStart;
    const samePose = JSON.stringify(prior.pose) === JSON.stringify(current.pose);
    if (state.pullCircuitDeadlock?.ref === before.observation_ref && samePose
      || !state.pullCircuitRecovered && start && !samePose && provesPullCircuitDeadlock(roles, start, current, after.available_action_refs)) {
      state.pullCircuitDeadlock = { ref: after.observation_ref };
    }
  }

  const family = {
    id: publicInputExplorationId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async proposeInSubquestion(_group, entry, observation, rows, inputs, remaining, execution): Promise<Proposal | null> {
      return entry === continueObservedPanelGroup
        ? family.proposeInGroup(entry, observation, rows, inputs, remaining, execution) : null;
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution): Promise<Proposal | null> {
      if (group === projectedPublicEffectsGroup) {
        const proposal = await family.propose(observation, rows, inputs, remaining, execution, true);
        return proposal?.fallbackProjection || proposal?.entryPlan || proposal?.jointPlan ? proposal : null;
      }
      if (group === continueObservedPanelGroup) {
        // A foreign family may have measured the directions and the panel effect.
        // Keep that acquired interaction ahead of independent probes only while
        // its current interface, actor and actual evidence remain bound.
        const walker = state.epoch === observation.level_epoch ? state.panelWalker : undefined;
        const panel = walker && state.panelEffects?.length ? visibleCommandPanel(rows) : null;
        if (panel && walker && state.lastPanelContext === explorationKey(observation, rows, panel)
          && panelActor(walker, rows, panel.area)) {
          const scope = observation.observation_ref.split(':epoch:')[0]!;
          const currentEvidence = (ref: string) => {
            const match = /^(.*):epoch:(\d+):revision:(\d+):frame:[0-9a-f]+$/.exec(ref);
            return !!match && match[1] === scope && Number(match[2]) === observation.level_epoch
              && Number(match[3]) <= observation.revision;
          };
          const controls = Object.values(walker.controls);
          if (controls.length >= 2 && controls.every(control => currentEvidence(control.evidence))
            && state.panelEffects!.some(effect => currentEvidence(effect.evidence)
              && panel.buttons.some(button => button.color === effect.ink && sameBox(button.bbox, effect.box)))) {
            const proposed = await family.propose(observation, rows, inputs, remaining, execution);
            if (proposed?.panelContinuation && Array.isArray(proposed.route_refs) && proposed.route_refs.length > 1
              && proposed.route_refs.every(ref => typeof ref === 'string' && currentEvidence(ref))) return proposed;
          }
        }
        return null;
      }
      if (group !== observedPressureRecoveryGroup) return family.propose(observation, rows, inputs, remaining, execution);
      const carry = proposeFieldCarry(observation, rows, inputs, remaining);
      if (carry) return carry;
      const access = proposePushAccess(observation, rows, inputs, remaining);
      if (access) return access;
      const circuit = proposePullCircuit(observation, rows, inputs, remaining);
      if (circuit) return circuit;
      const exchange = proposeBoundExchange(observation, rows, inputs, remaining);
      if (exchange) return exchange;
      if (state.epoch === observation.level_epoch && state.pressureReserve?.gate && state.pressureReserve.bridge) {
        const proposed = await family.propose(observation, rows, inputs, remaining, execution);
        if (proposed?.pressurePlan) return proposed;
      }
      return proposeFieldCarry(observation, rows, inputs, remaining, true);
    },
    async propose(observation, rows, inputs, remaining, execution?: NativeExecution, projectionOnly = false): Promise<Proposal | null> {
      const local = state.epoch === observation.level_epoch ? state : initial(observation.level_epoch);
      if (remaining < 1) return null;
      if (local.fieldRefutedLoss?.source === explorationKey(observation, rows)) {
        inputs = inputs.filter(command => commandKey(command) !== local.fieldRefutedLoss!.action);
      }
      const ref = observation.observation_ref;
      const nonPoint = inputs.filter(command => /^ACTION[1-5]$/.test(command.action_ref));
      const panel = nonPoint.length > 1 && observation.available_action_refs.includes('ACTION6') ? visibleCommandPanel(rows) : null;
      const pressure = !panel ? choosePressureReserve(local.pressureReserve, local.travel, rows, nonPoint, observation.observation_ref) : undefined;
      const pressureKey = pressure?.command.action_ref;
      const recalledJoint = state.jointTransfer?.epoch === observation.level_epoch - 1 ? state.jointTransfer.measured : undefined;
      const joint = fallback && !panel && !pressure ? chooseJointInput(local.jointInput ?? recalledJoint, rows, nonPoint, remaining, !!recalledJoint) : undefined;
      const jointKey = joint?.command.action_ref;
      const exchange = !panel && !pressure ? chooseExchange(local.exchange, local.travel, rows, remaining) : undefined;
      const exchangeKey = exchange?.command.action_ref;
      const coverage = !panel && !pressure && !exchange && local.coverage?.body ? chooseCoverage(local.coverage, local.travel, rows, remaining) : undefined;
      const coverageKey = coverage?.command.action_ref;
      const coverageFrontier = coverageKey ? { action: coverageKey, probe: coverageKey, depth: 0, first: null } : null;
      const markTrial = !panel && !pressure && !exchange && !coverage ? chooseAnnotatedMarkContact(local.travel, rows, nonPoint) : undefined;
      const markKey = markTrial?.command.action_ref;
      const canTravel = !panel && !pressure && !exchange && !coverage && !markTrial && local.experiments >= 5 && nonPoint.length >= 2;
      const contactTrial = fallback && canTravel && local.contactMemory && local.coverageTransfer && local.coverage && local.travel
        ? chooseContactExperiment(local.contactMemory, local.coverageTransfer, local.coverage, local.travel, rows) : undefined;
      const separation = canTravel && fallback && !local.coverage?.motion && observation.available_action_refs.every(input => /^ACTION[1-4]$/.test(input))
        ? chooseSeparationTrial(local.travel, rows, nonPoint, local.separationTests ?? []) : undefined;
      const travel = contactTrial ? { command: contactTrial.command, target: contactTrial.actor.split(',').map(Number) as [number, number],
        purpose: contactTrial.purpose, evidence: contactTrial.evidence, experiment: undefined } : separation
        ?? (canTravel ? chooseTravelTrial(local.travel, rows, nonPoint, observation.available_action_refs.includes('ACTION6')) : undefined);
      const fallbackProjection = fallback && (!panel || state.relayTransfer?.witness || state.programWitness || state.outletWitness || state.catalogueTransfer?.witness || state.panelServiceTransfer?.recall) && !pressure
        ? await chooseFallbackProjection(local.fallbackProjection, observation, rows, inputs, remaining, execution, state, !!panel) : undefined;
      const budget = fallbackProjection || state.orderedEntryTransfer?.epoch === observation.level_epoch - 1 || panel || travel || coverage || exchange || markTrial || pressure || joint ? remaining : Math.min(remaining, explorationLimit - local.experiments);
      if (budget < 1) return null;
      const panelBounds = panel ? { area: panel.area, panel: panel.panel } : undefined;
      const source = explorationKey(observation, rows, panelBounds);
      const stationaryClicks = (local.transitions[source] ?? []).filter(edge => edge.destination === source && edge.action.startsWith('ACTION6:'));
      const priorFocus = local.clickFocus?.ref === ref ? local.clickFocus : undefined;
      const clickFocus = fallback && !nonPoint.length && observation.available_action_refs.includes('ACTION6') && (priorFocus || stationaryClicks.length >= 3)
        ? chooseObservedClickFocus(observation, rows, priorFocus?.accent) : undefined;
      const emphasisCommand = clickFocus && { action_ref: 'ACTION6', data: { x: clickFocus.point[0], y: clickFocus.point[1] } };
      const emphasisKey = emphasisCommand && commandKey(emphasisCommand);
      const stationaryCommand = nonPoint.length === 1
        ? local.transitions[source]?.find(edge => edge.action === nonPoint[0]!.action_ref && edge.destination === source) : undefined;
      const candidates = visibleInputs(observation, rows, inputs, !!stationaryCommand && stationaryClicks.length >= 4);
      const attempted = new Set(local.transitions[source]?.map(edge => edge.action));
      const referenceSearch = fallback ? chooseReferenceSearch(local.referenceView, rows, inputs, attempted) : undefined;
      const linkedTarget = fallback && !nonPoint.length && observation.available_action_refs.includes('ACTION6')
        ? chooseLinkedTarget(local.measuredLink, rows, attempted,observation.observation_ref) : undefined;
      const panelPreparation = fallback && !panel && nonPoint.length === 1 && observation.available_action_refs.includes('ACTION6')
        ? choosePanelPreparation(rows, nonPoint[0]!) : undefined;
      const entry = fallback && !panel && !panelPreparation && nonPoint.length === 1 && observation.available_action_refs.includes('ACTION6')
        ? await chooseOrderedEntry(local.orderedEntry, observation, rows, nonPoint[0]!, remaining, execution, state.orderedEntryTransfer) : undefined;
      const slotLayout = fallback && !panel && !panelPreparation && !entry && nonPoint.length === 1 && observation.available_action_refs.includes('ACTION6')
        ? local.slotTransfer?.layout ?? measureVisibleSlotLayout(observation, rows) : undefined;
      const slotMove = slotLayout && chooseVisibleSlotMove(rows, slotLayout, nonPoint[0]!);
      const slot = slotMove ? { command: slotMove.command, label: slotTransferStrategies[slotMove.stage],
        box: slotMove.source ?? slotMove.destination ?? slotLayout!.slots[0]!, evidence: local.slotTransfer ? [local.slotTransfer.ref] : [] } : undefined;
      if (projectionOnly && !fallbackProjection && !(recalledJoint && joint) && !entry?.recurring && !local.orderedEntry?.refs.some(item => !item.includes(':epoch:' + observation.level_epoch + ':'))) return null;
      const projectedTarget = fallbackProjection ?? linkedTarget ?? referenceSearch ?? panelPreparation ?? entry ?? slot;
      const projectionKey = projectedTarget && commandKey(projectedTarget.command);
      if (projectedTarget && projectionKey && !attempted.has(projectionKey)) {
        candidates.set(projectionKey, { command: projectedTarget.command, box: projectedTarget.box, marker: false, repeated: false });
      }
      if (clickFocus && emphasisCommand && emphasisKey) {
        candidates.set(emphasisKey, { command: emphasisCommand, box: clickFocus.box, marker: false, repeated: false });
      }
      const named = [...candidates.keys()].filter(key => /^ACTION[1-5]$/.test(key));
      const panelTestKeys = new Map<string, string>();
      const panelKeys = panel?.buttons.map(part => {
        const command = panelPoint(part);
        const key = commandKey(command);
        panelTestKeys.set(key, panelControlKey(key, part));
        candidates.set(key, { command, box: part.bbox, marker: false, repeated: false });
        return key;
      }) ?? [];
      const presentEffects = panel && local.panelEffects?.filter(effect => panel.buttons.some(button =>
        button.color === effect.ink && sameBox(button.bbox, effect.box)));
      for (const effect of presentEffects || []) {
        candidates.set(commandKey(effect.command), { command: effect.command, box: effect.box, marker: false, repeated: false });
      }
      const verifiedEdit = local.collectionEdit?.[1] === ref ? local.collectionEdit : undefined;
      const trial = observation.available_action_refs.includes('ACTION6') && named.length === 1
        ? proposeCollectionTrial(rows, named.map(key => candidates.get(key)!.command), !!verifiedEdit) : null;
      const trialKey = trial && commandKey(trial.command);
      if (trial && trialKey) candidates.set(trialKey, { command: trial.command, box: trial.box, marker: false, repeated: false });
      const workspace = observation.available_action_refs.includes('ACTION6') && !nonPoint.length
        ? workspaceClickCandidate(observation, rows) : null;
      const workspaceCommand = workspace && { action_ref: 'ACTION6', data: { x: workspace.point[0], y: workspace.point[1] } };
      const workspaceKey = workspaceCommand && commandKey(workspaceCommand);
      if (workspace && workspaceCommand && workspaceKey) {
        candidates.set(workspaceKey, { command: workspaceCommand, box: workspace.box, marker: false, repeated: false });
      }
      const travelKey = travel && commandKey(travel.command);
      const travelFrontier = travelKey ? { action: travelKey, probe: travelKey, depth: 0, first: null } : null;
      if (travel && travelKey && !candidates.has(travelKey)) {
        candidates.set(travelKey, { command: travel.command, box: null, marker: false, repeated: false });
      }
      const keys = [...candidates.keys()];
      const projected = projectionKey && !attempted.has(projectionKey)
        ? { action: projectionKey, probe: projectionKey, depth: 0, first: null } : null;
      const emphasis = emphasisKey && !attempted.has(emphasisKey)
        ? { action: emphasisKey, probe: emphasisKey, depth: 0, first: null } : null;
      const testKey = (key: string) => panelTestKeys.get(key) ?? key;
      const clickedControl = local.clickedControl?.destination === source ? local.clickedControl : undefined;
      const controlledPiece = local.controlledPiece?.destination === interfaceKey(observation) ? local.controlledPiece : undefined;
      const probe = clickedControl?.remaining.find(key => candidates.has(key) && !attempted.has(key));
      const canDiversifyDirection = keys.includes('ACTION5')
        || (keys.some(key => key === 'ACTION1' || key === 'ACTION2') && keys.some(key => key === 'ACTION3' || key === 'ACTION4'));
      const lastChange = local.lastChange?.destination === source ? local.lastChange : null;
      const frame = execution?.relations;
      const refusal = frame?.mode === 'active' && frame.ref === observation.observation_ref ? frame.defer : undefined;
      const peer = frame?.mode === 'active' && frame.ref === observation.observation_ref ? frame.peer?.evaluation.selected : undefined;
      const demoted = refusal && keys.includes(refusal.action) && keys.length > 1 ? refusal : undefined;
      const deferred = demoted?.action ?? (lastChange && canDiversifyDirection ? oppositeDirection[lastChange.action] : undefined);
      const recheck = local.recheck && local.experiments < local.recheck.until ? local.recheck : null;
      const rememberedDirections = fallback && state.directionTransfer?.epoch === observation.level_epoch - 1
        && (stationaryClicks.length >= 2 || lastChange?.action.startsWith('ACTION6:'))
        ? state.directionTransfer : null;
      const directionRelook = rememberedDirections && named.length >= 3
        ? observedCommandFrontier(local.directionHistory ?? {}, interfaceKey(observation), named.filter(key => rememberedDirections.inputs.includes(key)), 1,
          () => named.filter(key => rememberedDirections.inputs.includes(key)), deferred) : null;
      const measuredControls = recheck && keys.length > named.length
        ? observedCommandFrontier(local.transitions, source, named, 1, () => named, deferred) : null;
      const preferred = trialKey && (trial?.expected === null || !local.transitions[source]?.some(edge => edge.action === trialKey))
        ? { action: trialKey, probe: trialKey, depth: 0, first: null } : null;
      const workspaceProbe = workspaceKey && !local.transitions[source]?.some(edge => edge.action === workspaceKey)
        ? { action: workspaceKey, probe: workspaceKey, depth: 0, first: null } : null;
      const pendingButton = panelKeys.find(key => !attempted.has(key) && !local.panelTests?.includes(testKey(key))
        && !local.panelTests?.includes(panelTestKey(key, rows, candidates.get(key)?.box)));
      const pendingNonPoint = pendingButton && local.lastPanelInputWasClick
        && !execution?.readDirectionalMotion?.() ? named.find(key => !attempted.has(key) && !local.panelTests?.includes(key)) : undefined;
      const variedInput = pendingNonPoint || pendingButton;
      const panelProbe = variedInput ? { action: variedInput, probe: variedInput, depth: 0, first: null } : null;
      // Recheck directions first when a click has established a different context.
      const directionalProbe = panel && local.lastPanelInputWasClick && lastChange?.action.startsWith('ACTION6:')
        ? observedCommandFrontier(local.transitions, source, named, 1, () => named, deferred) : null;
      const marker = local.panelMarker?.observation === ref ? local.panelMarker.trial : undefined;
      const actor = marker && panel && local.panelWalker && panelActor(local.panelWalker, rows, panel.area);
      const markerAction = marker && commandKey(marker.control.command);
      const comparison = actor && markerAction && sameBox(actor, marker.marker) && !attempted.has(markerAction)
        && presentEffects?.some(effect => effect.ink === marker.control.ink && commandKey(effect.command) === markerAction) ? marker : null;
      const opening = panel ? supportOpening(local, rows, panel.area) : undefined;
      const openingActor = opening && panel && local.panelWalker && panelActor(local.panelWalker, rows, panel.area);
      const sourceAccessible = opening && openingActor && panel && local.panelWalker
        && (sameBox(openingActor, opening.source.marker)
          || canReachPanelMarker(local.panelWalker, rows, panel.area, nonPoint, opening.source.marker, budget - 1));
      const openingDestination = opening ? (sourceAccessible ? opening.peer : opening.source.marker) : undefined;
      const transport = !opening && !comparison && panel ? explorePanelTransport(local, panel, rows, nonPoint, budget) : undefined;
      const newControl = transport || opening ? undefined : local.revealedPanelControl?.observation === ref ? local.revealedPanelControl
        : local.revealedPanelControls?.find(item => !attempted.has(commandKey(item.command)) && panel?.buttons.some(button =>
          sameBox(button.bbox, item.box) && button.color === item.ink));
      const retestedControl = !transport && !opening && !newControl && panel && Object.values(local.animatedPanelControls ?? {}).find(item => {
        const key = commandKey(item.control.command);
        return !item.changedAtDock && panelKeys.includes(key) && !attempted.has(key) && panel.buttons.some(button => sameBox(button.bbox, item.control.box))
          && !item.tested.includes(panelTestKey(key, rows, item.region));
      });
      const reveal = newControl || retestedControl && retestedControl.control;
      const revealKey = reveal && commandKey(reveal.command);
      const revealedControl = revealKey && panelKeys.includes(revealKey) && !attempted.has(revealKey) ? reveal : undefined;
      const alignment = !opening && !transport && !revealedControl && !comparison && panel ? alignPanelMechanism(local, panel, rows, nonPoint, attempted, budget) : undefined;
      const mechanism = alignment ?? transport;
      const mechanismMove = alignment && !alignment.route && alignment.motion.delta
        ? { motion: alignment.motion, trial: alignment.trial, toolFrom: alignment.mechanism.region,
          toolTo: shiftedPanelBox(alignment.mechanism.region, alignment.motion.delta) } : undefined;
      const transportMove = transport && !transport.route ? { tool: transport.motion.tool,
        ...((transport.bridge?.first.to ?? transport.first?.destination)
          ? { expected: (transport.bridge?.first.to ?? transport.first?.destination)! } : {}) } : undefined;
      const phaseCache = new Map<NativeBox, TerrainProjection | null>();
      const phaseFor = (marker: NativeBox) => {
        if (!panel || !local.panelWalker || !local.panelPrograms?.length) return null;
        if (phaseCache.has(marker)) return phaseCache.get(marker)!;
        const projections = Object.values(local.panelTerrain ?? {}).flatMap(model => {
          const key = commandKey(model.command);
          if (!presentEffects || !presentEffects.some(effect => commandKey(effect.command) === key)) return [];
          const approach = projectPanelTerrain(local.panelWalker!, rows, panel.area, nonPoint, model, marker, budget - 1);
          if (!approach || approach.change && attempted.has(commandKey(approach.change.command))) return [];
          return [approach];
        });
        const chosen = projections.sort((left, right) => left.distance - right.distance)[0] ?? null;
        phaseCache.set(marker, chosen);
        return chosen;
      };
      const composed = !opening && !mechanism && !revealedControl && !comparison && panel && local.panelPrograms?.length && presentEffects
        ? phasedMarker(local, presentEffects, rows, panel.area, phaseFor) : undefined;
      const verifyTransport = Object.values(local.animatedPanelControls ?? {}).some(control => control.held && !control.transport);
      const uncover = opening && !comparison && panel ? uncoverPanelSource(local, rows, panel.area, nonPoint, budget) : null;
      const contact = mechanism?.route ?? uncover ?? (!opening && !mechanism && !composed && !revealedControl && !comparison && panel && local.panelWalker && local.panelArrival
        ? projectPanelContact(local.panelWalker, rows, panel.area, panel.fieldInk, nonPoint,
          local.testedPanelContacts ?? [], budget, verifyTransport, true)
        : null);
      const portalEffects = presentEffects && presentEffects.filter(effect => !local.panelPrograms?.some(program =>
        commandKey(program.selector.command) === commandKey(effect.command)));
      const directMarkerRoute = !mechanism && !revealedControl && !comparison && !contact && panel && local.panelWalker && portalEffects?.length
        ? projectPanelMarker(local.panelWalker, rows, panel.area, nonPoint, portalEffects,
          local.testedPanelMarkers ?? [], budget, local.panelSources, openingDestination)
        : null;
      const markerRoute = directMarkerRoute ?? (composed?.path.route.length ? { target: composed.target,
        route: composed.path.route, evidence: composed.path.evidence } : null);
      const programme = !mechanism && !contact && !revealedControl && !comparison && panel && local.panelWalker && presentEffects?.length
        ? selectMarkerProgram(local, presentEffects, rows, panel.area, attempted, nonPoint, budget, phaseFor, opening?.peer) : undefined;
      const boundGoal = markerRoute?.target ?? composed?.target;
      const programming = programme && (!boundGoal || boundGoal.peer
        && gap(boundGoal.marker, boundGoal.peer) > programme.distance) ? programme : undefined;
      const approach = programming ? null : markerRoute;
      const walk = contact ?? approach;
      const terrainStep = !walk && !programming ? composed?.path.change : undefined;
      const unmeasured = !mechanism && !walk && !revealedControl && !comparison && !programming && !terrainStep && local.panelArrival
        ? named.find(key => /^ACTION[1-4]$/.test(key) && !local.panelWalker?.controls[key] && !attempted.has(key)) : undefined;
      const terrain = !mechanism && !walk && !revealedControl && !comparison && !terrainStep && !unmeasured && local.panelArrival && presentEffects
        ? presentEffects.find(effect => effect.affected && !attempted.has(commandKey(effect.command))
          && !local.animatedPanelControls?.[commandKey(effect.command)]?.held
          && !local.panelPrograms?.some(program => commandKey(program.selector.command) === commandKey(effect.command))
          && !local.testedPanelTerrain?.includes(terrainTestKey(rows, effect))) : undefined;
      const contextualCommand = revealedControl ? revealKey : comparison ? markerAction
        : walk ? commandKey(walk.route[0]!.command) : mechanism ? commandKey(mechanism.motion.footing.command)
          : programming ? commandKey(programming.program.selector.command)
          : terrainStep ? commandKey(terrainStep.command) : unmeasured ?? (terrain ? commandKey(terrain.command) : null);
      const outline = local.landingOutline?.frame === observation.frame_hash ? local.landingOutline : undefined;
      const testOutline = outline && !contextualCommand && !probe && !projected
        && named.find(key => !/^ACTION[1-4]$/.test(key) && !attempted.has(key));
      const outlineProbe = testOutline ? { action: testOutline, probe: testOutline, depth: 0, first: null } : null;
      const reflection = local.reflectiveSelection?.frame === observation.frame_hash ? local.reflectiveSelection : undefined;
      let peerProbe: { choice: LandingPeer; action: string; evidence: string } | undefined;
      if (reflection && !local.reflectiveRoster && !contextualCommand && !probe && !projected
        && observation.available_action_refs.includes('ACTION6')) {
        const floor = proposeFrameRoles(rows, observation.palette ?? [], inferFrameRoleGrid(rows))?.floor?.color;
        for (const choice of floor === undefined ? [] : landingPeers(rows, reflection.outline, floor)) {
          const [left, top, right, bottom] = choice.candidate;
          const command = { action_ref: 'ACTION6', data: { x: Math.floor((left + right) / 2), y: Math.floor((top + bottom) / 2) } };
          const action = commandKey(command);
          if (attempted.has(action)) continue;
          candidates.set(action, { command, box: choice.candidate, marker: false, repeated: false });
          peerProbe = { choice, action, evidence: reflection.evidence };
          break;
        }
      }
      const peerFrontier = peerProbe ? { action: peerProbe.action, probe: peerProbe.action, depth: 0, first: null } : null;
      const memory=execution?.readFunctionalMemory?.();
      const foreign=memory?.series;
      let inputChoice: ObservedCommandChoice | undefined;
      let inputTrial: InputTrial | undefined;
      const frontier = projectionOnly
        ? projected ?? (recalledJoint && jointKey ? { action: jointKey, probe: jointKey, depth: 0, first: null } : null)
        : outlineProbe ?? peerFrontier ?? (contextualCommand ? { action: contextualCommand, probe: contextualCommand, depth: walk?.route.length ?? 0, first: null }
        : probe ? { action: probe, probe, depth: 0, first: null }
        : (fallbackProjection ? projected : null) ?? measuredControls ?? preferred ?? projected ?? directionRelook ?? emphasis ?? workspaceProbe ?? (pressureKey ? { action: pressureKey, probe: pressureKey, depth: 0, first: null } : null)
          ?? (jointKey ? { action: jointKey, probe: jointKey, depth: 0, first: null } : null)
          ?? (exchangeKey ? { action: exchangeKey, probe: exchangeKey, depth: 0, first: null } : null)
          ?? coverageFrontier
          ?? (markKey ? { action: markKey, probe: markKey, depth: 0, first: null } : null)
          ?? travelFrontier
          ?? panelProbe ?? directionalProbe
          ?? observedCommandFrontier(local.transitions, source, keys, budget,
          board => board === source ? keys : local.options[board] ?? [], deferred, choice => { inputChoice = choice; },
          !panel && source === interfaceKey(observation)
            ? tied => rankInputTrials(tied, peer?.edit.action, [
                () => compareSeries(tied, candidates, local.transitions, source, rows, local.seriesEffect),
                () => foreign && foreign.owner!==publicInputExplorationId ? sharedSeriesTest(foreign,tied,candidates,source,rows) : undefined,
                () => compareProbeClasses(tied, candidates, local.transitions, source, lastChange),
                () => compareControls(memory?.controls, publicInputExplorationId, rows, tied, candidates),
                actual => compareVisibleRole(memory?.role, tied, candidates, actual ? execution?.recordRelationRead : undefined, observation.observation_ref),
              ], execution?.relations ? evidence => {
                inputTrial = { at: observation.observation_ref, ...evidence };
                execution.recordRelationRead?.(evidence.rules,evidence.action);
              } : undefined)
            : undefined, peer?.edit.action));
      const offer = frontier && candidates.get(frontier.action);
      if (!offer) return null;
      const selectedOutline = frontier === outlineProbe ? outline : undefined;
      const selectedPeer = frontier === peerFrontier ? peerProbe : undefined;
      const contextProbe = panel && contextualCommand === frontier.action && (unmeasured || (!programming && terrain?.affected))
        ? { terrain: terrain?.affected, actor: local.panelWalker && panelActor(local.panelWalker, rows, panel.area) } : undefined;
      const support = selectedOutline && local.reflectedSupport
        && sameBox(selectedOutline.outline.landing, local.reflectedSupport.site) ? local.reflectedSupport : undefined;
      const collectionTrial = frontier === preferred ? trial : null;
      const workspaceTrial = frontier === workspaceProbe ? workspace : null;
      const panelTest = frontier === panelProbe;
      const verifiedContextChange = !contextualCommand && recheck && !probe && !collectionTrial && !workspaceTrial && named.includes(frontier.action)
        ? recheck.evidence : null;
      const repeatedTarget = frontier.depth === 0 && offer.repeated;
      const selectedFallback = frontier === projected ? fallbackProjection : undefined;
      const recalledDirection = frontier === directionRelook ? rememberedDirections : null;
      const selectedEntry = entry && frontier === projected && projectedTarget === entry ? entry : undefined;
      const selectedFocus = frontier === emphasis ? clickFocus : undefined;
      const selectedProjection = frontier === projected ? projectedTarget : undefined;
      const selectedJoint = frontier.action === jointKey ? joint : undefined;
      const selectedPressure = frontier.action === pressureKey ? pressure : undefined;
      const selectedExchange = frontier.action === exchangeKey ? exchange : undefined;
      const selectedMark = frontier.action === markKey ? markTrial : undefined;
      const visibleCellBox = (cell: string): NativeBox => {
        const [x, y] = cell.split(',').map(Number) as [number, number], radius = local.travel!.grid.pitch - 1;
        return [x, y, x + radius, y + radius];
      };
      const selectedCoverage = frontier.action === coverageKey ? coverage : undefined;
      const selectedExperiment = frontier === travelFrontier ? contactTrial : undefined;
      const selectedSeparation = frontier === travelFrontier ? separation : undefined;
      const travelEvidence = !selectedCoverage && travel && frontier.action === travelKey
        && (!(contactTrial || separation) || frontier === travelFrontier) ? travel.evidence : [];
      const travelTarget: NativeBox | undefined = travel && local.travel && travelEvidence.length
        ? [travel.target[0], travel.target[1], travel.target[0] + local.travel.grid.pitch - 1,
          travel.target[1] + local.travel.grid.pitch - 1] : undefined;
      const changedByClick = lastChange?.action.startsWith('ACTION6:') ? lastChange : null;
      // A panel key can omit the rest of the board. Only a full-frame
      // self-loop documents a click that left the whole arrangement intact.
      const stationaryClickRefs = recalledDirection && !panelBounds && !changedByClick
        ? stationaryClicks.slice(-2).map(edge => edge.evidence) : [];
      const priorDirectionEvidence = recalledDirection?.refs[recalledDirection.inputs.indexOf(frontier.action)];
      const proof: [string, ...string[]] = [ref, ...(peer && inputChoice?.relationChoice ? [peer.trial.fact.before] : []), ...(demoted && inputChoice ? [demoted.before] : []), ...(inputChoice?.discrimination
          ? [inputChoice.discrimination.ref, inputChoice.discrimination.evidence,
             ...('shift' in inputChoice.discrimination ? [inputChoice.discrimination.shift.before, inputChoice.discrimination.shift.after] : [])].filter(item=>item!==ref) : []),
        ...(selectedOutline ? [selectedOutline.evidence] : []), ...(frontier.first ? [frontier.first.evidence] : []),
        ...(support ? [support.mechanism.evidence] : []),
        ...(selectedPeer ? [selectedPeer.evidence] : []),
        ...(recalledDirection && changedByClick ? [changedByClick.evidence] : []),
        ...(recalledDirection?.refs ?? []).filter(item => item !== ref),
        ...stationaryClickRefs.filter(item => item !== ref),
        ...(selectedJoint?.evidence ?? []).filter(item => item !== ref),
        ...(selectedProjection?.evidence ?? []).filter(item => item !== ref),
        ...(selectedFocus ? stationaryClicks.map(edge => edge.evidence).filter(item => item !== ref) : []),
        ...(selectedPressure?.evidence ?? []).filter(item => item !== ref),
        ...(selectedMark?.evidence ?? []).filter(item => item !== ref),
        ...(selectedExchange?.evidence ?? []).filter(item => item !== ref),
        ...(selectedCoverage?.evidence ?? []).filter(item => item !== ref),
        ...travelEvidence.filter(item => item !== ref),
        ...(repeatedTarget && stationaryCommand ? [stationaryCommand.evidence, ...stationaryClicks.slice(-4).map(edge => edge.evidence)] : []),
        ...(clickedControl && probe ? [clickedControl.evidence] : []),
        ...(collectionTrial && verifiedEdit ? [verifiedEdit[0]] : []),
        ...(controlledPiece ? controlledPiece.evidence.filter(item => item !== ref) : []),
        ...(deferred && lastChange ? [lastChange.evidence] : []), ...(verifiedContextChange ?? []),
        ...(approach ? [approach.target.control.evidence, ...approach.evidence] : []), ...(comparison ? [comparison.control.evidence] : []),
        ...(contact ? [local.panelArrival!, ...contact.evidence] : []),
        ...(revealedControl ? [revealedControl.before, revealedControl.observation] : []),
        ...(retestedControl ? [retestedControl.evidence] : []), ...(terrain && !programming ? [terrain.evidence] : []),
        ...(approach?.target.link ? [approach.target.link] : []), ...(comparison?.link ? [comparison.link] : []),
        ...(programming ? [programming.program.evidence, programming.program.source.evidence] : []),
        ...(terrainStep && composed ? [...composed.path.evidence, composed.target.link!] : []),
        ...(mechanism ? [mechanism.motion.evidence, mechanism.mechanism.evidence] : []),
        ...(transport ? [transport.mechanism.transport!, ...(transport.first ? [transport.first.evidence] : [])] : []),
        ...(transport?.bridge ? [transport.bridge.goal.evidence] : []),
        ...(opening ? [opening.mechanism.transport!, opening.source.evidence] : []),
        ...(unmeasured ? [local.panelArrival!] : [])];
      const { selected, entries } = resolveStrategyGraph({ graph, mode: 'active', facts: {
        emphasizedControl: { value: !!selectedFocus, evidence: proof },
        pressureReserveRoute: { value: !!selectedPressure, evidence: proof },
        exchangeRoute: { value: !!selectedExchange, evidence: proof },
        markedContactRoute: { value: !!selectedMark, evidence: proof },
        placementRoute: { value: !!selectedCoverage?.pullRoute, evidence: proof },
        clickedControl: { value: !!probe, evidence: proof },
        changedControlContext: { value: !!measuredControls, evidence: proof },
        markedEdit: { value: !!collectionTrial?.expected, evidence: proof },
        verifiedEdit: { value: collectionTrial?.expected === null, evidence: proof },
        workspaceTarget: { value: !!workspaceTrial, evidence: proof },
        repeatedMarker: { value: frontier.depth === 0 && offer.marker, evidence: proof },
        repeatedTarget: { value: repeatedTarget, evidence: proof },
        untestedHere: { value: frontier.depth === 0, evidence: proof },
        observedRoute: { value: frontier.depth > 0, evidence: proof },
      }, planners: { test_emphasized_control: () => offer, plan_pressure_reserve: () => offer, plan_observed_exchange: () => offer, plan_observed_placement: () => offer,
        test_mark_contact: () => offer, P05: () => offer,
        recheck_controls_after_change: () => offer, test_marked_edit: () => offer,
        test_edited_collection: () => offer, test_workspace_target: () => offer, test_repeated_marker: () => offer, test_repeated_target: () => offer,
        compare_public_input: () => offer, revisit_input_frontier: () => offer } });
      if (!selected) return null;
      const { command, box } = selected.plan;
      const mode = selectedFallback?.evidence.length ? execution?.reasoningMode ?? 'solving'
        : selectedExchange?.goal === 'test_transport' || selectedPressure?.goal === 'verify_gate_release' ? 'exploration'
        : selectedPressure || selectedJoint || selectedExchange || selectedCoverage?.pullRoute ? 'solving'
        : verifiedContextChange ? execution?.reasoningMode ?? 'exploration' : 'exploration';
      const routeSupported = !!selectedFallback?.evidence.length || !!frontier.first || !!walk || !!transport?.first;
      const facts = { eligibleProbe: !routeSupported, routeSupported, knownInteraction: false, mode };
      const decision = selectedFallback || verifiedContextChange || contextualCommand
        ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : undefined;
      if ((selectedFallback || verifiedContextChange || contextualCommand) && decision?.result !== (routeSupported ? 'P07' : 'P05')) return null;
      const strategy = decision ? (routeSupported ? 'P07' : 'P05') : selected.id;
      const exchangeLabel = selectedExchange && {
        test_transport: 'Place a piece on the barrier and test what the control does to it',
        hold_control: 'Use an exchange to leave a piece holding the visible control',
        reach_exit: 'Reach the visible exit using the measured position exchange',
      }[selectedExchange.goal];
      const pressureLabel = selectedPressure && {
        reserve_weight: 'Keep a movable weight on the control that holds the exit open',
        build_crossing: 'Use the other movable piece to create the observed crossing',
        cross_to_exit: 'Cross on the observed support and keep the exit control covered',
        verify_gate_release: 'Leave the control briefly to check whether the gate needs a sustained weight',
      }[selectedPressure.goal];
      const markLabel = selectedMark ? 'Reach an untested marked cell and observe what changes on contact' : undefined;
      const label = selectedOutline ? 'Test the newly visible landing outline' : selectedPeer ? 'Test whether another piece can prepare a longer transfer'
        : recalledDirection ? changedByClick ? 'Retest a measured direction on the changed board' : 'Retest a measured direction after clicks leave the board unchanged'
          : selectedFocus ? 'Test the single outlined control and see where the emphasis moves'
        : selectedJoint ? 'Bring the pieces together using their measured joint movements'
          : selectedProjection ? 'label' in selectedProjection ? selectedProjection.label : 'intent' in selectedProjection
            ? selectedProjection.intent === 'place' ? 'Place the active piece using the measured midpoint'
              : selectedProjection.intent === 'switch' ? 'Switch which linked piece can move' : 'Test whether moving the marker moves the linked piece'
            : selectedProjection.kind === 'match' ? 'Test the unique region that matches the sample' : 'Continue moving the view while the sample stays fixed'
          : pressureLabel ?? markLabel ?? exchangeLabel ?? (selectedCoverage ? selectedCoverage.verifyBarrier
        ? 'Verify a barrier that could make simultaneous coverage impossible'
        : selectedCoverage.covered ? 'Check access to the exit while the observed marks stay covered'
          : `Cover the visible marks simultaneously using the measured ${selectedCoverage.motion} effect`
        : travelEvidence.length && travel ? {
        approach: 'Use a measured direction to approach a visible landing and test its role',
        approach_object: 'Reach a position from which moving away can test whether an object follows',
        separate_object: 'Move away and check whether the adjacent object fills the vacated position',
        revisit_exit: 'Test access to the destination that gave progress after placement',
        test_surface: 'Test the effect of entering a new marked surface',
        couple_effect: 'Operate the observed control with a movable object at the responding site',
        repeat_transport: 'Repeat the observed remote transport while another object occupies its landing',
        place_object: 'Test whether leaving an object on a marked surface changes access',
        contact: 'Explore a reachable contact using the movement measured so far',
        switch: 'Test a command from a surface it changed in an earlier return',
        select: 'Test whether a second visible piece can reach a different landing',
      }[travel.purpose] : uncover ? 'Step onto measured ground to uncover the source pattern before selecting a new destination'
        : transport?.bridge ? (transport.route
          ? 'Reach the footing for the next move toward the projected bridge placement'
          : 'Check the next tool move toward the placement that opens access from the matched landing')
        : transport ? (transport.route ? 'Reach the footing that activates a command for the attached support'
        : transport.first ? 'Return to an observed position of the attached support to test another move'
          : 'Test a measured tool command from this position of the attached support')
        : alignment ? (mechanismMove ? 'Use the measured movement that brings the tool closer to the support'
        : 'Return to the footing that enabled the measured movement')
        : contact ? 'Explore the new landing and test contact with an object at the edge of the known floor'
        : revealedControl ? (retestedControl ? 'Retest the command after the animated piece changes' : 'Test the panel command that appeared after contact')
        : programming ? 'Test a selector that gave the source marker the same pattern as a new destination'
        : terrainStep ? 'Advance the measured terrain phase to open the next section of the route'
        : unmeasured ? 'Measure an available direction at the new landing before changing the terrain'
        : terrain ? 'Test the terrain control from a newly observed configuration'
        : approach ? 'Follow the measured terrain to test a panel control from a matching marker'
        : comparison ? 'Test the same panel control while the moving piece covers the matching marker'
        : decision
        ? (routeSupported ? publicInputStrategies.P07 : 'Recheck an available control after the visible interface changes')
        : panelTest && command.action_ref === 'ACTION6' ? 'Test a distinct control on the visible panel'
          : panelTest ? 'Compare a non-point command with the tested panel controls' : publicInputStrategies[selected.id]);
      const goal = { kind: selectedOutline ? 'test_visible_landing_outline' : selectedPeer ? 'check_control_of_reflection_partner'
        : selectedFallback ? selectedFallback.objective : selectedPressure ? selectedPressure.goal : selectedExchange ? selectedExchange.goal
        : selectedExperiment ? selectedExperiment.purpose : selectedSeparation ? selectedSeparation.purpose
        : selectedMark ? 'test_marked_contact' : selectedCoverage ? selectedCoverage.covered ? 'reach_observed_exit' : 'cover_repeated_marks'
        : opening ? 'reach_projected_region' : 'learn_public_command_effect', scope: ref.split(':revision:', 1)[0]!,
        subjects: selectedOutline ? [`visible_outline:${selectedOutline.outline.landing.join(',')}`]
          : selectedPeer ? [`visible_cell:${selectedPeer.choice.candidate.join(',')}`] : selectedFallback ? [`visible_target:${selectedFallback.goal.join(',')}`] : selectedPressure ? [`visible_cell:${selectedPressure.target}`] : selectedExchange ? selectedExchange.subjects.map(cell => `visible_cell:${cell}`)
          : selectedExperiment ? [`experiment:${selectedExperiment.experiment}`]
          : selectedSeparation ? [`visible_cell:${selectedSeparation.target.join(',')}`]
          : selectedMark ? [`visible_marker:${selectedMark.target}`]
            : selectedCoverage ? (selectedCoverage.covered ? [selectedCoverage.exit] : selectedCoverage.marks).map(cell => `visible_marker:${cell}`)
          : opening ? [`visible_marker:${opening.peer.join(',')}`] : ['current_public_interface'],
        parentObjective: completion,
        satisfactionContract: selectedFallback ? 'observe_official_progress_after_verified_steps' : selectedPressure ? selectedPressure.goal === 'cross_to_exit' ? 'observe_official_progress' : 'observe_projected_pressure_return'
          : selectedExchange ? selectedExchange.goal === 'reach_exit' ? 'observe_official_progress' : 'observe_transport_return'
          : selectedMark ? 'observe_mark_contact'
            : selectedCoverage ? selectedCoverage.covered ? 'observe_official_progress' : 'observe_simultaneous_superposition'
          : opening ? 'observe_arrival_at_projected_marker' : 'observe_public_return_to_available_input' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence: proof };
      const series=!walk && frontier===travelFrontier && travel && 'approach' in travel && Array.isArray(travel.approach)
        ? bindWalkingSeries(travel.approach,rows,remaining):undefined;
      const walkingMark = series && travel && 'purpose' in travel && travel.purpose === 'approach' ? travel.target : undefined;
      const pushSeries = !walk && !series && frontier === coverageFrontier ? coverage?.pushSeries : undefined;
      const pullSeries = !walk && !series && frontier === coverageFrontier ? coverage?.pullSeries : undefined;
      const contactSeries = !walk && !series && !pushSeries && !pullSeries && selectedExperiment && local.travel && local.contactMemory && local.coverage
        ? bindContactPullSeries(selectedExperiment, local.travel, local.contactMemory, local.coverage, rows, remaining) : undefined;
      const exchangeSeries = !walk && !series && !pushSeries && !pullSeries && !contactSeries ? selectedExchange?.series : undefined;
      const exchangePlan = selectedExchange && {
        command: selectedExchange.command, goal: selectedExchange.goal, focus: selectedExchange.focus, subjects: selectedExchange.subjects,
        ...(selectedExchange.partner ? { partner: selectedExchange.partner } : {}), prediction: selectedExchange.prediction, evidence: selectedExchange.evidence,
        route: selectedExchange.route,
      };
      const exchangeExplanation = exchangePlan && local.travel ? explainExchangeTrialStep(exchangePlan, local.travel.grid, proof) : undefined;
      const walkTarget = approach?.target.marker ?? contact?.target.box;
      const walkPurpose = walkTarget && (uncover ? `The piece covers a source pattern. Move on the measured route to ${panelPosition(walkTarget)} so SIC can read the uncovered pattern.`
        : transport?.bridge ? `The footing at ${panelPosition(walkTarget)} gives access to a control for placing the attached support. Reaching it prepares the next move toward the crossing.`
          : mechanism ? `This route leads to the known footing at ${panelPosition(walkTarget)} where the control can affect the nearby mechanism.`
            : approach ? approach.target.link && approach.target.peer
              ? `The marker at ${panelPosition(walkTarget)} repeats the pattern from the earlier panel test linked to ${panelPosition(approach.target.peer)}. The measured walk puts the piece over this marker so SIC can test for the same passage.`
              : `The marker at ${panelPosition(walkTarget)} has an alternating pattern that includes the panel control’s color. That match suggests a connection to test once the measured walk puts the piece over the marker.`
              : `The object at ${panelPosition(walkTarget)} sits at the edge of the measured floor. Reaching it lets SIC test whether contact changes access.`);
      const travelExplanation = frontier === travelFrontier && travel && 'explanation' in travel ? travel.explanation : undefined;
      const revisedWalk = travelExplanation && walkingRevision(local.lastWalkInterruption, ref);
      const steps = series ? series.map((step, index) => {
        const landing: NativePoint = [step.to[0], step.to[1]];
        const reachesMark = walkingMark && walkingMark[0] === landing[0] && walkingMark[1] === landing[1];
        return { action: step.command, expected_after: step.to, ...(travelExplanation && local.travel ? {
          resolutionExplanation: { why: travelExplanation.why,
            choice: markApproach(travelExplanation.choice, local.travel.grid, step, walkingMark, index) ?? travelExplanation.choice,
            expected: `Check whether the piece reaches ${travelSquare(local.travel.grid, landing)}. ${reachesMark
              ? 'If contact changes the board, check whether it opens access or advances the level.'
              : 'The walk assumes that the rest of the board stays the same.'}`,
            evidence: proof, ...(index === 0 && revisedWalk ? { revision: revisedWalk } : {}), ...(reachesMark ? {
              boardFocus: [{ label: 'Controlled piece', box: step.from }, { label: 'Marked destination', box: step.to }],
            } : {}) },
        } : {}) };
      })
        : walk ? walk.route.map((step, index) => ({ action: step.command, expected_after: step.to, ...(walkPurpose ? {
          resolutionExplanation: { why: `${walkPurpose} This is step ${index + 1} of ${walk.route.length} on the measured approach.`,
            expected: `Check the piece at ${panelPosition(step.to)} and watch for any change to the visible controls.`, evidence: proof },
        } : {}) }))
        : exchangeSeries ? exchangeSeries.steps.map((step, index) => ({ action: { action_ref: step.command, data: {} }, expected_after: visibleCellBox(step.pose.actor),
          resolutionExplanation: explainExchangeSeriesStep(exchangeSeries, index, proof, exchangePlan) }))
        : (pushSeries ?? pullSeries?.steps ?? contactSeries?.steps)?.map((step, index) => ({
          action: step.command, expected_after: visibleCellBox(step.after.actor),
          ...((pushSeries || pullSeries) && selectedCoverage && local.travel ? {
            resolutionExplanation: explainCoverageMovementStep((pushSeries ?? pullSeries!.steps), selectedCoverage.motion, index,
              selectedCoverage.marks, local.travel.grid, proof),
          } : {}),
        }));
      const id = `public-input:${need.id}`, actions = steps?.map(step => step.action) ?? [command];
      const inputExplanation = inputChoice && !inputChoice.relationChoice &&
        (selected.id === 'compare_public_input' || selected.id === 'revisit_input_frontier')
        ? explainInputChoice(inputChoice, frontier.depth, lastChange, candidates, observation.palette ?? []) : undefined;
      const previousDirection = inputExplanation && frontier.depth === 0 && command.action_ref === inputChoice?.probe
        ? execution?.readPriorDirectionalScene?.((_rows, before) =>
          before.level_epoch === observation.level_epoch && before.frame_hash === observation.frame_hash
          && before.available_action_refs.length === observation.available_action_refs.length
          && before.available_action_refs.every(ref => observation.available_action_refs.includes(ref)) ? true : null)
        : null;
      const repeatedDirection = previousDirection?.command === command.action_ref ? addressedCommandLabel(command.action_ref) : undefined;
      const priorFamily = previousDirection?.family;
      const comparisonScope = priorFamily && priorFamily !== publicInputExplorationId
        ? 'That command came from a separate control test. SIC ranks inputs using this comparison’s own test record.'
        : '';
      const frontierTest = inputChoice && frontier.depth > 0 && frontier.first?.destination
        ? addressedCommandLabel(inputChoice.probe) : undefined;
      const comparisonExplanation = inputExplanation && frontierTest && frontier.first ? {
        ...inputExplanation,
        expected: panelBounds
          ? 'Match the playing area, panel and available commands from the earlier return of this command.'
          : 'Match the board and available commands from the earlier return of this command.',
        primaryEvidence: frontier.first.evidence,
      } : inputExplanation && repeatedDirection && previousDirection ? {
        ...inputExplanation,
        purpose: `Repeat ${repeatedDirection} on the same visible board`,
        why: [
          `The preceding ${repeatedDirection} returned to the same visible board with the same commands.`,
          comparisonScope,
          inputExplanation.why,
        ].filter(Boolean).join(' '),
        primaryEvidence: previousDirection.afterRef,
      } : inputExplanation;
      const repeatedProbe = box && (selected.id === 'test_repeated_marker' ? { target: box, kind: 'marker' as const }
        : selected.id === 'test_repeated_target' ? { target: box, kind: 'rectangle' as const } : undefined);
      const matchingClickSites = repeatedProbe ? repeatedClickSites(repeatedProbe, rows) : [];
      // These are the receipts that opened this group in this state. They
      // need not be the four commands immediately preceding the click.
      // Only a witnessed arrival from another board establishes a revisit.
      // A stationary click may have intervened since then. The command graph
      // retains the first receipt of each edge, never a synthetic action ID.
      const rectangle = repeatedProbe?.kind === 'rectangle' && !panel && stationaryCommand && matchingClickSites.length
        ? { source, key: stationaryCommand, clicks: stationaryClicks.slice(-4), peers: matchingClickSites,
          inks: matchingClickSites.map(([x,y]) => rows[y]![x]!),
          arrival: Object.entries(local.transitions).flatMap(([from, edges]) => from === source ? []
            : edges.filter(e => e.destination === source).map(e => ({ ...e, from })))
            .find(edge => edge.evidence === ref || stationaryClicks.some(c => c.evidence === ref)
              && consecutiveReceipts(edge.evidence, ref)) } : undefined;
      if (rectangle?.arrival && !proof.includes(rectangle.arrival.evidence)) proof.push(rectangle.arrival.evidence);
      const comparisonChoice = inputChoice && (selected.id === 'compare_public_input' || selected.id === 'revisit_input_frontier' || selected.id === 'test_repeated_marker' || selected.id === 'test_repeated_target')
        ? inputChoiceRationale(inputChoice, frontier.depth, lastChange, candidates, proof, rectangle ?? 'current', observation.palette, rows) : undefined;
      const repeatedTest = repeatedProbe && (repeatedProbe.kind === 'marker' ? {
        goal: `The mark at ${repeatedSitePosition(repeatedProbe.target)} and ${matchingClickSites.length} other marks form repeated squares. They may have related effects.`,
        question: 'Which parts of the board respond to this marked position?',
        expected: 'Check whether the clicked mark changes on its own, other marks respond with it, a different part of the board changes, or the board stays in place.',
      } : {
        goal: `A non-click command and several earlier clicks left the board unchanged. The repeated shape at ${repeatedSitePosition(repeatedProbe.target)} gives SIC a different click to test.`,
        question: 'Does the repeated shape act on its own or with the other matching shapes?',
        expected: 'Compare the clicked shape and its matching shapes. Check whether the click affects one shape, the group, or another part of the board.',
      });
      const repeatedChoice = repeatedTest && inputChoice
        ? explainInputChoice(inputChoice, frontier.depth, lastChange, candidates, observation.palette ?? [], repeatedTest) : undefined;
      const alternativeClickBox = inputChoice?.alternative && candidates.get(inputChoice.alternative)?.box;
      const matchingAlternative = alternativeClickBox && matchingClickSites.find(site => sameBox(site, alternativeClickBox));
      const comparisonSite = matchingAlternative || matchingClickSites[0];
      const repeatedProbeExplanation = repeatedProbe && repeatedTest && { ...repeatedChoice,
        why: (repeatedChoice?.why ?? repeatedTest.goal) + (matchingAlternative
          ? ' A later click on the matching site could check whether it produces the same response.' : ''),
        expected: repeatedTest.expected,
        purpose: repeatedProbe.kind === 'marker' ? 'Find which parts of the board respond to one of the matching marks'
          : 'Find out whether a repeated shape responds on its own or with the group',
        boardFocus: [{ label: 'Click being tested', box: repeatedProbe.target }, ...(comparisonSite ? [{
          label: matchingAlternative ? 'Matching click considered next' : 'Matching site to compare', box: comparisonSite,
        }] : [])],
        evidence: [...proof, ...(repeatedChoice?.evidence ?? [])] };
      const namedProbe = addressedCommandLabel(frontier.action);
      const clickLabel = changedByClick && addressedCommandLabel(changedByClick.action);
      const clickReason = changedByClick && clickLabel && `${clickLabel.replace(/^Click /, 'The click ')} ${changedByClick.clickEffect ?? 'changed the visible arrangement'}.`;
      const probeExplanation = namedProbe && selected.id === 'compare_public_input' && (recalledDirection ? {
        why: `An earlier test at the preceding level showed that ${namedProbe} changed the board. ${clickReason
          ? `${clickReason} SIC checks whether ${namedProbe} still has an effect in this arrangement.`
          : 'Several clicks left this board unchanged, so SIC rechecks a direction that previously had an effect.'}`,
        expected: 'Check whether a piece moves, a control changes, or the current arrangement stays in place.',
        ...(priorDirectionEvidence ? { primaryEvidence: priorDirectionEvidence } : {}),
      } : frontier === directionalProbe ? {
        why: `${clickReason || 'The previous panel click changed the board.'} Check ${namedProbe} in the changed arrangement before trying more panel controls.`,
        expected: 'Watch which piece responds and whether the move changes the visible panel controls.',
        ...(changedByClick ? { primaryEvidence: changedByClick.evidence } : {}),
      } : frontier === panelProbe ? pendingNonPoint ? {
        why: `The last click tested a panel control. Try ${namedProbe} to see whether it can move a piece or change a control from this arrangement.`,
        expected: 'Check whether this input moves a piece, changes a control, or leaves the board in place.',
      } : {
        why: `This visible panel control has no measured effect in the current state. ${namedProbe} tests that control before assuming a function for it.`,
        expected: 'Check what changes around this control and elsewhere on the board.',
      } : undefined);
      const exit = selectedCoverage?.exit.split(',');
      const exitSquare = exit && local.travel ? travelSquare(local.travel.grid, [Number(exit[0]), Number(exit[1])]) : undefined;
      const coverageExplanation = selectedCoverage?.covered && !selectedCoverage.verifyBarrier ? {
        why: `All ${selectedCoverage.marks.length} marked squares hold movable pieces. Follow the route toward the visible exit${exitSquare ? ` at ${exitSquare}` : ''} to test whether this arrangement is sufficient.`,
        expected: 'Check the next position of the controlled piece and whether the pressure marks remain occupied.',
      } : undefined;
      const placementExplanation = selectedCoverage && !selectedCoverage.covered && !selectedCoverage.verifyBarrier ? {
        why: `The placement plan uses the measured ${selectedCoverage.motion} effect to cover all ${selectedCoverage.marks.length} visible controls.`,
        expected: 'Check where the controlled piece and the other pieces end up and which controls are now held.',
        evidence: proof,
      } : undefined;
      const controlChange = revealedControl && retestedControl ? comparePreviousControlTest(retestedControl, rows) : undefined;
      const bindPanel = (phase: PanelChoiceFacts['phase'], fields: Omit<PanelChoiceFacts, 'phase' | 'command'>) => panelChoice({ phase, command, ...fields }, proof);
      const panelSourceChoice = selectedOutline ? bindPanel('test_landing_outline', { target: selectedOutline.outline.landing, actor: selectedOutline.outline.actor, source: { outline: selectedOutline, support } })
        : selectedPeer ? bindPanel('select_matching_peer', { target: selectedPeer.choice.candidate, peer: selectedPeer.choice.selected, source: { peer: selectedPeer } })
        : contextualCommand === frontier.action ? walk ? bindPanel(uncover ? 'uncover_source' : transport?.bridge ? 'reach_bridge_control'
          : mechanism ? 'reach_mechanism_control' : approach ? 'reach_matching_marker' : 'reach_floor_edge', {
            target: walkTarget, peer: approach?.target.peer, linked: !!approach?.target.link, routeLength: walk.route.length,
            ...(transport?.bridge ? { bridge: { gain: transport.bridge.goal.gain, cost: transport.bridge.cost,
              marker: transport.bridge.goal.marker, support: transport.bridge.goal.placement.support, compared: transport.bridge.compared } } : {}),
            source: { walk, uncover: !!uncover, mechanism, bridge: transport?.bridge, approach, contact, opening } })
          : comparison ? bindPanel('compare_marker', { target: comparison.marker, peer: comparison.peer, linked: !!comparison.link, source: { comparison } })
          : terrainStep ? bindPanel('reuse_terrain_change', { target: terrainStep.region, actor: terrainStep.actor, source: { terrainStep, composed } })
          : transportMove && transport?.mechanism.held ? bindPanel('move_attached_support', { target: transport.bridge?.goal.placement.support ?? transport.mechanism.held.support,
            predicted: !!transport.bridge, source: { transport, transportMove } })
          : alignment?.mechanism.dock && mechanismMove ? bindPanel('align_support', { target: alignment.mechanism.dock,
            beforeDistance: dockingDistance(alignment.mechanism.region, alignment.mechanism.dock), afterDistance: alignment.distance,
            comparison: alignment.comparison, source: { alignment, mechanismMove } })
          : revealedControl ? bindPanel(retestedControl ? 'retest_transient_control' : 'test_new_control', {
            target: retestedControl ? retestedControl.region : revealedControl.box, changedPixels: controlChange?.count, source: { revealedControl, retestedControl, controlChange } })
          : programming ? bindPanel('prepare_selector', { target: programming.program.source.marker, peer: programming.peer,
            selectorDepth: programming.depth, comparison: programming.comparison, source: { programming } })
          : contextProbe ? bindPanel(contextProbe.terrain ? 'test_new_terrain_context' : 'measure_direction', { target: contextProbe.terrain,
            actor: contextProbe.actor, source: { contextProbe, terrain, unmeasured, arrival: local.panelArrival } })
          : undefined
        : recalledDirection ? bindPanel('recheck_prior_level_direction', { previousCommand: changedByClick?.action, source: { recalledDirection, changedByClick, ...(stationaryClickRefs.length === 2 ? { stationaryClickRefs } : {}) } })
        : frontier === directionalProbe && changedByClick ? bindPanel('recheck_direction_after_click', { previousCommand: changedByClick.action, source: { changedByClick } })
        : frontier === panelProbe ? bindPanel(pendingNonPoint ? 'compare_non_point_control' : 'test_panel_control', { target: box ?? undefined,
          source: { pendingNonPoint, panelKeys, attempted: [...attempted] } }) : undefined;
      const panelExplanation = contextualCommand === frontier.action && (comparison ? {
        why: `The piece is on the matching marker at ${panelPosition(comparison.marker)}. Testing the panel control here checks whether the marker determines where the piece lands.`,
        expected: comparison.peer ? `Check whether the piece reaches the projected landing at ${panelPosition(comparison.peer)}.`
          : 'Check whether the piece leaves the marker and compare its new position with the visible matching marks.',
      } : terrainStep ? {
        why: composed ? `This panel control has a measured effect on the ground leading to the marker at ${panelPosition(composed.target.marker)}. Reuse that change from the current position.`
          : `This panel control previously changed the ground near ${panelPosition(terrainStep.region)}. Check that return before advancing the route.`,
        expected: `Compare the predicted ground change near ${panelPosition(terrainStep.region)} and verify the piece stays at ${panelPosition(terrainStep.actor)}.`,
        primaryEvidence: terrainStep.evidence,
      } : transportMove && transport?.mechanism.held ? {
        why: transport.bridge ? 'The attached support is positioned for another step toward the crossing. The tool and support previously moved together under this control.'
          : 'The visible control can act on the tool from this footing. Test whether the tool still carries its attached support from the current position.',
        expected: 'Compare the tool and support positions. Check whether they move together and remain attached.',
      } : alignment?.mechanism.dock && mechanismMove ? {
        why: `Earlier use measured a movement of the tool from this footing. The same movement would bring it closer to the visible support at ${panelPosition(alignment.mechanism.dock)}.`,
        expected: `Check whether the tool reaches ${panelPosition(mechanismMove.toolTo)}.`,
      } : revealedControl ? {
        why: retestedControl ? (controlChange
          ? `${controlChange.count} ${controlChange.count === 1 ? 'pixel near' : 'pixels near'} ${panelPosition(controlChange.box)} differ from the previous test. Repeat the click at ${panelPosition(revealedControl.box)} to see whether its earlier temporary effect persists in this arrangement.`
          : `The earlier click affected the region at ${panelPosition(retestedControl.region)} during the animation. Repeat it here to check the effect in the current arrangement.`)
          : `Contact at ${panelPosition(revealedControl.contact)} revealed a new command on the panel. Test it to identify which part of the board it affects.`,
        expected: retestedControl ? `Check whether the change near ${panelPosition(retestedControl.region)} persists when the animation ends.`
          : 'Compare the panel, the nearby piece, and the playing surface after the command.',
        ...(retestedControl ? {
          primaryEvidence: retestedControl.lastTestRef ?? retestedControl.evidence,
          boardFocus: [{ label: 'Control being retested', box: revealedControl.box },
            { label: 'Area changed since the prior test', box: controlChange?.box ?? retestedControl.region }],
        } : {}),
      } : programming ? {
        why: `The recorded selector changes lead from the source mark at ${panelPosition(programming.program.source.marker)} to the pattern at ${panelPosition(programming.peer)}. SIC chooses the nearest untested destination it can prepare this way, in ${programming.depth} ${programming.depth === 1 ? 'click' : 'clicks'}.`,
        expected: programming.depth === 1
          ? `Check whether the source mark now matches the mark at ${panelPosition(programming.peer)}.`
          : 'Check whether the source mark takes the first pattern on the projected sequence.',
        primaryEvidence: programming.program.evidence,
        boardFocus: [{ label: 'Source mark', box: programming.program.source.marker },
          { label: 'Proposed destination mark', box: programming.peer }],
      } : contextProbe?.terrain ? {
        why: `This control changed the playing surface near ${panelPosition(contextProbe.terrain)} earlier. The piece has reached a new configuration, so SIC tests the control with the surface now in this state.`,
        expected: `Check how the area around ${panelPosition(contextProbe.terrain)} changes${contextProbe.actor
          ? ` and whether the piece stays at ${panelPosition(contextProbe.actor)}` : ''}.`,
      } : contextProbe ? {
        why: 'The piece arrived in a new configuration. SIC tests an available direction here before using a control that might change the surface.',
        expected: contextProbe.actor
          ? `Check whether the piece leaves ${panelPosition(contextProbe.actor)}, whether the surface changes, or whether the board stays the same.`
          : 'Check whether a piece moves, the surface changes, or the board stays the same.',
      } : undefined);
      const resolutionExplanation = selectedOutline ? {
        why: `A new outline appeared at ${panelPosition(selectedOutline.outline.landing)} after the marked piece moved. Its shape suggests a landing to test with ${addressedCommandLabel(frontier.action) ?? 'this command'}.${support ? ' The outline covers the foothold formed by the earlier transfer of a solid piece.' : ''}`,
        expected: `Check whether the piece at ${panelPosition(selectedOutline.outline.actor)} moves to the outline at ${panelPosition(selectedOutline.outline.landing)}.`,
        evidence: proof,
      } : selectedPeer ? {
        why: `The first piece reached a foothold across the gap. The matching silhouette at ${panelPosition(selectedPeer.choice.candidate)} is closest to where it departed. Check whether this piece can take control on that side before testing how to prepare a longer transfer.`,
        expected: 'The selection mark moves to the other piece while both pieces remain in place.', evidence: proof,
      } : selectedFallback?.explanation ? { ...selectedFallback.explanation, evidence: proof }
        : coverageExplanation ?? (panelExplanation ? { ...panelExplanation, evidence: proof }
          : probeExplanation ? { ...probeExplanation, evidence: proof }
            : travelExplanation ? { ...travelExplanation, evidence: proof, ...(revisedWalk ? { revision: revisedWalk } : {}) }
              : placementExplanation ?? comparisonExplanation ?? repeatedProbeExplanation ?? exchangeExplanation);
      const nativeChoice = panelSourceChoice ?? selectedCoverage?.choice ?? (local.travel ? travelTrial(travelExplanation?.choice, local.travel.grid, local.travel.moves) : travelExplanation?.choice) ?? selectedFallback?.choice ?? comparisonChoice;
      const explainedSteps = steps?.map(step => {
        const choice = step.resolutionExplanation && 'choice' in step.resolutionExplanation ? step.resolutionExplanation.choice ?? nativeChoice : nativeChoice;
        return { ...step, resolutionExplanation: { ...step.resolutionExplanation, ...(coverageExplanation ?? {}), ...(choice ? { choice } : {}) } };
      });
      const witness = command.action_ref === 'ACTION6'
        ? await ObservedInputDomain.makeLocusWitness(observation, rows, [command.data.x!, command.data.y!], { reason: label, evidence: proof })
        : null;
      return {
        status: 'proposed', kind: publicInputExplorationId, actions, ...(series?{walkingSeries:series}:{}),
        ...(walkingMark ? { walkingMark } : {}), source, candidates: keys, needId: need.id,
        ...(coverageExplanation ? { checkCoverageExit: true as const } : {}),
        ...(pushSeries ? { coveragePushSeries: pushSeries } : {}),
        ...(pullSeries ? { coveragePullSeries: pullSeries } : {}),
        ...(contactSeries ? { contactPullSeries: contactSeries } : {}),
        ...(selectedFallback ? { fallbackProjection: selectedFallback } : {}),
        ...(selectedOutline ? { landingOutline: selectedOutline.outline } : {}),
        ...(selectedPeer ? { landingPeer: selectedPeer.choice } : {}),
        ...(slotLayout && slotMove && selectedProjection === slot ? { slotPlan: { layout: slotLayout, move: slotMove } } : {}),
        ...(selectedEntry ? { entryPlan: selectedEntry } : {}),
        ...(selectedJoint ? { jointPlan: selectedJoint } : {}),
        ...(selectedFocus ? { clickFocus: selectedFocus } : {}),
        ...(selectedPressure ? { pressurePlan: selectedPressure } : {}),
        ...(selectedMark ? { markContact: selectedMark } : {}),
        ...(exchangePlan ? { exchangePlan } : {}),
        ...(exchangeSeries ? { exchangeSeries } : {}),
        ...(selectedCoverage && !selectedCoverage.covered ? { coveragePlacement: true as const } : {}),
        ...(selectedSeparation?.experiment ? { separationTest: selectedSeparation.experiment } : {}),
        ...(selectedExperiment ? { contactExperiment: selectedExperiment } : {}),
        ...(selectedCoverage?.pullRoute ? { pullRoute: selectedCoverage.pullRoute } : {}),
        ...(panelBounds ? { panel: panelBounds } : {}), ...(panelTest ? { panelTest: testKey(frontier.action) } : {}),
        ...(contextualCommand && (walk || comparison || revealedControl || mechanism || programming || terrainStep)
          ? { panelContinuation: true as const } : {}),
        ...(inputTrial && inputTrial.action === frontier.action && !frontier.depth ? { inputTrial } : {}),
        ...(peer && inputChoice?.relationChoice ? { relationSource: ref } : {}),
        ...(demoted && inputChoice && !frontier.depth ? { relationDeferral: demoted.action } : {}),
        ...(inputChoice?.discrimination && 'shift' in inputChoice.discrimination ? {roleTest:inputChoice.discrimination} : {}),
        ...(inputChoice?.discrimination && 'extension' in inputChoice.discrimination ? { seriesTest: inputChoice.discrimination } : {}),
        ...(inputChoice && !frontier.depth && !panel && visibleControl(offer) ? { testedControl: visibleControl(offer) } : {}),
        ...(clickedControl && probe ? { clickedControl } : {}), ...(box && !offer.marker ? { selectedBox: box } : {}),
        ...(repeatedProbe ? { repeatedProbe: { ...repeatedProbe, ...(matchingAlternative ? { comparison: matchingAlternative } : {}) } } : {}),
        ...(collectionTrial ? { collectionTrial } : {}),
        ...(workspaceTrial ? { workspaceTrial: workspaceTrial.workspace } : {}),
        ...(approach ? { panelApproach: approach } : {}), ...(comparison ? { panelComparison: comparison } : {}),
        ...(contact ? { panelContact: contact } : {}), ...(revealedControl ? { revealedControl } : {}),
        ...(revealedControl && retestedControl ? { retestedControl } : {}),
        ...(programming && contextualCommand === frontier.action ? { markerProgramming: programming } : {}),
        ...(terrainStep ? { terrainStep } : {}),
        ...(contextProbe ? { contextProbe } : {}),
        ...(mechanismMove ? { mechanismMove } : {}),
        ...(transportMove ? { transportMove } : {}),
        ...(transport?.bridge ? { bridgeTarget: { tool: transport.motion.tool, target: transport.bridge.target } } : {}),
        ...(opening ? { accessGoal: opening.goal } : {}),
        ...(frontier.first?.destination ? { expected: frontier.first.destination } : {}),
        ...(frontier === travelFrontier && travel && local.travel?.actor && (
          'rankedContact' in travel && travel.rankedContact || travel.purpose === 'switch'
          || travel.purpose === 'contact' && /^ACTION[1-4]$/.test(command.action_ref) && !local.travel.moves[command.action_ref])
          ? { rankedTravel: { grid: local.travel.grid, actor: local.travel.actor, target: travel.target,
            ...('projectedLanding' in travel && travel.projectedLanding ? { projectedLanding: travel.projectedLanding } : {}),
            ...(travel.purpose === 'switch' ? { test: 'control' as const }
              : !local.travel.moves[command.action_ref] ? { test: 'direction' as const } : {}) } } : {}),
        ...(frontierTest && comparisonExplanation && resolutionExplanation === comparisonExplanation
          ? { replayedInput: { test: frontierTest, setupCommands: frontier.depth - 1 } } : {}),
        steps: explainedSteps
          ?? [{ action: command, expected_after: null, ...(witness ? { point_binding: witness } : {}),
          ...(resolutionExplanation || nativeChoice ? { resolutionExplanation: { ...resolutionExplanation, ...(nativeChoice ? { choice: nativeChoice } : {}) } } : {}) }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: { ...facts, stage: selectedFallback ? selectedFallback.check.kind : uncover ? 'uncover_source_pattern'
            : transport?.bridge ? 'plan_bridge_from_matched_landing'
            : transport ? (transportMove ? 'test_support_placement' : 'reach_transport_control')
            : alignment ? (mechanismMove ? 'align_panel_mechanism' : 'reach_mechanism_control')
            : contact ? 'test_contact_after_landing' : revealedControl ? 'test_revealed_control'
            : programming ? 'test_marker_selector' : terrainStep ? 'advance_measured_terrain'
              : unmeasured ? 'calibrate_at_landing' : terrain ? 'test_terrain_configuration'
              : approach ? 'approach_marker' : comparison ? 'compare_on_marker' : 'recheck' } } } : {}),
        sicSituationCard: { strategy, need: (selectedFallback || selectedExperiment || selectedSeparation ? label : undefined) ?? pressureLabel ?? markLabel ?? exchangeLabel ?? (selectedCoverage ? selectedCoverage.covered ? 'Reach the observed exit' : 'Cover one mark per movable piece'
          : opening ? 'Reach the new region opened by the support placement' : 'Learn how to act on the current board'), mode,
          situation: !selectedFallback && !selectedPressure && !selectedMark && !selectedExchange && !selectedCoverage && !travelTarget && !contextualCommand && deferred && frontier.depth === 0 && frontier.probe !== deferred
            ? 'The last direction changed the board. Test another input before trying its opposite.'
            : label, agenda: decision ? [] : entries, evidence: proof, ...(recalledDirection ? { priorLevelMechanism: 'Test a direction previously observed to change the board',
            newLevelConfiguration: 'The current interface needs a fresh control check' } : {}),
          ...(selectedEntry?.recurring ? { priorLevelMechanism: selectedEntry.recurring } : {}),
          ...(selectedEntry?.novelty ? { newLevelConfiguration: selectedEntry.novelty } : {}),
          ...(selectedFallback ? { target: selectedFallback.goal,
            ...(selectedFallback.recurring ? { priorLevelMechanism: selectedFallback.recurring } : {}),
            ...(selectedFallback.novelty ? { newLevelConfiguration: selectedFallback.novelty } : {}) } : {}), ...(box ? { addressedRegion: box } : {}),
          ...(decision ? { triggerCard: decision.receipt.workflow } : {}),
          ...(clickedControl && probe ? { focus: clickedControl.box } : {}),
          ...(workspaceTrial ? { workspace: workspaceTrial.workspace, example: workspaceTrial.example } : {}),
          ...(approach || comparison ? { marker: (approach?.target ?? comparison)!.marker,
            control: (approach?.target ?? comparison)!.control.box } : {}),
          ...(travelTarget ? { contact: travelTarget }
            : contact || revealedControl ? { contact: contact?.target.box ?? revealedControl!.contact } : {}),
          ...(revealedControl && retestedControl ? { animatedMechanism: retestedControl.region,
            animatedMechanismFrames: retestedControl.frames } : {}),
          ...(transport?.mechanism.held ? { animatedMechanism: transport.mechanism.held.tool, affectedSupport: transport.mechanism.held.support }
            : alignment ? { animatedMechanism: alignment.mechanism.region, dockingSupport: alignment.mechanism.dock } : {}),
          ...(opening ? { projectedAccess: opening.access, projectedPeer: opening.peer,
            affectedSupport: opening.goal.placement.support, accessStatus: 'hypothesis' } : {}),
          ...(selectedExchange ? { exchangeActor: visibleCellBox(selectedExchange.focus),
            ...(selectedExchange.partner ? { exchangePartner: visibleCellBox(selectedExchange.partner) } : {}),
            exchangeTargets: selectedExchange.subjects.map(visibleCellBox) } : {}),
          ...(selectedMark ? { untestedMark: visibleCellBox(selectedMark.target) } : {}),
          ...(selectedPressure ? { pressureTarget: visibleCellBox(selectedPressure.target) } : {}),
          ...(terrainStep || terrain && !programming ? { affectedSupport: terrainStep?.region ?? terrain!.affected } : {}),
          ...(programming ? { marker: programming.program.source.marker, projectedPeer: programming.peer }
            : terrainStep && composed ? { marker: composed.target.marker, projectedPeer: composed.target.peer }
              : approach?.target.peer || comparison?.peer ? { projectedPeer: (approach?.target ?? comparison)!.peer } : {}),
          ...(controlledPiece ? { lastControlledMotion: controlledPiece } : {}) },
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${completion}`] }],
        question: { reason: label, hypothesis_refs: proof }, route_refs: proof,
        sicLocalDecision: { strategy,
          objective: { id, label: probe ? navigationPrimitives.P05 : label, parent: completion }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: completion, purpose: label,
          evidence: proof, preconditions: {}, preserve_refs: [], actions, outcome_guard: { path: ['value'], contains: id } },
      };
    },
    async observePublicOutcome(before, after, command, rows, afterRows, frames) {
      acquireFieldCarry(before, after, command, rows, afterRows);
      acquireExchangeThreat(before, after, command, rows, afterRows);
      acquireCoverageTransfer(before, after, command, rows);
      acquirePullCircuitOutcome(before, after, rows, afterRows);
      if (fallback) {
        enterEpoch(before.level_epoch);
        await acquireTransfer(before, after, command, rows, afterRows, frames ?? []);
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return;
      if (state.coverageTransfer?.epoch === before.level_epoch - 1 && state.coverageTransfer.motion === 'push'
        && before.available_action_refs.length === 4 && before.available_action_refs.every(input => /^ACTION[1-4]$/.test(input))) {
        enterEpoch(before.level_epoch);
        const previous = state.travel, travel = observeTravel(previous, rows, afterRows, command, after.observation_ref);
        if (travel) state.travel = travel;
        const access = observePushAccess(state.pushAccess, previous, travel, rows, afterRows, command, after.observation_ref);
        if (access) state.pushAccess = access;
      }
      if ((frames?.length ?? 0) > 1 && /^ACTION[1-4]$/.test(command.action_ref) && before.available_action_refs.includes('ACTION5')) {
        const previous = state.epoch === before.level_epoch ? state.travel : undefined;
        const tracked = annotateTravelMarks(observeTravel(previous, rows, afterRows, command, after.observation_ref), rows);
        if (tracked?.grid.annotatedMarks) {
          enterEpoch(before.level_epoch);
          state.travel = tracked;
          const pressure = observePressureReserve(state.pressureReserve, tracked, rows, afterRows, command, after.observation_ref, undefined,
            {before:before.observation_ref, available:after.available_action_refs});
          if (pressure) state.pressureReserve = pressure;
        }
      }
      if (!before.available_action_refs.includes('ACTION6') || before.available_action_refs.filter(action => /^ACTION[1-5]$/.test(action)).length < 2) return;
      const panel = visibleCommandPanel(rows);
      if (!panel) return;
      enterEpoch(before.level_epoch);
      const source = explorationKey(before, rows, panel), destination = explorationKey(after, afterRows, panel);
      const action = commandKey(command);
      state.options[source] ??= [...before.available_action_refs.filter(key => /^ACTION[1-5]$/.test(key)),
        ...panel.buttons.map(part => commandKey(panelPoint(part)))];
      rememberCommandReturn(state.transitions, source, destination, action, after.observation_ref, null);
      state.lastPanelContext = destination;
      state.lastPanelInputWasClick = command.action_ref === 'ACTION6';
      retainPanelEffect(state, panel, command, rows, afterRows, after.observation_ref, !!state.panelArrival);
      const marker = state.panelMarker;
      if (marker?.observation === before.observation_ref && commandKey(marker.trial.control.command) === action) {
        finishPanelTrial(state, marker.trial.key);
      }
    },
    before(proposal, index, packet, observation) {
      const carry = proposal.fieldCarryPlan;
      if (carry) {
        const admitted = admitFieldCarry(carry, index, packet.frame_rows);
        return { admitted, reason: admitted ? 'local_carry_premises_witnessed' : 'local_carry_premises_changed' };
      }
      if (proposal.exchangeSeries) {
        const { steps, start } = proposal.exchangeSeries;
        const admitted = matchesExchangeSeries(proposal.exchangeSeries, index === 0 ? start : steps[index - 1]!.pose, packet.frame_rows);
        return { admitted, reason: admitted ? 'exchange_premises_witnessed' : 'exchange_premises_changed' };
      }
      const boundExchange = proposal.boundExchangePlan;
      if (boundExchange) {
        const pose = index === 0 ? boundExchange.pose : boundExchange.steps[index - 1]!.after;
        const admitted = (index > 0 || proposal.binding?.observation_ref === observation.observation_ref)
          && matchesBoundExchange(boundExchange.roles, boundExchange.field, pose, packet.frame_rows);
        return { admitted, reason: admitted ? 'exchange_premises_witnessed' : 'exchange_premises_changed' };
      }
      const circuit = proposal.pullCircuitPlan;
      if (circuit) {
        const pose = index === 0 ? circuit.start : circuit.steps[index - 1]!.after;
        const admitted = (index > 0 || proposal.binding?.observation_ref === observation.observation_ref)
          && matchesPullCircuit(circuit.roles, circuit.field, pose, packet.frame_rows);
        return { admitted, reason: admitted ? 'pull_circuit_premise_witnessed' : 'pull_circuit_premise_changed' };
      }
      const access = proposal.pushAccessPlan;
      if (access) {
        const pose = index === 0 ? access.start : access.steps[index - 1]!.after;
        const admitted = (index > 0 || proposal.binding?.observation_ref === observation.observation_ref)
          && matchesPushAccess(access.roles, access.travel, packet.frame_rows, access, pose);
        return { admitted, reason: admitted ? 'push_access_premise_witnessed' : 'push_access_premise_changed' };
      }
      const push = proposal.coveragePushSeries?.[index];
      const contact = proposal.contactPullSeries;
      if (contact) {
        const admitted = !!state.coverage && !!state.travel && (index > 0 || proposal.binding?.observation_ref === observation.observation_ref)
          && contactPullPremise(contact, index, state.travel, state.coverage, packet.frame_rows);
        return { admitted, reason: admitted ? 'contact_pull_step_bound' : 'contact_pull_premise_changed' };
      }
      const pull = proposal.coveragePullSeries;
      if (pull) {
        const admitted = !!state.coverage && !!state.travel && (index > 0 || proposal.binding?.observation_ref === observation.observation_ref)
          && coveragePullPremise(state.coverage, state.travel, packet.frame_rows, pull, index);
        return { admitted, reason: admitted ? 'coverage_pull_step_bound' : 'coverage_pull_premise_changed' };
      }
      if (push) {
        const admitted = !!state.coverage && !!state.travel && (index > 0 || proposal.binding?.observation_ref === observation.observation_ref)
          && coveragePushPremise(state.coverage, state.travel, packet.frame_rows, push);
        return { admitted, reason: admitted ? 'coverage_push_step_bound' : 'coverage_push_premise_changed' };
      }
      const stride=proposal.walkingSeries?.[index];
      if(stride){
        const admitted=!!state.travel && (index>0 || proposal.binding?.observation_ref===observation.observation_ref) &&
          walkingPremise(stride,packet.frame_rows)&&travelOccupies(state.travel,packet.frame_rows,stride.from);
        return {admitted,reason:admitted?'observed_walk_still_available':'walk_premise_changed'};
      }
      if (proposal.terrainStep && proposal.panel && state.panelWalker) {
        const step = proposal.terrainStep, actor = panelActor(state.panelWalker, packet.frame_rows, proposal.panel.area);
        const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref
          && !!actor && sameBox(actor, step.actor) && matchesPanelTerrain(packet.frame_rows, step.region, step.before, actor);
        return { admitted, reason: admitted ? 'measured_terrain_phase_bound' : 'measured_terrain_phase_changed' };
      }
      const walk = proposal.panelApproach ?? proposal.panelContact;
      const step = walk?.route[index];
      if (step && proposal.panel && state.panelWalker) {
        const actor = panelActor({ ...state.panelWalker, field: walk?.field ?? state.panelWalker.field }, packet.frame_rows, proposal.panel.area);
        const admitted = !!actor && sameBox(actor, step.from) && sameLandingPixels(step.landing, packet.frame_rows);
        return { admitted, reason: admitted ? 'panel_walk_step_bound' : 'panel_walk_step_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_public_input_bound' : 'public_input_scope_changed' };
    },
    async after(proposal, index, before, after, rows, afterRows, _frames, undoAvailable, controls) {
      const scored = after.levels_completed > before.levels_completed;
      if (proposal.landingPeer && before.level_epoch === after.level_epoch) {
        const matched = selectionReachedPeer(afterRows, proposal.landingPeer);
        return { matched, seal_prefix: true, reason: matched ? 'reflected_peer_control_verified' : 'reflected_peer_control_unconfirmed',
          observed: matched ? 'The selection mark moved to the other piece and both pieces kept their positions. The other piece can now be tested on this side of the gap.'
            : 'The return did not show the selection mark moving to that piece with both positions preserved.' };
      }
      if (proposal.landingOutline && before.level_epoch === after.level_epoch) {
        const matched = reachedLandingOutline(afterRows, proposal.landingOutline);
        const floor = matched ? proposeFrameRoles(rows, before.palette ?? [], inferFrameRoleGrid(rows))?.floor?.color : undefined;
        const turn = floor !== undefined ? reflectionBetween(rows, afterRows, proposal.landingOutline.actor, proposal.landingOutline.landing, floor) : undefined;
        return { matched, seal_prefix: true, reason: matched ? 'outlined_landing_observed' : 'outlined_landing_not_reached',
          observed: matched ? `The marked piece reached the outlined landing at ${panelPosition(proposal.landingOutline.landing)}.${turn
            ? ` Its departure and landing are each ${turn.distance} ${turn.distance === 1 ? 'cell' : 'cells'} from the same diagonal piece at ${panelPosition(turn.pivot)}, along perpendicular lines.` : ''}`
            : `The marked piece did not move to the outlined landing at ${panelPosition(proposal.landingOutline.landing)}.`,
        };
      }
      const carry = proposal.fieldCarryPlan;
      if (carry) {
        const matched = !carry.observe && checkFieldCarryReturn(carry, index, rows, afterRows);
        const observed = scored ? {} : { observed: describeFieldCarryReturn(carry, index, rows, afterRows, matched) };
        if (!scored && carry.inventory && controls && index === 0) {
          const returnReview = fieldReserveReview(carry, rows, afterRows, before, after, undoAvailable === true, controls.budget);
          if (returnReview) return { matched: null, seal_prefix: true, returnReview, reason: 'local_carry_probe_observed', ...observed };
        }
        if (carry.bridge?.probeAt === index) return { matched: scored || matched, seal_prefix: true,
          reason: matched || scored ? 'support_crossing_effect_observed' : 'support_crossing_effect_unconfirmed', ...observed };
        if (carry.composition?.at === index) return { matched: scored || matched, seal_prefix: true,
          reason: matched || scored ? 'reachable_composition_observed' : 'reachable_composition_contradicted', ...observed,
          ...(matched || scored ? { sic_need: { id: proposal.needId, status: 'satisfied' as const } } : {}) };
        return { matched: scored || matched ? true : carry.observe ? null : false, seal_prefix: scored || !matched,
          reason: scored ? 'official_boundary' : carry.observe ? 'local_carry_probe_observed' : matched ? 'local_carry_witnessed' : 'local_carry_refuted',
          ...observed };
      }
      if (proposal.exchangeSeries) {
        const matched = matchesExchangeSeries(proposal.exchangeSeries, proposal.exchangeSeries.steps[index]!.pose, afterRows);
        return { matched: scored || matched, seal_prefix: scored || !matched,
          reason: scored ? 'official_boundary' : matched ? 'exchange_step_confirmed' : 'exchange_prediction_refuted',
          ...(!scored ? { observed: describeExchangeSeriesReturn(proposal.exchangeSeries, index, matched) } : {}) };
      }
      const boundExchange = proposal.boundExchangePlan;
      if (boundExchange) {
        const witnessed = scored ? undefined : witnessedExchangeStep(boundExchange, index, afterRows, after.observation_ref);
        const matched = !!witnessed;
        return { matched: scored || matched, seal_prefix: scored || !matched,
          reason: scored ? 'official_boundary' : matched ? 'exchange_step_confirmed' : 'exchange_prediction_refuted',
          ...(!scored ? { observed: describeBoundExchangeReturn(boundExchange, index, witnessed) } : {}) };
      }
      const circuit = proposal.pullCircuitPlan;
      if (circuit) {
        const witnessed = witnessedPullCircuitReturn(circuit, index, afterRows), matched = !!witnessed;
        return { matched: scored || matched, seal_prefix: scored || !matched,
          reason: scored ? 'official_boundary' : matched ? 'pull_circuit_step_confirmed' : 'pull_circuit_prediction_refuted',
          ...(!scored ? { observed: witnessed ? describePullCircuitReturn(circuit, index, witnessed)
            : 'The return differs from the projected piece positions or barrier state. SIC stops this route and checks the returned board.' } : {}) };
      }
      const access = proposal.pushAccessPlan;
      if (access) {
        const matched = matchesPushAccess(access.roles, access.travel, afterRows, access, access.steps[index]!.after);
        const measured = !scored && matched && measurePushAccessReturn(access, index,
          before.observation_ref, after.observation_ref, rows, afterRows);
        return { matched: scored || matched, seal_prefix: scored || !matched,
          ...(measured ? { resolutionObservation: measured } : {}),
          reason: scored ? 'official_boundary' : matched ? 'push_access_step_confirmed' : 'push_access_model_contradicted',
          ...(!scored ? { observed: matched ? observedPushAccessStep(access, index, access.roles, access.travel, rows, afterRows).observed
            : 'The board differs from the projected arrangement. SIC stopped this route and will check what changed.' } : {}),
          ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
      }
      const push = proposal.coveragePushSeries?.[index];
      const contact = proposal.contactPullSeries;
      if (contact) {
        const matched = !!state.coverage && !!state.travel && contactPullReturn(contact, index, state.travel, state.coverage, rows, afterRows);
        return { matched: scored || matched, seal_prefix: scored || !matched,
          reason: scored ? 'official_boundary' : matched ? 'contact_pull_confirmed' : 'contact_pull_contradicted',
          ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
      }
      const pull = proposal.coveragePullSeries;
      if (pull) {
        const matched = !!state.coverage && !!state.travel && coveragePullReturn(state.coverage, state.travel, rows, afterRows, pull, index);
        const layout = state.coverage?.layout;
        const observed = state.coverage && state.travel ? matched
          ? describeCoveragePullReturn(pull.steps[index]!, layout?.marks ?? [], state.travel.grid)
          : describeCoveragePullRefutation(state.coverage, state.travel, afterRows, pull, index)
          : 'The current placement model could not verify the return. SIC stops this route.';
        return { matched: scored || matched, seal_prefix: scored || !matched,
          reason: scored ? 'official_boundary' : matched ? 'coverage_pull_confirmed' : 'coverage_pull_contradicted',
          ...(!scored ? { observed } : {}),
          ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
      }
      if (push) {
        const matched = !!state.coverage && !!state.travel && coveragePushReturn(state.coverage, state.travel, rows, afterRows, push);
        return { matched: scored || matched, seal_prefix: scored || !matched,
          reason: scored ? 'official_boundary' : matched ? 'coverage_push_confirmed' : 'coverage_push_contradicted',
          ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
      }
      const step = proposal.walkingSeries?.[index];
      if (step) {
        const travel = state.travel;
        const arrived = !!travel && travelOccupies(travel, afterRows, step.to) && !travelOccupies(travel, afterRows, step.from);
        const matched = walkingReturn(step, rows, afterRows, arrived);
        const active = !scored && !matched && !arrived ? observedTravelActor(travel, afterRows)?.split(',').map(Number) : undefined;
        let observed: string | undefined;
        if (!scored && !matched && travel) {
          const expected = travelSquare(travel.grid, [step.to[0], step.to[1]]);
          const returned = active ? travelSquare(travel.grid, [active[0]!, active[1]!]) : undefined;
          const review = before.state === after.state && before.level_epoch === after.level_epoch
            ? reviewInterruptedWalk(step, rows, afterRows, arrived, expected, returned) : undefined;
          observed = review?.observed ?? describeInterruptedWalk(arrived, expected, returned);
          if (review?.focus) interruptedWalks.set(proposal, { ref: after.observation_ref, focus: review.focus });
        }
        return { matched: scored || matched, seal_prefix: scored || !matched,
          reason: scored ? 'official_boundary' : matched ? 'walk_confirmed' : 'walk_observation_changed', ...(observed ? { observed } : {}) };
      }
      if (!scored && proposal.contactExperiment && state.travel && state.coverage) {
        const matched = checkContactPrediction(proposal.contactExperiment, state.travel, state.coverage, afterRows);
        return { matched, seal_prefix: true, reason: matched ? 'contact_prediction_observed' : 'contact_prediction_changed' };
      }
      if (!scored && proposal.separationTest && state.travel) {
        const command = proposal.actions[index]!;
        const returned = observeTravel(state.travel, rows, afterRows, command, after.observation_ref);
        const coverage = observeCoverage(state.coverage, state.travel, returned, rows, afterRows, command, after.observation_ref);
        const matched = coverage?.lastPull?.ref === after.observation_ref;
        return { matched, seal_prefix: true, reason: matched ? 'following_object_observed' : 'following_object_unconfirmed' };
      }
      if (!scored && proposal.fallbackProjection) {
        const result = assessFallbackProjection(proposal.fallbackProjection, rows, afterRows, before, after);
        projectionReturns.set(proposal.fallbackProjection, result);
        const { matched } = await result;
        return { matched, seal_prefix: true, reason: matched === null ? 'public_mechanism_calibration' : matched ? 'projected_public_effect_observed' : 'projected_public_effect_contradicted' };
      }
      if (!scored && proposal.entryPlan && state.orderedEntryTransfer?.epoch === before.level_epoch - 1) {
        const result = observeOrderedEntry(proposal.entryPlan, before, after, afterRows);
        entryReturns.set(proposal.entryPlan, result);
        const next = await result, matched = next.rejected.length === proposal.entryPlan.state.rejected.length;
        return { matched, seal_prefix: true, reason: matched ? 'ordered_entry_return_verified' : 'ordered_entry_return_contradicted' };
      }
      if (!scored && proposal.slotPlan?.move.expected) {
        const { layout, move } = proposal.slotPlan;
        const matched = matchesVisibleSlotMove(afterRows, layout, move);
        return { matched, seal_prefix: true, reason: matched ? 'measured_slot_transfer_confirmed' : 'measured_slot_transfer_contradicted' };
      }
      if (!scored && proposal.clickFocus) {
        const matched = before.frame_hash !== after.frame_hash;
        return { matched, seal_prefix: true, reason: matched ? 'emphasized_click_changed_board' : 'emphasized_click_unchanged' };
      }
      if (!scored && proposal.pressurePlan && state.pressureReserve && state.travel) {
        const matched = assessPressurePlan(state.pressureReserve, state.travel, afterRows, proposal.pressurePlan);
        if (matched !== undefined) return { matched, seal_prefix: true,
          reason: matched ? 'pressure_projection_confirmed' : 'pressure_projection_contradicted' };
      }
      if (!scored && proposal.markContact) {
        const actor = observedTravelActor(state.travel, afterRows), { target, expected } = proposal.markContact;
        const reached = actor === target;
        return { matched: actor === expected, seal_prefix: true,
          reason: reached ? 'marked_cell_contact_observed' : actor === expected ? 'marked_cell_approach_confirmed' : 'marked_cell_approach_contradicted',
          ...(reached ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
      }
      if (!scored && proposal.exchangePlan) {
        const measured = assessExchange(state.exchange, state.travel, rows, afterRows, proposal.exchangePlan);
        if (measured) return { matched: measured.matched, seal_prefix: true, observed: measured.observed,
          reason: measured.satisfied ? 'exchange_goal_observed'
            : measured.matched ? 'exchange_projection_confirmed' : 'exchange_projection_contradicted',
          ...(measured.satisfied ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
      }
      if (!scored && proposal.coveragePlacement && hasObservedCoverage(state.coverage, state.travel, afterRows)) {
        return { matched: true, seal_prefix: true, reason: 'simultaneous_coverage_observed',
          sic_need: { id: proposal.needId, status: 'satisfied' } };
      }
      if (!scored && proposal.transportMove?.expected && proposal.panel) {
        const held = state.animatedPanelControls?.[proposal.transportMove.tool]?.held;
        const moved = held && measurePanelTransport(rows, afterRows, proposal.panel.area, held);
        const matched = !!moved && panelTransportPose(moved) === proposal.transportMove.expected;
        const observed = moved ? `The tool reached ${panelPosition(moved.tool)} and the attached support reached ${panelPosition(moved.support)}.${matched
          ? '' : ' These positions differ from the expected placement.'}`
          : 'Joint movement of the tool and support remains unresolved. SIC checks their positions before continuing.';
        return { matched, seal_prefix: true, reason: matched ? 'support_transport_confirmed' : 'support_transport_contradicted', observed };
      }
      if (!scored && proposal.terrainStep && proposal.panel && state.panelWalker) {
        const step = proposal.terrainStep, actor = panelActor(state.panelWalker, afterRows, proposal.panel.area);
        const matched = !!actor && sameBox(actor, step.actor) && matchesPanelTerrain(afterRows, step.region, step.after, actor);
        return { matched, seal_prefix: true, reason: matched ? 'measured_terrain_phase_confirmed' : 'measured_terrain_phase_contradicted',
          observed: matched ? `The ground near ${panelPosition(step.region)} changed to the projected pattern. The piece remained at ${panelPosition(step.actor)}.`
            : 'The ground or the piece differs from the measured configuration. SIC stops this route and checks the return.' };
      }
      const walk = proposal.panelApproach ?? proposal.panelContact;
      if (!scored && proposal.panel && state.panelWalker && (walk || proposal.panelComparison || proposal.revealedControl)) {
        if (proposal.revealedControl) {
          const playingArea = changedWithin(rows, afterRows, proposal.panel.area);
          const panelChanged = changedWithin(rows, afterRows, proposal.panel.panel);
          return { matched: null, seal_prefix: true,
            reason: playingArea || panelChanged ? 'revealed_control_changed_visible_state' : 'revealed_control_left_visible_state_unchanged',
            observed: playingArea && panelChanged ? 'The control changed both the playing surface and the visible panel.'
              : playingArea ? 'The control changed the playing surface while the panel stayed the same.'
                : panelChanged ? 'The visible panel changed while the playing surface stayed the same.'
                  : 'The settled playing surface and panel stayed the same.' };
        }
        const actor = panelActor({ ...state.panelWalker, field: walk?.field ?? state.panelWalker.field }, afterRows, proposal.panel.area);
        if (walk) {
          const { route } = walk, step = route[index]!;
          const matched = confirmsPanelTranslation(state.panelWalker, rows, afterRows, step.from, step.to);
          const contact = proposal.panelContact && sameBox(route[index]!.to, proposal.panelContact.target.box);
          const changedPanel = matched && changedWithin(rows, afterRows, proposal.panel.panel);
          const observed = matched ? `The piece reached ${panelPosition(step.to)}.${contact ? ' The piece reached the predicted contact square.' : ''}${changedPanel
            ? ' The panel changed, so SIC checks the available controls before continuing.' : ''}`
            : actor ? `The piece is visible at ${panelPosition(actor)}. The route projection is unresolved, so SIC stops this route.`
              : 'The position of the piece remains unresolved in the return. SIC stops this route.';
          return { matched, seal_prefix: !matched || changedPanel || index + 1 === route.length,
            reason: contact ? (matched ? 'panel_boundary_contact_reached' : 'panel_boundary_contact_blocked')
              : changedPanel ? 'panel_command_context_changed_during_walk'
                : (matched ? 'panel_walk_step_confirmed' : 'panel_walk_step_contradicted'), observed };
        }
        const arrived = actor && proposal.accessGoal && sameBox(actor, proposal.accessGoal.peer);
        return { matched: null, seal_prefix: true, reason: actor && !sameBox(actor, proposal.panelComparison!.marker)
          ? 'panel_control_displaced_piece_from_marker' : 'panel_control_displacement_not_confirmed_at_marker',
          observed: arrived ? `The piece reached the projected matching marker at ${panelPosition(proposal.accessGoal!.peer)}.`
            : actor ? (sameBox(actor, proposal.panelComparison!.marker) ? 'The piece stayed on the source marker.'
              : `The piece left the marker and appears at ${panelPosition(actor)}.`) : 'The piece’s destination remains unresolved.',
          ...(arrived ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
      }
      const expected = proposal.collectionTrial?.expected;
      const matched = !scored && expected ? matchesCollectionEdit(afterRows, expected)
        : !scored && proposal.workspaceTrial ? !!countChangesInside(rows, afterRows, proposal.workspaceTrial)
        : !scored && proposal.expected ? proposal.expected === explorationKey(after, afterRows, proposal.panel) : null;
      let observed: string | undefined;
      if (proposal.contextProbe && proposal.panel && before.level_epoch === after.level_epoch && before.state === after.state) {
        const { terrain, actor } = proposal.contextProbe;
        const area = proposal.panel.area;
        const next = actor && state.panelWalker && panelActor(state.panelWalker, afterRows, area);
        const region = terrain ? `The area around ${panelPosition(terrain)}` : 'The playing surface';
        const changed = changedWithin(rows, afterRows, terrain ?? area);
        const movement = next ? (sameBox(actor!, next) ? ` The piece stayed at ${panelPosition(next)}.` : ` The piece reached ${panelPosition(next)}.`)
          : actor ? ' The piece’s position remains unresolved.' : '';
        const elsewhere = terrain && !changed && changedWithin(rows, afterRows, area) ? ' The playing surface changed elsewhere.' : '';
        observed = `${region} ${changed ? 'changed' : 'kept its appearance'}.${movement}${elsewhere}`;
      }
      if (!scored && proposal.replayedInput && matched !== null && before.level_epoch === after.level_epoch && before.state === after.state) {
        const { test, setupCommands } = proposal.replayedInput;
        const scope = proposal.panel ? 'playing area, panel and available commands' : 'board and available commands';
        const next = setupCommands
          ? `The route to test ${test} has ${setupCommands} known ${setupCommands === 1 ? 'step' : 'steps'} left.`
          : `${test} remains pending in this comparison.`;
        observed = matched ? `The ${scope} match the earlier return. ${next}`
          : `The ${scope} differ from the earlier return. This step did not reproduce the arrangement needed for the route to test ${test}.`;
      }
      return { matched, seal_prefix: true, reason: scored ? 'official_boundary'
        : expected ? (matched ? 'collection_edit_confirmed' : 'collection_edit_contradicted')
          : proposal.workspaceTrial ? (matched ? 'workspace_changed_with_example_preserved' : 'workspace_change_unconfirmed')
          : matched === false ? 'public_transition_contradicted'
            : proposal.panelTest && proposal.panel ? (changedWithin(rows, afterRows, proposal.panel.area)
              ? 'input_changed_playing_surface' : 'input_left_playing_surface_unchanged') : 'observed_public_input_return',
        ...(observed ? { observed } : {}), ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
    },
    async record(before, after, command, rows, afterRows, proposal, index, frames) {
      acquireFieldCarry(before, after, command, rows, afterRows, proposal.fieldCarryPlan?.marks);
      const carry = proposal.fieldCarryPlan;
      if (carry?.inventory && index === 0) {
        const observation = measureFieldConversion(carry, rows, afterRows, before, after);
        if (observation) state.fieldConversion = observation.fact;
      }
      let carryAnimation: ReturnType<typeof observeFieldCarryAnimation>;
      if (carry && !carry.observe && before.level_epoch === after.level_epoch) {
        const matched = checkFieldCarryReturn(carry, index, rows, afterRows);
        if (matched && before.state === after.state && before.levels_completed === after.levels_completed) {
          carryAnimation = observeFieldCarryAnimation(carry, index, rows, afterRows, frames ?? []);
        }
        enterEpoch(before.level_epoch);
        if (carry.bridge?.probeAt === index) {
          if (!carry.bridge.linked || !matched) {
            state.fieldCompositionsTested = [...new Set([...state.fieldCompositionsTested ?? [], carry.bridge.key])];
          }
        } else if (carry.composition && (!matched || carry.composition.at === index)) {
          state.fieldCompositionsTested = [...new Set([...state.fieldCompositionsTested ?? [], carry.composition.key])];
          if (matched && state.fieldCarry) state.fieldCarry = { ...state.fieldCarry, contactRef: after.observation_ref };
        } else if (!matched) state.fieldCarryRefuted = true;
      }
      acquireExchangeThreat(before, after, command, rows, afterRows);
      const boundExchange = proposal.boundExchangePlan;
      if (boundExchange) {
        enterEpoch(before.level_epoch);
        if (after.levels_completed === before.levels_completed) {
          const witnessed = witnessedExchangeStep(boundExchange, index, afterRows, after.observation_ref);
          if (witnessed) {
            state.exchangeBinding = witnessed;
            const previous = boundExchange.steps[index - 1]?.after ?? boundExchange.pose;
            const animation = exchangeReturnAnimation(previous, witnessed.pose, boundExchange.roles.grid.pitch, afterRows, frames ?? []);
            if (animation) return { events: [], resolutionAnimation: animation };
          } else {
            delete state.exchangeBinding;
            state.exchangeRefuted = true;
          }
        } else if (after.levels_completed > before.levels_completed) {
          return { events: [], ...observeExchangeArrival(boundExchange, index, frames ?? []) };
        }
        return { events: [] };
      }
      const circuit = proposal.pullCircuitPlan;
      if (circuit) {
        enterEpoch(before.level_epoch);
        if (before.observation_ref === state.coverageTransfer?.ref) {
          state.pullCircuitStart = circuit.start;
        }
        if (after.levels_completed > before.levels_completed) {
          const pressureLatch = state.coverageTransfer?.pressureLatch;
          state.coverageTransfer = { epoch: before.level_epoch, motion: 'pull', exitPattern: circuit.field.goalPixels,
            ref: after.observation_ref, ...(pressureLatch ? { pressureLatch } : {}) };
          return { events: [], ...observePullCircuitCompletion(circuit, index, rows, frames ?? []) };
        }
        const witnessed = witnessedPullCircuitReturn(circuit, index, afterRows);
        if (witnessed) {
          state.pullCircuit = witnessed;
          if (circuit.steps[index]!.actuated && !state.pullKnowledge?.actuatorRef) {
            state.pullKnowledge = { ...circuit.roles, actuatorRef: after.observation_ref };
          }
          return { events: [], ...observePullCircuitInteraction(circuit, index, witnessed, afterRows, frames ?? []) };
        }
        state.pullCircuit = { field: circuit.field, pose: index === 0 ? circuit.start : circuit.steps[index - 1]!.after };
        acquirePullCircuitOutcome(before, after, rows, afterRows);
        if (!state.pullCircuitDeadlock) delete state.pullCircuit;
        state.pullCircuitRefuted = true;
        return { events: [] };
      }
      acquireCoverageTransfer(before, after, command, rows);
      acquirePullCircuitOutcome(before, after, rows, afterRows);
      const access = proposal.pushAccessPlan;
      if (access && after.levels_completed > before.levels_completed && access.steps[index]!.after.actor === access.goal) {
        state.coverageTransfer = { epoch: before.level_epoch, motion: 'push', exitPattern: access.template, ref: after.observation_ref };
        const memory = rememberPushAccess(access.roles, access.travel);
        if (memory) state.pushAccessMemory = memory;
      }
      if (fallback) {
        enterEpoch(before.level_epoch);
        if (proposal.fallbackProjection?.check.kind !== 'capture') await acquireTransfer(before, after, command, rows, afterRows, frames ?? []);
      }
      if (fallback && after.levels_completed > before.levels_completed && command.action_ref !== 'ACTION6') {
        for (const sample of state.programEdits ?? []) {
          const program = learnObservedProgram(sample, before, after, command, rows, frames);
          if (program) { state.programWitness = program; break; }
        }
      }
      if (fallback && after.levels_completed > before.levels_completed && state.jointInput
        && Object.keys(state.jointInput.trials).length >= 3) {
        state.jointTransfer = { epoch: before.level_epoch, measured: { ...state.jointInput, refuted: [] } };
      }
      if (fallback && after.levels_completed > before.levels_completed && proposal.entryPlan) {
        const retained = retainOrderedEntry(proposal.entryPlan, before, after);
        if (retained) state.orderedEntryTransfer = retained;
      }
      if (fallback && after.levels_completed > before.levels_completed && proposal.fallbackProjection) {
        const retained = retainFallbackLevelKnowledge(proposal.fallbackProjection, before, after, state.fallbackTransfer);
        if (retained) state.fallbackTransfer = retained;
      }
      const scored = after.levels_completed > before.levels_completed;
      const accessCompletion = access && scored ? observePushAccessCompletion(access, index, access.roles, access.travel, rows, frames ?? []) : undefined;
      const coverageReturn = !scored && before.level_epoch === after.level_epoch && before.state === after.state
        && (proposal.coveragePlacement || proposal.checkCoverageExit || proposal.coveragePushSeries || proposal.coveragePullSeries)
        ? reviewCoverageMovement(state.coverage, state.travel, rows, afterRows, frames ?? []) : undefined;
      const exchangeSeries = proposal.exchangeSeries;
      const exchangeStep = exchangeSeries?.steps[index];
      let exchangeAnimation: ReturnType<typeof exchangeReturnAnimation>;
      if (!scored && before.level_epoch === after.level_epoch && before.state === after.state) {
        if (exchangeSeries && exchangeStep && matchesExchangeSeries(exchangeSeries, exchangeStep.pose, afterRows)) {
          exchangeAnimation = exchangeReturnAnimation(exchangeSeries.steps[index - 1]?.pose ?? exchangeSeries.start,
            exchangeStep.pose, exchangeSeries.grid.pitch, afterRows, frames ?? []);
        } else if (!exchangeSeries && proposal.exchangePlan) {
          exchangeAnimation = assessExchange(state.exchange, state.travel, rows, afterRows, proposal.exchangePlan, frames ?? [])?.animation;
        }
      }
      const coverageCompletion = proposal.checkCoverageExit && scored
        ? observeCoverageCompletion(state.coverage, state.travel, command, rows, frames ?? []) : undefined;
      const carryCompletion = carry && scored ? observeFieldCarryCompletion(carry, index, rows, frames ?? []) : undefined;
      const channelRecord = channelProjectionRecord(proposal.fallbackProjection, command, before, after, rows, afterRows, frames ?? []);
      const fallbackCompletion = proposal.fallbackProjection && scored
        ? observeFallbackCompletion(proposal.fallbackProjection, before, after, rows, afterRows, frames ?? []) : undefined;
      const witness = accessCompletion ?? coverageCompletion ?? carryCompletion
        ?? (scored ? observeRelayTrialCompletion(before, command, rows, frames ?? []) : undefined);
      const survival = !witness && !fallbackCompletion && scored ? observeSurvivalTrialCompletion(before, command.action_ref, rows, frames) : undefined;
      const relation = !witness && !survival && !fallbackCompletion && scored ? observeSharedTrialCompletion(before, command, rows, frames) : undefined;
      const exchangeCompletion = !witness && !survival && !relation && !fallbackCompletion && scored
        ? observeLocalExchangeArrival(state.exchange, state.travel, rows, command, frames ?? []) : undefined;
      const earlierCompletion = witness ?? survival ?? relation ?? exchangeCompletion;
      const receiver = !earlierCompletion && !fallbackCompletion && fallback && scored && command.action_ref === 'ACTION5'
        && before.available_action_refs.includes('ACTION6') && frames.length >= 3 ? configuredScene(rows) : null;
      const evidence = earlierCompletion ?? (receiver ? observeReceiverApproach(receiver, rows, frames, { before, after }) : undefined);
      const walked = !evidence && !fallbackCompletion && scored
        ? observeWinningMarkedWalk(proposal, state.travel, index, before, after, rows, afterRows, frames)
          ?? (state.panelWalker ? observeWinningPanelWalk(proposal, state.panelWalker, index, before, after, rows, afterRows, frames) : undefined)
        : undefined;
      const reaction = !evidence && !fallbackCompletion && walked?.resolutionCompletion?.frameIndex == null && scored
        ? observeFinalInputReaction(rows, frames, { clicked: proposal.selectedBox, command, palette: before.palette,
          settledNext: before.level_epoch === after.level_epoch && before.level === after.level ? undefined : afterRows }) : undefined;
      const completion = evidence ? { events: [], ...evidence } : fallbackCompletion ?? (reaction ? {
        events: [], ...reaction, reviewEvidence: [walked?.reviewEvidence, reaction.reviewEvidence].filter(Boolean).join(' '),
      } : walked);
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { ...(completion ?? { events: [] }), ...channelRecord };
      enterEpoch(before.level_epoch);
      let accessAnimation: ReturnType<typeof observePushAccessAnimation>;
      if (access) {
        const expected = access.steps[index]!.after;
        if (matchesPushAccess(access.roles, access.travel, afterRows, access, expected)) {
          accessAnimation = observePushAccessAnimation(access, index, access.roles, access.travel, rows, afterRows, frames ?? []);
          state.travel ??= access.travel;
          state.pushAccess = access.roles;
          state.pushAccessBinding = pushAccessBindingAfter(access, index);
        } else {
          state.pushAccess = { ...access.roles, contradicted: true };
          delete state.pushAccessBinding;
          delete state.travel;
        }
      }
      state.experiments++;
      if (proposal.separationTest && !state.separationTests?.includes(proposal.separationTest)) {
        state.separationTests = [...state.separationTests ?? [], proposal.separationTest];
      }
      if (proposal.accessGoal) state.panelAccessGoal = structuredClone(proposal.accessGoal);
      if (proposal.bridgeTarget) {
        const mechanism = state.animatedPanelControls?.[proposal.bridgeTarget.tool];
        if (mechanism?.held) mechanism.bridgeTarget = proposal.bridgeTarget.target;
      }
      const expected = proposal.collectionTrial?.expected;
      delete state.collectionEdit;
      if (expected && matchesCollectionEdit(afterRows, expected)) {
        state.collectionEdit = [before.observation_ref, after.observation_ref];
        if (fallback && (state.programEdits?.length ?? 0) < 2) state.programEdits = [...state.programEdits ?? [],
          { before: rows, after: afterRows, epoch: before.level_epoch, evidence: [...state.collectionEdit] }];
      }
      const source = index === 0 ? proposal.source : explorationKey(before, rows, proposal.panel);
      state.options[source] = proposal.candidates;
      const destination = explorationKey(after, afterRows, proposal.panel), action = commandKey(command);
      if (/^ACTION[1-4]$/.test(action) && after.available_action_refs.includes('ACTION5')) {
        const outline = observeLandingOutline(rows, afterRows);
        if (outline) state.landingOutline = { outline, frame: after.frame_hash, evidence: before.observation_ref };
      }
      let fallbackObservation: string | undefined;
      if (proposal.fallbackProjection) {
        const { memory, observed } = await (projectionReturns.get(proposal.fallbackProjection)
          ?? assessFallbackProjection(proposal.fallbackProjection, rows, afterRows, before, after));
        fallbackObservation = observed;
        if (memory) state.fallbackProjection = memory;
        else delete state.fallbackProjection;
      }
      if (proposal.entryPlan) {
        state.orderedEntry = await (entryReturns.get(proposal.entryPlan)
          ?? observeOrderedEntry(proposal.entryPlan, before, after, afterRows));
      }
      if (proposal.slotPlan && matchesVisibleSlotMove(afterRows, proposal.slotPlan.layout, proposal.slotPlan.move)) {
        state.slotTransfer = { layout: proposal.slotPlan.layout, ref: after.observation_ref };
      }
      if (proposal.clickFocus && before.frame_hash !== after.frame_hash) {
        state.clickFocus = { accent: proposal.clickFocus.accent, ref: after.observation_ref };
      }
      if (fallback && before.available_action_refs.includes('ACTION6') && !proposal.panel) {
        if (before.available_action_refs.some(input => /^ACTION[1-4]$/.test(input))) {
          const view = observeReferenceView(state.referenceView, rows, afterRows, command, after.observation_ref);
          if (view) state.referenceView = view;
        } else {
          const link = observeLink(state.measuredLink, rows, afterRows, command, after.observation_ref,before.observation_ref);
          if (link) state.measuredLink = link;
        }
      }
      const panel = proposal.panel ? visibleCommandPanel(rows) : null;
      if (!proposal.panel && proposal.candidates.filter(key => /^ACTION[1-4]$/.test(key)).length >= 2) {
        if (fallback) {
          const joint = observeJointInput(state.jointInput ?? (proposal.jointPlan && state.jointTransfer?.epoch === before.level_epoch - 1
            ? state.jointTransfer.measured : undefined), rows, afterRows, command, after.observation_ref, proposal.jointPlan);
          if (joint) state.jointInput = joint;
        }
        const previous = state.travel, measured = observeTravel(previous, rows, afterRows, command, after.observation_ref);
        const travel = before.available_action_refs.includes('ACTION5') ? annotateTravelMarks(measured, rows) : measured;
        if (travel) state.travel = travel;
        if (travel?.grid.annotatedMarks) {
          const pressure = observePressureReserve(state.pressureReserve, travel, rows, afterRows, command, after.observation_ref, proposal.pressurePlan,
            {before:before.observation_ref, available:after.available_action_refs});
          if (pressure) state.pressureReserve = pressure;
        }
        if (before.available_action_refs.length === 4 && before.available_action_refs.every(input => /^ACTION[1-4]$/.test(input))) {
          const exchange = observeExchange(state.exchange, previous, travel, rows, afterRows, command,
            after.observation_ref, frames, proposal.exchangeSeries?.steps[index] ?? proposal.exchangePlan?.prediction);
          if (exchange) state.exchange = exchange;
          const pull = proposal.coveragePullSeries;
          const retainedPullPremises = !pull || !!state.coverage && !!previous && coveragePullReturn(state.coverage, previous, rows, afterRows, pull, index);
          const coverage = observeCoverage(state.coverage, previous, travel, rows, afterRows, command, after.observation_ref,
            proposal.pullRoute?.slice(index), retainedPullPremises);
          if (coverage) state.coverage = coverage;
          const acquired = observePushAccess(state.pushAccess, previous, travel, rows, afterRows, command, after.observation_ref, coverage);
          if (acquired) state.pushAccess = acquired;
          if (fallback && previous && travel && coverage?.motion && state.coverageTransfer?.epoch === before.level_epoch - 1) {
            const experiment = proposal.contactExperiment;
            const contactMemory = observeContactExperiment(state.contactMemory, state.coverageTransfer, coverage, previous, travel,
              rows, afterRows, command, after.observation_ref, experiment && contactExperimentAt(experiment, index));
            if (contactMemory) state.contactMemory = contactMemory;
          }
        }
      }
      if (proposal.panel) {
        const walk = proposal.panelApproach ?? proposal.panelContact;
        const step = walk?.route[index];
        if (walk?.field && step && state.panelWalker) {
          const expanded = { ...state.panelWalker, field: walk.field };
          if (confirmsPanelTranslation(expanded, rows, afterRows, step.from, step.to)) state.panelWalker = expanded;
        }
        if (!/^ACTION[1-4]$/.test(command.action_ref) && state.panelWalker?.tracked) delete state.panelWalker.tracked;
        state.lastPanelContext = destination;
        state.lastPanelInputWasClick = command.action_ref === 'ACTION6';
        if (panel) retainPanelEffect(state, panel, command, rows, afterRows, after.observation_ref, true);
        const effect = state.panelArrival && command.action_ref === 'ACTION6'
          ? state.panelEffects?.find(item => item.affected && commandKey(item.command) === action) : undefined;
        if (effect) {
          state.testedPanelTerrain = [...new Set([...(state.testedPanelTerrain ?? []), terrainTestKey(rows, effect)])];
          retainMarkerPrograms(state, effect, rows, afterRows, after.observation_ref);
        }
        const visibleEffect = effect ?? state.panelEffects?.find(item => item.affected && commandKey(item.command) === action);
        if (visibleEffect?.affected && panel && state.panelWalker && (proposal.panelTest || state.panelArrival)) {
          const beforeActor = panelActor(state.panelWalker, rows, panel.area);
          const afterActor = panelActor(state.panelWalker, afterRows, panel.area);
          const measured = panelChangeBounds(rows, afterRows, panel.area);
          const phase = state.panelTerrain?.[action];
          if (proposal.terrainStep && phase
            && (!afterActor || !sameBox(afterActor, proposal.terrainStep.actor)
              || !matchesPanelTerrain(afterRows, phase.region, proposal.terrainStep.after, afterActor))) {
            const source = proposal.terrainStep.before;
            phase.returns = phase.returns.map(edge => edge.before.every((ink, i) => ink === source[i]) ? { ...edge, after: null } : edge);
          } else if (beforeActor && afterActor && sameBox(beforeActor, afterActor)
            && (!measured || containsBox(visibleEffect.affected, measured))) {
            const learned = rememberPanelTerrain(phase, command, visibleEffect.affected, beforeActor, rows, afterRows, after.observation_ref);
            if (learned) (state.panelTerrain ??= {})[action] = learned;
          }
        }
      }
      if (proposal.panelTest) {
        state.panelTests = [...new Set([...(state.panelTests ?? []), proposal.panelTest])];
      }
      let motionReceipt: ControlledMotion | undefined;
      if (/^ACTION[1-4]$/.test(action)) {
        const playable: NativeBox = [1, 1, rows[0]!.length - 2, rows.length - 2];
        if (changedWithin(rows, afterRows, playable)) state.directionHadLocalEffect = true;
        const tested = state.testedDirections ?? [];
        if (!tested.includes(action)) state.testedDirections = [...tested, action];
      }
      delete state.clickedControl;
      if (proposal.clickedControl) {
        const { box, point, evidence, remaining } = proposal.clickedControl;
        const motion = translatedPiece(rows, afterRows, proposal.clickedControl);
        if (motion) {
          motionReceipt = { from: motion.from, to: motion.to, command: action, evidence: [evidence, after.observation_ref],
            destination: interfaceKey(after) };
          state.controlledPiece = motionReceipt;
        }
        else if (remaining.length > 1 && !changedWithin(rows, afterRows, box)) {
          state.clickedControl = { box, point, evidence, remaining: remaining.filter(key => key !== action), destination };
        }
      } else if (proposal.selectedBox && !state.directionHadLocalEffect && state.testedDirections?.length === 4
        && changedWithin(rows, afterRows, proposal.selectedBox)) {
        state.clickedControl = { box: proposal.selectedBox, point: [command.data.x!, command.data.y!], remaining: state.testedDirections,
          evidence: after.observation_ref, destination };
      }
      if (!state.recheck && action === 'ACTION5' && destination !== proposal.source) {
        const directions = proposal.candidates.filter(key => /^ACTION[1-4]$/.test(key));
        const evidence = stationaryCommandEvidence(state.transitions, proposal.source, directions);
        if (evidence) state.recheck = {
          until: state.experiments + directions.length * 3, evidence: [...evidence, after.observation_ref],
        };
      }
      rememberCommandReturn(state.transitions, source, destination, action, after.observation_ref, proposal.panel ? null : undefined);
      const trial = index === 0 && proposal.seriesTest;
      const result = trial ? checkSeries(trial, rows, afterRows) : undefined;
      // A stationary failure rejects just that command. The graph now excludes
      // it, while the original witnessed effect still applies to the same frame.
      if (!trial || source !== destination || result?.verdicts.extend !== 'contradicted') delete state.seriesEffect;
      if (index === 0 && (trial || proposal.testedControl) && proposal.selectedBox && source !== destination && !proposal.panel) {
        const receipt = { before:source, after:destination, actionTested:action, ref:before.observation_ref, evidence:after.observation_ref };
        if (trial && result?.propose.keep.includes('extend')) {
          const {role,chosen} = trial.extension;
          state.seriesEffect = { ...role, ...receipt, origin:chosen.cell, direction:chosen.direction, verdicts:result.verdicts };
        } else if (!trial) {
          const effect = learnSeries(rows,afterRows,proposal.selectedBox,receipt);
          if (effect) state.seriesEffect = effect;
        }
      }
      const clickEffect = destination !== source && command.action_ref === 'ACTION6'
        && (panel || state.directionTransfer?.epoch === before.level_epoch - 1)
        ? describeContextClick(rows, afterRows, panel, state.panelWalker) : undefined;
      state.lastChange = destination === source ? null : { destination, action, evidence: after.observation_ref,
        ...(clickEffect ? { clickEffect } : {}),
        ...(index === 0 && proposal.testedControl && proposal.selectedBox && changedWithin(rows, afterRows, proposal.selectedBox)
          ? { response: { before: source, ref: before.observation_ref, control: proposal.testedControl, box: proposal.selectedBox } } : {}) };
      const events: NativeRecord[] = motionReceipt ? [{ kind: 'sic_selected_piece_motion', ...motionReceipt }] : [];
      const reflected = command.action_ref === 'ACTION5' && before.frame_hash !== after.frame_hash && !proposal.landingOutline
        ? measureReflectedSupport(rows, afterRows, before.palette ?? []) : undefined;
      if (reflected) {
        const colors = (pixels: readonly number[]) => pixels.map(ink => before.palette?.[ink] ?? String(ink));
        const pitch = reflected.source[2] - reflected.source[0] + 1;
        const mechanism: ObservedMechanism = { effect: 'replace_surface', epoch: before.level_epoch,
          evidence: after.observation_ref, subject: colors(reflected.subject), context: colors([reflected.medium]),
          result: colors(reflected.result), footprint: [pitch, pitch], consumesSubject: true };
        state.reflectedSupport = { site: reflected.landing, mechanism };
        events.push({ kind: 'sic_reflected_support_formed', source: reflected.source, landing: reflected.landing,
          pivot: reflected.pivot, distance: reflected.distance, evidence: [before.observation_ref, after.observation_ref] });
      }
      const earlierSupport = state.reflectedSupport;
      if (earlierSupport && !earlierSupport.mechanism.supportsActor && proposal.landingOutline
        && sameBox(earlierSupport.site, proposal.landingOutline.landing) && reachedLandingOutline(afterRows, proposal.landingOutline)) {
        state.reflectedSupport = { ...earlierSupport, mechanism: { ...earlierSupport.mechanism, supportsActor: after.observation_ref } };
        const [left, top, right, bottom] = proposal.landingOutline.landing;
        const outlineInk = rows[Math.floor((top + bottom) / 2)]![Math.floor((left + right) / 2)]!;
        state.reflectiveSelection = { outline: proposal.landingOutline, frame: after.frame_hash,
          trigger: command.action_ref, outlineColor: before.palette?.[outlineInk] ?? String(outlineInk), evidence: after.observation_ref };
      }
      const reflection = state.reflectiveSelection;
      if (reflection && proposal.landingPeer && selectionReachedPeer(afterRows, proposal.landingPeer)) {
        const { ink, peerInk, candidate } = proposal.landingPeer, pitch = candidate[2] - candidate[0] + 1;
        const colors = [ink, peerInk].map(value => after.palette?.[value] ?? String(value));
        const middle = Math.floor(pitch / 2);
        const silhouette = Array.from({ length: pitch * pitch }, (_, index) =>
          index % pitch === middle || Math.floor(index / pitch) === middle ? 1 : 0).join('');
        state.reflectiveRoster = { effect: 'selectable_reflection_roster', epoch: after.level_epoch, evidence: after.observation_ref,
          subject: colors, context: [reflection.trigger, reflection.evidence], result: [silhouette, reflection.outlineColor], footprint: [pitch, pitch] };
      }
      const reserve = state.pressureReserve;
      if (reserve?.shortage === after.observation_ref && reserve.gate && reserve.bridge) {
        events.push({ kind: 'sic_pressure_weight_shortage_observed', mark: reserve.gate.mark, gate: reserve.gate.cell,
          movableWeights: 0, evidence: [...new Set([...reserve.refs, reserve.bridge.ref])] });
      }
      const exchange = state.exchange?.last;
      if (exchange?.ref === after.observation_ref) {
        events.push({ kind: 'sic_position_exchange_observed', actorFrom: exchange.from, actorTo: exchange.to,
          pieceFrom: exchange.to, pieceTo: exchange.from, turns: exchange.turns, evidence: [before.observation_ref, exchange.ref] });
      }
      const transport = state.exchange?.lastTransport;
      if (transport?.ref === after.observation_ref) {
        events.push({ kind: 'sic_exchange_transport_observed', gate: transport.gate, control: transport.control,
          support: transport.support, evidence: [before.observation_ref, transport.ref] });
      }
      const coverage = state.coverage, deadlock = coverage?.deadlock;
      const pull = coverage?.lastPull;
      if (pull?.ref === after.observation_ref) {
        events.push({ kind: 'sic_coupled_pull_observed', from: pull.from, to: pull.to, actor: pull.actor,
          evidence: [before.observation_ref, pull.ref] });
      }
      if (coverage?.layout && deadlock?.ref === after.observation_ref) {
        events.push({ kind: 'sic_coverage_deadlock_observed', pieces: deadlock.bodies, marks: coverage.layout.marks,
          evidence: [...new Set([...coverage.refs, deadlock.ref])] });
      }
      let reviewEvidence: string | undefined = reflected
        ? `The solid piece left ${panelPosition(reflected.source)} and a patterned foothold appeared at ${panelPosition(reflected.landing)}. Both positions lie ${reflected.distance} ${reflected.distance === 1 ? 'cell' : 'cells'} from the same diagonal piece on perpendicular lines.`
        : fallbackObservation ?? (!proposal.coveragePullSeries ? coverageReturn?.observed : undefined);
      const rankedTravel = !reviewEvidence && !scored && before.level_epoch === after.level_epoch && before.state === after.state && proposal.rankedTravel
        ? reviewRankedTravel(proposal.rankedTravel.grid, proposal.rankedTravel.actor, proposal.rankedTravel.target, rows, afterRows, frames ?? [],
          proposal.rankedTravel.test, proposal.rankedTravel.projectedLanding)
        : undefined;
      if (rankedTravel) reviewEvidence = rankedTravel.reviewEvidence;
      if (proposal.panel && action.startsWith('ACTION6:')) {
        for (const [tool, item] of Object.entries(state.animatedPanelControls ?? {})) {
          const held = item.held;
          if (!held) continue;
          const transfer = measurePanelTransport(rows, afterRows, proposal.panel.area, held);
          const aligned = !transfer && measureAlignedTool(afterRows, proposal.panel.area, held.tool);
          if (aligned && sameBox(aligned.tool, held.tool)) item.held = aligned;
          const actor = state.panelWalker && panelActor(state.panelWalker, rows, proposal.panel.area);
          const motion = state.panelMechanismMotions?.find(candidate => candidate.tool === tool
            && commandKey(candidate.footing.command) === action && actor && sameBox(actor, candidate.footing.contact));
          const footing = motion?.footing ?? (transfer ? proposal.revealedControl : undefined);
          if (footing && actor && sameBox(actor, footing.contact)) {
            const pose = panelTransportPose(held), next = transfer ? panelTransportPose(transfer)
              : unchangedPanelTransport(rows, afterRows, held) ? pose : null;
            rememberCommandReturn(item.transportReturns ??= {}, pose, next, transportCommand({ footing }), after.observation_ref, null);
          }
          if (!transfer) continue;
          item.held = { tool: transfer.tool, support: transfer.support };
          item.transport = after.observation_ref;
          events.push({ kind: 'sic_panel_tool_carried_support', command: action, delta: transfer.delta,
            tool: transfer.tool, support: transfer.support, evidence: [before.observation_ref, after.observation_ref] });
          reviewEvidence = 'The tool and its support moved by the same measured displacement.';
        }
      }
      if (proposal.mechanismMove) {
        state.testedMechanismMotions = [...new Set([...(state.testedMechanismMotions ?? []), proposal.mechanismMove.trial])];
      }
      if (proposal.panel && state.panelWalker && (proposal.panelApproach || proposal.panelComparison)) {
        const actor = panelActor(state.panelWalker, afterRows, proposal.panel.area);
        const trial = proposal.panelApproach?.target ?? proposal.panelComparison!;
        const step = proposal.panelApproach?.route[index];
        if (!step || !actor || !sameBox(actor, step.to)) {
          finishPanelTrial(state, trial.key);
        } else if (sameBox(actor, trial.marker)) {
          if (state.transitions[destination]?.some(edge => edge.action === commandKey(trial.control.command))) {
            finishPanelTrial(state, trial.key);
          } else state.panelMarker = { trial, observation: after.observation_ref };
        }
        if (proposal.panelComparison) {
          const displaced = !!actor && !sameBox(actor, trial.marker);
          if (displaced) {
            state.panelArrival = after.observation_ref;
            const sources = state.panelSources ??= [];
            if (!sources.some(source => source.command === action && sameBox(source.marker, trial.marker))) {
              sources.push({ marker: trial.marker, command: action, evidence: after.observation_ref });
            }
            const destinations = state.panelDestinations ??= [];
            if (!destinations.some(destination => sameBox(destination, actor))) destinations.push(actor);
          }
          events.push({ kind: 'sic_panel_control_marker_return', command: action,
            marker: trial.marker, control: trial.control.box, destination: actor ?? null, displaced,
            evidence: [trial.control.evidence, before.observation_ref, after.observation_ref] });
        }
      }
      if (proposal.panel && state.panelWalker && proposal.panelContact) {
        const { target, route } = proposal.panelContact;
        const actor = panelActor(state.panelWalker, afterRows, proposal.panel.area);
        const followed = !!actor && sameBox(actor, route[index]!.to);
        const reached = followed && sameBox(actor, target.box);
        if (!followed || reached) state.testedPanelContacts = [...new Set([...(state.testedPanelContacts ?? []), target.key])];
        if (followed && after.available_action_refs.includes('ACTION6')) {
          const buttons = newlyVisibleControls(panel, afterRows);
          if (buttons.length) {
            const controls = state.revealedPanelControls ??= [];
            for (const button of buttons) {
              const command = panelPoint(button);
              if (!controls.some(item => commandKey(item.command) === commandKey(command) && item.ink === button.color)) {
                controls.push({ command, box: button.bbox, contact: actor, ink: button.color,
                  before: before.observation_ref, observation: after.observation_ref });
              }
            }
            events.push({ kind: 'sic_panel_contact_revealed_controls', contact: actor, controls: buttons.map(button => button.bbox),
              evidence: [before.observation_ref, after.observation_ref] });
            reviewEvidence = buttons.length === 1 ? 'Contact with the object revealed a new panel command.'
              : `Contact with the object revealed ${buttons.length} new panel commands.`;
          }
        }
      }
      let retestAnimation: NativeRecordResult['resolutionAnimation'];
      if (proposal.revealedControl) {
        delete state.revealedPanelControl;
        if (state.revealedPanelControls) state.revealedPanelControls = state.revealedPanelControls.filter(item =>
          commandKey(item.command) !== action || item.ink !== proposal.revealedControl!.ink);
        if (proposal.panel) {
          const changed = changedWithin(rows, afterRows, proposal.panel.area) || changedWithin(rows, afterRows, proposal.panel.panel);
          if (changed && !proposal.retestedControl) for (const [tool, item] of Object.entries(state.animatedPanelControls ?? {})) {
            const delta = panelToolTranslation(rows, afterRows, proposal.panel.area, item.region);
            if (!delta) continue;
            const motions = state.panelMechanismMotions ??= [];
            const known = motions.find(motion => motion.tool === tool && commandKey(motion.footing.command) === action
              && sameBox(motion.footing.contact, proposal.revealedControl!.contact));
            if (known) {
              if (known.delta?.some((value, i) => value !== delta[i])) known.delta = null;
            } else motions.push({ footing: proposal.revealedControl, delta, tool, evidence: after.observation_ref });
          }
          const animation = !changed ? measureReturningAnimation(rows, afterRows, frames, proposal.panel.area) : undefined;
          const known = proposal.retestedControl;
          const region = animation?.box ?? known?.region;
          if (region) {
            const controls = state.animatedPanelControls ??= {};
            const tested = known && sameBox(known.region, region) ? known.tested : [];
            const dock = known?.dock ?? (animation && findPanelDock(rows, proposal.panel.area, region));
            const aligned = known?.dock && changed ? centeredToolRegion(known.region, known.dock) : undefined;
            const held = aligned && changedWithin(rows, afterRows, aligned) ? measureAlignedTool(afterRows, proposal.panel.area, aligned) : undefined;
            const changedAtDock = held ? after.observation_ref : known?.changedAtDock;
            controls[action] = { control: proposal.revealedControl, region: held?.tool ?? region, frames: animation?.frames ?? known!.frames,
              evidence: animation ? after.observation_ref : known!.evidence, lastTestRef: after.observation_ref,
              ...(dock ? { dock } : {}), ...(changedAtDock ? { changedAtDock } : {}),
              ...(held ? { held } : {}),
              tested: [...new Set([...tested, panelTestKey(action, rows, region)])] };
          }
          events.push({ kind: 'sic_panel_revealed_control_return', command: action,
            contact: proposal.revealedControl.contact, control: proposal.revealedControl.box,
            changed, ...(animation ? { animation } : {}), evidence: [before.observation_ref, after.observation_ref] });
          const frameIndex = animation ? animation.frames[0]! - 1 : -1;
          if (animation && proposal.retestedControl && frames[frameIndex]) retestAnimation = {
            frameIndex, bounds: animation.box, comparison: 'tracked_sites',
            focus: [{ label: 'Area that changed during the animation', box: animation.box }],
          };
          reviewEvidence ??= animation ? 'The settled playing surface and panel stayed the same.'
            : changed ? 'The new control changed the visible state.' : 'The tested control left the visible state unchanged.';
        }
      }
      let markerAnimation: NativeRecordResult['resolutionAnimation'];
      let markerFinding: NativeRecordResult['resolutionFinding'];
      const markerProgram = proposal.markerProgramming;
      if (!completion && markerProgram && before.level_epoch === after.level_epoch && before.state === after.state) {
        const marker = markerProgram.program.source.marker, peer = markerProgram.peer;
        const pattern = panelMarkerCode(afterRows, marker), destination = panelMarkerCode(afterRows, peer);
        const reading = panelPosition(marker);
        if (!pattern || (markerProgram.depth === 1 && !destination)) {
          const observed = `The return leaves the comparison between the source at ${reading} and the destination mark uncertain.`;
          markerFinding = { verdict: 'undecided', observed };
        } else if (pattern === markerProgram.program.code && (markerProgram.depth > 1 || destination === pattern)) {
          const observed = destination === pattern
            ? `The source mark at ${reading} now matches the destination mark at ${panelPosition(peer)}. The next transfer can test the landing.`
            : `The source mark at ${reading} shows the predicted first pattern. The match with the destination is still to be checked.`;
          markerFinding = { verdict: 'supported', observed };
        } else {
          const observed = `The source mark at ${reading} did not take the projected pattern.`;
          markerFinding = { verdict: 'refuted', observed };
        }
        reviewEvidence = markerFinding.observed;
        markerAnimation = observedTrackedRegions(frames ?? [], afterRows, [
          { label: 'Returned source mark', box: marker }, { label: 'Proposed destination mark', box: peer },
        ]);
      }
      if (proposal.panel && proposal.panelTest && command.action_ref === 'ACTION6') {
        const { area } = proposal.panel;
        const translations = measureComponentTranslations(rows, afterRows, part => part.area >= 4 && part.area < 256
          && part.bbox[0] >= area[0] && part.bbox[1] >= area[1] && part.bbox[2] <= area[2] && part.bbox[3] <= area[3]);
        if (translations.length) events.push({ kind: 'sic_panel_control_translation', command: action,
          translations: translations.map(({ from, to, displacement }) => ({ from: from.bbox, to: to.bbox, displacement })),
          evidence: [before.observation_ref, after.observation_ref] });
      }
      const repeated = !completion && !reviewEvidence && proposal.repeatedProbe
        ? observeRepeatedClick(proposal.repeatedProbe, rows, afterRows) : undefined;
      let framedObservation: Record<string,unknown> | undefined;
      if (!completion) reviewEvidence ??= repeated?.observed ?? observeSharedTrialReturn(before, after, command, rows, afterRows,
        facts=>{ framedObservation=facts; });
      const repeatedAnimation = repeated ? observedTrackedRegions(frames ?? [], afterRows, repeated.focus) : undefined;
      const resolutionFinding = !completion ? markerFinding ?? checkPanelToolMove(proposal, rows, afterRows)
        ?? rankedTravel?.resolutionFinding : undefined;
      const outline = proposal.landingOutline;
      const peer = proposal.landingPeer;
      const crossingSites = reflected ? [
        { label: 'Starting solid piece', box: reflected.source },
        { label: 'Diagonal piece', box: reflected.pivot },
        { label: 'Formed foothold', box: reflected.landing },
      ] : outline ? [
        { label: 'Starting position', box: outline.actor },
        { label: 'Outlined landing tested', box: outline.landing },
      ] : peer ? [
        { label: 'Previously selected piece', box: peer.selected },
        { label: 'Piece whose selection was tested', box: peer.candidate },
      ] : [];
      const crossingAnimation = crossingSites.length ? observedTrackedRegions(frames ?? [], afterRows, crossingSites) : undefined;
      let unchangedSurface: NativeRecordResult['resolutionAnimation'];
      if (!completion && proposal.panelTest && proposal.panel && before.level_epoch === after.level_epoch
        && before.state === after.state && !changedWithin(rows, afterRows, proposal.panel.area)) {
        const { area, panel } = proposal.panel;
        unchangedSurface = observedSettledRegions(rows, afterRows, [{ label: 'Settled playing surface', box: area },
          { label: 'Visible controls after the command', box: panel }]);
        const controlsChanged = changedWithin(rows, afterRows, panel);
        reviewEvidence ??= controlsChanged ? 'The visible controls changed while the settled playing surface stayed the same.'
          : 'The settled playing surface and the visible controls stayed the same.';
      }
      const checkedAnimation = carryAnimation ?? exchangeAnimation ?? coverageReturn?.animation ?? crossingAnimation ?? repeatedAnimation ?? markerAnimation ?? retestAnimation ?? rankedTravel?.animation
        ?? (fallbackObservation && proposal.fallbackProjection ? observeFallbackAnimation(proposal.fallbackProjection, afterRows, frames ?? []) : undefined) ?? unchangedSurface;
      const visibleMovement = !completion && !reviewEvidence && !resolutionFinding && !accessAnimation && !crossingAnimation && !coverageReturn?.animation && !exchangeAnimation && !carryAnimation
          && before.level_epoch === after.level_epoch && before.state === after.state && before.frame_hash !== after.frame_hash
          && /^ACTION[1-4]$/.test(command.action_ref)
        ? observeMeasuredProfileDirection(before, command, rows, afterRows, frames ?? [], after)
          ?? observeInputMovement(rows, afterRows, frames ?? [], before.palette ?? []) : undefined;
      const interrupted = interruptedWalks.get(proposal);
      const walkChange = interrupted?.ref === after.observation_ref ? interrupted : undefined;
      if (walkChange) state.lastWalkInterruption = walkChange.ref;
      const walkingImage = walkChange && observedTrackedRegions(frames ?? [], afterRows, walkChange.focus);
      const inputChoice = (proposal.steps?.[index]?.resolutionExplanation as { choice?: ChoiceRationale } | undefined)?.choice;
      const inputObservation = !completion && !reviewEvidence && !resolutionFinding && !checkedAnimation
        && !accessAnimation && !visibleMovement && !walkingImage && !proposal.repeatedProbe ? measureInputReturn(inputChoice,
        before, after, command, rows, afterRows, frames ?? []) : undefined;
      const groupObservation = repeated && inputChoice?.facts.rectangle && !resolutionFinding
        ? measureInputReturn(inputChoice, before, after, command, rows, afterRows, frames ?? []) : undefined;
      const restored = recordRegions(inputObservation, rows, afterRows);
      const inputImage = inputObservation ? observedTrackedRegions(frames ?? [], afterRows, [
        { label: 'Board compared before and after the input', box: [0, 0, rows[0]!.length - 1, rows.length - 1] },
        ...(inputObservation.target ? [{ label: 'Clicked shape', box: inputObservation.target.box }] : []),
        ...(inputObservation.rectangle ? [{ label: 'Rectangle whose width changed', box: inputObservation.rectangle.before }] : []),
      ]) : undefined;
      if (inputImage && command.action_ref !== 'ACTION6' && inputObservation?.changedPixels === 0 && inputObservation.sameCommands
        && !inputObservation.changedFrames && inputObservation.frames && !reviewEvidence)
        reviewEvidence = stationaryInputReport(command.action_ref);
      return completion ? { ...completion, events, ...channelRecord } : { events, ...channelRecord, ...(reviewEvidence ? { reviewEvidence } : {}),
        ...(groupObservation ? { resolutionObservation: groupObservation }
          : inputObservation ? { resolutionObservation: restored ? { ...inputObservation, restored } : inputObservation }
          : framedObservation ? { resolutionObservation: framedObservation } : {}),
        ...(inputImage ? { resolutionAnimation: inputImage } : {}),
        ...(resolutionFinding ? { resolutionFinding } : {}),
        ...(checkedAnimation ? { resolutionAnimation: checkedAnimation } : {}), ...accessAnimation, ...visibleMovement,
        ...(walkingImage ? { resolutionAnimation: walkingImage } : {}) };
    },
    requestedStopReason(observation) {
      if (state.fieldLoss?.ref === observation.observation_ref) {
        return state.fieldRecovered?.includes(state.fieldLoss.key) ? 'sic_resource_loss_already_recovered' : sicObservedWeightShortage;
      }
      if (state.exchangeThreat?.evidence[1] === observation.observation_ref) return sicObservedGameOver;
      if (state.pressureReserve?.shortage === observation.observation_ref) return sicObservedWeightShortage;
      if (state.pullCircuitDeadlock?.ref === observation.observation_ref) return observedCoverageDeadlock;
      const coverage = state.coverage, proof = coverage?.deadlock;
      if (!coverage || !proof || proof.ref !== observation.observation_ref) return null;
      return coverage.recovered.includes(proof.key) ? 'sic_coverage_deadlock_already_recovered' : observedCoverageDeadlock;
    },
    requestedStopRationale(observation, reason) {
      const ref = observation.observation_ref;
      const loss = state.fieldLoss;
      if (reason === sicObservedWeightShortage && loss?.ref === ref) return choiceRationale('recovery.source_weight_shortage',
        compareTerms(reasonCount('piece', loss.available, undefined, 'available'), 'is less than', reasonCount('piece', loss.required, undefined, 'required')),
        { available: loss.available, required: loss.required, dependencies: loss.dependencies, marks: loss.marks }, [ref]);
      const reserve = state.pressureReserve;
      if (reason === sicObservedWeightShortage && reserve?.shortage === ref && reserve.gate && reserve.bridge) return choiceRationale('recovery.source_pressure_weight_lost',
        reasonSentences(reasonAction('have', { subject: reasonNoun('board'), object: reasonCount('piece', 0, undefined, 'movable') }),
          reasonAction('require', { subject: reasonNoun('passage', { modifier: 'closed' }), object: reasonNoun('control', { modifier: 'held' }) })),
        { losses: reserve.losses, initialPieces: reserve.initialPieces, gate: reserve.gate, bridge: reserve.bridge, remainingPieces: 0 }, [ref, ...reserve.refs]);
      if (reason === sicObservedGameOver && state.exchangeThreat?.evidence[1] === ref) return choiceRationale('recovery.source_exchange_threat',
        reasonAction('end', { subject: reasonNoun('transfer', { modifier: 'observed' }), object: reasonNoun('trial'), tense: 'past' }),
        { threat: state.exchangeThreat }, state.exchangeThreat.evidence);
      if (state.pullCircuitDeadlock?.ref === ref && state.pullCircuit && state.pullCircuitStart) return choiceRationale('recovery.source_circuit_deadlock',
        reasonSentences(reasonAction('have', { subject: reasonNoun('model', { modifier: 'current' }), object: reasonCount('route', 0) }),
          reasonAction('have', { subject: reasonNoun('arrangement', { modifier: 'initial' }), object: reasonNoun('route', { modifier: 'projected' }) })),
        { start: state.pullCircuitStart, current: state.pullCircuit.pose, gates: state.pullCircuit.field.gates,
          currentRouteExists: false, initialRouteExists: true }, [ref, ...(state.coverageTransfer ? [state.coverageTransfer.ref] : [])]);
      const coverage = state.coverage;
      if (coverage?.deadlock?.ref === ref && coverage.layout) return choiceRationale('recovery.source_coverage_deadlock',
        reasonAction('have', { subject: reasonNoun('model', { modifier: 'measured' }), object: reasonCount('assignment', 0),
          destination: { preposition: 'between', term: reasonNoun('mark', { plural: true, modifier: 'visible' }) } }),
        { pieces: coverage.deadlock.bodies, marks: coverage.layout.marks, rejectedSurfaces: coverage.walls, assignmentPossible: false },
        [ref, ...coverage.refs]);
      return undefined;
    },
    stateAfterActionUndo(entry, { cause, observed, restored }) {
      const fact = state.fieldConversion;
      const measured = state.fieldCarry;
      if (
        cause !== sicReversibleProbe ||
        !fact ||
        !measured ||
        observed.level_epoch !== restored.level_epoch ||
        observed.level_epoch !== state.epoch ||
        observed.frame_hash !== fact.change.returnedImage
      )
        return;
      const acquired = retainConversion(
        fact,
        observed.observation_ref,
        restored.observation_ref,
        restored.frame_hash,
      );
      if (!acquired || !restored.available_action_refs.includes(acquired.action)) return;
      const step = measured.controls[acquired.action];
      if (
        !step ||
        step.ref !== observed.observation_ref ||
        measured.supportRef !== step.ref ||
        measured.support !== acquired.product
      )
        return;
      // Only the direction and the observed change of role survive. The
      // new support no longer exists. Carrying a weight intact still has
      // to be witnessed separately on the restored board.
      const earlier = entry as State;
      const start = earlier.epoch === restored.level_epoch ? earlier : initial(restored.level_epoch);
      const old = start.fieldCarry;
      const fieldCarry: FieldCarryMemory = {
        ...old,
        profile: measured.profile,
        controls: { ...old?.controls, [acquired.action]: step },
        tried: [...new Set([...(old?.tried ?? []), acquired.action])],
        support: acquired.product,
        supportRef: step.ref,
        acquired,
      };
      return { ...start, fieldCarry };
    },
    stateAfterLevelReset(observation, rows, entry, cause) {
      const { fieldLoss, fieldCarry, fieldConsumption } = state;
      if (cause === sicObservedWeightShortage && fieldLoss && fieldCarry && fieldConsumption && state.epoch === observation.level_epoch
        && fieldResourceRestored(fieldCarry, rows, fieldLoss)) {
        const { supportAt: _supportAt, seenFloor: _seenFloor, ...retained } = fieldCarry;
        return { ...initial(observation.level_epoch), fieldCarry: retained, fieldCarryMarks: fieldLoss.marks,
          fieldRecovered: [...state.fieldRecovered ?? [], fieldLoss.key],
          fieldRefutedLoss: { source: fieldConsumption.source, action: fieldConsumption.action } };
      }
      if (cause === sicObservedGameOver && state.exchangeThreat && state.exchangeTransfer && state.epoch === observation.level_epoch) {
        // The level-entry checkpoint can still describe the preceding epoch.
        // Preserve that epoch so the planner rebinds the reset board.
        return { ...initial(observation.level_epoch), ...entry,
          exchangeTransfer: state.exchangeTransfer, exchangeThreat: state.exchangeThreat };
      }
      const { pullCircuit, pullCircuitStart, pullKnowledge, coverageTransfer } = state;
      if (state.pullCircuitDeadlock && pullCircuit && pullCircuitStart && pullKnowledge && coverageTransfer
        && matchesPullCircuit(pullKnowledge, pullCircuit.field, pullCircuitStart, rows)) {
        return { ...initial(observation.level_epoch), pullKnowledge, coverageTransfer, pullCircuitStart,
          pullCircuit: { field: pullCircuit.field, pose: pullCircuitStart }, pullCircuitRecovered: true };
      }
      if (!state.travel || !state.coverage?.deadlock && !state.pressureReserve?.shortage) return;
      const { grid, moves, refs } = state.travel;
      const pieces = readTravelGrid(rows, grid).pieces;
      if (pieces.length !== 1) return;
      return { ...initial(observation.level_epoch),
        ...(state.coverage?.deadlock ? { coverage: retainCoverageAfterReset(state.coverage) } : {}),
        ...(state.pressureReserve?.shortage ? { pressureReserve: retainPressureReserve(state.pressureReserve) } : {}),
        travel: { grid, moves, refs, actor: pieces[0]!, visited: pieces, supports: [], tested: {},
          altered: [], controls: [], completed: [], switches: {}, stalled: 0 } };
    },
    observedMechanisms: () => [...(state.reflectedSupport ? [state.reflectedSupport.mechanism] : []),
      ...(state.reflectiveRoster ? [state.reflectiveRoster] : [])],
    state: () => ({ ...state }),
    restore(value: NativeRecord) { state = structuredClone(value as State); },
  } satisfies NativeFamily<Proposal>;
  return family;
}
