import { createdAccess, useCreatedAccess, type CreatedAccess } from './inner-voice-created-access.ts';
import { diagonalAperture, outlinedAperture } from './visible-reflection.ts';
import { continueHandover, startHandover } from './observed-handover.ts';
import { readStraightExchange, retainStraightExchange } from './observed-exchange-range.ts';
import { planExchange, exchangeSpan, checkExchange, type RangeInquiry } from './relay-range-inquiry.ts';
import type { SpanReceipt } from './inner-voice-span.ts';
import { relayPhases } from './relay-phases.ts';
import { sharedMark, bindMarkedMotion } from './visible-shared-mark.ts';
import { planCoincidence, continueSignal, receiveSignal, signalAgrees, type JointSignal } from './relay-coincidence.ts';
import { planConstruction, checkConstruction, type Construction } from './relay-construction.ts';
import { solveRequirements } from './relay-requirements.ts';
import { prepareMaintenance, continueMaintenance, contactResult, testingContact, recordMaintenance, type Maintenance } from './relay-maintenance.ts';
import {composeAccess,carries,type Access} from './coherence-access.ts';
import {explainSuccess,otherSituations,type Explanation,type Application} from './coherence-transfer.ts';
import {disputeFor,type Dispute,type CoherenceClaim} from './coherence-library.ts';
import {composeSupportedRoute} from './supported-route.ts';
import { findFrameContactTrial } from './frame-contact-trial.ts';
import {projectExchange,type ExchangeProof,type Projection} from './exchange-projection.ts';
import { observedPressureRecoveryGroup } from './public-input-exploration.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { loadControlHoldingPolicy } from '../logos-engine/v6-control-language.ts';
import {
  checkExperimentReturn, experimentInstruction, experimentTransitionId, experimentTransitions, planExperiment, prepareExperiment,
  recoverExperimentRoute, type ExperimentFact, type ExperimentGoal, type SpatialExperiment,
} from './experiment-grammar.ts';
import { explainClaims } from './experiment-justification.ts';
import { colorName } from './contact-discoveries.ts';
import {
  type RelayDestinationDeficit,
  findRelayPlan,
  relayControlOccupied,
  relayControlWeighted,
  relayGateClosed,
  relayPlatformAvailable,
  relayReflectionTargets, projectRelayReflection,
  relayTransitionKey,
  relayTranslationIndependentOfGate,
  type RelayModel,
  type RelayState,
  type RelayStep,
  type RelayPlatform,
} from './observed-relay-plan.ts';
import {
  type NativeBoardFocus,
  type NativeBox,
  type NativeReturnAnimation,
  type NativeCommand,
  type NativeExecution,
  type NativeFamily,
  type NativeObservation,
  type NativeRecord,
  type NativeRows,
  sicObservedGameOver,
  sicObservedControlRecovery,
  sicObservedMotionCycle,
  sicObservedRecoverableSupportRoute,
  sicObservedUnplannedMaterialLoss,
  sicReversibleProbe,sicProbeReset,
} from '../logos-engine/v6-native-types.ts';
import {
  sitePoint,
  observeTransport,
  poseId,
  readTransport,
  transportState,
  type TransportMemory,
  type TransportStep,
  type TransportForecast,
  sameSites,
} from './transport-observations.ts';
import {
  reflectedControlAccess,
  reserveSpanApproach,
  releaseForSharedDestinations,
  planHydraulicRelay,
  qualifyHydraulicPrefix,
} from './observed-hydraulic-relay.ts';
import { maximumResolutionExplanationLength } from './plan-step.ts';
import { observedCommandLabel } from './public-command-label.ts';
import { boardOf, type CargoState, accessBridges, firstCargoMove } from './alignment-exploration.ts';
import { mechanismDisposition, type ObservedMechanism } from './mechanism-evidence.ts';
import { lightness, inferFrameRoleGrid, proposeFrameRoles } from './frame-role-hypotheses.ts';
import { observedCompletionFrame, observedTrackedRegions, projectedMoveBetween } from './completion-evidence.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { closesOnPress, confirmRemoteBarrier, type RemotePhaseSample } from './remote-phase-barrier.ts';
import { floorComponent, planCargoHandoff } from './relay-cargo-handoff.ts';
import { commuteHandoff, handoffWorld, resumeHandoff } from './relay-handoff-search.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import {
  measurePhaseWitness,
  compareMeasuredPhase,
  platformGlyph,
  measuredPhasePolicy,
  type PhaseResumePolicy,
  type PhaseWitness,
} from './observed-phase-witness.ts';
import {
  planPlatformRelay,
  platformAvailable,
  type PlatformPose,
  type PlatformRelayModel,
  type PlatformStep,
} from './observed-platform-relay.ts';
import { sicNeedId } from './need-identity.ts';
import { actorChoiceRationale, actorStopRationale, type ActorChoiceFacts, type ActorChoiceSelection, type ActorStopFacts } from './choice-actor-rationales.ts';
import { withRoutePremise } from './actor-route-premise.ts';
import { measureRelayReturn } from './actor-relay-return.ts';
import { withImmediateActorObligations } from './choice-actor-obligations.ts';
import { withActorRouteExpectation, type ActorRouteForecast } from './choice-actor-expectation.ts';
import { withActorRevisionRecoveryEvidence, type ActorRevisionRecoveryDetail, type RevisionReflectorObservation, type RevisionRouteSearch } from './actor-revision-recovery-evidence.ts';
import { chooseTransport } from './compose-transport.ts';
import { composePlan } from './effect-composer.ts';
import { isolatesControlChange } from './control-contrast.ts';
import { orderEffectOffers, recordEffectUsefulness, revisitedEffect, type EffectUsefulnessMemory } from './effect-usefulness.ts';
import { minimumAssignment } from './minimum-assignment.ts';
import { planConditionalAccess } from './access-policy.ts';
import { usefulExperiment } from './inner-voice-information.ts';
import { coverageLayout, coverageGateChanged, measuredJointMotion, observeCoverage, readCoverage, registerCoverage, type Coverage } from './controlled-coverage.ts';
import { proposeCoverage } from './plan-controlled-coverage.ts';
import { recordTransition, repeatedReturns, reviseSubgoal, type TransitionMemory } from './subgoal-revision.ts';
import {
  emptyBattery,
  inputKey,
  observeBatteryRecovery,
  planElementTest,
  recordBatteryEdge,
  recordElementTest,
  recordInterruptedTest,
  type BatteryDecision,
  type BatteryMemory,
  type TestInput,
} from './element-test-battery.ts';

export const observedActorCompositionId = 'sic_observed_actor_composition';

type Point = readonly [number, number];
type Cell = string;
type Actor = {
  ink: number;
  cell: Cell;
  marker: number | null;
};
type Shape = {
  pitch: number;
  phase: Point;
  mask: number[];
  inks: number[];
  floor: number;
  backing: number;
  witnessedPeerRim?: true;
  supportAccent?: number;
};
type Direction = {
  action: string;
  axis: Point;
  evidence: string;
};
type CalibrationMove = { actor: number; command: string; from: Cell; to: Cell; evidence: string };
// Capacity is the length of a witnessed displacement, a lower bound.
type Role = {
  transpose?:ExchangeProof;
  spans?:SpanReceipt[];
  moved: boolean;
  contact: boolean;
  capacity: number;
  effects: Record<string, string>;
  controls?: Direction[];
  pull?:string;
  exchange?: {
  actor?:string;
  cargo?:string;
  bent?:string;
};
  verifiedPush?:string;
  parallel?: {radius:number; evidence:string};
  exchanges?: RemoteExchange[];
  jointMotion?: { reach: number; evidence: string; pieceReach?: number };
};
type SupportLaw = {
  medium: string;
  pattern: string[];
  evidence: string;
  subject?: readonly string[];
};
import { preserveMotion, transferMotion, type MotionTransfer } from './motion-transfer.ts';
type RoleTransfer = {
  motionRoles?:MotionTransfer;
  weightedAccess?: string;
  loadControlContour?:{appearance:string;evidence:string};
  interface: string;
  motif: string;
  roles: Record<string, Role>;
  directions: Direction[];
  explanations?:Explanation[];
  verifiedRoster?: {colors:string[]; observation:string; boundary:string};
  trigger?: string;
  triggerEvidence?: string;
  gateReaction?: string;
  projectionColor?: string;
  support?: SupportLaw;
  goalColor?: string;
};
type DetachedReflector = {
  cell: Cell;
  appearance: string;
  substrate: string;
  arms: Point[];
  opaque: (number | null)[];
};
type DetachedMotion = {
  stage: number;
  origin: Cell;
  receiver: Cell;
  local: Cell[];
  seats: {cell: Cell; appearance: string}[];
  activeFrom: Cell;
  activeTo: Cell;
  receiverWasControl: boolean;
  reflector?: DetachedReflector;
};
type DetachedStroke = DetachedMotion & {reflector: DetachedReflector; before: string; after: string};
type DetachedPhaseSite = {cell: Cell; released: string; pressed: string};
type DetachedRoute = {site: DetachedPhaseSite; route: RelayStep[]};
type DetachedSupport = {cell: Cell; active: string};
type DetachedPulse = {reference: string; confirmed: boolean; receiver: Cell | undefined; support: DetachedSupport[]};
type DetachedControl = {
  control: Cell;
  required: Cell;
  outputs: DetachedPhaseSite[];
  evidence: string[];
  release?: string;
  finished?: DetachedPulse;
  continuation?: DetachedRoute & {at: string};
  failed?: Cell[];
  loaded?: string;
  retested?: string;
  finishRoute?: {at: string; route: RelayStep[]};
  finishFailed?: string;
};
type DetachedQuestion = {
  target: Cell;
  required: Cell;
  before: RelayState;
  after: RelayState;
  arrives: boolean;
  payload?: true;
  pulse?: true;
  continuation?: DetachedRoute;
  finish?: {route: RelayStep[]};
};
type LoadHeldGate = {
  control: Cell;
  weight: string;
  site: Cell;
  open: string;
  evidence: string[];
  sourceActor: number;
  retained?: string;
};
import { startMotionStudy, startControlledStudy, motionCell, nextMotion, passageMotion, relayProjectionTrial, admitMotion, checkMotion, recordMotion, type MotionInstruction, type MotionStudy } from './motion-study.ts';

import {loadHandlePolicy,type HandlePolicy} from '../logos-engine/v6-handle.ts';
import { clearancePhases } from './handle-joint.ts';
import { canonical } from '../logos-engine/canonical.ts';
import { reviewStep, type Projection as Series, type TransitionPilot } from './algebra/transitions.ts';
import { observedHandles, projectHandles } from './transition-readers.ts';
import {compareTurnRoutes,recoverTurn} from './contour-recovery.ts';
import {startHandles,nextHandles,recordHandle,handleGuard,handleCheck,type HandleStep,type HandleStudy} from './handle-study.ts';
import {handlePoint} from './handle-observations.ts';
type History = {
  handleChecked?:boolean;
  handles?:HandleStudy;
  gripMemory?:Pick<HandleStudy,'known'|'commands'|'changes'|'interact'|'teams'|'transfer'|'joint'|'fitLaw'>;
  study?: MotionStudy;
  disputes?:Dispute[];
  accessChange?:{actor:number;control:Cell;site:Cell;opened:string;closed?:string;blocked?:string};
  individualArrivals?:Record<string,string>;
  exchangePath?:Projection[];
  exchangeSuspended?:boolean;
  reflectionTried?:boolean;
  riskExperiment?: RiskExperimentMemory;
  openingContactEpoch?: number;
  loadHeldGate?: LoadHeldGate;
  detachedStroke?: DetachedStroke;
  detachedQuestionResults?: Record<Cell,{observation:string;isolated:boolean}>;
  detachedControlOutput?: DetachedControl;
  epoch: number;
  shape?: Shape;
  directions: Direction[];
  lastCalibrationMove?: CalibrationMove;
  roles: Record<number, Role>;
  selections: Record<number, string>;
  transfer?: RoleTransfer;
  incompleteRosterReturns?: {state:string; reference:string}[];
  // Read only by the explanation. A proposal expires with its return frame.
  // Retained only for the explanation. Neither record filters offers or changes a guard.
  approachChange?: { actor: number; start: Cell; mirror: Cell; stance: Cell; destination: Cell;
    square: Cell; expected: string; observed: string; before: string; after: string };
  proposedContact?: { tile?: string; actor: number; from: Cell; target: Cell; command: string; before: string; after: string };
  rosterReviewAt?:string;
  guarded: string[];
  goals: Cell[];
  plates: Cell[];
  supports: Record<Cell,string>;
  trigger?: string;
  gates: Record<Cell,{accent:number;open:boolean}>;
  switches: Record<Cell,number>;
  lastPush?: {
  ink: number;
  direction: string;
  object: Cell;
};
  obstruction?: {
  ink: number;
  stance: Cell;
  object: Cell;
};
  handoffTrial?:string;
  repeatedTransitions?: TransitionMemory;
  transportUsefulness?: EffectUsefulnessMemory;
  cooperativeCoverage?: Coverage;
  parallelObservations?: Record<number,{radius:number;reference:string}>;
  mobileSupportMotion?: Record<number,{radius:number;reference:string}>;
  mobileSupportEntry?: {frame:string;reference:string;pose:RelayState;actor:number};
  mobileSupportRestart?: {at:string;route:RelayStep[];cost?:number;budget?:number};
  mobileSupportRestarted?:true;
  adjacentSubjectEffect?: string;
  partiallyObservedControlChain?: true;
  reflectorMasks?: { arms: Point[]; opaque: (number | null)[] }[];
  compositeReflectors?: Record<string, ReflectorOnControl & { evidence: string }>;
  battery?: BatteryMemory;
  revisionCause?: {signature:string;evidence:string[]};
  revisionGateLaws?: Record<Cell,{control:Cell;closedWhenPressed:boolean;evidence:string[];axis?:number;provisional?:true}>;
  revisionGateTrials?: string[];
  testedPhaseControls?: Record<Cell,string>;
  phaseBaseline?: {anchor:string;after:string;command:string;reference:string};
  pendingPhaseStroke?: {control:Cell;gate:Cell;axis:number;closed:string;reference:string};
  revisionStartMirrors?: string;
  revisionStartReflectors?: RevisionReflectorObservation;
  revisionRestarted?: boolean;
  revisionResetProof?: string[];
  revisionRestartAt?: string;
  revisionRestartChoice?: Extract<ActorStopFacts,{reason:'revision_restart'}>;
  revisionRestartDetail?: ActorRevisionRecoveryDetail;
  revisionSearches?: Record<string,RevisionRouteSearch>;
  barrierSamples?:Record<number,RemotePhaseSample>;
  barrierMarks?:Record<number,NonNullable<ReturnType<typeof confirmRemoteBarrier>>>;
  projectionInk?: number;
  relayField?: RelayField;
  relay?: RelayStep[];
  relayChecked: string[];
  relayLoads?: number[];
  seenChain?: boolean;
  seenPlate?: boolean;
  motion?: {
  last: string;
  visits: string[];
  cycle?: string[];
};
  recoveredCycles?: string[][];
  triedPlates?: Cell[];
  cargoPattern?: string;
  releasedControls?: Record<Cell,string>;
  controlTrials?: Record<Cell,{evidence:string;opens:boolean}>;
  goalInk?: number;
  platformField?: PlatformField;
  platformPlan?: PlatformStep[];
  platformChecked?: string[];
  available?: string[];
  arrangements?:Record<string,string>;
  destinationGroups?:Cell[][];
  destinationsByInk?:Record<number,Cell>;
  mirrorPull?:{
  ink:number;
  reflector:Cell;
  stance:Cell;
  axis:Point;
};
  circuitTrials?:Record<number,string>;
  circuitTarget?:number;
  linkedGateRules?:Record<Cell,{control:Cell;closedWhenPressed:boolean}>;
  hydraulic?:{
  bindings:Record<number,PlatformBinding>;
  platforms:RelayPlatform[];
  evidence?:string;
  witnesses?:Record<number,PhaseWitness>;
  observedPhase?:{reference:string;witnesses?:Record<number,PhaseWitness>};
  medium?:number;
  responsiveRims?:Record<Cell,{released:string;held:string}>;
};
  relayPurpose?:string;
  materialLoss?:{
  evidence:string;
  choice:string;
  test?:string;
  route?:string;
  choiceFacts?: Extract<ActorStopFacts,{reason:'material_loss'}>;
};
  terminalMovement?:{evidence:string;route:string};
  rejectedLossChoices?:string[];
  rejectedLossRoutes?:Record<string,string>;
  objectTrialClasses?:Record<string,string>;
  selectedContactIntent?: {at:string;actor:number;test:string;target?:Cell};
  accessTrials?:Record<Cell,{actor:number; cleared:Cell; reference:string; holder?:GateHolder; phase?:string[]}>;
  pendingGate?:PendingGate;
  cargoDestinationTrials?:Record<string,string>;
  transport?: TransportMemory;
  relayRefutations?:Record<string,string>;
  gateGlyphs?:Record<Cell,{closed:string;open:string;accent:number}>;
  pendingHydraulic?:{control:Cell;gate:Cell;closed:string;support:Cell;evidence:string};
  nearestReflectionProof?:string;
  maskedPressureCandidates?:Cell[];
  reflectedRoster?: string;
  deferredContact?: { test: string; ink: number; target: Cell; evidence: string };
  transitions?: TransitionMemory;
  relayDestinationDeficit?: RelayDestinationDeficit & { observation: string };
  accessAnchor?: Cell;
  pendingCrossing?: AccessPlan;
  selectedObjectTrial?: { readonly observation: string; readonly offer: Offer };
  selectedAccess?: CreatedAccess;
  interruptedCalibration?: { readonly observation: string; readonly actor: number };
  retainedDestinationTest?: { readonly cell: Cell; readonly selected: number; readonly parked: number; readonly evidence: string;
    readonly motion?: string; readonly boundary?: string };
  regionalExchangeTest?: string;
  spanApproach?: Omit<AccessControlTrial,'control'> & { support:Cell; evidence?:string };
  partialGoalInk?: number;
  controlContrasts?: Record<Cell, { control: Cell; closedWhenPressed: boolean; evidence: string; provisional?: true }>;
  controlSurvey?: ControlSurvey;
  nearestRelayReflection?: string;
  relayPreviewRevision?: string;
  gameOverChoice?:string;
  rejectedGameOverChoices?:string[];
  exchangeTrial?: ExchangeTrial;
  contradictedExchanges?: string[];
  interruptedApproach?: InterruptedApproach;
  failedApproaches?: Record<string, FailedApproach[]>;
};
type ReflectorOnControl = { accent: number; arms: Point[] };
type Tile = {
  pixels: number[];
  uniform: boolean;
  passable: boolean;
  object: boolean;
  plate: boolean;
  mirror: Point[] | null;
  preview: boolean;
  gate: {accent:number;open:boolean}|null;
  plateAccent: number|null;
  reflectorOnControl?: ReflectorOnControl;
};
type Scene = {
  actors: Actor[];
  active: Actor;
  tiles: Map<Cell, Tile>;
  goals: Cell[];
  plates: Cell[];
  destinationGroups:Cell[][];
  destinationsByInk?:Record<number,Cell>;
  partialGoalInk?:number;
};
type ObservedObject = {
  cell:Cell;
  glyph:string;
  kind:'actor'|'load'|'reflector'|'undetermined';
};
type AccessTrial = { actor:number; goal:Cell; blocker:Cell };
type GateHolder = { ink:number; cell:Cell };
type GateTrial = { cell:Cell; accent:number };
type PendingGate = { gate:GateTrial; holder:GateHolder; targets:AccessTrial[]; reference:string; pressed:string };
type ControlTransfer = {
  source: Cell;
  destination: Cell;
  reflector: Cell;
  mark: number;
  subject: string;
  gates: Cell[];
};
type Step = {
  handle?:HandleStep;
  motion?: MotionInstruction;
  coherences?:CoherenceClaim[];
  applications?:Application[];
  experimentStep?: RelayStep;
  loadHeldTrial?: {at:string;cargo:Cell;landing:Cell;key:string};
  detachedQuestion?: DetachedQuestion;
  detachedPayloadSelect?: DetachedRoute;
  detachedFinishSelection?: {route:RelayStep[]};
  action: NativeCommand;
  from: Cell;
  actor: number;
  to?: Cell;
  tile?: string;
  select?: number;
  contact?: Cell;
  relay?: RelayStep;
  expectedActors?: {ink:number;from:Cell;to:Cell}[];
  loads?: {
  from: Cell[];
  to: Cell[];
  support?: Cell;
};
  reflectorMove?: {
  from: Cell;
  to: Cell;
};
  controlTransfer?: ControlTransfer;
  platform?: PlatformStep;
  pressureTrial?:Cell;
  roster?: {ink:number;cell:Cell}[];
  gateHold?:Cell;
  probeLanding?:{
  cell:Cell;
  glyph:string;
};
  circuitTrial?:number;
  supportAccess?:Cell;
  clearLinkedObstruction?:Cell;
  transport?: TransportStep;
  coverage?: TransportForecast;
  supportTrial?: Cell;
  subjectTrial?: true;
  hydraulicTrial?:Cell;
  hydraulicRelease?:boolean;
  phaseEvidence?:string;
  revisionGate?:{control:Cell;gate:Cell;key:string;measurePress?:true};
  testedPhaseControl?: Cell;
  testedPhaseRelease?: Cell;
  phaseReference?: Cell;
  phaseCompare?: boolean;
  cargoReceipt?: { from: Cell; to: Cell; glyph: string };
  controlContrast?: ControlContrast;
  surveyStep?: 'release' | 'cross';
  exchangeTrial?: ExchangeTrial;
  accessControlTrial?: AccessControlTrial;
};
type Offer = {
  choiceSelection?: ActorChoiceSelection;
  coverageChoice?: ActorChoiceFacts['coverageCalibration'];
  selectedAccess?: CreatedAccess;
  coverageSelection?: ActorChoiceFacts['coverageSelection'];
  detachedChoice?: ActorChoiceFacts['detached'];
  pressureChoice?: ActorChoiceFacts['pressure'];
  hydraulicChoice?: ActorChoiceFacts['hydraulic'];
  choiceAlignment?: TransferAlignment;
  experiment?: SpatialExperiment;
  ink: number;
  steps: Step[];
  kind: string;
  score: number;
  test?: string;
  target?: Cell;
  destinations?:Cell[];
  exchangeProjection?:Projection[];
  cargoDestinations?:Cell[];
  evidence?:string[];
  testsAccessTo?:AccessTrial[];
  gateTrial?:GateTrial;
  measureGate?:PendingGate;
  controlCheck?: { control: Cell; passage: Cell };
  battery?: BatteryDecision;
  phaseContrast?: boolean;
  calibration?: { mark: number | null; firstEligible: boolean; reversal?: CalibrationMove };
  plannedAlignment?: TransferAlignment;
  repeatedEffect?: string[];
  access?: AccessPlan;
  alignment?: TransferAlignment;
  selectionTargets?: readonly Cell[];
  preserveDestination?: Cell;
  supportRoute?: { purpose: string; remaining: number; evidence: readonly string[] };
  continuesSelection?: true;
  unsupportedProjection?: { cell: Cell; medium: number; command: string };
  contactContrast?: string;
  exchangeScope?: string;
  approach?: Approach;
  resumedApproach?: InterruptedApproach;
  alternativeTo?: InterruptedApproach;
};
type Proposal = ReturnType<typeof proposed> & { series?: Series };
type Path = {
  cell: Cell;
  route: Step[];
};
const cardinal: readonly Point[] = [[0,-1], [0,1], [-1,0], [1,0]];
const oppositeDirectionLabel: Readonly<Record<string, string>> = { ACTION1: 'ACTION2', ACTION2: 'ACTION1', ACTION3: 'ACTION4', ACTION4: 'ACTION3' };
const key = (p: Point): Cell => p.join(',');
const point = (cell: Cell): Point => cell.split(',').map(Number) as unknown as Point;
const next = (cell: Cell, [dx,dy]: Point): Cell => {
  const [x,y] = point(cell);
  return key([x+dx,y+dy]);
};
const distance = (a: Cell, b: Cell) => {
  const [x,y] = point(a), [u,v] = point(b);
  return Math.abs(x-u)+Math.abs(y-v);
};
const tileKey = (tile: Tile | undefined) => tile?.pixels.join(',') ?? '';
const inset = (pixels: number[],pitch:number) => pixels.filter((_,i)=>i%pitch===Math.floor(pitch/2)||Math.floor(i/pitch)===Math.floor(pitch/2)).join(',');
const color = (o: NativeObservation, ink: number) => o.palette?.[ink] ?? String(ink);
const command = (action_ref: string): NativeCommand => ({ action_ref, data: {} });
const isDirectional = (direction: Direction, name: string) => direction.action === name;

function repeatedShortMotion(visits: readonly string[]): readonly string[] | undefined {
  for(let period=2;period<=6;period++){
    const end=visits.length, start=end-period*3-1;
    if(start<0)continue;
    const lap=visits.slice(start,start+period);
    if(new Set(lap).size>1&&visits.slice(start+period).every((pose,i)=>pose===lap[i%period]))return lap;
  }
}

function keepMotionEvidence(h: History,b: NativeObservation,a: NativeObservation,before: Scene,after: Scene) {
  if(b.level_epoch!==a.level_epoch||a.state!=='NOT_FINISHED')return;
  const eligible=after.actors.every(part=>{
    const from=before.actors.find(peer=>peer.ink===part.ink)!;
    return distance(from.cell,part.cell)<=1 && before.goals.includes(from.cell)===after.goals.includes(part.cell);
  });
  const covered=new Set([...before.actors,...after.actors].map(part=>part.cell));
  const change=[...before.tiles].some(([cell,prior])=>{
    if(covered.has(cell))return false;
    const tile=after.tiles.get(cell)!;
    return prior.object!==tile.object&&!prior.preview&&!tile.preview
      || Boolean(prior.mirror)!==Boolean(tile.mirror)||prior.gate?.open!==tile.gate?.open
      || !prior.preview&&!tile.preview&&tileKey(prior)!==tileKey(tile);
  });
  const pose=(scene:Scene)=>scene.actors.map(part=>[part.ink,part.cell]).sort((x,y)=>Number(x[0])-Number(y[0])).join('|');
  const from=pose(before),to=pose(after);
  if(!eligible||change){h.motion={last:a.observation_ref,visits:[to]};return;}
  const visits=h.motion?.last===b.observation_ref?h.motion.visits:[from];
  if(visits.at(-1)!==to)visits.push(to);
  const window=visits.slice(-19), cycle=repeatedShortMotion(window);
  const signature=cycle&&[...new Set(cycle)].sort();
  h.motion={last:a.observation_ref,visits:window,...(signature?{cycle:signature}:{})};
}

function supported(scene: Scene, h: History, cell: Cell) {
  const bound=h.supports[cell], tile=scene.tiles.get(cell);
  if(!bound||!tile)return false;
  if(bound===tileKey(tile))return true;
  if(!tile.preview||h.projectionInk===undefined)return false;
  const imprint=bound.split(',').map(Number), ink=h.projectionInk;
  // A display-only prediction can hide part of an established foothold.
  // Its visible substrate must still match the observed support.
  return tile.pixels.some((value,i)=>value!==ink&&value===imprint[i])
    && tile.pixels.every((value,i)=>value===ink||value===imprint[i]);
}

function observedDirections(h: History, actor: number) {
  const overrides=h.roles[actor]?.controls??[];
  return [...overrides,...h.directions.filter(base=>
    !overrides.some(own=>own.action===base.action||key(own.axis)===key(base.axis)))].filter(dir=>!h.available||h.available.includes(dir.action));
}

function backingColor(rows: NativeRows) {
  const last=rows[rows.length-1]!;
  const edges=[...rows[0]!,...last,...rows.flatMap(row=>[row[0]!,row[row.length-1]!])];
  const counts=new Map<number,number>();
  for(const pixel of edges)counts.set(pixel,(counts.get(pixel)??0)+1);
  return [...counts].sort((a,b)=>b[1]-a[1])[0]![0];
}

function transportCell(grid:TransportMemory['grid'],site:number):Cell {
  return key([site%grid.columns,Math.floor(site/grid.columns)]);
}

function transportPose(m:TransportMemory,scene:Scene,rows:NativeRows) {
  const visible=readTransport(m,rows), active=m.inks.indexOf(scene.active.ink);
  if(!visible||active<0)return;
  return transportState({...m,active:active===0?0:1},visible);
}

function transportOutcome(m:TransportMemory,scene:Scene,first:NativeRows,second:NativeRows,step:TransportStep,ref:string){
  const updated=structuredClone(m);
  observeTransport(updated,first,second,step.command,ref);
  return transportPose(updated,scene,second);
}

function hasObservedTransportRoles(h:History) {
  const roles=Object.entries(h.roles);
  return roles.some(([ink,role])=>role.verifiedPush
    &&roles.some(([peer,other])=>peer!==ink&&other.exchange?.cargo));
}

function learnParallelMotion(h: History, before: Scene, after: Scene, action: NativeCommand, observation: NativeObservation) {
  const active = before.active;
  if (active.ink !== after.active.ink || before.actors.length !== after.actors.length
    || before.plates.some(cell => pressureHeld(before,cell) !== pressureHeld(after,cell))) return;
  const direction = observedDirections(h,active.ink).find(move => move.action === action.action_ref);
  if (!direction || next(active.cell,direction.axis) !== after.active.cell) return;
  const [x,y] = point(active.cell);
  const joint = before.actors.filter(actor => actor.ink !== active.ink && actor.cell !== after.active.cell
    && after.actors.some(peer => peer.ink === actor.ink && peer.cell === next(actor.cell,direction.axis)));
  if (!joint.length) return;
  const radius = Math.max(...joint.map(actor => {
    const [px,py] = point(actor.cell);
    return Math.max(Math.abs(px-x),Math.abs(py-y));
  }));
  const observations = h.parallelObservations ??= {};
  const previous = observations[active.ink];
  observations[active.ink] = {radius,reference:observation.observation_ref};
  if (!previous || previous.reference === observation.observation_ref) return;
  const role = h.roles[active.ink] ??= {moved:false,contact:false,capacity:0,effects:{}};
  const witnessedRadius = Math.min(radius,previous.radius);
  if (!role.parallel || role.parallel.radius < witnessedRadius) {
    role.parallel = {radius:witnessedRadius,evidence:observation.observation_ref};
  }
}

// Keep evidence of an interrupted joint placement separate from the local
// action model. Visiting every destination separately does not close it.
function noteExchangeEvidence(h:History,before:Scene,after:Scene,step:Step,ref:string) {
  const {active}=before;
  if(before.actors.length!==2 || before.goals.length!==2 || !h.shape ||
     active.ink!==after.active.ink || step.select!==undefined)return;
  const learned=h.roles[active.ink];
  if(!learned)return;
  const reached=after.active.cell;
  if(active.cell!==reached && before.goals.includes(reached)){
    (h.individualArrivals??={})[active.ink+':'+reached]=ref;
  }
  for(const [site,tile] of before.tiles){
    if(!tile.gate)continue;
    const state=after.tiles.get(site)?.gate;
    if(!state)continue;
    if(!tile.gate.open && state.open && before.plates.includes(reached)){
      h.accessChange={actor:active.ink,control:reached,site,opened:ref};
    }
    const known=h.accessChange;
    if(known?.site!==site||known.actor!==active.ink)continue;
    if(tile.gate.open&&!state.open&&active.cell===known.control)known.closed=ref;
    if(known.closed&&!state.open&&step.to===site&&reached===active.cell)known.blocked=ref;
  }
  if(!h.accessChange?.blocked||learned.transpose||reached===active.cell||
    (step.contact!==reached&&(!step.to||step.to===reached)))return;
  const d=observedDirections(h,active.ink).find(d=>d.action===step.action.action_ref);
  const motif=before.tiles.get(reached);
  if(!d||!motif?.object||motif.mirror||motif.gate||before.goals.includes(reached)||
    tileKey(motif)!==tileKey(after.tiles.get(active.cell)))return;
  for(let c=next(active.cell,d.axis);c!==reached;c=next(c,d.axis)){
    const tile=before.tiles.get(c);
    if(!tile?.passable||tile.object)return;
  }
  for(const [c,tile] of before.tiles)if(c!==active.cell&&c!==reached&&tileKey(tile)!==tileKey(after.tiles.get(c)))return;
  learned.transpose={reference:ref,pattern:[...motif.pixels],mask:[...h.shape.mask]};
}

// If both destinations were already visited and the other actor is still
// blocked, inspect a different object before repeating a destination test.
function contactForMissingAccess(scene:Scene,h:History,pool:Offer[],remaining:number){
  const link=h.accessChange, actor=scene.active;
  if(!link?.blocked||link.actor===actor.ink||h.roles[actor.ink]?.transpose||
     !scene.goals.every(c=>h.individualArrivals?.[actor.ink+':'+c])||
     scene.actors.some(a=>a.ink!==actor.ink&&scene.goals.includes(a.cell)))return;
  const probe=pool.find(candidate=>candidate.ink===actor.ink&&candidate.target&&
    !scene.goals.includes(candidate.target)&&scene.tiles.get(candidate.target)?.object&&
    candidate.steps.length*2<=remaining&&!candidate.steps.some(s=>s.select!==undefined)&&
    !candidate.testsAccessTo?.length);
  if(!probe)return;
  return {...probe,evidence:[...probe.evidence??[],link.opened,link.closed!,link.blocked,...scene.goals.map(c=>h.individualArrivals![actor.ink+':'+c]!)]};
}

// Only the observed core travels with a motif. A control can change the rim.
// A new surface is provisional until a later step binds the actor on it.
function exchangeReturn(scene:Scene,prior:Scene,h:History,part:Projection):boolean {
  const expected=part.after;
  const agents=scene.actors.filter(a=>h.roles[a.ink]?.transpose);
  if(agents.length!==1||scene.actors.length!==2||scene.active.ink!==expected.selected)return false;
  const agent=agents[0]!.ink, proof=h.roles[agent]!.transpose!;
  if(scene.actors.some(a=>a.cell!==expected.actors[Number(a.ink!==agent)]))return false;
  if(expected.loads.some(c=>!proof.mask.every(i=>scene.tiles.get(c)?.pixels[i]===proof.pattern[i])))return false;
  if(expected.extra&&part.before.extra&&expected.extra!==part.before.extra){
    const old=prior.tiles.get(part.before.extra), moved=scene.tiles.get(expected.extra);
    if(!old||!moved||!proof.mask.every(i=>old.pixels[i]===moved.pixels[i]))return false;
  }
  for(const cell of expected.supports){
    if(part.before.supports.includes(cell))continue;
    const old=prior.tiles.get(cell),surface=scene.tiles.get(cell);
    if(!old?.uniform||old.passable||!surface||surface.uniform||surface.preview||tileKey(old)===tileKey(surface))return false;
  }
  return true;
}

function projectJointAccess(scene:Scene,h:History,o:NativeObservation,remaining:number):Offer|undefined {
  const known=scene.actors.filter(a=>h.roles[a.ink]?.transpose);
  if(known.length!==1||!h.shape||!remaining||h.exchangeSuspended)return;
  const agent=known[0]!.ink, proof=h.roles[agent]!.transpose!;
  const directions=observedDirections(h,agent);
  if(!h.exchangePath){
    const path=projectExchange(scene,h.shape.backing,{...proof,agent},directions.map(d=>d.axis),remaining);
    if(!path){h.exchangeSuspended=true;return;}
    h.exchangePath=path;
  }
  const path=h.exchangePath;
  const step=path[0];
  const actor=scene.active;
  if(!step||actor.ink!==step.before.selected||scene.actors.some(a=>a.cell!==step.before.actors[Number(a.ink!==agent)])){
    h.exchangeSuspended=true;
    return;
  }
  const steps:Step[]=[];
  for(const part of path.slice(0,Math.min(remaining,16))){
    if(part.before.selected!==actor.ink)break;
    if(!part.axis){
      if(!steps.length&&h.available?.includes('ACTION6')){
        const peer=scene.actors.find(a=>a.ink===part.after.selected);
        if(peer&&!h.guarded.includes(JSON.stringify([actor.ink,actor.cell,'ACTION6',peer.ink])))steps.push(actorSwitch(scene,h,peer));
      }
      break;
    }
    const dir=observedDirections(h,actor.ink).find(d=>key(d.axis)===key(part.axis!));
    if(!dir)break;
    const i=Number(actor.ink!==agent),from=part.before.actors[i]!,to=part.after.actors[i]!;
    const tile=tileKey(scene.tiles.get(to));
    const motion={action:command(dir.action),from,to,actor:actor.ink,tile};
    if(h.guarded.includes(JSON.stringify([actor.ink,from,dir.action,tile]))||refutedMovement(scene,h,motion))break;
    steps.push(motion);
    if(part.before.extra!==part.after.extra||part.before.loads.join()!==part.after.loads.join()||
      part.before.open!==part.after.open||part.before.actors[1-i]!==part.after.actors[1-i])break;
  }
  if(!steps.length)return;
  const target=steps.at(-1)!.to;
  return {ink:steps[0]!.select??actor.ink,steps,kind:'test_complete_destination_arrangement',score:960-steps.length,
    exchangeProjection:path.slice(0,steps.length),destinations:scene.goals,...(target?{target}:{}),evidence:[proof.reference,o.observation_ref]};
}

function learnDirectionalExchange(h:History,before:Scene,after:Scene,action:string,o:NativeObservation) {
  const actor=before.active, moved=after.active;
  if((before.actors.length<3&&!h.transport&&!h.roles[actor.ink]?.exchange)||actor.ink!==moved.ink||actor.cell===moved.cell)return;
  const dir=observedDirections(h,actor.ink).find(direction=>direction.action===action);
  if(!dir)return;
  let axis=dir.axis, bent=false;
  const visited=new Set<string>();
  for(let at=next(actor.cell,axis);at!==moved.cell;at=next(at,axis)){
    const tile=before.tiles.get(at);
    const mark=[at,...axis].join(',');
    if(visited.has(mark)||!tile||tile.gate?.open===false||tile.object
      ||before.actors.some(peer=>peer.cell===at)||background(tile,h.shape!))return;
    visited.add(mark);
    if(tile.mirror){
      const incoming=tile.mirror.findIndex(([x,y])=>x===-axis[0]&&y===-axis[1]);
      if(incoming<0)return;
      axis=tile.mirror[1-incoming]!;
      bent=true;
    }
  }
  const peer=before.actors.find(part=>part.ink!==actor.ink&&part.cell===moved.cell);
  const load=before.tiles.get(moved.cell);
  const actorSwap=peer&&after.actors.some(part=>part.ink===peer.ink&&part.cell===actor.cell);
  const cargoSwap=portable(load)&&tileKey(load)===tileKey(after.tiles.get(actor.cell));
  if(!actorSwap&&!cargoSwap)return;
  const role=h.roles[actor.ink]??={moved:false,contact:false,capacity:0,effects:{}};
  const exchange=role.exchange??={};
  const roleKey=actorSwap?'actor':'cargo';
  const newRole=!exchange[roleKey];
  if(!newRole&&(!bent||exchange.bent))return;
  exchange[roleKey]??=o.observation_ref;
  if(bent)exchange.bent??=o.observation_ref;
  if(h.transfer)h.transfer.roles[color(o,actor.ink)]=role;
  // A first local measurement may confirm an already projected exchange.
  // In that case checkExchange and relayAgreement own the full return check.
  const range=rangeOf(h.relayField), planned=h.relay?.[0];
  const forecast=range&&planned&&!bent&&planned.action===action&&h.shape!.inks[planned.actor]===actor.ink
    ? exchangeSpan(range.actor,planned,new Set(h.relayField!.water)) : undefined;
  if(h.relayField&&(newRole||h.relayField.platforms)&&forecast?.span.class!==roleKey){
    delete h.relay;
    h.relayChecked=[];
  }
}

function learnTransport(h:History,before:Scene,after:Scene,first:NativeRows,second:NativeRows,command:NativeCommand,
  b:NativeObservation,a:NativeObservation,step?:TransportStep) {
  const ref=a.observation_ref;
  const shape=h.shape!;
  if(!h.transport&&command.action_ref==='ACTION6'&&before.actors.length===2&&before.goals.length===2
    && ![...before.tiles.values()].some(tile=>tile.gate||tile.mirror)
    && before.active.ink!==after.active.ink&&after.active.marker!==null
    && before.actors.every(actor=>after.actors.some(peer=>peer.ink===actor.ink&&peer.cell===actor.cell))){
    const [left,top]=shape.phase, pitch=shape.pitch;
    const grid={left,top,pitch,columns:Math.floor((first[0]!.length-left)/pitch),rows:Math.floor((first.length-top)/pitch)};
    const center=point(after.active.cell);
    const hit=command.data.x!==undefined&&command.data.y!==undefined
      && Math.floor((command.data.x-left)/pitch)===center[0]&&Math.floor((command.data.y-top)/pitch)===center[1];
    if(hit){
      const inks:[number,number]=[before.active.ink,after.active.ink];
      const mark=after.tiles.get(after.active.cell)!.pixels[after.active.marker]!;
      const memory:TransportMemory={grid,inks,mark,active:1,selection:ref,motors:{},verified:[false,false],denied:{},
        goals:before.goals.map(cell=>{const [x,y]=point(cell);return y*grid.columns+x;})};
      if(readTransport(memory,second))h.transport=memory;
    }
  }
  const m=h.transport;
  if(!m)return;
  const op=command.action_ref==='ACTION6'?`ACTION6:${command.data.x},${command.data.y}`:command.action_ref;
  observeTransport(m,first,second,op,ref);
  if(m.push?.ref===ref){
    const ink=m.inks[m.push.side];
    const role=h.roles[ink]??={moved:false,contact:false,capacity:0,effects:{}};
    role.contact=true;
    role.capacity=Math.max(role.capacity,1);
    role.verifiedPush=ref;
    role.effects[op]=ref;
    if(h.transfer)h.transfer.roles[color(a,ink)]=role;
  }
  if(m.push?.support&&m.supportSites)for(const site of m.supportSites){
    const cell=transportCell(m.grid,site);
    const prior=before.tiles.get(cell), surface=after.tiles.get(cell);
    if(!surface||tileKey(surface)!==m.push.support)continue;
    h.supports[cell]=m.push.support;
    if(h.transfer&&!h.transfer.support&&prior?.uniform&&tileKey(prior)===m.push.material)
      h.transfer.support={medium:color(b,prior.pixels[0]!),pattern:surface.pixels.map(ink=>color(a,ink)),evidence:ref};
  }
  if(step&&m.plan?.[0]?.command===op){
    const visible=transportPose(m,after,second);
    if(visible&&poseId(visible)===poseId(step.after))m.plan.shift();
    else {m.denied[poseId(step.state)+'/'+op]=true;delete m.plan;}
  }
}

function coverageBox(shape: Shape, cell: Cell): NativeBox {
  const [x,y]=point(cell), {pitch,phase:[left,top]}=shape;
  const x0=left+x*pitch, y0=top+y*pitch;
  return [x0,y0,x0+pitch-1,y0+pitch-1];
}

function calibrationKey(actor: Actor, action: string) {
  return JSON.stringify([actor.ink,actor.cell,action,'calibration']);
}

function coverageUse(scene: Scene, h: History, o: NativeObservation, rows: NativeRows, peer: Actor, remaining: number) {
  const shape = h.shape!;
  const layout = coverageLayout(rows,coverageBox(shape,scene.active.cell),coverageBox(shape,peer.cell));
  const measure = h.directions.length < cardinal.length && o.available_action_refs.some(input =>
    input !== 'ACTION6' && !h.directions.some(dir => isDirectional(dir,input))
    && !h.guarded.includes(calibrationKey(peer,input)));
  const input = inputKey(address(peer.cell,shape));
  return usefulExperiment(o.observation_ref,input,remaining,[
    {id:'coverage',cost:2,feasible:layout.blocked===null,forecasts:[
      {model:'shared-control',effect:'coverage-readable'}, {model:'independent',effect:'coverage-unreadable'}]},
    {id:'calibration',cost:2,feasible:measure,forecasts:[
      {model:'selection',effect:controlledRole({...scene,active:peer})}, {model:'unchanged',effect:controlledRole(scene)}]},
  ]);
}

function learnCooperativeCoverage(h: History, before: Scene, after: Scene, first: NativeRows, second: NativeRows,
  action: NativeCommand, reference: string, forecast?: TransportForecast) {
  if (!h.cooperativeCoverage && action.action_ref === 'ACTION6' && before.active.ink !== after.active.ink
    && before.actors.length === 2 && before.plates.length > 1 && [...before.tiles.values()].some(tile => tile.gate)) {
    const support = registerCoverage(first, second, coverageBox(h.shape!,before.active.cell),
      coverageBox(h.shape!,after.active.cell), reference);
    if (support) {
      support.testContacts = true;
      h.cooperativeCoverage = support;
    }
  }
  if (h.cooperativeCoverage) observeCoverage(h.cooperativeCoverage, first, second,
    action.action_ref === 'ACTION6' ? 'ACTION6:' + [action.data.x, action.data.y].join(',') : action.action_ref, reference, forecast);
}

const controlledRole = (scene: Scene) => 'controlled/' + scene.active.ink + '/' + scene.active.cell;

function newlyControlledTrial(scene: Scene, h: History, o: NativeObservation): Offer | undefined {
  const access = h.selectedAccess;
  if (!access || access.after !== o.observation_ref || h.directions.length >= cardinal.length) return;
  const trial = draft(scene,h,o).find(candidate => candidate.kind === 'calibrate_actor_action'
    && candidate.ink === scene.active.ink && candidate.steps.length === 1
    && candidate.steps[0]!.select === undefined && candidate.calibration?.firstEligible);
  if (!trial) return;
  const use = useCreatedAccess(access, o.observation_ref, [controlledRole(scene)], inputKey(trial.steps[0]!.action));
  if (use) return { ...trial, selectedAccess: access, evidence: [...new Set([...(trial.evidence ?? []), ...use.refs])] };
}

function cooperativeCoverageOffer(scene: Scene, h: History, o: NativeObservation, rows: NativeRows,
  remaining: number): Offer | undefined {
  const c = h.cooperativeCoverage;
  if (!c) {
    if (scene.actors.length !== 2 || scene.plates.length < 2 || !Object.values(h.gates).some(gate => !gate.open)
      || [...scene.tiles.values()].some(tile => tile.mirror) || !o.available_action_refs.includes('ACTION6')) return;
    const active = scene.active;
    const peer = scene.actors.find(subject => subject.ink !== active.ink)!;
    const trial = newlyControlledTrial(scene,h,o);
    if (trial) return trial;
    const test = JSON.stringify(['coverage_selection', transportUtilityContext(scene, o, active.ink), active.cell]);
    if (h.guarded.includes(test)) return;
    const use = coverageUse(scene,h,o,rows,peer,remaining);
    if (use === 'no-use') return;
    return { ink: active.ink, kind: 'verify_controller_for_cooperative_coverage', score: 0, test,
      coverageSelection: { controls: scene.plates.length, blockedPassages: Object.values(h.gates).filter(gate => !gate.open).length },
      evidence:[o.observation_ref], steps:[{action:address(peer.cell,h.shape!),from:active.cell,actor:active.ink,select:peer.ink}] };
  }
  const forecast = proposeCoverage(c, rows, o.available_action_refs, remaining, 1500);
  if (!forecast) {
    const state = readCoverage(c, rows);
    if (!state || c.discovery) return;
    const actor = scene.active;
    const otherSide = state.active === 0 ? 1 : 0;
    const actorReturns = new Set(c.observations[state.active].map(sample => sample.ref));
    const otherReturns = new Set(c.observations[otherSide].map(sample => sample.ref));
    const peer = scene.actors.find(subject => subject.ink === c.inks[otherSide]);
    const test = JSON.stringify(['coverage_comparison', poseId(state), otherSide]);
    if (peer && actorReturns.size >= otherReturns.size + 2 && !h.guarded.includes(test)
      && o.available_action_refs.includes('ACTION6')) {
      return { ink: actor.ink, kind: 'compare_controller_for_cooperative_coverage', score: 0, test,
        coverageSelection: { controls: c.controls.length, blockedPassages: Object.values(h.gates).filter(gate => !gate.open).length,
          activeReturns: actorReturns.size, selectedReturns: otherReturns.size },
        evidence: [c.selection, ...actorReturns],
        steps: [{ action: address(peer.cell, h.shape!), from: actor.cell, actor: actor.ink, select: peer.ink }] };
    }
    const directions = observedDirections(h, actor.ink);
    const inputs = o.available_action_refs.filter(ref => /^ACTION[1-4]$/.test(ref));
    let candidate: Offer | undefined;
    for (const path of walks(scene, h, actor).values()) {
      if (path.route.length >= remaining) continue;
      const [x, y] = point(path.cell);
      const subjects = [...state.subjects] as [number, number];
      subjects[state.active] = y * c.grid.columns + x;
      const local = { ...state, subjects };
      const nearby = state.pieces.filter(site => distance(path.cell, transportCell(c.grid, site)) <= 2);
      for (const ref of inputs) {
        if (c.tried[poseId(local) + '/' + ref]) continue;
        const direction = directions.find(item => item.action === ref);
        const destination = direction && next(path.cell, direction.axis);
        const tile = destination && scene.tiles.get(destination);
        if (tile && (!tile.passable && !tile.object || tile.gate?.open === false)) continue;
        const score = 20 * nearby.length - 3 * path.route.length + (c.motors[ref] ? 0 : 10);
        if (!candidate || score > candidate.score) {
          candidate = { ink: actor.ink, kind: 'measure_motion_for_cooperative_coverage', score,
            coverageChoice: { nearby: nearby.length, approach: path.route.length, unmeasuredDirection: !c.motors[ref] },
            evidence: [c.selection, ...(direction ? [direction.evidence] : [])],
            steps: [...path.route, {action: command(ref), from: path.cell, actor: actor.ink}] };
        }
      }
    }
    return candidate;
  }
  const [action_ref, site] = forecast.command.split(':');
  if (!action_ref || !o.available_action_refs.includes(action_ref)) return;
  const [x, y] = site?.split(',').map(Number) ?? [];
  const select = action_ref === 'ACTION6' && forecast.from.active !== forecast.expected.active
    ? c.inks[forecast.expected.active] : undefined;
  if (action_ref === 'ACTION6' && (select === undefined || x === undefined || y === undefined)) return;
  const action: NativeCommand = { action_ref, data: x === undefined || y === undefined ? {} : { x, y } };
  return { ink: scene.active.ink, kind: 'maintain_measured_coverage_between_actors', score: 1000,
    evidence: forecast.evidence, steps: [{ action, from: scene.active.cell, actor: scene.active.ink,
      coverage: forecast, ...(select !== undefined ? { select } : {}) }] };
}

function witnessedTransport(scene:Scene,h:History,o:NativeObservation,rows:NativeRows,remaining:number):Offer|undefined {
  const m=h.transport;
  if(!m?.swap||scene.goals.length!==2||scene.actors.length!==2)return;
  const forecast=chooseTransport(m,rows,remaining,5000);
  if(!forecast||!m.plan?.length)return;
  const steps:Step[]=[];
  for(const step of m.plan.slice(0,Math.min(16,remaining))){
    const [ref,locus]=step.command.split(':');
    if(!ref||!o.available_action_refs.includes(ref)||locus&&steps.length)break;
    const actor=m.inks[step.state.active], from=transportCell(m.grid,step.state.subjects[step.state.active]);
    if(locus){
      const [x,y]=locus.split(',').map(Number);
      if(x===undefined||y===undefined)break;
      steps.push({action:{action_ref:ref,data:{x,y}},actor,from,select:m.inks[step.after.active],transport:step});
      break;
    }
    steps.push({action:{action_ref:ref,data:{}},actor,from,to:transportCell(m.grid,step.after.subjects[step.after.active]),transport:step});
  }
  const first=steps[0]?.transport, last=steps.at(-1)?.transport;
  if(!first||!last)return;
  const composed=composePlan<TransportStep['state'],Step>({
    initial:first.state,key:poseId,
    goal:{relation:'reach_the_projected_end_of_the_transport_prefix',holds:state=>poseId(state)===poseId(last.after)},
    budget:{commands:steps.length,states:steps.length+1},
    choices:state=>steps.flatMap(action=>{
      const step=action.transport!;
      const binding=poseId(step.state);
      if(poseId(state)!==binding)return [];
      return [{action,after:step.after,evidence:forecast.evidence,
        requires:[{relation:'current_actor_cargo_and_support_pose',holds:current=>poseId(current)===binding&&!m.denied[binding+'/'+step.command]}],
        maintains:[{relation:'both_actors_remain_distinct',holds:current=>current.subjects[0]!==current.subjects[1]}]}];
    }),
  });
  if(composed?.effects.length)return {ink:scene.active.ink,steps:composed.effects.map(effect=>effect.action),
    score:220,kind:'bring_subjects_across_observed_support',destinations:scene.goals,evidence:forecast.evidence};
}
function readTile(rows: NativeRows, x: number, y: number, pitch: number) {
  return Array.from({length:pitch*pitch}, (_,i) => rows[y+Math.floor(i/pitch)]![x+i%pitch]!);
}

function measureTransportExchange(scene:Scene,h:History,o:NativeObservation,remaining:number):Offer|undefined {
  const m=h.transport;
  if(!m||m.swap||!m.verified.every(Boolean)||Object.keys(m.motors).length!==4)return;
  const options:Offer[]=[];
  for(const actor of scene.actors){
    const peer=scene.actors.find(other=>other.ink!==actor.ink)!;
    for(const path of walks(scene,h,actor).values())for(const dir of observedDirections(h,actor.ink)){
      const adjacent=next(path.cell,dir.axis), entry=scene.tiles.get(adjacent);
      if(!entry?.uniform||entry.passable||entry.pixels[0]===h.shape!.backing)continue;
      let contact=adjacent, tile:Tile|undefined=entry;
      while(tile?.uniform&&tile.pixels[0]!==h.shape!.backing){
        contact=next(contact,dir.axis);
        if(contact===peer.cell)break;
        tile=scene.tiles.get(contact);
      }
      if(contact===peer.cell||!tile?.object)continue;
      const test=JSON.stringify(['measure_exchange',actor.ink,path.cell,dir.action,contact,tileKey(tile)]);
      if(h.guarded.includes(test))continue;
      const interaction:Step={action:command(dir.action),actor:actor.ink,from:path.cell,contact,tile:tileKey(tile)};
      const selected=actor.ink===scene.active.ink;
      const [x,y]=point(actor.cell), {phase,pitch}=h.shape!;
      const select:Step={action:{action_ref:'ACTION6',data:{x:phase[0]+x*pitch+Math.floor(pitch/2),y:phase[1]+y*pitch+Math.floor(pitch/2)}},
        actor:scene.active.ink,from:scene.active.cell,select:actor.ink};
      options.push({ink:actor.ink,steps:selected?[...path.route,interaction]:[select],kind:'test_observed_object_interaction',
        test,target:contact,score:100-path.route.length-Number(!selected),evidence:[m.selection,dir.evidence,o.observation_ref]});
    }
  }
  const offer=options.sort((a,b)=>b.score-a.score)[0];
  const contact=offer?.steps.at(-1);
  if(!offer||!contact?.contact||!offer.steps[0]?.to)return offer;
  const actor=scene.active, routes=walks(scene,h,actor);
  const edges=new Map<Cell,Step[]>();
  for(const path of routes.values()){
    const step=path.route.at(-1);
    if(!step)continue;
    const exits=edges.get(step.from)??[];
    exits.push(step);
    edges.set(step.from,exits);
  }
  let {policy}=planConditionalAccess<Cell,Step>({
    initial:actor.cell,key:cell=>cell,goal:cell=>cell===contact.from,
    choices:cell=>(edges.get(cell)??[]).map(action=>({action,outcomes:[{observation:action.to!,state:action.to!}]})),
    budget:{commands:Math.max(0,remaining-1),states:routes.size},
  });
  if(!policy)return;
  const route:Step[]=[];
  while(policy){
    route.push(policy.action);
    policy=policy.branches[policy.action.to!]??null;
  }
  return {...offer,steps:[...route,contact]};
}

function motif(pixels: number[], mask: number[], markedFloor?: number) {
  const inside = new Set(mask);
  const outside = pixels.filter((_,i) => !inside.has(i));
  if (!outside.length) return null;
  const floor = markedFloor??outside[0]!;
  if (markedFloor===undefined && outside.some(value => value!==floor)) return null;
  const values = mask.map(i => pixels[i]!);
  const ink = values.find(value => values.filter(other => other===value).length >= values.length-1);
  if (ink===undefined || ink===floor || values.includes(floor)) return null;
  const accent = values.findIndex(value => value!==ink);
  return {ink, floor, marker:accent<0?null:mask[accent]!};
}

function selectionRimOwner(pixels: readonly number[], mask: readonly number[], floor: number) {
  const rim=pixels.filter((_,index)=>!mask.includes(index));
  const owner=rim.find(ink=>ink!==floor);
  return owner!==undefined&&rim.includes(floor)&&rim.every(ink=>ink===floor||ink===owner)?owner:undefined;
}

function gatePigments(rows: NativeRows, pitch: number, phase: Point, floor: number) {
  const gates: { frame: number; accent: number }[] = [];
  for (let y = phase[1]; y + pitch <= rows.length; y += pitch) for (let x = phase[0]; x + pitch <= rows[0]!.length; x += pitch) {
    const pixels = readTile(rows, x, y, pitch), gate = gateMark(pixels, pitch, floor);
    if (gate && !gates.some(mark => mark.frame === pixels[0] && mark.accent === gate.accent))
      gates.push({ frame: pixels[0]!, accent: gate.accent });
  }
  return gates;
}

function occupiedControl(pixels: number[], mask: number[], pitch: number, floor: number,
  gates: readonly { frame: number; accent: number }[]) {
  const corners = [0, pitch - 1, pixels.length - pitch, pixels.length - 1];
  if (corners.some(index => mask.includes(index))
    || pixels.some((ink, index) => !mask.includes(index) && !corners.includes(index) && ink !== floor)) return;
  const pigments = corners.map(index => pixels[index]);
  return gates.find(({ frame, accent }) => pigments.filter(ink => ink === frame).length === 3 && pigments.includes(accent));
}

function spotSelectableRoster(o: NativeObservation, rows: NativeRows, expand: boolean): Shape | undefined {
  if (!o.available_action_refs.includes('ACTION6') || o.available_action_refs.length<5) return;
  const proposals = new Map<string, Shape>();
  const layered = new Map<string, Shape>();
  const markedControls = new Map<string, Shape>();
  for (const part of o.entities) {
    const [x,y,right,bottom] = part.bbox, pitch = right-x+1;
    if (part.rectangular || pitch<3 || pitch>7 || pitch%2===0 || pitch!==bottom-y+1 || part.area<pitch+1) continue;
    const pixels = readTile(rows,x,y,pitch);
    const mask = pixels.flatMap((ink,i) => ink===part.palette_value?[i]:[]);
    if (mask.length!==part.area || mask.length>=pixels.length-2
      || mask.some(index => !mask.includes(pixels.length-1-index))) continue;
    const support = markedSupport(pixels,mask);
    if (support) {
      const anchor = motif(pixels,mask,support.floor);
      if (anchor && anchor.marker === null) {
        const phase: Point = [x % pitch,y % pitch];
        let anchors = 0;
        const peers: {ink:number;floor:number}[] = [];
        for (let v=phase[1];v+pitch<=rows.length;v+=pitch) for (let u=phase[0];u+pitch<=rows[0]!.length;u+=pitch) {
          const tile=readTile(rows,u,v,pitch);
          const other=motif(tile,mask);
          const unmarked=other ?? motif(tile,mask,markedSupport(tile,mask)?.floor);
          if (unmarked?.ink===anchor.ink && unmarked.floor===support.floor && unmarked.marker===null) anchors++;
          if (other && other.ink!==anchor.ink && other.marker!==null && markerAxis(other.marker,pitch)
            && tile[other.marker]===support.accent) peers.push(other);
        }
        if (anchors===1 && peers.length===1) {
          const peer=peers[0]!, inks=[anchor.ink,peer.ink].sort((a,b)=>a-b);
          markedControls.set(JSON.stringify([pitch,phase,mask,inks]),{pitch,phase,mask,inks,floor:peer.floor,backing:backingColor(rows),supportAccent:support.accent});
        }
      }
    }
    const anchor = motif(pixels,mask);
    if (!anchor) {
      const phase: Point = [x % pitch, y % pitch];
      const peerCandidates: NonNullable<ReturnType<typeof motif>>[] = [];
      for (let v = phase[1]; v + pitch <= rows.length; v += pitch) for (let u = phase[0]; u + pitch <= rows[0]!.length; u += pitch) {
        const peer = motif(readTile(rows, u, v, pitch), mask);
        if (!peer || peer.marker === null || peer.ink === part.palette_value) continue;
        const middle = (pitch - 1) / 2;
        if ((peer.marker % pitch === middle) !== (Math.floor(peer.marker / pitch) === middle)) peerCandidates.push(peer);
      }
      if (peerCandidates.length !== 1) continue;
      const peer = peerCandidates[0]!;
      const body = motif(pixels, mask, peer.floor);
      if (!body || body.marker !== null || !occupiedControl(pixels, mask, pitch, peer.floor, gatePigments(rows, pitch, phase, peer.floor))) continue;
      const inks = [body.ink, peer.ink].sort((a, b) => a - b);
      layered.set(JSON.stringify([pitch, phase, mask, inks]), { pitch, phase, mask, inks, floor: peer.floor, backing: backingColor(rows) });
      continue;
    }
    if (anchor.marker!==null) continue;
    const phase: Point = [x%pitch,y%pitch], peers: number[] = [];
    const unmarked = new Map<number,number>();
    let anchors = 0;
    for(let v=phase[1];v+pitch<=rows.length;v+=pitch) for(let u=phase[0];u+pitch<=rows[0]!.length;u+=pitch) {
      const other = motif(readTile(rows,u,v,pitch),mask);
      if (!other || other.floor!==anchor.floor) continue;
      if (other.ink===anchor.ink && other.marker===null) anchors++;
      if (other.marker===null) unmarked.set(other.ink,(unmarked.get(other.ink)??0)+1);
      if (other.ink!==anchor.ink && other.marker!==null) {
        const [mx,my] = [other.marker%pitch,Math.floor(other.marker/pitch)], center = (pitch-1)/2;
        if ((mx===center)!==(my===center)) peers.push(other.ink);
      }
    }
    if (anchors!==1 || peers.length!==1) continue;
    if (expand && unmarked.has(peers[0]!)) continue;
    // Geometry establishes the candidate roster. A clicked selection and later
    // motion are still required before assigning a motor to another body.
    const visibleInks = expand ? [...unmarked].filter(([, count])=>count===1).map(([ink])=>ink) : [anchor.ink];
    const inks = [...visibleInks,peers[0]!].sort((a,b)=>a-b);
    const backing = backingColor(rows);
    proposals.set(JSON.stringify([pitch,phase,mask,inks]),{pitch,phase,mask,inks,floor:anchor.floor,backing});
  }
  if (markedControls.size) return markedControls.size === 1 ? markedControls.values().next().value : undefined;
  const visible = proposals.size === 1 ? proposals.values().next().value : undefined;
  if (!layered.size) return visible;
  const covered = layered.size === 1 ? layered.values().next().value : undefined;
  if (!expand || !visible || visible.inks.length<3 || !covered || visible.pitch !== covered.pitch || visible.floor !== covered.floor
    || visible.phase.join(',') !== covered.phase.join(',') || visible.mask.join(',') !== covered.mask.join(',')
    || !covered.inks.some(ink => visible.inks.includes(ink))) return covered;
  return { ...visible, inks: [...new Set([...visible.inks, ...covered.inks])].sort((a,b)=>a-b) };
}

function compatibleRoles(o:NativeObservation,previous:RoleTransfer) {
  const inputs=o.available_action_refs, known=previous.interface.split(',');
  return [...inputs].sort().join(',')===previous.interface
    ||inputs.every(ref=>known.includes(ref))&&previous.directions.some(dir=>inputs.includes(dir.action));
}

// A visible, idle peer can be the only unoccluded member of a known
// roster. Require the missing actor's own footprint on a marked control
// and recheck the complete set of dependencies before adopting that view.
function recoverCoveredMotion(o:NativeObservation,rows:NativeRows,h:History,shape:Shape,memory:MotionTransfer){
  if(shape.inks.length>=memory.members.length)return;
  const inks=memory.members.map(m=>o.palette?o.palette.indexOf(m.appearance):Number(m.appearance));
  if(inks.some(n=>!Number.isInteger(n)||n<0)||!shape.inks.every(n=>inks.includes(n)))return;
  const rebound={...shape,inks:inks.sort((a,b)=>a-b)};
  const scene=decode(rows,rebound,h,true);
  if(!scene||!scene.actors.every(a=>shape.inks.includes(a.ink)||scene.plates.includes(a.cell)))return;
  const study=transferMotion(memory,scene,rebound,o);
  if(study)return {scene,shape:rebound,study};
}

function rebindKnownActors(o:NativeObservation,rows:NativeRows,previous:RoleTransfer|undefined,current?:Shape,reviewLayered=false):Shape|undefined{
  if(!previous||!compatibleRoles(o,previous))return;
  const [pitch,mask]=JSON.parse(previous.motif) as [number,number[]];
  const backing=current?.backing??backingColor(rows);
  const lattices=new Map<string,{shape:Shape;marked:number;known:number;activeInk?:number}>();
  const stride=current?pitch:1;
  for(let y=current?.phase[1]??0;y+pitch<=rows.length;y+=stride)for(let x=current?.phase[0]??0;x+pitch<=rows[0]!.length;x+=stride){
    const body=motif(readTile(rows,x,y,pitch),mask);
    if(!body||body.floor===backing||body.marker!==null&&!markerAxis(body.marker,pitch))continue;
    const known=!!previous.roles[color(o,body.ink)];
    if(!known&&body.marker===null)continue;
    const phase:Point=[x%pitch,y%pitch], id=JSON.stringify([phase,body.floor]);
    const lattice=lattices.get(id)??{shape:{pitch,phase,mask,inks:[],floor:body.floor,backing},marked:0,known:0};
    lattice.shape.inks.push(body.ink);
    if(body.marker!==null){lattice.marked++;lattice.activeInk=body.ink;}
    if(known)lattice.known++;
    lattices.set(id,lattice);
  }
  const distinct=[...lattices.values()].filter(({shape,known})=>known>0&&new Set(shape.inks).size===shape.inks.length);
  const selected=distinct.filter(({marked})=>marked===1);
  const matches=selected.length?selected:distinct.filter(({shape,marked})=>marked===0&&shape.inks.length===1);
  if(matches.length===1){
    const {shape,activeInk}=matches[0]!;
    if(reviewLayered&&activeInk!==undefined&&previous.verifiedRoster&&o.available_action_refs.includes('ACTION6')){
      // A new level can cover the peer's background before it is selected.
      // Require its known footprint and bind the overlay to the marked actor.
      const rimmed=new Map<number,number>();
      const [phaseX,phaseY]=shape.phase;
      for(let y=phaseY;y+pitch<=rows.length;y+=pitch)for(let x=phaseX;x+pitch<=rows[0]!.length;x+=pitch){
        const pixels=readTile(rows,x,y,pitch), body=motif(pixels,mask,shape.floor);
        if(!body||body.marker!==null||shape.inks.includes(body.ink))continue;
        const roleColor=color(o,body.ink);
        if(!previous.verifiedRoster.colors.includes(roleColor)||!previous.roles[roleColor])continue;
        if(selectionRimOwner(pixels,mask,shape.floor)!==activeInk)continue;
        rimmed.set(body.ink,(rimmed.get(body.ink)??0)+1);
      }
      const peers=[...rimmed].filter(([,count])=>count===1).map(([ink])=>ink);
      if(peers.length){shape.inks.push(...peers);shape.witnessedPeerRim=true;}
    }
    shape.inks.sort((a,b)=>a-b);
    return shape;
  }
}

function decode(rows: NativeRows, shape: Shape, history: History, considerFramed=false): Scene | null {
  const {pitch,phase,mask,floor,inks} = shape, actors: Actor[] = [], tiles = new Map<Cell,Tile>();
  const solidColors = new Map<number,Cell[]>();
  const overlayOwners = history.relayField?.measuredMobileSupport||shape.witnessedPeerRim ? new Set<number>() : undefined;
  const mid = Math.floor(pitch*pitch/2);
  const pressureCorners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1];
  let pigments: ReturnType<typeof gatePigments> | undefined;
  if(considerFramed){
    pigments=gatePigments(rows,pitch,phase,floor);
    for(let v=phase[1];v+pitch<=rows.length;v+=pitch)for(let u=phase[0];u+pitch<=rows[0]!.length;u+=pitch){
      const tile=readTile(rows,u,v,pitch), frame=tile[0]!,accent=tile[mid]!;
      if(frame!==accent&&frame!==floor&&accent!==floor&&tile.every((n,i)=>i===mid||n===frame))pigments.push({frame,accent});
    }
  }
  for(let y=phase[1];y+pitch<=rows.length;y+=pitch) for(let x=phase[0];x+pitch<=rows[0]!.length;x+=pitch){
    const cell = key([(x-phase[0])/pitch,(y-phase[1])/pitch]), pixels=readTile(rows,x,y,pitch);
    const marked=history.relayField?.access||history.plates.includes(cell)||history.supports[cell]||history.gateGlyphs?.[cell]
      ||history.platformField?.bindings[encode(cell)]||history.hydraulic?.bindings[encode(cell)];
    const support = shape.supportAccent !== undefined ? markedSupport(pixels,mask) : undefined;
    const ordinaryBody=motif(pixels,mask,support && support.accent === shape.supportAccent ? support.floor : marked ? floor : undefined);
    const candidate = !ordinaryBody ? motif(pixels, mask, floor) : null;
    const control = candidate && inks.includes(candidate.ink)
      ? occupiedControl(pixels, mask, pitch, floor, pigments ??= gatePigments(rows, pitch, phase, floor)) : undefined;
    // Selection can repaint the rim of a peer without changing its body.
    // Bind that rim to the uniquely selected actor before accepting the peer.
    const rimOwner=overlayOwners&&candidate&&candidate.marker===null&&inks.includes(candidate.ink)
      ? selectionRimOwner(pixels,mask,floor) : undefined;
    const overlayOwner=rimOwner!==undefined&&rimOwner!==candidate?.ink&&inks.includes(rimOwner)?rimOwner:undefined;
    const body = ordinaryBody ?? (control||overlayOwner!==undefined ? candidate : null);
    if(!ordinaryBody&&!control&&body&&overlayOwner!==undefined)overlayOwners?.add(overlayOwner);
    const uniform=pixels.every(value=>value===pixels[0]);
    if(body && inks.includes(body.ink)) actors.push({ink:body.ink,cell,marker:body.marker});
    const edge = pixels.filter((_,i)=>i%pitch===0 || i%pitch===pitch-1 || i<pitch || i>=pitch*(pitch-1));
    // A preview can cover a switch and retain its original centre pigment.
    const overlay=history.projectionInk!==undefined&&edge.every(value=>value===history.projectionInk);
    const object=!overlay&&!uniform && edge.every(value=>value===edge[0]) && edge[0]!==floor && pixels[mid]!==edge[0] && pixels[mid]!==floor;
    const corners=pressureCorners.map(index=>pixels[index]!);
    const rim=corners.find(ink=>corners.filter(other=>other===ink).length>=3);
    const pressureOverlay=history.plates.includes(cell)&&corners.includes(history.switches[cell]!)
      &&rim!==undefined&&rim!==floor;
    const knownControl=history.plates.includes(cell)?history.switches[cell]:undefined;
    const acquiredForm=knownControl===undefined||body||uniform?undefined:history.compositeReflectors?.[pixels.join(',')];
    const partialReflectors=knownControl!==undefined&&!body&&!uniform
      ? history.reflectorMasks?.filter(pattern=>pattern.opaque.length===pixels.length
        &&pattern.opaque.every((ink,index)=>ink===null||pixels[index]===ink)) : undefined;
    const matchedReflector=acquiredForm?.accent===knownControl&&acquiredForm?acquiredForm.arms
      :partialReflectors?.length===1?partialReflectors[0]!.arms:null;
    const reflectorOnControl=matchedReflector&&knownControl!==undefined?{accent:knownControl,arms:matchedReflector}:undefined;
    const moved=hypothesisReflector(history,cell,pixels);
    const mirror=matchedReflector??(!body&&moved?moved:undefined)??(!body&&!object&&!uniform
      ?diagonalAperture(pixels,pitch,floor)??(pressureOverlay?diagonalAperture(pixels,pitch,floor,pressureCorners,rim):null):null);
    const onBoard=pixels.filter(value=>value===floor).length;
    const plate=!mirror&&!object && (!body||body.marker===mid) && onBoard>=pixels.length-mask.length
      && mask.every(index=>pixels[index]!==floor)
      && pixels.filter((_,i)=>!mask.includes(i)).every(value=>value===floor);
    const gateProjection=!!history.gates[cell]&&history.projectionInk!==undefined&&mask.every(index=>pixels[index]===history.projectionInk);
    const preview=overlay||gateProjection||!!(body && !inks.includes(body.ink) && body.marker===null && (body.floor===floor||history.goals.includes(cell)));
    const gateGlyph=history.gateGlyphs?.[cell], glyph=gateGlyph&&pixels.join(',');
    const gate=gateMark(pixels,pitch,floor)??(gateGlyph&&(glyph===gateGlyph.closed||glyph===gateGlyph.open)
      ?{accent:gateGlyph.accent,open:glyph===gateGlyph.open}:null);
    const retainedCarrier=history.loadHeldGate?.control===cell&&history.loadHeldGate?.weight===pixels.join(',');
    tiles.set(cell,{pixels,uniform,
      passable:gate?gate.open:onBoard>=Math.ceil(pixels.length/2)||preview||plate||!!control,object:!!retainedCarrier||object&&!gateGlyph&&!mirror,plate,mirror,preview,gate,
      plateAccent:reflectorOnControl?.accent??control?.accent??(plate?pixels[mid]!:null),
      ...(reflectorOnControl?{reflectorOnControl}:{})});
    const outline = edge.every(value => value===edge[0]) && edge[0]!==floor && pixels[mid]===floor;
    if ((uniform||outline) && pixels[0]!==floor && pixels[0]!==shape.backing) {
      const list = solidColors.get(pixels[0]!) ?? [];
      list.push(cell);
      solidColors.set(pixels[0]!,list);
    }
  }
  const active=actors.filter(actor=>actor.marker!==null);
  if(!active.length&&actors.length===1&&inks.length===1)active.push(actors[0]!);
  if(actors.length!==inks.length || active.length!==1 || new Set(actors.map(a=>a.ink)).size!==inks.length
    || overlayOwners?.size&&(overlayOwners.size!==1||!overlayOwners.has(active[0]!.ink))) return null;
  const repeated=[...solidColors.values()].filter(cells=>cells.length===actors.length);
  const outlines=repeated.filter(cells=>cells.some(cell=>!tiles.get(cell)?.uniform));
  const soloGoal=history.goalInk===undefined?undefined:solidColors.get(history.goalInk);
  const candidateGoals=actors.length===1?(soloGoal?.length===1?[soloGoal]:[])
    :outlines.length?outlines:repeated.filter(cells=>distance(cells[0]!,cells[1]!)>1);
  const grouped=actors.length===1?candidateGoals:repeated.filter(group=>group.some(cell=>!tiles.get(cell)?.uniform)
    ||distance(group[0]!,group[1]!)>1);
  const outlineOf=(ink:number)=>solidColors.get(ink)?.filter(cell=>{
    const tile=tiles.get(cell)!;
    return !tile.uniform&&!tile.gate&&!tile.mirror&&tile.plateAccent===null;
  })??[];
  let destinationsByInk=history.destinationsByInk;
  if(destinationsByInk&&!actors.every(actor=>{
    const target=destinationsByInk![actor.ink];
    return target&&(outlineOf(actor.ink).includes(target)||actors.some(part=>part.cell===target));
  }))destinationsByInk=undefined;
  if(!history.goals.length&&!history.destinationGroups?.length&&actors.length>1&&!grouped.length){
    const matches=actors.map(actor=>({ink:actor.ink,cells:outlineOf(actor.ink)}));
    if(matches.every(match=>match.cells.length===1))destinationsByInk=Object.fromEntries(matches.map(match=>[match.ink,match.cells[0]!]));
  }
  const previousTypedBindingLost=history.destinationsByInk&&!destinationsByInk;
  const partial = actors.length > 1 && !grouped.length ? [...solidColors.keys()]
    .map(ink => ({ink, cells:outlineOf(ink)}))
    .filter(group => group.cells.length > 0 && group.cells.length < actors.length) : [];
  const visible = partial.length === 1 ? partial[0] : undefined;
  const retained = !previousTypedBindingLost && (history.partialGoalInk === undefined || !grouped.length
    && partial.every(group => group.ink === history.partialGoalInk)
    && history.goals.every(cell => outlineOf(history.partialGoalInk!).includes(cell) || actors.some(actor => actor.cell === cell)));
  const goals = destinationsByInk ? actors.map(actor => destinationsByInk![actor.ink]!)
    : retained && history.goals.length ? history.goals : candidateGoals.length === 1 ? candidateGoals[0]!
    : grouped.length === 1 ? grouped[0]! : visible?.cells ?? [];
  const partialGoalInk = destinationsByInk || candidateGoals.length || grouped.length ? undefined
    : retained && history.goals.length ? history.partialGoalInk : visible?.ink;
  const destinationGroups = destinationsByInk || partialGoalInk !== undefined ? [goals]
    : (retained ? history.destinationGroups : undefined) ?? grouped;
  const gateMarks=[...tiles.values()].filter(tile=>tile.gate&&!tile.gate.open)
    .map(tile=>({frame:tile.pixels[0]!,accent:tile.gate!.accent}));
  const corners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1];
  for(const [cell,tile] of tiles){
    if(tile.uniform||tile.plate||tile.gate||tile.preview||tile.mirror||actors.some(actor=>actor.cell===cell))continue;
    const pigments=corners.map(i=>tile.pixels[i]!);
    const match=gateMarks.find(({frame,accent})=>accent!==frame&&pigments.filter(ink=>ink===frame).length===3&&pigments.includes(accent));
    if(match)tile.plateAccent=match.accent;
  }
  const plates=[...new Set([...history.plates,...[...tiles].filter(([,tile])=>tile.plateAccent!==null).map(([cell])=>cell)])];
  if(history.cargoPattern)for(const cell of plates){
    const tile=tiles.get(cell)!;
    if(!tile.plate&&!tile.preview&&!tile.mirror&&!actors.some(actor=>actor.cell===cell)
      && inset(tile.pixels,pitch)===history.cargoPattern)tile.object=true;
  }
  return {actors,active:active[0]!,tiles,goals,plates,destinationGroups,destinationsByInk,partialGoalInk};
}

function markerAxis(marker: number | null, pitch: number): Point | null {
  if (marker===null) return null;
  const center=(pitch-1)/2, x=marker%pitch-center, y=Math.floor(marker/pitch)-center;
  return (x===0)!==(y===0)?[Math.sign(x),Math.sign(y)]:null;
}

function address(cell: Cell, shape: Shape): NativeCommand {
  const [x,y]=point(cell), {pitch,phase}=shape, middle=(pitch-1)/2;
  return {action_ref:'ACTION6',data:{x:phase[0]+pitch*x+middle,y:phase[1]+pitch*y+middle}};
}

function lossRouteFootprint(scene: Scene, actor: number, from: Cell, to: Cell, action: string) {
  return JSON.stringify([actor,from,to,action,tileKey(scene.tiles.get(to))])+':';
}

function lossRoute(scene: Scene, actor: number, from: Cell, to: Cell, action: string) {
  const controls = [...scene.plates].sort().map(cell => [cell, pressureHeld(scene,cell), tileKey(scene.tiles.get(cell))]);
  return lossRouteFootprint(scene,actor,from,to,action)+JSON.stringify(controls);
}

function routeLossWasObserved(scene: Scene, h: History, actor: number, from: Cell, to: Cell, action: string) {
  if (!h.rejectedLossRoutes) return false;
  if (scene.active.ink===actor && scene.active.cell===from) {
    return Object.hasOwn(h.rejectedLossRoutes,lossRoute(scene,actor,from,to,action));
  }
  // A later step cannot assume that the pressure state at its origin is already revalidated.
  const footprint = lossRouteFootprint(scene,actor,from,to,action);
  return Object.keys(h.rejectedLossRoutes).some(key=>key.startsWith(footprint));
}

function refutedMovement(scene: Scene, h: History, step: Step) {
  if (!h.rejectedLossRoutes) return false;
  const action = step.action.action_ref;
  const direction = step.to ? undefined : observedDirections(h,step.actor).find(dir=>dir.action===action);
  const destination = step.to ?? (direction && next(step.from,direction.axis));
  return destination !== undefined && routeLossWasObserved(scene,h,step.actor,step.from,destination,action);
}

function movementLossRoute(before: Scene, step: Step, action: NativeCommand) {
  if (!step.to || step.loads || step.relay || step.platform || step.transport || step.supportAccess) return;
  return lossRoute(before,step.actor,step.from,step.to,action.action_ref);
}

function walks(scene: Scene, h: History, actor: Actor, bodies?:ReadonlySet<Cell>): Map<Cell,Path> {
  const start = {cell:actor.cell,route:[]};
  const paths = new Map<Cell,Path>([[actor.cell,start]]);
  for (const {cell,route} of paths.values()) for (const direction of observedDirections(h,actor.ink)) {
    const dest=next(cell,direction.axis), tile=scene.tiles.get(dest);
    const rear=next(cell,[-direction.axis[0],-direction.axis[1]]);
    if(h.roles[actor.ink]?.pull&&(bodies?.has(rear)||portable(scene.tiles.get(rear))||scene.actors.some(peer=>peer.ink!==actor.ink&&peer.cell===rear)))continue;
    if (paths.has(dest) || !tile || bodies?.has(dest) || tile.object || tile.mirror || scene.actors.some(a=>a.cell===dest)
      || !tile.plate&&tile.plateAccent!==null
      || !(tile.passable||scene.goals.includes(dest)||supported(scene,h,dest))
      || routeLossWasObserved(scene,h,actor.ink,cell,dest,direction.action)
      || h.guarded.includes(JSON.stringify([actor.ink,cell,direction.action,tileKey(tile)]))) continue;
    paths.set(dest,{cell:dest,route:[...route,{action:command(direction.action),from:cell,to:dest,actor:actor.ink,tile:tileKey(tile)}]});
  }
  return paths;
}

function transferTarget(scene: Scene, source: Cell, mirror: Cell, arms: Point[]) {
  const path=projectedLane(mirror,source,arms);
  if(!path)return;
  for(const cell of path.lane) {
    const tile=scene.tiles.get(cell);
    if(!tile || tile.object || (cell!==source && scene.actors.some(actor=>actor.cell===cell)))return;
  }
  return path.destination;
}

function gateMark(pixels: number[], pitch: number, floor: number) {
  const center=Math.floor(pixels.length/2), frame=pixels[0]!;
  const corners=[0,pitch-1,pixels.length-pitch,pixels.length-1];
  if(frame===floor || pixels[center]===frame || corners.some(i=>pixels[i]!==frame)) return null;
  const sides=[-pitch,pitch,-1,1].map(offset=>pixels[center+offset]!);
  const accent=sides.find(value=>value!==frame && value!==floor&&sides.filter(v=>v===value).length===3);
  if(accent===undefined) return null;
  const open=pixels[center]===floor&&sides.includes(floor);
  if(!open&&!sides.includes(frame)) return null;
  return {accent,open};
}

type Alignment = {
  mirror: Cell;
  placement: Cell;
  stance: Cell;
  destination: Cell;
  cost: number;
};
const portable = (tile: Tile | undefined) => !!tile && (tile.object || tile.mirror!==null);
function verifiedExtendedPush(before: Scene,after: Scene,first:Cell,axis:Point){
  let count=0;
  for(let from=first;portable(before.tiles.get(from));from=next(from,axis)){
    const initial=before.tiles.get(from)!,to=next(from,axis),moved=after.tiles.get(to);
    if(initial.mirror){
      if(!moved?.mirror||JSON.stringify(initial.mirror)!==JSON.stringify(moved.mirror))return false;
    }else if(!moved?.object) return false;
    count++;
  }
  return count>1;
}

function learnProbedCargo(h: History, before: Scene, after: Scene, step: Step, evidence: NativeObservation) {
  const { active } = before, moved = after.active;
  if (!step.contact || active.ink !== moved.ink || active.cell === moved.cell) return;
  const direction = observedDirections(h, active.ink).find(dir => dir.action === step.action.action_ref);
  if (!direction || next(active.cell, direction.axis) !== moved.cell) return;
  const cargo = before.tiles.get(step.contact), role = h.roles[active.ink];
  if (!cargo?.object || !role) return;
  const sameBody = (initial: Tile, destination: Tile | undefined) => destination?.object
    && inset(initial.pixels,h.shape!.pitch)===inset(destination.pixels,h.shape!.pitch);
  if (step.contact === next(active.cell,[-direction.axis[0],-direction.axis[1]])
    && sameBody(cargo,after.tiles.get(active.cell)) && !sameBody(cargo,after.tiles.get(step.contact))) {
    if (!role.pull) {
      role.pull=evidence.observation_ref;
      delete h.relayField;
      delete h.relay;
      h.relayChecked=[];
    }
    return;
  }
  if (moved.cell !== step.contact) return;
  let count=0;
  for (let cell=step.contact; before.tiles.get(cell)?.object; cell=next(cell,direction.axis)) {
    if (!sameBody(before.tiles.get(cell)!,after.tiles.get(next(cell,direction.axis)))) return;
    count++;
  }
  if (!count) return;
  const changed=!role.verifiedPush || count>role.capacity;
  role.contact=true;
  role.verifiedPush=evidence.observation_ref;
  role.capacity=Math.max(role.capacity,count);
  role.effects[step.action.action_ref]=evidence.observation_ref;
  if (changed) {
    delete h.relayField;
    delete h.relay;
    h.relayChecked=[];
  }
  return count;
}

const background = (tile: Tile | undefined, shape: Shape) => !tile || tile.uniform&&tile.pixels[0]===shape.backing;

function projectedLane(placement: Cell, stance: Cell, axes: Point[]) {
  const length=distance(placement,stance);
  if(!length)return;
  for(const [a,b] of [[axes[0]!,axes[1]!],[axes[1]!,axes[0]!]] as const) {
    const lane:Cell[]=[];
    let from=placement,to=placement;
    for(let k=0;k<length;k++){
      from=next(from,a);
      to=next(to,b);
      lane.push(from,to);
    }
    if(from===stance)return {lane,destination:to};
  }
}

function rays(placement: Cell, stance: Cell, destination: Cell, axes: Point[]) {
  const path=projectedLane(placement,stance,axes);
  return path?.destination===destination ? path.lane : null;
}

function controlRay(scene: Scene,h: History,source: Cell,reflector: Cell,arms: Point[]): Cell | undefined {
  const path=projectedLane(reflector,source,arms);
  if(!path)return;
  const {lane,destination}=path;
  if(lane.some(cell=>{
    if(cell===source)return false;
    const tile=scene.tiles.get(cell);
    return background(tile,h.shape!)||portable(tile)||tile?.gate?.open===false||scene.actors.some(actor=>actor.cell===cell)
      || tile?.plateAccent!==null&&!tile?.plate;
  }))return;
  const target=scene.tiles.get(destination);
  if(target?.passable||target?.uniform||supported(scene,h,destination)||scene.goals.includes(destination))return destination;
}

function observedProjection(scene: Scene,h: History,cell:Cell) {
  const tile=scene.tiles.get(cell);
  // Reflections can outline a non-actor subject while leaving the substrate at the centre.
  return !!tile?.preview&&h.projectionInk!==undefined
    && (tile.pixels[0]===h.projectionInk||tile.pixels[Math.floor(tile.pixels.length/2)]===h.projectionInk);
}

function controlProjectionAgrees(scene: Scene,h: History,transfer: ControlTransfer) {
  return !!scene.tiles.get(transfer.reflector)?.mirror && tileKey(scene.tiles.get(transfer.source))===transfer.subject
    && transfer.gates.every(cell=>scene.tiles.get(cell)?.gate?.open===false)
    && observedProjection(scene,h,transfer.destination)
    && ![...scene.tiles.keys()].some(cell=>cell!==transfer.destination&&observedProjection(scene,h,cell));
}

function releasedPressure(scene: Scene,transfer: ControlTransfer) {
  const source=scene.tiles.get(transfer.source);
  return source?.plate===true&&source.plateAccent===transfer.mark
    && transfer.gates.some(cell=>scene.tiles.get(cell)?.gate?.open===true);
}

function releaseBlockedControl(scene: Scene,h: History): Offer | undefined {
  if(!h.trigger||h.projectionInk===undefined||!h.transfer?.gateReaction)return;
  const reflectors=[...scene.tiles].filter(([,tile])=>tile.mirror);
  if(!reflectors.length)return;
  const offers:Offer[]=[];
  const paths=scene.actors.map(actor=>walks(scene,h,actor));
  for(const [source,tile] of scene.tiles){
    const mark=tile.plateAccent;
    if(mark===null||tile.plate||tile.preview||scene.actors.some(actor=>actor.cell===source))continue;
    const gates=[...scene.tiles].filter(([,t])=>t.gate?.accent===mark&&t.gate.open===false).map(([cell])=>cell);
    if(!gates.length)continue;
    for(const [reflector,mirror] of reflectors){
      const arms=mirror.mirror!,subject=tileKey(tile),destination=controlRay(scene,h,source,reflector,arms);
      if(destination){
        const effect={source,destination,reflector,mark,subject,gates};
        const test=JSON.stringify(['release_control',effect]);
        if(!h.guarded.includes(test)&&controlProjectionAgrees(scene,h,effect)){
          const actor=scene.active;
          offers.push(atOpportunity(scene,h,actor,[{action:command(h.trigger),actor:actor.ink,from:actor.cell,controlTransfer:effect}],
            'transfer_subject_off_linked_control',1000,test,source));
        }
      }
      for(const [index,actor] of scene.actors.entries()){
        if(!(h.roles[actor.ink]?.capacity&&h.roles[actor.ink]!.capacity>=1))continue;
        for(const dir of observedDirections(h,actor.ink)){
          const [dx,dy]=dir.axis, stance=next(reflector,[-dx,-dy]), route=paths[index]!.get(stance)?.route;
          if(!route)continue;
          const pushes:Step[]=[];
          for(let anchor=reflector,from=stance;pushes.length<16;from=anchor,anchor=next(anchor,dir.axis)){
            const landing=next(anchor,dir.axis), target=scene.tiles.get(landing);
            if(!target?.passable||target.plateAccent!==null||target.gate||portable(target)
              ||scene.actors.some(peer=>peer.cell===landing)||scene.goals.includes(landing))break;
            pushes.push({action:command(dir.action),actor:actor.ink,from,to:anchor,reflectorMove:{from:anchor,to:landing}});
            const projected=controlRay(scene,h,source,landing,arms);
            if(!projected)continue;
            const test=JSON.stringify(['align_control',source,subject,reflector,landing]);
            if(h.guarded.includes(test))continue;
            offers.push(atOpportunity(scene,h,actor,[...route,...pushes],'align_reflector_with_occupied_control',
              800-route.length-pushes.length*2,test,source));
            break;
          }
        }
      }
    }
  }
  return offers.sort((a,b)=>b.score-a.score||a.steps.length-b.steps.length)[0];
}

function alignments(scene: Scene, h: History) {
  const mirrors=[...scene.tiles].filter(([,tile])=>tile.mirror);
  if(mirrors.length<2||scene.goals.length!==2) return null;
  // A fixed support or switch is a stronger staging point than an arbitrary
  // square on a ray. It can keep a circuit engaged during a second approach.
  const stances=scene.plates.length>=scene.goals.length?scene.plates:
    [...scene.tiles].filter(([cell,tile])=>tile.passable && !portable(tile)&&!scene.goals.includes(cell)).map(([cell])=>cell);
  const options=scene.goals.map(destination=>mirrors.flatMap(([mirror,tile])=>stances.flatMap(stance=>{
    const [sx,sy]=point(stance), [dx,dy]=point(destination);
    if(stance===destination||Math.abs(sx-dx)!==Math.abs(sy-dy)) return [];
    return [key([dx,sy]),key([sx,dy])].flatMap(placement=>{
      const substrate=scene.tiles.get(placement);
      const projection=rays(placement,stance,destination,tile.mirror!);
      if(!projection || background(substrate,h.shape!)
        || !(placement===mirror||substrate?.passable||substrate?.object)
        || projection.some(cell=>background(scene.tiles.get(cell),h.shape!))) return [];
      return [{mirror,placement,stance,destination,cost:distance(mirror,placement)*4+
        Math.min(...scene.actors.map(a=>distance(a.cell,stance)))}];
    });
  })));
  let best: [Alignment,Alignment] | null=null;
  for(const a of options[0]!) for(const b of options[1]!){
    if(a.mirror===b.mirror||a.stance===b.stance||a.placement===b.placement)continue;
    if(!best||a.cost+b.cost<best[0].cost+best[1].cost)best=[a,b];
  }
  return best;
}

function pairedTransfer(scene: Scene, h: History, o: NativeObservation): Offer | undefined {
  const pairs=alignments(scene,h);
  if(!pairs) return;
  const routes=scene.actors.map(actor=>walks(scene,h,actor));
  const offers:Offer[]=[];
  const active=scene.active;
  const add=(actor:Actor, steps:Step[], kind:string, score:number, test?:string,target?:Cell, plannedAlignment?:TransferAlignment)=>{
    const selection=actor.ink!==active.ink;
    if(!steps.length||selection&&h.guarded.includes(JSON.stringify([active.ink,active.cell,'ACTION6',actor.ink])))return;
    const switchStep:Step={action:address(actor.cell,h.shape!),from:active.cell,actor:active.ink,select:actor.ink};
    offers.push({ink:actor.ink,steps:selection?[switchStep,...steps]:steps,kind,score:score-steps.length-(selection?4:0),
      ...(test?{test}:{}),...(target?{target}:{}),...(plannedAlignment ? { plannedAlignment } : {})});
  };
  const ready=pairs.every(pair=>pair.mirror===pair.placement && scene.actors.some(actor=>actor.cell===pair.stance)
    && scene.tiles.get(pair.destination)?.preview);
  if(ready){
    const expectedActors=pairs.map(pair=>({ink:scene.actors.find(actor=>actor.cell===pair.stance)!.ink,from:pair.stance,to:pair.destination}));
    const input=h.trigger?[h.trigger]:o.available_action_refs.filter(ref=>ref!=='ACTION6'&&!h.directions.some(d=>d.action===ref));
    for(const action of input){
      const test=JSON.stringify([action,expectedActors]);
      if(!h.guarded.includes(test))add(active,[{action:command(action),from:active.cell,actor:active.ink,expectedActors}],
        'compose_simultaneous_observed_transfers',900,test);
    }
  }
  for(const pair of pairs){
    if(pair.mirror!==pair.placement){
      for(const [index,actor] of scene.actors.entries()){
        if(pairs.some(other=>other!==pair&&other.stance===actor.cell))continue;
        for(const dir of observedDirections(h,actor.ink)){
          const opposite:Point=[-dir.axis[0],-dir.axis[1]];
          const stance=next(pair.mirror,opposite), movedMirror=next(pair.mirror,dir.axis);
          const route=routes[index]!.get(stance)?.route;
          if(!route||distance(movedMirror,pair.placement)>=distance(pair.mirror,pair.placement))continue;
          let landing=movedMirror,n=1;
          while(portable(scene.tiles.get(landing))){landing=next(landing,dir.axis);n++;}
          const tile=scene.tiles.get(landing);
          if(background(tile,h.shape!)||tile?.gate&&!tile.gate.open||scene.actors.some(a=>a.cell===landing)
            || n>1&&actor.ink in h.roles&&h.roles[actor.ink]!.capacity<n)continue;
          // The reflector itself needs footing even when a displaced load can
          // change medium. Never use an unsupported reflector as a probe.
          if(!scene.tiles.get(movedMirror)?.passable&&!portable(scene.tiles.get(movedMirror)))continue;
          const test=JSON.stringify([actor.ink,stance,dir.action,pair.mirror,tileKey(tile)]);
          if(!h.guarded.includes(test))add(actor,[...route,{action:command(dir.action),from:stance,actor:actor.ink,
            tile:tileKey(scene.tiles.get(pair.mirror))}],'prepare_transfer_by_moving_reflector',650,test,pair.mirror,pair);
        }
      }
      continue;
    }
    if(!scene.actors.some(actor=>actor.cell===pair.stance)){
      for(const [index,actor] of scene.actors.entries()){
        if(pairs.some(other=>other!==pair&&other.stance===actor.cell))continue;
        const route=routes[index]!.get(pair.stance)?.route;
        if(route) add(actor,route,'occupy_stance_for_joint_transfer',550,undefined,undefined,pair);
      }
    }
  }
  if(!ready&&pairs.every(pair=>pair.mirror===pair.placement&&scene.actors.some(actor=>actor.cell===pair.stance))){
    for(const pair of pairs){
      const mirror=scene.tiles.get(pair.mirror)?.mirror;
      if(!mirror||scene.tiles.get(pair.destination)?.preview)continue;
      for(const blocker of rays(pair.mirror,pair.stance,pair.destination,mirror)??[]){
        const gate=h.gates[blocker];
        if(!gate||!scene.tiles.get(blocker)?.object)continue;
        const controller=scene.actors.find(actor=>h.switches[actor.cell]===gate.accent);
        if(!controller)continue;
        const paths=routes[scene.actors.indexOf(controller)]!;
        const test=JSON.stringify(['release_linked_gate',controller.cell,blocker,tileKey(scene.tiles.get(blocker))]);
        if(h.guarded.includes(test))continue;
        for(const {cell,route} of paths.values()){
          if(route.length!==1||scene.plates.includes(cell))continue;
          add(controller,[{...route[0]!,clearLinkedObstruction:blocker}],'verify_gate_release_on_blocking_object',720,test,blocker);
        }
      }
    }
  }
  return offers.sort((a,b)=>b.score-a.score)[0];
}


function loadCells(scene: Scene): Cell[] {
  return [...scene.tiles].filter(([,tile])=>tile.object).map(([cell])=>cell).sort();
}

function matchesSupport(scene:Scene,h:History,o:NativeObservation,cell:Cell) {
  const pattern=h.transfer?.support?.pattern, tile=scene.tiles.get(cell);
  return !!pattern&&!!tile&&pattern.length===tile.pixels.length
    &&tile.pixels.every((ink,i)=>color(o,ink)===pattern[i]);
}

function rememberMobileSupportEntry(scene:Scene,h:History,o:NativeObservation) {
  if(h.mobileSupportEntry||!h.hydraulic||!h.shape||!h.transfer?.support||scene.actors.length!==h.shape.inks.length)return;
  const actor=h.shape.inks.indexOf(scene.active.ink);
  const roster=h.shape.inks.map(ink=>scene.actors.find(item=>item.ink===ink));
  if(actor<0||roster.some(item=>!item))return;
  const supports=sorted([...scene.tiles.keys()].filter(cell=>matchesSupport(scene,h,o,cell)).map(encode));
  if(!supports.length)return;
  h.mobileSupportEntry={frame:o.frame_hash,reference:o.observation_ref,actor,pose:{
    actors:roster.map(item=>encode(item!.cell)),supports,reflectors:relayReflectors(scene).map(item=>item.cell),
    loads:sorted([...scene.tiles].flatMap(([cell,tile])=>tile.object&&!h.hydraulic!.bindings[encode(cell)]?[encode(cell)]:[])),
  }};
}

function learnMobileSupportMotion(h:History,before:Scene,after:Scene,action:NativeCommand,b:NativeObservation,a:NativeObservation) {
  if(!h.hydraulic||!h.transfer?.support||before.active.ink!==after.active.ink||b.level_epoch!==a.level_epoch)return;
  const ink=before.active.ink;
  const direction=observedDirections(h,ink).find(item=>item.action===action.action_ref);
  if(!direction||next(before.active.cell,direction.axis)!==after.active.cell)return;
  const from=[...before.tiles.keys()].filter(cell=>matchesSupport(before,h,b,cell)&&!matchesSupport(after,h,a,cell));
  const to=[...after.tiles.keys()].filter(cell=>matchesSupport(after,h,a,cell)&&!matchesSupport(before,h,b,cell));
  if(from.length!==1||to.length!==1||next(from[0]!,direction.axis)!==to[0])return;
  const obscured=(scene:Scene,cell:Cell)=>{
    const tile=scene.tiles.get(cell);
    return !tile||tile.preview||tile.object||!!tile.mirror||scene.actors.some(actor=>actor.cell===cell);
  };
  if(obscured(before,to[0]!)||obscured(after,from[0]!))return;
  const [x,y]=point(before.active.cell), [sx,sy]=point(from[0]!);
  const radius=Math.max(Math.abs(x-sx),Math.abs(y-sy));
  const previous=h.mobileSupportMotion?.[ink];
  if(!previous||radius>previous.radius){
    (h.mobileSupportMotion??={})[ink]={radius,reference:a.observation_ref};
    h.relayChecked=[];
    delete h.relay;
  }
  delete h.supports[from[0]!];
  h.supports[to[0]!]=tileKey(after.tiles.get(to[0]!));
}

function pressureHeld(scene: Scene, cell: Cell) {
  return scene.actors.some(actor=>actor.cell===cell)||portable(scene.tiles.get(cell));
}

type PressureOutcome = 'actor'|'load'|'either'|'release';
const pressureStepKey=(actor:number,from:Cell,action:string,loads:Cell[],tile:Tile|undefined)=>
  JSON.stringify(['pressure_step',actor,from,action,loads,tileKey(tile)]);

function pressureRoute(scene:Scene,h:History,o:NativeObservation,actor:Actor,target:Cell,
  outcome:PressureOutcome,reserve:readonly Cell[],clear:readonly Cell[]):Step[] | undefined {
  const original=loadCells(scene), peers=new Set(scene.actors.filter(peer=>peer!==actor).map(peer=>peer.cell));
  const directions=observedDirections(h,actor.ink), capacity=h.roles[actor.ink]?.capacity??0;
  const reachable=(cell:Cell,foundations:readonly Cell[])=>{
    const tile=scene.tiles.get(cell);
    return !peers.has(cell) && !tile?.mirror && (!tile?.gate||tile.gate.open)
      && (tile?.passable||original.includes(cell)||scene.goals.includes(cell)||scene.plates.includes(cell)
        ||supported(scene,h,cell)||foundations.includes(cell)||cell===actor.cell);
  };
  const medium=(cell:Cell)=>{
    const tile=scene.tiles.get(cell);
    return tile?.uniform && color(o,tile.pixels[0]!)===h.transfer?.support?.medium;
  };
  const solutions=(allowLoss:boolean)=>{
    const start={at:actor.cell,loads:original,foundations:[] as Cell[],steps:[] as Step[]};
    const queue=[start], known=new Set([JSON.stringify([start.at,start.loads,start.foundations])]);
    for(const {at,loads,foundations,steps} of queue){
      const occupiedByActor=at===target, occupiedByLoad=loads.includes(target);
      const satisfied=outcome==='release'?!occupiedByActor&&!occupiedByLoad
        :outcome!=='load'&&occupiedByActor||outcome!=='actor'&&occupiedByLoad;
      if(steps.length&&satisfied&&clear.every(cell=>at!==cell&&!loads.includes(cell)&&!peers.has(cell)))return steps;
      if(steps.length>=24||queue.length>=2500)continue;
      for(const dir of directions){
        const dest=next(at,dir.axis);
        if(!reachable(dest,foundations))continue;
        if(h.guarded.includes(pressureStepKey(actor.ink,at,dir.action,loads,scene.tiles.get(dest))))continue;
        let shifted=loads;
        let support:Cell|undefined;
        if(loads.includes(dest)){
          const row: Cell[]=[];
          let end=dest;
          while(loads.includes(end)&&row.length<=capacity){row.push(end);end=next(end,dir.axis);}
          if(row.length>capacity||row.some(cell=>reserve.includes(cell))||peers.has(end))continue;
          const sink=!reachable(end,foundations);
          if(sink&&(!allowLoss||!medium(end)||loads.length<=reserve.length))continue;
          if(sink)support=end;
          shifted=loads.filter(cell=>!row.includes(cell));
          shifted.push(...row.map(cell=>next(cell,dir.axis)).filter(cell=>!sink||cell!==end));
          shifted.sort();
        }
        const nextFoundations=support?[...foundations,support].sort():foundations;
        const signature=JSON.stringify([dest,shifted,nextFoundations]);
        if(known.has(signature))continue;
        known.add(signature);
        const step:Step={action:command(dir.action),from:at,to:dest,actor:actor.ink,
          loads:{from:loads,to:shifted,...(support?{support}:{})}};
        queue.push({at:dest,loads:shifted,foundations:nextFoundations,steps:[...steps,step]});
      }
    }
  };
  return solutions(false)??solutions(true);
}

function hasIndependentRelayControls(scene:Scene,h:History) {
  return !!h.trigger&&!!h.transfer?.support&&!!h.transfer.gateReaction&&scene.plates.length>1
    && scene.plates.every(cell=>h.switches[cell]!==undefined)
    && new Set(scene.plates.map(cell=>h.switches[cell])).size===scene.plates.length
    && [...scene.tiles.values()].filter(tile=>tile.mirror).length===1
    && Object.values(h.gates).some(gate=>scene.plates.some(cell=>h.switches[cell]===gate.accent));
}

function prepareRelayControls(scene:Scene,h:History,o:NativeObservation):Offer|undefined{
  if(!hasIndependentRelayControls(scene,h)||h.relayField)return;
  const reserve=scene.plates.filter(cell=>scene.tiles.get(cell)?.object);
  const offers:Offer[]=[];
  for(const cell of scene.plates){
    if(h.releasedControls?.[cell]||reserve.includes(cell))continue;
    const trial=h.controlTrials?.[cell];
    const closed=Object.values(h.gates).some(gate=>gate.accent===h.switches[cell]&&!gate.open);
    if(!closed&&trial&&!pressureHeld(scene,cell))continue;
    for(const actor of scene.actors){
      let route:Step[]|undefined,kind:string,rank:number;
      if(actor.cell===cell){
        route=[...walks(scene,h,actor).values()].filter(path=>path.route.length===1&&!scene.plates.includes(path.cell))
          .sort((a,b)=>Math.min(...scene.goals.map(goal=>distance(a.cell,goal)))-Math.min(...scene.goals.map(goal=>distance(b.cell,goal))))[0]?.route;
        kind='release_tested_relay_control';
        rank=980;
      }else if(pressureHeld(scene,cell)){
        continue;
      }else if(closed&&trial?.opens!==false){
        route=pressureRoute(scene,h,o,actor,cell,'load',reserve,[]);
        kind='hold_relay_gate_with_observed_load';
        rank=920;
      }else if(!trial){
        route=walks(scene,h,actor).get(cell)?.route;
        kind='test_reachable_relay_control';
        rank=850;
      }else continue;
      if(!route?.length)continue;
      const checkpoint=route.findIndex(step=>step.to!==cell&&scene.plates.includes(step.to!)
        ||step.loads?.to.some(load=>load!==cell&&scene.plates.includes(load)&&!step.loads!.from.includes(load)));
      const steps=checkpoint<0?route:route.slice(0,checkpoint+1);
      offers.push(atOpportunity(scene,h,actor,steps,kind,rank-route.length-(scene.active.ink===actor.ink?0:1),JSON.stringify([kind,actor.ink,cell]),cell));
    }
  }
  return offers.sort((a,b)=>b.score-a.score)[0];
}

function openRelayControls(scene:Scene,h:History) {
  if(!hasIndependentRelayControls(scene,h))return;
  const gates=Object.entries(h.gates);
  if(gates.some(([cell,gate])=>!scene.tiles.get(cell)?.gate?.open
    ||!scene.plates.some(plate=>h.switches[plate]===gate.accent)))return;
  const heldLoadControls:number[]=[],unoccupiedControls:number[]=[];
  for(const cell of scene.plates){
    const tile=scene.tiles.get(cell);
    if(tile?.object&&h.controlTrials?.[cell]?.opens)heldLoadControls.push(encode(cell));
    else if(tile?.plate&&(h.controlTrials?.[cell]||h.releasedControls?.[cell]))unoccupiedControls.push(encode(cell));
    else return;
  }
  return {heldLoadControls,unoccupiedControls};
}

function linkedTransport(scene:Scene,h:History,o:NativeObservation):Offer|undefined{
  if(!h.transfer?.gateReaction||!h.trigger||scene.goals.length!==scene.actors.length)return;
  const mirrors=[...scene.tiles].filter(([,tile])=>tile.mirror);
  if(mirrors.length<2)return;
  const groups=new Map<number,Cell[]>();
  for(const cell of scene.plates){
    const accent=h.switches[cell];
    if(accent===undefined)continue;
    const group=groups.get(accent)??[];
    group.push(cell);
    groups.set(accent,group);
  }
  for(const [accent,plates] of groups){
    const barriers=Object.entries(h.gates).filter(([,gate])=>gate.accent===accent).map(([cell])=>cell);
    if(plates.length<scene.actors.length||barriers.length<scene.actors.length)continue;
    const region=new Set(scene.goals);
    for(const cell of region)for(const axis of cardinal){
      const dest=next(cell,axis),tile=scene.tiles.get(dest);
      if(!tile||region.has(dest)||barriers.includes(dest)||tile.mirror
        || !(tile.passable||tile.gate||tile.object||supported(scene,h,dest)||scene.actors.some(actor=>actor.cell===dest)))continue;
      region.add(dest);
    }
    if(scene.actors.every(actor=>region.has(actor.cell)))continue;
    const onExitSide=(actor:Actor)=>region.has(actor.cell);
    const choices=mirrors.map(([mirror,tile])=>plates.flatMap(stance=>[...region].flatMap(destination=>{
      const ray=rays(mirror,stance,destination,tile.mirror!);
      if(!ray||!ray.some(cell=>barriers.includes(cell))||ray.some(cell=>background(scene.tiles.get(cell),h.shape!)))return [];
      return [{stance,destination,ray}];
    })));
    const pairs=choices.flatMap((one,i)=>choices.slice(i+1).flatMap(two=>
      one.flatMap(a=>two.filter(b=>b.stance!==a.stance&&b.destination!==a.destination).map(b=>[a,b]))));
    const offers:Offer[]=[];
    const reserve=plates.filter(cell=>scene.tiles.get(cell)?.object);
    const add=(actor:Actor,target:Cell,kind:string,score:number,outcome:PressureOutcome,clear:Cell[]=[]):boolean=>{
      if(outcome==='release'&&!scene.tiles.get(target)?.object&&actor.cell!==target)return false;
      const route=pressureRoute(scene,h,o,actor,target,outcome,reserve,clear);
      if(!route?.length)return false;
      // Close the prefix where a different circuit could have changed the topology.
      const waypoints=new Set(scene.plates.filter(cell=>cell!==target));
      const firstChange=route.findIndex(step=>waypoints.has(step.from)||waypoints.has(step.to!)
        ||step.loads?.to.some(cell=>waypoints.has(cell)&&!step.loads!.from.includes(cell)));
      const steps=firstChange<0?route:route.slice(0,firstChange+1);
      const offer=atOpportunity(scene,h,actor,steps,kind,score-route.length,JSON.stringify([kind,actor.ink,target]),target);
      offer.pressureChoice={purpose:kind==='test_independent_pressure_before_transport'?'independent_test'
        :kind==='prepare_actor_and_load_path_to_linked_control'?'transport_alignment'
          :kind==='place_weight_for_shared_gate'?'persistent_weight':'auxiliary_release',control:point(target),outcome,
        reserved:reserve.map(point),clear:clear.map(point),barriers:barriers.map(point),
        alignment:(joint??[]).map(stage=>({stance:point(stage.stance),destination:point(stage.destination),ray:stage.ray.map(point)})),
        routeCost:route.length,score:offer.score,alternatives:[],evidence:[h.transfer!.gateReaction!]};
      offers.push(offer);
      return true;
    };
    const joint=pairs.flatMap(pair=>[pair,[...pair].reverse()]).sort((a,b)=>
      scene.actors.reduce((total,actor,i)=>total+distance(actor.cell,a[i]!.stance)-distance(actor.cell,b[i]!.stance),0))[0];
    const spare=joint?plates.filter(cell=>!joint.some(stage=>stage.stance===cell)):plates;
    for(const actor of scene.actors.filter(actor=>!onExitSide(actor))){
      for(const cell of spare.filter(cell=>!pressureHeld(scene,cell))){
        // With the alignment still occluded, commit only a nearby persistent weight.
        if(joint||distance(actor.cell,cell)<=2)add(actor,cell,'place_weight_for_shared_gate',900,'load');
      }
      for(const cell of scene.plates.filter(cell=>!plates.includes(cell)&&!pressureHeld(scene,cell)&&!h.triedPlates?.includes(cell))){
        add(actor,cell,'test_independent_pressure_before_transport',850,'either');
      }
    }
    if(joint){
      const auxiliaryGates=joint.flatMap(stage=>stage.ray).map(cell=>scene.tiles.get(cell)?.gate)
        .filter(gate=>gate&&!gate.open&&gate.accent!==accent);
      const release=[...new Set(auxiliaryGates.flatMap(gate=>groups.get(gate!.accent)??[]))].filter(cell=>pressureHeld(scene,cell));
      const expectedActors=scene.actors.map((actor,i)=>({ink:actor.ink,from:joint[i]!.stance,to:joint[i]!.destination}));
      if(expectedActors.every(effect=>scene.actors.some(actor=>actor.ink===effect.ink&&actor.cell===effect.from)
          && scene.tiles.get(effect.to)?.preview)){
        return {ink:scene.active.ink,steps:[{action:command(h.trigger),actor:scene.active.ink,from:scene.active.cell,expectedActors}],
          kind:'execute_joint_transport_through_observed_open_gates',score:1100};
      }
      for(const [index,actor] of scene.actors.entries()){
        if(onExitSide(actor)||actor.cell===joint[index]!.stance)continue;
        const local=release.filter(cell=>pressureHeld(scene,cell)&&!scene.actors.some(peer=>peer!==actor&&peer.cell===cell)
          && distance(cell,actor.cell)<distance(cell,scene.actors.find(peer=>peer!==actor)!.cell));
        if(!add(actor,joint[index]!.stance,'prepare_actor_and_load_path_to_linked_control',800,'actor',local))
          for(const cell of local)add(actor,cell,'release_auxiliary_control_blocking_transfer',750,'release');
      }
    }
    const offer=offers.sort((a,b)=>b.score-a.score)[0];
    if(offer){
      if(offer.pressureChoice)offer.pressureChoice.alternatives=offers.map(candidate=>({kind:candidate.kind,score:candidate.score,
        control:point(candidate.target!),routeCost:candidate.pressureChoice!.routeCost}));
      return offer;
    }
  }
}

const arrangementKey=(roster:readonly {ink:number;cell:Cell}[])=>
  JSON.stringify([...roster].sort((a,b)=>a.ink-b.ink).map(actor=>[actor.ink,actor.cell]));
const destinationOccupancy=(roster:readonly {ink:number;cell:Cell}[], cells:readonly Cell[])=>
  arrangementKey(roster.filter(actor=>cells.includes(actor.cell)));
const destinationSet=(cells:readonly Cell[])=>JSON.stringify([...cells].sort());

function untestedDestinationBinding(scene:Scene,h:History):Record<number,Cell>|undefined {
  const bound=scene.destinationsByInk;
  if(bound&&!h.arrangements?.[arrangementKey(scene.actors.map(actor=>({ink:actor.ink,cell:bound[actor.ink]!})))])return bound;
}

function arrangeActors(scene:Scene,h:History):Offer|undefined{
  const candidates=scene.destinationGroups.filter(group=>group.length>0&&group.length<=scene.actors.length);
  if(scene.actors.length<2||!candidates.length||scene.actors.some(actor=>!observedDirections(h,actor.ink).length))return;
  const goals=new Set(candidates.flat()), occupants=new Set(scene.actors.map(actor=>actor.cell));
  const floor=(cell:Cell)=>{
    const tile=scene.tiles.get(cell);
    return !!tile&&!portable(tile)&&tile.gate?.open!==false
      &&(tile.passable||goals.has(cell)||occupants.has(cell)||supported(scene,h,cell));
  };
  const roster=scene.actors.map(({ink,cell})=>({ink,cell}));
  const bound=untestedDestinationBinding(scene,h);
  // The sum of shortest distances to distinct destinations underestimates
  // the cost: it leaves out other actors, selecting controls and their limits.
  const goalDistances=new Map<Cell,Map<number,number>>();
  const useHeuristic=roster.length>2||!!bound||candidates.some(group=>group.length<roster.length);
  if(useHeuristic)for(const goal of goals){
    const distances=new Map([[encode(goal),0]]);
    for(const [cell,length] of distances)for(const axis of cardinal){
      const adjacent=next(decodeCell(cell),axis), id=encode(adjacent);
      if(floor(adjacent)&&!distances.has(id))distances.set(id,length+1);
    }
    goalDistances.set(goal,distances);
  }
  const estimate=(positions:typeof roster)=>{
    if(!goalDistances.size)return 0;
    if(bound)return positions.reduce((total,actor)=>total+(goalDistances.get(bound[actor.ink]!)?.get(encode(actor.cell))??Infinity),0);
    const cells=positions.map(actor=>encode(actor.cell));
    return Math.min(...candidates.map(group=>minimumAssignment(cells,group.map(goal=>goalDistances.get(goal)!))));
  };
  type Placement={roster:typeof roster;active:number;cost:number;parent?:Placement;step?:Step};
  const lowest=estimate(roster);
  if(!Number.isFinite(lowest))return;
  const pending:Placement[][]=[];
  pending[lowest]=[{roster,active:scene.active.ink,cost:0}];
  const stateKey=(positions:typeof roster,active:number)=>JSON.stringify([arrangementKey(positions),active]);
  const seen=new Map([[stateKey(roster,scene.active.ink),0]]);
  let inspected=0;
  for(let rank=lowest;rank<pending.length&&inspected<6400;rank++){
    const queue=pending[rank]??[];
    for(let index=0;useHeuristic?queue.length>0:index<queue.length;index++){
      const current=useHeuristic?queue.pop()!:queue[index]!;
      if(seen.get(stateKey(current.roster,current.active))!==current.cost)continue;
      if(++inspected>6400)return;
      const group=candidates.find(cells=>bound?current.roster.every(actor=>actor.cell===bound[actor.ink])
        :cells.every(cell=>current.roster.some(actor=>actor.cell===cell)));
      if(current.step&&group&&!h.arrangements?.[destinationOccupancy(current.roster,group)]){
        const route:Step[]=[];
        for(let node:Placement|undefined=current;node?.step;node=node.parent)route.push(node.step);
        route.reverse();
        const ink=route[0]!.actor;
        const actor=scene.actors.find(part=>part.ink===ink)!;
        const boundary=route.findIndex(step=>step.actor!==ink);
        const steps=boundary<0?route:route.slice(0,boundary);
        const evidence=group.flatMap(goal=>accessEvidence(h,goal,route));
        return {...atOpportunity(scene,h,actor,steps,'test_complete_destination_arrangement',960-steps.length,
          destinationOccupancy(current.roster,group),steps.at(-1)!.to!),destinations:group,...(evidence.length?{evidence}:{})};
      }
      for(const [index,actor] of current.roster.entries())for(const motor of observedDirections(h,actor.ink)){
        const to=next(actor.cell,motor.axis);
        if(!floor(to)||current.roster.some(peer=>peer.cell===to))continue;
        if(h.roles[actor.ink]?.pull){
          const rear=next(actor.cell,[-motor.axis[0],-motor.axis[1]]);
          if(portable(scene.tiles.get(rear))||current.roster.some(peer=>peer.cell===rear))continue;
        }
        const moved=current.roster.map((part,id)=>id===index?{ink:part.ink,cell:to}:part);
        const key=stateKey(moved,actor.ink), nextCost=current.cost+1+Number(actor.ink!==current.active);
        if((seen.get(key)??Infinity)<=nextCost)continue;
        const nextRank=nextCost+estimate(moved);
        if(!Number.isFinite(nextRank))continue;
        seen.set(key,nextCost);
        (pending[nextRank]??=[]).push({roster:moved,active:actor.ink,cost:nextCost,parent:current,
          step:{action:command(motor.action),actor:actor.ink,from:actor.cell,to,roster:current.roster}});
      }
    }
  }
}

function accessEvidence(h:History,goal:Cell,route:readonly Step[]):string[] {
  const opening=h.accessTrials?.[goal];
  if(!opening||opening.holder||!route.some(step=>step.actor===opening.actor&&step.to===goal))return [];
  return route.some(step=>step.actor===opening.actor&&(step.from===opening.cleared||step.to===opening.cleared))
    ?[opening.reference]:[];
}

function transitionKey(o:NativeObservation,action:NativeCommand){
  return JSON.stringify([o.level_epoch,o.frame_hash,o.available_action_refs,action.action_ref,action.data]);
}

function batteryState(o: NativeObservation) {
  return JSON.stringify([o.frame_hash, [...o.available_action_refs].sort()]);
}

function observedBattery(h: History) {
  const memory = emptyBattery();
  for (const [key,returns] of Object.entries(h.repeatedTransitions ?? {})) {
    const [epoch,frame,actions,ref,data] = JSON.parse(key) as [number,string,string[],string,NativeCommand['data']];
    if (epoch !== h.epoch) continue;
    const from = JSON.stringify([frame, actions.slice().sort()]);
    for (const result of returns) {
      if (!result.availableAfter) continue;
      const to = JSON.stringify([result.observation,[...result.availableAfter].sort()]);
      recordBatteryEdge(memory,from,{action_ref:ref,data},to,result.reference);
    }
  }
  return memory;
}

function batteryInputs(scene: Scene, h: History, o: NativeObservation): (TestInput & { step: Step })[] {
  const actor = scene.active, directions = observedDirections(h, actor.ink);
  const inputs: (TestInput & { step: Step })[] = [];
  for (const ref of o.available_action_refs) {
    if (ref === 'RESET' || ref === 'UNDO') continue;
    if (ref === 'ACTION6') {
      for (const peer of scene.actors) {
        const step = actorSwitch(scene, h, peer);
        const reversible = peer.ink === actor.ink || !!(h.selections[actor.ink] && h.selections[peer.ink]);
        inputs.push({ command: step.action, step, risk: reversible ? 'selection' : 'unmeasured',
          inverse: reversible ? address(actor.cell, h.shape!) : undefined,
          ...(peer.ink!==actor.ink?{changesCondition:'selected_actor' as const}:{}),
          prediction: 'selection_only_changes_the_control_marker_or_also_changes_other_visible_elements' });
      }
      continue;
    }
    const step: Step = { action: command(ref), from: actor.cell, actor: actor.ink };
    const axis = directions.find(dir => dir.action === ref)?.axis;
    const cell = axis && next(actor.cell, axis), tile = cell ? scene.tiles.get(cell) : undefined;
    const opposite = axis && directions.find(dir => dir.axis[0] === -axis[0] && dir.axis[1] === -axis[1]);
    const clear = tile?.uniform && tile.passable && !tile.object && !tile.gate && !tile.plate
      && !scene.actors.some(other => other.cell === cell) && !scene.plates.includes(actor.cell)
      && !scene.goals.includes(actor.cell) && !scene.goals.includes(cell!);
    if (axis && tile && !clear) step.contact = cell;
    inputs.push({ command: step.action, step, inverse: clear && opposite ? command(opposite.action) : undefined,
      risk: clear && opposite ? 'clear_step' : tile && !clear ? 'manipulation' : 'unmeasured',
      prediction: clear ? 'only_the_active_actor_moves_or_a_distant_element_also_changes'
        : cell ? 'contact_changes_the_element_at_'+cell+'_or_it_stays_unchanged'
        : 'activation_changes_a_visible_element_or_all_observed_elements_stay_unchanged' });
  }
  return inputs.filter(input => !refutedMovement(scene, h, input.step)
    && !h.rejectedLossChoices?.includes(materialChoice(o, input.command)));
}

function batteryElements(scene: Scene, h: History, o: NativeObservation) {
  const elements = new Map<string,string>();
  for (const part of scene.actors)
    elements.set('actor@'+part.ink, part.cell+(part.ink === scene.active.ink ? ':active' : ':idle'));
  for (const object of observedObjects(scene, h, o)) {
    if (object.kind !== 'actor') elements.set(object.kind+'@'+object.cell, object.glyph);
  }
  for (const [cell,tile] of scene.tiles) {
    if (tile.gate) elements.set('gate@'+cell, tile.gate.open ? 'open' : 'closed');
    if (scene.plates.includes(cell)) elements.set('control@'+cell, String(pressureHeld(scene,cell)));
    if (scene.goals.includes(cell)) elements.set('destination@'+cell,
      String(scene.actors.some(part => part.cell === cell) || tile.object));
    if (tile.preview) elements.set('projection@'+cell, tileKey(tile));
  }
  return elements;
}

function batteryOffer(scene: Scene, h: History, o: NativeObservation, remaining: number, start: boolean, refs: string[]) {
  if (!start && !h.battery?.pending) return;
  const inputs = batteryInputs(scene,h,o);
  const plan = planElementTest(h.battery ?? observedBattery(h), batteryState(o), inputs, remaining, start, refs);
  if (!plan) return;
  const input = inputs.find(input => inputKey(input.command) === inputKey(plan.command))!;
  return { ink:scene.active.ink, steps:[input.step], score:0, kind:plan.phase === 'return'
    ? 'restore_reference_for_element_tests' : 'compare_element_responses', evidence:plan.evidence, battery:plan };
}

function recordBatteryOutcome(h: History, before: Scene, after: Scene, b: NativeObservation, a: NativeObservation,
  action: NativeCommand, decision?: BatteryDecision) {
  if (!h.battery && !decision) return;
  const memory = h.battery ??= observedBattery(h);
  if (!decision) {
    if (memory.pending?.resumeInput && memory.pending.anchor===batteryState(b)) delete memory.pending;
    recordBatteryEdge(memory,batteryState(b),action,batteryState(a),a.observation_ref);
    return;
  }
  const prior = batteryElements(before,h,b), observed = batteryElements(after,h,a);
  const changes: string[] = [];
  for (const id of new Set([...prior.keys(), ...observed.keys()])) {
    if (prior.get(id) === observed.get(id)) continue;
    const explicit = id.startsWith('actor@') || id.startsWith('control@') || id.startsWith('gate@') || id.startsWith('destination@');
    changes.push(id + (prior.has(id) ? observed.has(id)
      ? explicit ? ':'+prior.get(id)+'>'+observed.get(id) : ':appearance_changed' : ':no_longer_visible' : ':appeared'));
  }
  const actorFootprints=new Set([...before.actors,...after.actors].map(actor=>actor.cell));
  const describedCells=new Set(changes.flatMap(change=>{
    const match=/@(-?\d+,-?\d+)(?=:|$)/.exec(change);
    return match?[match[1]!]:[];
  }));
  for(const cell of new Set([...before.tiles.keys(),...after.tiles.keys()])){
    if(actorFootprints.has(cell)||describedCells.has(cell))continue;
    if(tileKey(before.tiles.get(cell))!==tileKey(after.tiles.get(cell))){
      changes.push('visible_surface@'+cell+':appearance_changed');
      describedCells.add(cell);
    }
  }
  const beforePositions = before.actors.every(actor => after.actors.some(other => other.ink===actor.ink && other.cell===actor.cell));
  const otherActorsStayed = before.actors.filter(actor=>actor.ink!==before.active.ink)
    .every(actor=>after.actors.some(other=>other.ink===actor.ink && other.cell===actor.cell));
  const condition = changes.length && changes.every(change=>change.startsWith('actor@'))
    ? before.active.ink!==after.active.ink && beforePositions ? 'selected_actor'
      : before.active.ink===after.active.ink && otherActorsStayed && before.active.cell!==after.active.cell ? 'actor_position' : undefined
    : undefined;
  const activeBefore=point(before.active.cell),activeAfter=point(after.active.cell);
  const signature=changes.filter(change=>!change.startsWith('actor@'+before.active.ink+':'));
  if(before.active.ink===after.active.ink){
    if(before.active.cell!==after.active.cell)signature.push('active_delta:'+
      (activeAfter[0]-activeBefore[0])+','+(activeAfter[1]-activeBefore[1]));
  }else signature.push('selected_actor_changes');
  recordElementTest(memory,decision,batteryState(b),batteryState(a),a.observation_ref,
    [...prior.keys()],batteryInputs(before,h,b),changes,condition,signature);
  if (decision.phase === 'measure') return [...describedCells];
}

function recordRepeatedTransition(h:History,b:NativeObservation,a:NativeObservation,action:NativeCommand){
  const key=transitionKey(b,action), transitions=h.repeatedTransitions??={};
  recordTransition(transitions,key,{observation:a.frame_hash,reference:a.observation_ref,availableAfter:a.available_action_refs});
  const evidence=repeatedReturns(transitions,key);
  if(evidence&&b.frame_hash!==a.frame_hash)h.revisionCause={signature:a.frame_hash,evidence};
}

function transportUtilityContext(scene: Scene, o: NativeObservation, actor: number) {
  const material = [...scene.tiles].filter(([, tile]) => tile.object || tile.mirror || tile.gate)
    .map(([cell, tile]) => [cell, tileKey(tile)]).sort();
  const peers = scene.actors.filter(subject => subject.ink !== actor).map(subject => [subject.ink, subject.cell]).sort();
  const controls = scene.plates.map(cell => [cell, pressureHeld(scene, cell)]).sort();
  return JSON.stringify([actor, material, peers, controls, [...scene.goals].sort(), [...o.available_action_refs].sort()]);
}

function draft(scene: Scene, h: History, o: NativeObservation): Offer[] {
  const {active}=scene;
  const role = h.roles[active.ink];
  const bound=untestedDestinationBinding(scene,h);
  const parked=new Set(scene.actors.filter(a=>bound?a.cell===bound[a.ink]:scene.goals.includes(a.cell)).map(a=>a.ink));
  const openGoals=scene.goals.filter(cell=>!scene.actors.some(a=>a.cell===cell));
  const aim = (cell:Cell) => Math.min(40,...openGoals.map(goal=>distance(cell,goal)));
  const matchingDestinations = h.shape?.supportAccent !== undefined && o.available_action_refs.includes('ACTION6') && h.roles[scene.active.ink]?.moved
    && scene.actors.length > 1 && scene.goals.length === scene.actors.length ? scene.goals : undefined;
  const offers: Offer[]=[];
  const inputs = o.available_action_refs.filter(x=>x!=='ACTION6');
  for(const actor of scene.actors) {
    if (parked.has(actor.ink)) continue;
    const selection = actor.ink===active.ink?[]:[{action:address(actor.cell,h.shape!),from:active.cell,actor:active.ink,select:actor.ink}];
    const blockedSelection = h.guarded.includes(JSON.stringify([active.ink,active.cell,'ACTION6',actor.ink]));
    if(selection.length&&blockedSelection) continue;
    const bestKnown = h.roles[actor.ink];
    const paths = walks(scene,h,actor);
    const utilityContext = h.transportUsefulness ? transportUtilityContext(scene, o, actor.ink) : undefined;
    const add=(steps:Step[], kind:string, score:number, test?:string, target?:Cell,evidence?:string[],repeatedEffect?:string[],approach?:Approach,alignment?:TransferAlignment,choiceAlignment?:TransferAlignment)=>{
      if(steps.some(step=>refutedMovement(scene,h,step)))return;
      const offer: Offer = {ink:actor.ink,steps:[...selection,...steps],kind,score:score-selection.length*24,
        ...(test?{test}:{}),...(target?{target}:{}),...(evidence?{evidence}:{}),...(repeatedEffect?{repeatedEffect}:{}),...(approach?{approach}:{}),...(alignment?{alignment}:{}),...(choiceAlignment?{choiceAlignment}:{})};
      offers.push(offer);
      return offer;
    };
    for(const goal of openGoals) {
      if(bound&&bound[actor.ink]!==goal)continue;
      const route=paths.get(goal)?.route;
      if (route?.length) {
        add(route,'bring_actor_to_unoccupied_destination',1000-route.length,undefined,undefined,accessEvidence(h,goal,route));
      }
    }
    for(const {cell,route} of paths.values()) {
      for(const direction of observedDirections(h,actor.ink)) {
        const cargo=next(cell,direction.axis), tile=scene.tiles.get(cargo);
        if(!tile?.object || scene.plates.includes(cargo)) continue;
        let end=next(cargo,direction.axis), count=1;
        while(scene.tiles.get(end)?.object){end=next(end,direction.axis);count++;}
        const landing=scene.tiles.get(end);
        if(!landing || scene.actors.some(a=>a.cell===end) || landing.mirror || (landing.uniform&&landing.pixels[0]===h.shape!.backing)
         ) continue;
        const test=JSON.stringify([actor.ink,cell,direction.action,tileKey(tile),count,tileKey(landing)]);
        if (h.guarded.includes(test)) continue;
        const pressure=scene.plates.includes(end);
        const medium=!landing.passable&&!supported(scene,h,end)&&!scene.goals.includes(end);
        const knownMedium=medium&&isKnownMedium(landing,h,o);
        const supportAccess=knownMedium&&bestKnown&&bestKnown.capacity>=count
          &&opensAccessByPush(scene,h,actor,cargo,end)?end:undefined;
        if(knownMedium&&!supportAccess)continue;
        const continues=h.lastPush?.ink===actor.ink&&h.lastPush.direction===direction.action&&h.lastPush.object===cargo;
        const probe=!bestKnown?.contact;
        const guide=aim(cargo)-aim(end);
        if(!probe && !pressure && !medium && !continues && guide<=0) continue;
        const relevance=probe?90:0;
        add([...route,{action:command(direction.action),from:cell,actor:actor.ink,tile:tileKey(tile),
          ...(supportAccess?{supportAccess,to:cargo,probeLanding:{cell:end,glyph:tileKey(landing)}}:{})}],
          pressure?'compose_object_with_stationary_mark':count>1?'contrast_capacity_at_a_row_of_objects':'test_reachable_object_contact',
          200+relevance+(pressure?160:0)+(medium?80:0)+(pressure||medium?guide*4:guide*2)
          +(count>1?70:0)+(continues?45:0)-route.length*7,test,cargo,undefined,undefined,
          !pressure && count===1 && !supportAccess ? {kind:'contact',binding:JSON.stringify([cell,cargo,direction.action,tileKey(tile)])} : undefined);
      }
      if(!bestKnown?.contact || openGoals.some(goal=>distance(goal,cell)<=2)) {
        for(const axis of cardinal){
          const adjacent=next(cell,axis), object=scene.tiles.get(adjacent);
          if(!object?.object || scene.plates.includes(adjacent))continue;
          const contrast=h.obstruction?.ink===actor.ink&&h.obstruction.stance===cell&&h.obstruction.object===adjacent?140:0;
          const retreat=observedDirections(h,actor.ink).find(dir=>dir.axis[0]===-axis[0]&&dir.axis[1]===-axis[1]);
          const away=retreat?next(cell,retreat.axis):null;
          const local=away?scene.tiles.get(away):undefined;
          if(retreat&&away&&local?.passable&&!local.object&&!local.mirror&&!scene.actors.some(peer=>peer.cell===away)){
            const test=JSON.stringify([actor.ink,cell,retreat.action,'withdraw',tileKey(object)]);
            if(!h.guarded.includes(test))add([...route,{action:command(retreat.action),from:cell,actor:actor.ink,contact:adjacent,tile:tileKey(object)}],
              'test_displacement_on_withdrawal',225+contrast-route.length*6,test,adjacent);
          }
          for(const action of inputs.filter(name=>!h.directions.some(dir=>isDirectional(dir,name)))){
            const test=JSON.stringify([actor.ink,cell,action,'contact',tileKey(object)]);
            if(!h.guarded.includes(test))add([...route,{action:command(action),from:cell,actor:actor.ink,contact:adjacent,tile:tileKey(object)}],
              'test_unmeasured_command_near_object',215+contrast-route.length*6,test,adjacent);
          }
        }
      }
      for(const [mirror, aperture] of scene.tiles) {
        if(!aperture.mirror) continue;
        const target=transferTarget(scene,cell,mirror,aperture.mirror);
        if(!target || aim(target)>=aim(cell) || !(scene.tiles.get(target)?.passable||supported(scene,h,target)||scene.goals.includes(target))) continue;
        const gain=aim(cell)-aim(target), rendered=scene.tiles.get(target)?.preview && cell===actor.cell;
        const repeated = utilityContext && revisitedEffect(h.transportUsefulness, utilityContext, target);
        const alignment:TransferAlignment={stance:cell,mirror,destination:target,gain};
        const approach:Approach={kind:'alignment',binding:JSON.stringify([cell,mirror,target])};
        if (route.length && !rendered) {
          const stalledStance=[actor.ink,cell].join(',');
          if(h.recoveredCycles?.some(cycle=>cycle.some(pose=>pose.split('|').includes(stalledStance))))continue;
          add(route,'approach_a_visible_transfer_alignment',540+gain*3-route.length*4,undefined,undefined,undefined,repeated || undefined,approach,alignment);
        } else if(rendered){
          for(const action of h.trigger?[h.trigger]:inputs.filter(name=>!h.directions.some(d=>isDirectional(d,name)))) {
            const test=JSON.stringify([actor.ink,cell,action,target]);
            if (!h.guarded.includes(test)) add([{action:command(action),from:cell,actor:actor.ink,to:target}],
              'verify_visible_transport_destination',720+gain*5,test,target,undefined,repeated || undefined,undefined,undefined,alignment);
          }
        }
      }
    }
    if (selection.length && !h.selections[actor.ink]) {
      const selectionTargets = !bestKnown?.moved ? matchingDestinations : undefined;
      const preserveDestination = o.available_action_refs.includes('ACTION6') && parked.has(active.ink)
        && openGoals.length > 0 && scene.goals.length === scene.actors.length ? active.cell : undefined;
      if (preserveDestination || selectionTargets) offers.push({ ink: actor.ink, steps: selection, kind: 'verify_transfer_of_control',
        score: 1020, ...(selectionTargets ? { selectionTargets } : {}), ...(preserveDestination ? { preserveDestination } : {}) });
      else add([],'verify_transfer_of_control',bestKnown?.contact?80:155);
    }
    if (actor.ink===active.ink) {
      let firstEligible = true;
      for (const action of inputs) {
        const direction=h.directions.find(d=>isDirectional(d,action));
        const test=calibrationKey(actor,action);
        if(direction || h.guarded.includes(test)) continue;
        const offer = add([{action:command(action),from:actor.cell,actor:actor.ink}],'calibrate_actor_action', (h.directions.length<4?520:0)+(!role?.moved?30:0),test);
        if (!offer) continue;
        const last = h.lastCalibrationMove;
        const reversal = last?.evidence === o.observation_ref && last.actor === actor.ink && last.to === actor.cell
          && oppositeDirectionLabel[last.command] === action ? last : undefined;
        offer.calibration = { mark: actor.marker, firstEligible, ...(reversal ? { reversal } : {}) };
        firstEligible = false;
      }
    }
  }
  const ranked = orderEffectOffers(offers.filter(offer => offer.steps.length),
    offer => offer.target !== undefined || offer.kind === 'bring_actor_to_unoccupied_destination'
      || offer.kind === 'approach_a_visible_transfer_alignment');
  const failedHere = h.failedApproaches?.[o.frame_hash];
  const failed = (offer:Offer) => offer.approach && failedHere?.find(attempt => attempt.prefix.length <= offer.steps.length
    && attempt.prefix.every((key,i) => key === approachStep(offer.steps[i]!)))?.interruption;
  const viable = ranked.filter(offer => !failed(offer));
  const rejected = ranked[0] && failed(ranked[0]);
  if (rejected && viable[0]) viable[0] = {...viable[0],alternativeTo:rejected};
  const interrupted = h.interruptedApproach;
  if (interrupted?.evidence === o.observation_ref && viable[0]?.kind !== 'bring_actor_to_unoccupied_destination') {
    const index=viable.findIndex(offer => offer.ink===interrupted.ink && offer.approach?.kind===interrupted.approach.kind
      && offer.approach.binding===interrupted.approach.binding && offer.steps.length<=interrupted.remaining);
    if(index>=0) viable.unshift({...viable.splice(index,1)[0]!,resumedApproach:interrupted});
  }
  return viable;
}


type RelayField = {
  requirements?:RangeInquiry|Maintenance|Construction|JointSignal|NonNullable<Awaited<ReturnType<typeof solveRequirements>>>['reason'];
  access?:Access;
  relationEvidence?:string[];
  cargoGlyph?:string;
  floor: number[];
  water: number[];
  waterInks: Record<number,number>;
  plate: number|null;
  gates: RelayModel['gates'];
  arms: number[][];
  goals: number[];
  unoccupiedControls?: number[];
  heldLoadControls?: number[];
  finishAtPlate?:boolean;
  learnedMobility?:boolean;
  measuredJointMotion?:boolean;
  measuredMobileSupport?:boolean;
  mobileSupportImprint?:string;
  measuredGround?:boolean;
  testedActorPlacement?:string;
  cargoHandoff?:boolean;
  revisionRelay?:boolean;
  observedPistons?:RelayModel['observedPistons'];
  sinkingSubjects?:RelayModel['sinkingSubjects'];
  observedLoadSupport?: boolean;
  linkedControls?:boolean;
  subjectPatterns?:{glyph:string;interior:string}[];
  settleSubjectOnControl?:boolean;
  phaseControls?:number[];
  keepSubjectOnControl?:boolean;
  experimentControls?:number[];
  independentControls?: Record<number,Cell>;
  rayTransparent?: number[];
  observedAdjacentResponse?: boolean;
  trialSubjectOverlay?: boolean;
  trialSupport?: boolean;
  allowIntermediatePeerPush?: boolean;
  trialSubjectMotion?: boolean;
  cancelAdjacentSubjects?: boolean;
  platforms?:RelayPlatform[];
};
const encode=(cell:Cell)=>{const [x,y]=point(cell);return x+y*64;};
const decodeCell=(cell:number)=>key([cell%64,Math.floor(cell/64)]);
const toAxis=([x,y]:Point)=>x+y*64;
const sorted=(cells:number[])=>cells.sort((a,b)=>a-b);

function rangeOf(field?:RelayField){
  const reason=field?.requirements;
  return reason&&'inquiry' in reason?reason:undefined;
}

function maintenanceOf(field?:RelayField){
  const reason=field?.requirements;
  return reason&&'use' in reason?reason:undefined;
}

async function resumeControlledExchange(scene:Scene,h:History,o:NativeObservation,remaining:number,execution?:NativeExecution){
  const field=h.relayField, proof=maintenanceOf(field);
  if(!field||!proof||h.relay?.length||proof.decision)return;
  const actual=relayPose(scene,h), use=proof.use;
  const gate=scene.tiles.get(decodeCell(use.boundary))?.gate;
  if(!actual||proof.contact?.result!=='support'||proof.contact.ref!==o.observation_ref||
    !gate||gate.open||gate.accent!==use.trial.mark){
    delete h.relayField;
    return;
  }
  // The pressure effect on the newly exposed output remains provisional.
  // Its opposite phase must agree as soon as the actor leaves the contact.
  const gates=[...field.gates,{cell:use.boundary,control:use.trial.site,closedWhenPressed:true}];
  const model:RelayModel={...proof.motion,exchanges:proof.motion.exchanges.map(e=>e??undefined),
    floor:new Set(field.floor),water:new Set(field.water),
    goals:field.goals,arms:field.arms,gates,plate:field.plate,activeActor:h.shape!.inks.indexOf(scene.active.ink)};
  const next=await continueMaintenance(model,actual,proof,o.observation_ref,remaining,execution);
  if(!next){delete h.relayField;return;}
  field.gates=gates;
  field.relationEvidence=[...new Set([...(field.relationEvidence??[]),o.observation_ref,
    ...(proof.opening?[proof.opening]:[]),...(proof.handover?[proof.handover.ref]:[])])];
  h.relay=next.route;
  execution?.recordRelationRead?.(next.rules,next.route[0]?.action);
}

// Reuse established roles, leaving a multi-body push as a checked hypothesis.
// Several controls with the same marking do not identify an individual link.
async function prepareControlledExchange(scene:Scene,h:History,o:NativeObservation,remaining:number,ink:number,execution?:NativeExecution){
  const shape=h.shape, memory=h.transfer, roster=memory?.verifiedRoster;
  const proof=h.roles[ink]?.transpose,support=memory?.support;
  const straight=!scene.plates.length;
  const spans=h.roles[ink]?.spans;
  if(!shape||!proof?.reference||!memory||!roster?.observation||!support?.evidence||
    (straight? !spans?.length||!memory.goalColor||scene.goals.some(c=>color(o,scene.tiles.get(c)!.pixels[0]!)!==memory.goalColor)
     :!memory.triggerEvidence||!memory.gateReaction||!h.trigger||h.trigger!==memory.trigger||!h.available?.includes(h.trigger))
    ||memory.motif!==JSON.stringify([shape.pitch,shape.mask])||!compatibleRoles(o,memory)
    ||roster.colors.length!==shape.inks.length||!shape.inks.every(i=>roster.colors.includes(color(o,i))&&h.roles[i]?.moved)
    ||proof.pattern.length!==shape.pitch**2||proof.mask.join()!==shape.mask.join())return;
  const mirrors=relayReflectors(scene);
  const directions=shape.inks.map(i=>observedDirections(h,i));
  if(straight!==!mirrors.length||directions.some(ds=>ds.length!==4||new Set(ds.map(d=>toAxis(d.axis))).size!==4
    ||new Set(ds.map(d=>d.action)).size!==4||ds.some(d=>!d.evidence||d.action===h.trigger)))return;
  const pigment=(name:string)=>o.palette?o.palette.indexOf(name):Number(name);
  const pattern=support.pattern.map(pigment),medium=pigment(support.medium);
  if(pattern.length!==shape.pitch**2||[...pattern,medium].some(c=>!Number.isInteger(c)||c<0))return;
  const field:RelayField={floor:[],water:[],waterInks:{},plate:null,gates:[],
    goals:scene.goals.map(encode),arms:mirrors.map(m=>m.arms),learnedMobility:true,
    cargoGlyph:proof.pattern.join(','),mobileSupportImprint:pattern.join(','),
    relationEvidence:[...new Set([o.observation_ref,roster.observation,proof.reference,
      ...(straight?[]:[memory.triggerEvidence!,memory.gateReaction!]),support.evidence,
      ...directions.flatMap(ds=>ds.map(d=>d.evidence))])]};
  const marks:Record<number,{input:number;output:number}>={};
  const visible:number[]=[];
  for(const [c,t] of scene.tiles){
    const i=encode(c);
    if(t.gate){
      if(t.gate.open)return;
      const inputs=scene.plates.filter(p=>scene.tiles.get(p)?.plateAccent===t.gate!.accent);
      if(inputs.length!==1)return;
      const control=encode(inputs[0]!);
      field.gates.push({cell:i,control,closedWhenPressed:false});
      marks[i]={input:scene.tiles.get(inputs[0]!)!.plateAccent!,output:t.gate.accent};
      field.floor.push(i);
    }else if(t.uniform&&!t.passable){
      if(t.pixels[0]===shape.backing)continue;
      if(t.pixels[0]!==medium)return;
      field.water.push(i);field.waterInks[i]=medium;
    }else if(t.plate||t.passable||t.mirror||scene.goals.includes(c)||scene.actors.some(a=>a.cell===c)
      ||tileKey(t)===field.cargoGlyph)field.floor.push(i);
    else return;
    if(t.preview){
      if(!observedProjection(scene,h,c))return;
      visible.push(i);
    }
  }
  if(!field.water.length||(straight?field.gates.length||visible.length:!field.gates.length))return;
  const known=new Set(field.gates.map(g=>g.control!));
  const unknown=scene.plates.filter(p=>!known.has(encode(p)));
  if(unknown.some(p=>scene.tiles.get(p)?.plateAccent==null))return;
  if(!straight&&!unknown.length&&!visible.length)return;
  if(known.size===1)field.plate=field.gates[0]!.control!;
  const pose=relayPose(scene,{...h,relayField:field});
  if(!pose?.loads.length)return;
  const model:RelayModel={floor:new Set(field.floor),water:new Set(field.water),goals:field.goals,
    arms:field.arms,gates:field.gates,plate:field.plate,trigger:straight?'':h.trigger!,activeActor:shape.inks.indexOf(scene.active.ink),
    nearestReflection:true,allowIntermediatePeerPush:true,
    controls:directions.map(ds=>ds.map(d=>({action:d.action,axis:toAxis(d.axis)}))),
    capacity:shape.inks.map(i=>i===ink?0:h.roles[i]?.capacity||pose.loads.length),
    exchanges:shape.inks.map(i=>i===ink?straight?
      {actor:spans?.find(s=>s.class==='actor')?.after,cargo:proof.reference}:
      {actor:proof.reference,cargo:proof.reference,bent:memory.triggerEvidence}:undefined)};
  if(straight){
    const peer=scene.actors.find(a=>a.ink!==ink);
    if(!peer||!model.exchanges?.some(r=>r?.actor))return;
    h.reflectionTried=true;
    const plan=await planExchange(model,pose,{source:o.observation_ref,receipts:spans!,medium:support.medium,
      actorShape:tileKey(scene.tiles.get(peer.cell)),loadShape:field.cargoGlyph!},remaining,execution);
    if(!plan)return;
    field.requirements=plan.reason;
    field.relationEvidence=[...new Set([...field.relationEvidence!,...plan.reason.inquiry.evidence])];
    h.relayField=field;
    h.relay=plan.route;
    return;
  }
  if(sorted(visible).join()!==sorted(relayReflectionTargets(model,pose)).join())return;
  h.reflectionTried=true;
  const evidence={source:o.observation_ref,deposit:support.evidence,gate:memory.gateReaction,marks};
  const plan=unknown.length?await prepareMaintenance(model,pose,evidence,
    unknown.map(p=>({site:encode(p),mark:scene.tiles.get(p)!.plateAccent!})),remaining,execution)
    :await solveRequirements(model,pose,evidence,remaining,execution);
  if(!plan||!unknown.length&&!plan.route.some(t=>t.projected.length))return;
  field.requirements=plan.reason;
  h.relayField=field;
  h.relay=plan.route;
}

// A reflector can carry a route between disconnected regions even without
// pressure controls. A transferred transposition identifies the actor, not
// the mirror law. The nearest image is a hypothesis checked by relayAgreement.
async function prepareReflectedExchange(scene:Scene,h:History,o:NativeObservation,remaining:number,execution?:NativeExecution) {
  const shape=h.shape;
  if(!shape || h.relayField || h.relay?.length || h.reflectionTried || scene.actors.length!==2 ||
    scene.goals.length!==2 || !h.available?.includes('ACTION6'))return;
  const peers=shape.inks.filter(ink=>h.roles[ink]?.transpose);
  if(peers.length!==1)return;
  const ink=peers[0]!, proof=h.roles[ink]!.transpose!;
  const mirrors=relayReflectors(scene);
  if(scene.plates.length||!mirrors.length)return prepareControlledExchange(scene,h,o,remaining,ink,execution);
  if(mirrors.length!==1)return;
  const dirs=shape.inks.map(i=>observedDirections(h,i));
  if(dirs.some(ds=>ds.length!==4))return;
  const free=h.available.filter(a=>a!=='ACTION6'&&dirs.every(ds=>ds.every(d=>d.action!==a)));
  if(free.length!==1)return;
  const field:RelayField={floor:[],water:[],waterInks:{},plate:null,gates:[],
    goals:scene.goals.map(encode),arms:mirrors.map(m=>m.arms),learnedMobility:true,
    relationEvidence:[proof.reference,o.observation_ref]};
  for(const [c,t] of scene.tiles){
    const i=encode(c);
    if(t.gate||t.plate)return;
    if(t.uniform&&!t.passable){
      if(t.pixels[0]!==shape.backing){field.water.push(i);field.waterInks[i]=t.pixels[0]!;}
    }else if(t.passable||t.mirror||scene.goals.includes(c)||scene.actors.some(a=>a.cell===c)||
      (t.object&&proof.mask.every(j=>t.pixels[j]===proof.pattern[j])))field.floor.push(i);
    else return;
  }
  h.reflectionTried=true;
  const pose=relayPose(scene,{...h,relayField:field});
  if(!pose||!field.water.length)return;
  const active=shape.inks.indexOf(scene.active.ink);
  const model:RelayModel={floor:new Set(field.floor),water:new Set(field.water),
    goals:field.goals,arms:field.arms,gates:field.gates,plate:field.plate,
    trigger:free[0]!,activeActor:active,nearestReflection:true,allowIntermediatePeerPush:true,
    controls:dirs.map(ds=>ds.map(d=>({action:d.action,axis:toAxis(d.axis)}))),
    capacity:shape.inks.map(i=>i===ink?0:Math.max(1,h.roles[i]?.capacity??0)),
    exchanges:shape.inks.map(i=>i===ink?{actor:proof.reference,cargo:proof.reference}:undefined)};
  const route=await findRelayPlan(model,pose,{singleStep:true,maxNodes:22000,
    yieldControl:execution?.yieldControl??(async()=>{}),signal:execution?.signal,
    objective:{accept:s=>field.goals.every(g=>s.actors.includes(g)),rank:()=>0}});
  if(!route?.length||!route.some(s=>s.projected.length))return;
  let selected=active,count=route.length;
  for(const step of route){if(step.actor!==selected)count++;selected=step.actor;}
  if(count>remaining)return;
  h.relayField=field;
  h.relay=route;
}

// Bind previously observed support material separately from predictions
// painted over the medium. Repeated unknown subjects can obstruct a push;
// their reaction and the continuation remain conditional on physical returns.
async function prepareSeparatedAccess(scene:Scene,h:History,o:NativeObservation,remaining:number,execution?:NativeExecution){
  const shape=h.shape, support=h.transfer?.support, trigger=h.transfer?.triggerEvidence;
  if(!shape||!support?.subject||h.reflectionTried||h.relay?.length||
    scene.actors.length!==2||scene.goals.length!==2||scene.plates.length||!h.available?.includes('ACTION6'))return;
  const pushers=shape.inks.filter(i=>h.roles[i]?.verifiedPush), pullers=shape.inks.filter(i=>h.roles[i]?.pull);
  if(pushers.length!==1||pullers.length!==1||pushers[0]===pullers[0])return;
  const mirrors=relayReflectors(scene);
  if(mirrors.length>1||mirrors.length&&(!trigger||!h.trigger))return;
  const dirs=shape.inks.map(i=>observedDirections(h,i));
  if(dirs.some(ds=>ds.length!==4))return;
  const push=h.roles[pushers[0]!]!.verifiedPush!,pull=h.roles[pullers[0]!]!.pull!;
  const field:RelayField={floor:[],water:[],waterInks:{},plate:null,gates:[],goals:scene.goals.map(encode),
    arms:mirrors.map(m=>m.arms),learnedMobility:true,relationEvidence:[support.evidence,...(mirrors.length?[trigger!]:[]),push,pull,o.observation_ref]};
  // Rebind the measured surface, so a projected plus hiding the water
  // does not get counted as a new support.
  const imprint=support.pattern.map(ink=>o.palette?o.palette.indexOf(ink):Number(ink));
  if(!imprint.every(i=>Number.isInteger(i)&&i>=0))return;
  field.mobileSupportImprint=imprint.join(',');
  const unknown:Tile[]=[];
  for(const [cell,tile] of scene.tiles){
    if(tile.plate||tile.gate||!mirrors.length&&tile.preview)return;
    const p=encode(cell);
    if(tile.uniform&&tile.pixels[0]===shape.backing)continue;
    if(!tile.passable&&!tile.mirror&&!scene.goals.includes(cell)&&!scene.actors.some(a=>a.cell===cell)){
      const medium=tile.pixels.find(ink=>color(o,ink)===support.medium);
      if(medium!==undefined){
        if(!mirrors.length&&!tile.uniform)return;
        field.water.push(p);field.waterInks[p]=medium;
        continue;
      }
      if(tile.object&&tile.pixels.every((v,i)=>color(o,v)===support.subject![i])){
        field.cargoGlyph=tileKey(tile);
      }else unknown.push(tile);
    }
    field.floor.push(p);
  }
  if(!mirrors.length){
    const memory=h.transfer,roster=memory?.verifiedRoster;
    const axes=[1,-1,64,-64];
    if(h.relayField||!field.cargoGlyph||unknown.length||!field.water.length||
      !memory||!memory.goalColor||!roster?.observation||!support.evidence||
      support.subject.length!==shape.pitch**2||imprint.length!==shape.pitch**2||
      !compatibleRoles(o,memory)||memory.motif!==JSON.stringify([shape.pitch,shape.mask])||
      shape.inks.length!==2||roster.colors.length!==shape.inks.length||
      !shape.inks.every(i=>roster.colors.includes(color(o,i))&&h.roles[i]?.moved)||
      scene.goals.some(c=>color(o,scene.tiles.get(c)!.pixels[0]!)!==memory.goalColor)||
      dirs.some(ds=>new Set(ds.map(d=>d.action)).size!==4||ds.some(d=>!d.evidence||!axes.includes(toAxis(d.axis)))||
        new Set(ds.map(d=>toAxis(d.axis))).size!==4))return;
    const pose=relayPose(scene,{...h,relayField:field});
    if(!pose||!pose.loads.length||pose.supports.length)return;
    field.relationEvidence!.push(roster.observation,...dirs.flatMap(ds=>ds.map(d=>d.evidence)));
    // The number carried by one push is a hypothesis, not a learned capacity.
    // Each displacement, including a push through another actor, is checked.
    const model:RelayModel={floor:new Set(field.floor),water:new Set(field.water),goals:field.goals,
      arms:[],gates:[],plate:null,trigger:'',allowIntermediatePeerPush:true,
      activeActor:shape.inks.indexOf(scene.active.ink),
      controls:dirs.map(ds=>axes.map(axis=>({axis,action:ds.find(d=>toAxis(d.axis)===axis)!.action}))),
      capacity:shape.inks.map(i=>i===pushers[0]?pose.loads.length+1:0),
      pull:shape.inks.map(i=>i===pullers[0])};
    h.reflectionTried=true;
    const plan=await planConstruction(model,pose,{source:o.observation_ref,deposit:support.evidence,push,pull},remaining,execution);
    if(!plan)return;
    field.requirements=plan.reason;
    h.relayField=field;h.relay=plan.route;
    return;
  }
  if(!h.trigger)return;
  if(!field.cargoGlyph||unknown.length<2||unknown.some(t=>t.uniform||tileKey(t)!==tileKey(unknown[0])))return;
  const glyph=unknown[0]!;
  field.subjectPatterns=[{glyph:tileKey(glyph),interior:inset(glyph.pixels,shape.pitch)}];
  const pose=relayPose(scene,{...h,relayField:field});
  if(!pose||!pose.loads.length||pose.subjects?.length!==unknown.length)return;
  h.reflectionTried=true;
  const active=shape.inks.indexOf(scene.active.ink);
  const model:RelayModel={floor:new Set(field.floor),water:new Set(field.water),
    goals:field.goals,arms:field.arms,gates:field.gates,plate:field.plate,
    trigger:h.trigger,nearestReflection:true,allowIntermediatePeerPush:true,
    sinkingSubjects:true,cancelAdjacentSubjects:true,activeActor:active,
    controls:dirs.map(ds=>ds.map(d=>({action:d.action,axis:toAxis(d.axis)}))),
    capacity:shape.inks.map(i=>i===pushers[0]?pose.loads.length+unknown.length:0),
    pull:shape.inks.map(i=>i===pullers[0])};
  const route=await composeSupportedRoute(model,pose,{yieldControl:execution?.yieldControl??(async()=>{}),signal:execution?.signal});
  if(!route?.length)return;
  let selected=active,count=route.length;
  for(const step of route){if(step.actor!==selected)count++;selected=step.actor;}
  if(count>remaining)return;
  h.relayField=field;h.relay=route;
}

function relayReflectors(scene:Scene){
  return [...scene.tiles].flatMap(([cell,tile])=>tile.mirror?[{cell:encode(cell),arms:tile.mirror.map(toAxis)}]:[])
    .sort((a,b)=>a.arms[0]!-b.arms[0]!||a.arms[1]!-b.arms[1]!||a.cell-b.cell);
}

type RiskExperimentMemory = {
  signature: string;
  evidence: string;
  floor: number[];
  medium: number[];
  link?: { control: number; passage: number; closed: string; pigment: number; cargo?: string; evidence?: string };
  transferableControl?: true;
  entry?: { frame: string; observation: string; pose: RelayState; active: number; arms: readonly (readonly number[])[] };
  recovery?: { at: string; route: readonly RelayStep[] };
  restarted?: true;
  plan?: SpatialExperiment;
  rejected: Record<string, string>;
  exhausted?: string;
};

function retainLossContext(h: History, scene: Scene, step: Step, evidence: string) {
  if (h.riskExperiment || !relayReflectors(scene).length || !scene.goals.length) return;
  const axis = observedDirections(h, step.actor).find(direction => direction.action === step.action.action_ref)?.axis;
  const landing = step.to ?? (axis && next(step.from, axis));
  if (!landing) return;
  const risks = [...scene.tiles].filter(([cell, tile]) => !tile.uniform && !tile.passable && !portable(tile)
    && !scene.goals.includes(cell) && !scene.actors.some(actor => actor.cell === cell));
  const nearby = risks.filter(([cell, tile]) => distance(cell, landing) === 1
    && risks.filter(([, other]) => tileKey(other) === tileKey(tile)).length > 1);
  if (nearby.length !== 1) return;
  h.riskExperiment = { signature: tileKey(nearby[0]![1]), evidence, floor: [], medium: [], rejected: {} };
}

function candidatePressureLink(scene: Scene, h: History, observation: NativeObservation): RiskExperimentMemory['link'] {
  const shape = h.shape!;
  const center = Math.floor(shape.pitch * shape.pitch / 2);
  const markers = [...scene.tiles].filter(([cell, tile]) => !tile.mirror && !tile.object && !scene.goals.includes(cell)
    && !scene.actors.some(actor => actor.cell === cell) && tile.pixels[center] !== shape.floor
    && tile.pixels.every((ink, i) => ink === (shape.mask.includes(i) ? tile.pixels[center] : shape.floor)));
  const pairs = markers.flatMap(([control, mark]) => [...scene.tiles].flatMap(([passage, tile]) => {
    const ink = mark.pixels[center]!;
    if (!tile.object || tile.pixels[center] === ink
      || !tile.pixels.every((pixel, i) => i === center || pixel === ink)) return [];
    // A candidate closure must interrupt a route between two visible footholds.
    const crosses = cardinal.some(([x, y]) => [next(passage, [x, y]), next(passage, [-x, -y])]
      .every(cell => scene.tiles.get(cell)?.passable || scene.goals.includes(cell)
        || isKnownMedium(scene.tiles.get(cell),h,observation) || scene.actors.some(actor => actor.cell === cell)));
    return crosses ? [{ control: encode(control), passage: encode(passage), closed: tileKey(tile), pigment: ink }] : [];
  }));
  return pairs.length === 1 ? pairs[0] : undefined;
}

function experimentReflectors(scene: Scene, h: History, memory: RiskExperimentMemory) {
  const reflectors = relayReflectors(scene), link = memory.link;
  if (!link || reflectors.some(part => part.cell === link.control)) return reflectors;
  const tile = scene.tiles.get(decodeCell(link.control));
  if (!tile || tile.uniform || !tile.pixels.includes(link.pigment)) return reflectors;
  const { pitch, floor } = h.shape!;
  const corners = [0, pitch - 1, pitch * (pitch - 1), pitch * pitch - 1];
  const axes = diagonalAperture(tile.pixels, pitch, floor, corners, link.pigment);
  if (axes) reflectors.push({ cell: link.control, arms: axes.map(toAxis) });
  return reflectors.sort((a,b)=>a.arms[0]!-b.arms[0]!||a.arms[1]!-b.arms[1]!||a.cell-b.cell);
}

function riskPose(scene: Scene, h: History, memory: RiskExperimentMemory): RelayState {
  const link = memory.link;
  const reflectors = experimentReflectors(scene, h, memory).map(part => part.cell);
  return {
    actors: h.shape!.inks.map(ink => encode(scene.actors.find(actor => actor.ink === ink)!.cell)),
    reflectors,
    loads: sorted([...scene.tiles].flatMap(([cell, tile]) => {
      const id = encode(cell);
      if (scene.actors.some(actor => actor.cell === cell) || scene.goals.includes(cell) && tile.preview
        || id === link?.passage || reflectors.includes(id)) return [];
      return tile.object || id === link?.control && !!link.cargo
        && tile.pixels[Math.floor(tile.pixels.length / 2)] === Number(link.cargo.split(',')[Math.floor(tile.pixels.length / 2)])
        && tile.pixels.filter((ink, i) => ink === Number(link.cargo!.split(',')[i])).length >= tile.pixels.length - 4 ? [id] : [];
    })),
    subjects: sorted([...scene.tiles].flatMap(([cell, tile]) => memory.signature && tileKey(tile) === memory.signature ? [encode(cell)] : [])),
    supports: sorted([...scene.tiles.keys()].filter(cell => supported(scene, h, cell)).map(encode)),
  };
}

function riskArmModel(scene: Scene, h: History, o: NativeObservation, memory: RiskExperimentMemory, pose: RelayState, trigger: string): RelayModel {
  const link = memory.link;
  const floor = new Set(memory.floor);
  const water = new Set(memory.medium);
  for (const [cell, tile] of scene.tiles) {
    const id = encode(cell);
    if (isKnownMedium(tile,h,o)) { water.add(id); floor.delete(id); continue; }
    if (tile.passable && !tile.preview || scene.goals.includes(cell) || tile.mirror || tile.object || pose.subjects?.includes(id)
      || scene.actors.some(actor => actor.cell === cell)) {
      if (!water.has(id)) floor.add(id);
    }
  }
  if (link) { floor.add(link.control); floor.add(link.passage); }
  memory.floor = [...floor];
  memory.medium = [...water];
  return { floor, water, goals: scene.goals.map(encode), arms: experimentReflectors(scene, h, memory).map(part => part.arms),
    plate: link?.control ?? null,
    gates: link ? [{ cell: link.passage, closedWhenPressed: false }] : [],
    observedTargets: memory.floor,
    activeActor: h.shape!.inks.indexOf(scene.active.ink), trigger,
    nearestReflection: true, cancelAdjacentSubjects: true, sinkingSubjects: true, allowIntermediatePeerPush: true,
    controls: h.shape!.inks.map(ink => observedDirections(h, ink).map(dir => ({ action: dir.action, axis: toAxis(dir.axis) }))),
    capacity: h.shape!.inks.map(ink => h.roles[ink]?.verifiedPush ? h.roles[ink]!.capacity : 0),
    pull: h.shape!.inks.map(ink => !!h.roles[ink]?.pull) };
}

function matchesRiskProjection(scene: Scene, h: History, forecast: RelayStep) {
  const occupied = [...forecast.before.actors, ...forecast.before.loads, ...(forecast.before.subjects ?? [])];
  const targets = forecast.projected.filter(id => !occupied.includes(id));
  return targets.length > 0 && targets.every(id => {
    const cell = decodeCell(id), tile = scene.tiles.get(cell);
    if (!tile || tile.uniform || tile.gate || tile.mirror) return false;
    if (tile.preview || observedProjection(scene, h, cell)) return true;
    const center = Math.floor(tile.pixels.length / 2), rim = tile.pixels[0];
    return rim !== h.shape!.floor && tile.pixels[center] === h.shape!.floor
      && tile.pixels.every((ink, i) => i === center || ink === rim);
  });
}

function riskGoal(scene: Scene, pose: RelayState, memory: RiskExperimentMemory): ExperimentGoal {
  if (pose.subjects?.length) return { kind: 'separate_from_loss_risk', before: pose.subjects.length, expected: 0 };
  if (memory.link && !memory.link.evidence) {
    return { kind: 'gain_access', expected: memory.link.control, passage: memory.link.passage };
  }
  return { kind: 'occupy_destinations', destinations: scene.goals.map(encode) };
}

function riskPassageOpened(scene: Scene, h: History, link: NonNullable<RiskExperimentMemory['link']>) {
  const tile = scene.tiles.get(decodeCell(link.passage));
  if (!tile || tileKey(tile) === link.closed) return false;
  const pitch = h.shape!.pitch, floor = h.shape!.floor;
  const corners = [0, pitch - 1, pitch * (pitch - 1), pitch * pitch - 1];
  const frame = Number(link.closed.split(',')[0]);
  return tile.pixels[Math.floor(tile.pixels.length / 2)] === floor
    && corners.every(i => tile.pixels[i] === frame)
    && tile.pixels.some((ink, i) => ink === floor && i !== Math.floor(tile.pixels.length / 2))
    && tile.pixels.every(ink => ink === floor || ink === frame);
}

function newlyWeighted(step: RelayStep, control: number) {
  return relayControlWeighted(step.after, control) && !relayControlWeighted(step.before, control);
}

function measureRiskExperiment(experiment: SpatialExperiment, step: Step, h: History, scene: Scene | null | undefined,
  before: NativeObservation, after: NativeObservation) {
  const risk = h.riskExperiment!;
  const transition = step.experimentStep;
  const instruction = experimentInstruction(experiment, transition);
  const actual = scene ? riskPose(scene, h, risk) : undefined;
  const link = risk.link;
  const checksPassage = !!(link && transition && newlyWeighted(transition, link.control));
  const open = !!(link && checksPassage && scene && riskPassageOpened(scene, h, link));
  const matches = transition ? sameRelayPose(actual, transition.after) && (!checksPassage || open)
    : scene?.active.ink === step.select;
  const following = transition && instruction.next;
  const premiseChanged = !!(scene && following?.projected.length && !matchesRiskProjection(scene, h, following));
  const decision = checkExperimentReturn(experiment, instruction, after.observation_ref, {
    official: after.levels_completed > before.levels_completed, failed: after.state === 'GAME_OVER',
    measured: !!scene, matches, premiseChanged,
  });
  return { actual, checksPassage, open, matches, following, premiseChanged, decision };
}

function observeReflectorPull(prior: Scene, after: RelayState, control: number, h: History) {
  const risk = h.riskExperiment!;
  const actor = prior.active, actorIndex = h.shape!.inks.indexOf(actor.ink);
  const capabilityRef = h.roles[actor.ink]?.pull;
  const actorDestination = after.actors[actorIndex];
  if (!capabilityRef || encode(actor.cell) !== control || actorDestination === undefined) return;
  const [x, y] = point(actor.cell), [tx, ty] = point(decodeCell(actorDestination));
  const dx = tx - x, dy = ty - y;
  if (Math.abs(dx) + Math.abs(dy) !== 1) return;
  const source = encode(key([x - dx, y - dy]));
  const priorReflectors = experimentReflectors(prior, h, risk).map(reflector => reflector.cell);
  const removed = priorReflectors.filter(site => !after.reflectors.includes(site));
  const added = after.reflectors.filter(site => !priorReflectors.includes(site));
  if (removed.length === 1 && removed[0] === source && added.length === 1 && added[0] === control) {
    return { source, actorDestination, capabilityRef };
  }
}

function bindTransferableControlExperiment(scene: Scene, h: History, o: NativeObservation) {
  if (h.riskExperiment || !h.transfer?.triggerEvidence || !h.trigger || !h.transfer.support
    || relayReflectors(scene).length < 2 || scene.goals.length !== scene.actors.length
    || !scene.actors.some(actor => h.roles[actor.ink]?.pull)
    || !scene.actors.some(actor => h.roles[actor.ink]?.verifiedPush)) return;
  const link = candidatePressureLink(scene,h,o);
  if (link) h.riskExperiment = { signature: '', evidence: h.transfer.triggerEvidence, transferableControl: true,
    floor: [], medium: [], rejected: {}, link };
}

function transferredExperimentFacts(h: History, o: NativeObservation, actors: readonly number[]): ExperimentFact[] {
  const prior = (ref: string | undefined): ref is string => !!ref && !ref.includes(`:epoch:${o.level_epoch}:`);
  const push = actors.map(ink => h.roles[ink]?.verifiedPush).find(prior);
  const pull = actors.map(ink => h.roles[ink]?.pull).find(prior);
  const transfer = h.transfer?.triggerEvidence, weight = h.transfer?.weightedAccess;
  return [...(prior(push) ? [{ kind: 'push' as const, evidence: push }] : []),
    ...(prior(pull) ? [{ kind: 'pull' as const, evidence: pull }] : []),
    ...(prior(transfer) ? [{ kind: 'transfer' as const, evidence: transfer }] : []),
    ...(prior(weight) ? [{ kind: 'weighted_access' as const, evidence: weight }] : [])];
}

async function riskExperimentOffer(scene: Scene, h: History, o: NativeObservation, remaining: number, execution?: NativeExecution): Promise<Offer | undefined> {
  const memory = h.riskExperiment;
  if (!memory || o.state !== 'NOT_FINISHED' || !scene.goals.length || !h.transfer?.support || h.directions.length < cardinal.length
    || !relayReflectors(scene).length) return;
  const spare = o.available_action_refs.filter(action => !h.directions.some(dir => dir.action === action) && action !== 'ACTION6');
  const trigger = h.trigger ?? (spare.length === 1 ? spare[0] : undefined);
  if (!trigger) return;
  if (!memory.link) {
    const link = candidatePressureLink(scene, h, o);
    if (link) memory.link = link;
  }
  const pose = riskPose(scene, h, memory);
  const model = riskArmModel(scene, h, o, memory, pose, trigger);
  if (memory.transferableControl && !memory.entry) memory.entry = {
    frame: o.frame_hash, observation: o.observation_ref, pose, active: model.activeActor!, arms: model.arms,
  };
  const rejected = new Set(Object.keys(memory.rejected));
  model.refutedTransitions = rejected;
  const original = memory.plan;
  let route = original ? experimentTransitions(original.clause) : [];
  if (!sameRelayPose(route[0]?.before, pose)) route = [];
  let goal = route.length && original ? original.goal : riskGoal(scene, pose, memory);
  const context = relayPoseKey(pose) + ':' + scene.active.ink;
  if (memory.exhausted === context) return;
  const search = { maxNodes: 10000, singleStep: true, yieldControl: execution?.yieldControl ?? (() => Promise.resolve()),
    signal: execution?.signal };
  for (let attempt = 0; attempt < 3; attempt++) {
    if (!route.length) {
      goal = riskGoal(scene, pose, memory);
      route = await planExperiment(goal, model, pose, search);
    }
    const first = route[0];
    if (!first || route.length > (execution?.remainingLevelActions ?? remaining)) break;
    const actor = scene.actors.find(part => part.ink === h.shape!.inks[first.actor])!;
    if (first.projected.length && !matchesRiskProjection(scene, h, first)
      || actor.ink === scene.active.ink && execution?.knownFatalCommand?.(command(first.action)) !== undefined) {
      const ref = experimentTransitionId(first);
      memory.rejected[ref] = o.observation_ref;
      rejected.add(ref);
      route = [];
      continue;
    }
    if (memory.link && goal.kind === 'gain_access') {
      const load = pose.loads[0];
      if (pose.loads.length === 1 && load !== undefined && load !== memory.link.control) {
        memory.link.cargo = tileKey(scene.tiles.get(decodeCell(load)));
      }
      const end = route.at(-1)!.after;
      goal = { ...goal, ...(end.reflectors.includes(goal.expected) ? { holder: 'reflector' as const }
        : end.loads.includes(goal.expected) ? { holder: 'load' as const } : {}) };
    }
    if (goal.kind === 'separate_from_loss_risk') {
      goal = { ...goal, expected: route.at(-1)!.after.subjects?.length ?? 0 };
    }
    const id = original && experimentTransitions(original.clause)[0] === first
      ? original.id : `${o.observation_ref}:experiment:${goal.kind}`;
    const transferred = memory.transferableControl
      ? original?.id === id ? original.transferred
        : transferredExperimentFacts(h, o, [...new Set(route.map(step => h.shape!.inks[step.actor]!))])
      : undefined;
    const experiment = prepareExperiment(id, goal, [...new Set([memory.evidence,
      ...(memory.link?.evidence ? [memory.link.evidence] : []),
      ...(h.transfer?.triggerEvidence ? [h.transfer.triggerEvidence] : []),
      ...(h.roles[actor.ink]?.verifiedPush ? [h.roles[actor.ink]!.verifiedPush!] : []),
      ...(h.roles[actor.ink]?.pull ? [h.roles[actor.ink]!.pull!] : []),
      ...(transferred?.map(fact => fact.evidence) ?? []),
    ])], route, transferred);
    memory.plan = experiment;
    const actionSteps: Step[] = actor.ink !== scene.active.ink ? [actorSwitch(scene, h, actor)] : [];
    if (!actionSteps.length) for (const transition of experimentTransitions(experiment.clause).slice(0, Math.min(16, remaining))) {
      if (transition.actor !== first.actor) break;
      const instruction = experimentInstruction(experiment, transition);
      if (instruction.projected && actionSteps.length) break;
      actionSteps.push({ actor: actor.ink, action: command(transition.action), from: decodeCell(transition.before.actors[transition.actor]!),
        to: decodeCell(transition.after.actors[transition.actor]!), experimentStep: transition });
      if (instruction.projected || instruction.terminal) break;
    }
    return { ink: actor.ink, kind: 'test_bound_spatial_experiment', steps: actionSteps, score: 900,
      evidence: [...experiment.basis], experiment };
  }
  delete memory.plan;
  memory.exhausted = context;
  const entry = memory.entry;
  if (!memory.restarted && entry && !execution?.signal?.aborted && !sameRelayPose(pose, entry.pose)
    && pose.reflectors.length === entry.pose.reflectors.length && pose.reflectors.some((cell, i) => cell !== entry.pose.reflectors[i])
    && JSON.stringify(model.arms) === JSON.stringify(entry.arms)) {
    const route = await recoverExperimentRoute(model, pose, entry.pose, entry.active, search);
    if (route && route.length <= (execution?.remainingLevelActions ?? remaining)) {
      memory.recovery = { at: o.observation_ref, route };
    }
  }
}

function describeRiskExperiment(offer: Offer, step: Step, h: History) {
  const experiment = offer.experiment!;
  const goal = experiment.goal;
  const purpose = goal.kind === 'separate_from_loss_risk' ? 'Test a safer route away from the repeated pattern'
    : goal.kind === 'gain_access' ? goal.holder === 'reflector' ? 'Test whether the reflector can keep the passage open'
      : 'Test whether holding the marked square opens the passage'
    : 'Bring both pieces to the marked destinations';
  const test = step.experimentStep;
  const instruction = experimentInstruction(experiment, test);
  const { effect, projected, remaining, terminal } = instruction;
  const from = test && decodeCell(test.before.actors[test.actor]!);
  const to = test && decodeCell(test.after.actors[test.actor]!);
  const pressure = test && goal.kind === 'gain_access' && newlyWeighted(test, goal.expected);
  const reflectorTest = goal.kind === 'gain_access' && goal.holder === 'reflector';
  const displaced = test?.before.reflectors.find(site => !test.after.reflectors.includes(site));
  const newControl = h.riskExperiment?.transferableControl;
  const contrast = reflectorTest ? explainClaims({
    kind: 'because', conclusion: { kind: 'relation', subject: 'SIC', verb: 'tests the link here' },
    premise: { kind: 'relation', subject: 'the mark and closure', verb: 'share', complement: 'a color' },
  }, {
    kind: 'if', premise: { kind: 'relation', subject: 'the reflector', verb: 'can hold', complement: 'the mark' },
    conclusion: { kind: 'relation', subject: 'both controlled pieces', verb: 'are free to reach', complement: 'the destinations' },
  }) : undefined;
  const accessVerified = goal.kind === 'occupy_destinations' && h.riskExperiment?.link?.evidence;
  const why = effect === 'select_actor' && goal.kind === 'separate_from_loss_risk'
    ? 'An approach to the repeated pattern ended the attempt. Select the piece that can move the angled object and test an effect from a distance.'
    : effect === 'select_actor' ? contrast ?? (accessVerified
      ? 'The reflector held the passage open in the previous test. Select the actor needed for the next part of the route to the destinations.'
      : 'Select the actor whose measured movement can prepare the next part of the test.')
    : projected ? h.trigger
      ? 'The measured transfer command has a visible landing outline in this arrangement. Check that the transfer still works here.'
      : 'A visible outline agrees with the predicted landing. Try the command whose effect is still unexplained.'
    : reflectorTest ? pressure ? 'Leave the reflector holding the mark so both pieces can use the passage if it stays open.'
      : contrast
    : effect === 'move_reflector' ? 'Move the reflector so a later transfer can reach a marked destination.'
    : goal.kind === 'separate_from_loss_risk' ? 'An earlier approach ended the attempt. This route keeps the pieces clear of the same pattern.'
    : goal.kind === 'gain_access' ? 'The mark and closure share a color. Move a piece that can hold the mark while the passage is used.'
    : h.riskExperiment?.link?.evidence
      ? 'The opening was verified with the marked square held. Use the measured route through it to reach the destinations.'
      : 'Follow the measured route toward the remaining marked destination.';
  const expected = projected ? newControl
    ? 'Compare each projected landing with the returned positions and check that the reflector remains on the mark.'
    : 'Compare the tracked pieces and repeated patterns before and after the transfer.'
    : pressure ? reflectorTest ? 'Check the passage before and after the piece leaves the mark, and see whether the reflector still holds it.'
      : 'Check whether the object stays on the mark and the passage changes to an open appearance.'
    : effect === 'select_actor' ? 'Check which actor has the selection mark.'
    : test && from !== to ? `Check the move to ${boardSquare(to!)} and compare the positions of the tracked pieces.`
    : 'Compare the positions of the tracked pieces.';
  return { purpose, why, expected, primaryEvidence: goal.kind === 'occupy_destinations'
    ? h.riskExperiment?.link?.evidence ?? experiment.basis[0] : experiment.basis[0],
    ...(reflectorTest && (pressure || effect === 'select_actor') && h.shape && goal.passage !== undefined ? {
      boardFocus: [actorCellFocus(h.shape, decodeCell(goal.expected), 'Marked square'),
        actorCellFocus(h.shape, decodeCell(goal.passage), 'Passage'),
        ...(displaced !== undefined ? [actorCellFocus(h.shape, decodeCell(displaced), 'Reflector before the move')] : [])],
      retainDecisionBoard: true,
    } : {}),
    experiment: { id: experiment.id, phase: terminal ? 'test' : 'preparation', effect, ...(accessVerified ? { verifiedAccess: true } : {}),
      ...(experiment.transferred ? { transferred: experiment.transferred } : {}),
      ...(newControl ? { retest: reflectorTest
        ? 'Does the reflector keep this passage open after the controlled piece leaves the mark?'
        : 'Do the landing previews still predict the transfers with one reflector holding the mark?' } : {}) },
    ...(remaining > 0 ? {
    plannedTest: { question: purpose, setupCommands: remaining - 1, testPending: true as const },
  } : {}) };
}

function observedObjects(scene:Scene,h:History,o:NativeObservation):ObservedObject[]{
  const {floor,backing}=h.shape!,surface=h.transfer?.support;
  const substrate=new Set([color(o,floor),color(o,backing),surface?.medium]);
  const actors=new Set(scene.actors.map(actor=>actor.cell));
  const objects:ObservedObject[]=[];
  for(const [cell,tile] of scene.tiles){
    const glyph=tileKey(tile);
    if(actors.has(cell)){objects.push({cell,glyph,kind:'actor'});continue;}
    if(tile.gate||tile.plate||observedProjection(scene,h,cell)||supported(scene,h,cell)
      ||surface&&tile.pixels.every((ink,index)=>color(o,ink)===surface.pattern[index]))continue;
    if(tile.mirror||tile.object){objects.push({cell,glyph,kind:tile.mirror?'reflector':'load'});continue;}
    if(tile.pixels.some(ink=>!substrate.has(color(o,ink))))objects.push({cell,glyph,kind:'undetermined'});
  }
  return objects;
}

function isRelaySubject(scene:Scene,field:Pick<RelayField,'subjectPatterns'|'trialSubjectOverlay'>,cell:Cell,tile:Tile,pitch:number){
  if(tile.preview||tile.gate||tile.plate||tile.mirror||scene.actors.some(actor=>actor.cell===cell))return false;
  const cornerOffsets=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1];
  return field.subjectPatterns?.some(pattern=>{
    if(pattern.glyph===tileKey(tile))return true;
    if(pattern.interior!==inset(tile.pixels,pitch))return false;
    if(scene.plates.includes(cell))return true;
    if(!field.trialSubjectOverlay||pitch<3)return false;
    const baseline=pattern.glyph.split(',').map(Number);
    const changedCorners=cornerOffsets.filter(index=>tile.pixels[index]!==baseline[index]);
    const changedCount=tile.pixels.reduce((count,ink,index)=>count+Number(ink!==baseline[index]),0);
    return changedCorners.length>=2&&changedCorners.length===changedCount;
  })??false;
}

type PlatformBinding = {
  frame:number;
  accent:number;
  active:boolean;
};
type PlatformField = Omit<PlatformRelayModel,'floor'|'water'> & {
  floor:number[]; water:number[]; bindings:Record<number,PlatformBinding>;
};

function mediumInk(h:History,o:NativeObservation):number|undefined{
  const stored=h.transfer?.support?.medium;
  if(stored===undefined)return;
  const ink=o.palette?o.palette.indexOf(stored):Number(stored);
  return Number.isInteger(ink)&&ink>=0?ink:undefined;
}

function isKnownMedium(tile:Tile|undefined,h:History,o:NativeObservation){
  return !!tile?.uniform&&tile.pixels[0]===mediumInk(h,o);
}

const materialChoice=(o:NativeObservation,action:NativeCommand)=>JSON.stringify([o.frame_hash,action.action_ref,action.data]);

function supportOpensObjective(scene:Scene,h:History,newSupports:readonly Cell[],required:Cell){
  const points=[...scene.goals,...scene.plates];
  const mirrors=[...scene.tiles].filter(([,tile])=>tile.mirror);
  const supports={...h.supports};
  for(const cell of newSupports)supports[cell]=tileKey(scene.tiles.get(cell));
  const projected={...h,supports};
  for(const actor of scene.actors){
    const axes=observedDirections(h,actor.ink).map(direction=>direction.axis);
    const opportunities=[...points,...mirrors.flatMap(([cell])=>axes.map(axis=>next(cell,axis)))];
    const withSupport=walks(scene,projected,actor);
    if(!withSupport.has(required))continue;
    const withoutSupport=walks(scene,projected,actor,new Set([required]));
    for(const cell of withSupport.keys()){
      if(cell===required||withoutSupport.has(cell))continue;
      if(opportunities.includes(cell))return true;
      if(mirrors.some(([mirror,tile])=>{
        const landing=transferTarget(scene,cell,mirror,tile.mirror!);
        return landing&&(scene.goals.includes(landing)||scene.tiles.get(landing)?.passable||supported(scene,projected,landing));
      }))return true;
    }
  }
  return false;
}

function opensAccessByPush(scene:Scene,h:History,actor:Actor,cargo:Cell,destination:Cell){
  const tiles=new Map(scene.tiles);
  tiles.set(cargo,{...tiles.get(cargo)!,object:false,passable:true});
  const actors=scene.actors.map(peer=>peer.ink===actor.ink?{...peer,cell:cargo}:peer);
  return supportOpensObjective({...scene,tiles,actors},h,[destination],destination);
}

function observedRevisionPiston(h:History,step:Step,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation){
  const trial=step.revisionGate;
  const composed=!!(step.relay||step.controlTransfer)&&h.relayField?.revisionRelay;
  if(!composed&&(!trial||after.active.cell!==step.to
    ||!pressureHeld(before,trial.control)||pressureHeld(after,trial.control)))return;
  const accent=trial?h.switches[trial.control]:undefined;
  const changes=[...after.tiles].flatMap(([cell,tile])=>{
    const bound=h.revisionGateLaws?.[cell];
    const sameCircuit=trial?tile.gate?.accent===accent:!!bound&&tile.gate?.accent===h.switches[bound.control]
      &&(!step.controlTransfer||step.controlTransfer.source===bound.control);
    if(!tile.gate||tile.gate.open||!sameCircuit||!portable(before.tiles.get(cell)))return [];
    const axis=bound?.axis??pistonAxis(tile.pixels,h.shape!.pitch,tile.gate.accent);
    if(axis===undefined)return [];
    const support=decodeCell(encode(cell)+axis);
    return isKnownMedium(before.tiles.get(support),h,b)&&matchesSupport(after,h,a,support)?[{cell,axis,support}]:[];
  });
  return changes.length===1?changes[0]:undefined;
}

function observedTrialSupport(h:History,step:Step,before:Scene,after:Scene){
  const field=h.relayField;
  if(!(step.supportTrial||step.subjectTrial)||!field||loadCells(before).length-loadCells(after).length!==1)return;
  const potential=new Set(field.rayTransparent);
  const candidates=[...after.tiles].filter(([cell,tile])=>potential.has(encode(cell))
    && (!step.supportTrial||step.supportTrial===cell)&&before.tiles.get(cell)?.uniform&&alternatingBody(tile)
    && !isRelaySubject(after,field,cell,tile,h.shape!.pitch)&&!after.actors.some(actor=>actor.cell===cell));
  if(candidates.length===1&&supportOpensObjective(after,h,[candidates[0]![0]],candidates[0]![0]))return candidates[0]![0];
}

// A forecast can have more than one outcome. Accept the productive one
// only with the matching contact, material balance and newly exposed mark.
function explainedDeposit(h:History,step:RelayStep,after:Scene,actual:RelayState|undefined){
  const use=maintenanceOf(h.relayField)?.use;
  return !!use&&!!actual&&testingContact(use,step)&&
    contactResult(use,step,actual,after.tiles.get(decodeCell(use.boundary))?.gate)==='support';
}

function unplannedMaterialLoss(h:History,step:Step,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation,trialSupport?:Cell){
  if(!h.transfer?.support)return false;
  const expected=step.transport&&h.transport
    ?step.transport.after.supports.map(site=>encode(transportCell(h.transport!.grid,site))):step.relay?.after.supports??[];
  const unexpected=[...after.tiles.keys()].filter(cell=>{
    const at=encode(cell);
    return cell!==trialSupport&&cell!==step.loads?.support&&cell!==step.supportAccess&&!expected.includes(at)
      &&(isKnownMedium(before.tiles.get(cell),h,b)||!!h.hydraulic?.bindings[at])
      &&!matchesSupport(before,h,b,cell)&&matchesSupport(after,h,a,cell);
  });
  if(!unexpected.length)return false;
  const use=maintenanceOf(h.relayField)?.use;
  if(use&&step.relay&&unexpected.length===1&&encode(unexpected[0]!)===use.bridge&&
    explainedDeposit(h,step.relay,after,relayPose(after,h)))return false;
  const revisionPiston=observedRevisionPiston(h,step,before,after,b,a);
  if(revisionPiston&&unexpected.length===1&&unexpected[0]===revisionPiston.support)return false;
  const phase=step.hydraulicTrial&&measuredPistonLoad(before,after,h,b,a,step.hydraulicTrial);
  if(phase&&unexpected.length===1&&unexpected[0]===phase.support)return false;
  const prior=relayPose(before,h)?.loads.length??loadCells(before).length;
  const remaining=relayPose(after,h)?.loads.length??loadCells(after).length;
  if(remaining>=prior)return false;
  const obstruction=step.clearLinkedObstruction;
  if(obstruction&&unexpected.length===1&&prior-remaining===1&&distance(obstruction,unexpected[0]!)===1
    &&portable(before.tiles.get(obstruction))&&after.tiles.get(obstruction)?.gate
    &&pressureHeld(before,step.from)&&!pressureHeld(after,step.from))return false;
  // A controlled experiment may move a load remotely. Keep its new footing
  // only when it demonstrably opens an approach to another usable object or goal.
  const testedControl=step.circuitTrial!==undefined||step.pressureTrial!==undefined;
  return !testedControl||unexpected.some(cell=>!supportOpensObjective(after,h,unexpected,cell))
    ? { reason:'material_loss' as const,before:prior,remaining,unexpected,expected,command:step.action.action_ref,beforeRef:b.observation_ref } : false;
}

function observedPlatforms(scene:Scene,h:History,o:NativeObservation){
  const medium=mediumInk(h,o);
  if(medium===undefined)return;
  const marks=scene.plates.filter(cell=>h.switches[cell]!==undefined);
  if(new Set(marks.map(cell=>h.switches[cell])).size!==marks.length)return;
  const bindings:PlatformField['bindings']={}, platforms:PlatformField['platforms']=[];
  const candidates=marks.flatMap(control=>[...scene.tiles].flatMap(([cell,tile])=>{
    if(cell===control||scene.plates.includes(cell))return [];
    const glyph=platformGlyph(tile,h.shape!.pitch,medium,h.switches[control]!);
    return glyph?[{cell,control,glyph}]:[];
  }));
  const frames=new Set(candidates.filter(candidate=>!candidate.glyph.active).map(candidate=>candidate.glyph.frame));
  for(const {cell,control,glyph} of candidates){
    if(!frames.has(glyph.frame))continue;
    const id=encode(cell);
    if(bindings[id])return;
    bindings[id]=glyph;
    platforms.push({cell:id,control:encode(control),activeWhenPressed:glyph.active===pressureHeld(scene,control)});
  }
  if(!platforms.length)return;
  return {bindings,platforms,medium};
}

function traceSimilarPressureMarks(scene:Scene,h:History,o:NativeObservation) {
  if(!h.shape||scene.actors.length!==2||!hasObservedTransportRoles(h))return;
  const center=Math.floor(h.shape.pitch**2/2);
  const medium=mediumInk(h,o);
  if(medium!==undefined&&!observedPlatforms(scene,h,o)){
    const matches=new Map<number,number>();
    for(const tile of scene.tiles.values()){
      const accent=tile.pixels[center]!, glyph=platformGlyph(tile,h.shape.pitch,medium,accent);
      if(glyph&&!glyph.active)matches.set(accent,(matches.get(accent)??0)+1);
    }
    const masked=[...scene.tiles].filter(([cell,tile])=>observedProjection(scene,h,cell)
      &&tile.pixels[center]!==h.projectionInk&&(matches.get(tile.pixels[center]!)??0)>1
      &&!scene.actors.some(actor=>actor.cell===cell));
    if(masked.length===1){
      const [cell,tile]=masked[0]!;
      if(!scene.plates.includes(cell))scene.plates.push(cell);
      h.switches[cell]=tile.pixels[center]!;
      if(!h.maskedPressureCandidates?.includes(cell))(h.maskedPressureCandidates??=[]).push(cell);
    }
  }
  if(!observedPlatforms(scene,h,o))return;
  const templates=scene.plates.flatMap(cell=>{
    const tile=scene.tiles.get(cell);
    return tile?.plate?[tile.pixels]:[];
  });
  for(const [cell,tile] of scene.tiles){
    if(scene.plates.includes(cell)||tile.object||tile.mirror||observedProjection(scene,h,cell)||tile.gate
      ||scene.actors.some(actor=>actor.cell===cell)||scene.goals.includes(cell))continue;
    const pigment=tile.pixels[center]!;
    if(!templates.some(mark=>pigment===mark[center-1]&&mark.every((value,index)=>index===center||value===tile.pixels[index])))continue;
    scene.plates.push(cell);
    tile.plate=true;
    tile.passable=true;
    tile.preview=false;
    tile.plateAccent=pigment;
    h.switches[cell]=pigment;
  }
}

function testPlatformPhase(scene:Scene,h:History,o:NativeObservation,remaining:number):Offer|undefined{
  const pending=h.pendingHydraulic;
  if(pending&&scene.active.cell===pending.control&&remaining>0){
    const leave=[...walks(scene,h,scene.active).values()].find(path=>path.route.length===1);
    if(leave)return {ink:scene.active.ink,steps:[{...leave.route[0]!,hydraulicTrial:pending.control,hydraulicRelease:true}],
      kind:'test_observed_hydraulic_phase',score:300,evidence:[pending.evidence],
      hydraulicChoice:{control:point(pending.control),release:true,surfaces:[point(pending.support)],responseEvidence:pending.evidence,cost:1,alternatives:[]}};
  }
  if(h.hydraulic||scene.actors.length!==2||!h.transfer?.support||!hasObservedTransportRoles(h))return;
  const hinted=observedPlatforms(scene,h,o);
  if(!hinted)return;
  const controls=scene.plates;
  const options:Offer[]=[];
  for(const control of controls){
    if(pressureHeld(scene,control)||h.controlTrials?.[control])continue;
    for(const actor of scene.actors){
      const route=walks(scene,h,actor).get(control)?.route;
      if(!route?.length||route.length>=remaining)continue;
      const selected=scene.active.ink===actor.ink;
      const last=route.at(-1)!;
      const steps=selected?[...route.slice(0,-1),{...last,pressureTrial:control,hydraulicTrial:control}]
        :[actorSwitch(scene,h,actor)];
      options.push({ink:actor.ink,steps,kind:'test_observed_hydraulic_phase',score:300-route.length-Number(!selected),
        target:control,evidence:[h.transfer.support.evidence],hydraulicChoice:{control:point(control),release:false,
          surfaces:hinted.platforms.filter(platform=>platform.control===encode(control)).map(platform=>point(decodeCell(platform.cell))),
          supportEvidence:h.transfer.support.evidence,cost:route.length+Number(!selected),alternatives:[]}});
    }
  }
  const selected=options.sort((a,b)=>b.score-a.score)[0];
  if(selected?.hydraulicChoice)selected.hydraulicChoice.alternatives=options.map(option=>({actor:option.ink,control:point(option.target!),cost:option.hydraulicChoice!.cost}));
  return selected;
}

function measuredPistonLoad(scene:Scene,after:Scene,h:History,b:NativeObservation,a:NativeObservation,control:Cell) {
  const accent=h.switches[control];
  if(accent===undefined||pressureHeld(scene,control)||!pressureHeld(after,control))return;
  const mid=Math.floor(h.shape!.pitch**2/2);
  const changes=[...scene.tiles].flatMap(([cell,prior])=>{
    const surface=after.tiles.get(cell);
    if(!prior.object||!surface?.object||prior.pixels[0]===accent||surface.pixels[mid]!==prior.pixels[mid]
      ||!surface.pixels.every((pixel,index)=>index===mid||pixel===accent))return [];
    const supports=[...after.tiles.keys()].filter(support=>distance(cell,support)===1
      &&isKnownMedium(scene.tiles.get(support),h,b)&&matchesSupport(after,h,a,support));
    return supports.length===1?[{control,gate:cell,closed:tileKey(surface),support:supports[0]!,evidence:a.observation_ref}]:[];
  });
  if(changes.length===1)return changes[0];
}

function recordPhaseWitnesses(hydraulic:NonNullable<History['hydraulic']>, before:Scene, after:Scene,
  control:Cell, marks:readonly RelayPlatform[], evidence:string) {
  for(const mark of marks){
    const site=decodeCell(mark.cell);
    const witness=measurePhaseWitness(mark.control,mark.cell,evidence,tileKey(before.tiles.get(site)),
      tileKey(after.tiles.get(site)),pressureHeld(after,control)===mark.activeWhenPressed);
    if(witness)(hydraulic.witnesses??={})[mark.cell]=witness;
  }
}

function bindObservedPlatformPhase(before:Scene,after:Scene,h:History,b:NativeObservation,a:NativeObservation) {
  const hydraulic=h.hydraulic, medium=mediumInk(h,b);
  if(!hydraulic||hydraulic.evidence||medium===undefined||!h.shape)return;
  const mayConsume=hasObservedTransportRoles(h)||!!h.mobileSupportMotion;
  if(mayConsume&&hydraulic.observedPhase){
    hydraulic.evidence=hydraulic.observedPhase.reference;
    hydraulic.witnesses=hydraulic.observedPhase.witnesses;
    delete hydraulic.observedPhase;
    return;
  }
  if(hydraulic.observedPhase)return;
  const changed=before.plates.filter(cell=>pressureHeld(before,cell)!==pressureHeld(after,cell));
  if(changed.length!==1)return;
  const control=changed[0]!, affected=hydraulic.platforms.filter(mark=>mark.control===encode(control));
  if(affected.length&&affected.every(mark=>{
    const binding=hydraulic.bindings[mark.cell], cell=decodeCell(mark.cell);
    if(!binding)return false;
    const read=(scene:Scene)=>platformGlyph(scene.tiles.get(cell),h.shape!.pitch,medium,binding.accent,binding.frame);
    const first=read(before), second=read(after);
    return first?.frame===binding.frame&&second?.frame===binding.frame
      &&first.active===(pressureHeld(before,control)===mark.activeWhenPressed)
      &&second.active===(pressureHeld(after,control)===mark.activeWhenPressed)&&first.active!==second.active;
  })){
    if(mayConsume){
      hydraulic.evidence=a.observation_ref;
      recordPhaseWitnesses(hydraulic,before,after,control,affected,a.observation_ref);
    }else{
      const measured={...hydraulic,witnesses:undefined};
      recordPhaseWitnesses(measured,before,after,control,affected,a.observation_ref);
      hydraulic.observedPhase={reference:a.observation_ref,witnesses:measured.witnesses};
    }
  }
}

function learnPlatformPhase(scene:Scene,after:Scene,h:History,b:NativeObservation,a:NativeObservation,control:Cell) {
  const pending=h.pendingHydraulic;
  if(pending?.control===control&&pressureHeld(scene,control)&&!pressureHeld(after,control)){
    const tile=after.tiles.get(pending.gate), accent=h.switches[control];
    if(!tile||accent===undefined||tileKey(tile)===pending.closed||!tile.pixels.includes(h.shape!.floor)
      ||!matchesSupport(after,h,a,pending.support))return;
    (h.gateGlyphs??={})[pending.gate]={closed:pending.closed,open:tileKey(tile),accent};
    h.gates[pending.gate]={accent,open:true};
    (h.linkedGateRules??={})[pending.gate]={control,closedWhenPressed:true};
    if(h.transfer)h.transfer.gateReaction=a.observation_ref;
    h.supports[pending.support]=tileKey(after.tiles.get(pending.support));
    delete h.pendingHydraulic;
    delete h.relay;
    delete h.relayField;
    h.relayChecked=[];
    return;
  }
  const piston=measuredPistonLoad(scene,after,h,b,a,control);
  const model=observedPlatforms(scene,h,b);
  if(pressureHeld(scene,control)===pressureHeld(after,control))return;
  const relays=model?.platforms.filter(mark=>mark.control===encode(control))??[];
  const verified=!!model&&relays.length>0&&relays.every(mark=>{
    const id=decodeCell(mark.cell), prior=model!.bindings[mark.cell]!;
    const tile=after.tiles.get(id);
    const next=tile&&platformGlyph(tile,h.shape!.pitch,model!.medium,prior.accent,prior.frame);
    return !!next&&next.frame===prior.frame&&next.active!==prior.active
      &&next.active===(pressureHeld(after,control)===mark.activeWhenPressed);
  });
  if(piston){
    h.pendingHydraulic=piston;
    h.supports[piston.support]=tileKey(after.tiles.get(piston.support));
  }
  if(!model&&!piston)return;
  (h.controlTrials??={})[control]={evidence:a.observation_ref,opens:verified};
  if(verified&&model){
    h.hydraulic={bindings:model.bindings,platforms:model.platforms,evidence:a.observation_ref};
    recordPhaseWitnesses(h.hydraulic,scene,after,control,relays,a.observation_ref);
    h.maskedPressureCandidates=h.maskedPressureCandidates?.filter(candidate=>candidate!==control);
  }
  else if(!piston){
    const pitch=h.shape!.pitch, mid=Math.floor(pitch*pitch/2), floor=h.shape!.floor;
    const transitions=[...scene.tiles].flatMap(([cell,prior])=>{
      const surface=after.tiles.get(cell), frame=prior.pixels[0]!;
      const corners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1];
      if(!prior.object||!surface||surface.uniform||surface.object||surface.preview||after.actors.some(actor=>actor.cell===cell)
        ||!corners.every(index=>surface.pixels[index]===frame)||surface.pixels[mid]!==floor
        ||![-pitch,-1,1,pitch].some(offset=>surface.pixels[mid+offset]===floor))return [];
      return [{cell,closed:tileKey(prior),open:tileKey(surface)}];
    });
    const transition=transitions.length===1?transitions[0]:undefined, accent=h.switches[control];
    if(!transition||accent===undefined)return;
    const {cell,closed,open}=transition;
    (h.gateGlyphs??={})[cell]={closed,open,accent};
    h.gates[cell]={accent,open:true};
    (h.linkedGateRules??={})[cell]={control,closedWhenPressed:!pressureHeld(after,control)};
    if(h.transfer)h.transfer.gateReaction=a.observation_ref;
  }
  delete h.relay;
  delete h.relayField;
  h.relayChecked=[];
}

function fieldWithPlatforms(scene:Scene,h:History,o:NativeObservation):{field:PlatformField;pose:PlatformPose}|undefined{
  if(scene.actors.length!==1||scene.goals.length!==1||!h.trigger||!h.transfer?.gateReaction)return;
  const observed=observedPlatforms(scene,h,o);
  if(!observed)return;
  const {bindings,platforms,medium}=observed;
  const floor:number[]=[],water:number[]=[],loads:number[]=[],reflectors:number[]=[],arms:number[][]=[];
  for(const [cell,tile] of scene.tiles){
    const id=encode(cell);
    if(bindings[id]){water.push(id);continue;}
    if(background(tile,h.shape!))continue;
    if(tile.object&&!tile.gate){
      loads.push(id);
      // An active platform can have the same outline as a load. Learn from
      // the remaining tiles once the linked platform marks have been bound.
      if(!h.cargoPattern)h.cargoPattern=inset(tile.pixels,h.shape!.pitch);
    }
    if(tile.mirror){reflectors.push(id);arms.push(tile.mirror.map(toAxis));}
    if(matchesSupport(scene,h,o,cell)){
      h.supports[cell]=tileKey(tile);
      floor.push(id);
    }else if(tile.uniform&&tile.pixels[0]===medium||tile.preview&&tile.pixels[Math.floor(tile.pixels.length/2)]===medium){
      water.push(id);
    }else if(!tile.gate&&(tile.passable||portable(tile)||scene.plates.includes(cell)||scene.goals.includes(cell)||scene.active.cell===cell)){
      floor.push(id);
    }
  }
  if(!reflectors.length)return;
  const pose={actor:encode(scene.active.cell),loads:sorted(loads),reflectors};
  const field={floor,water,platforms,arms,bindings,trigger:h.trigger,goal:encode(scene.goals[0]!),
    capacity:h.roles[scene.active.ink]?.capacity??0,
    moves:observedDirections(h,scene.active.ink).map(dir=>({action:dir.action,axis:toAxis(dir.axis)}))};
  return {field,pose};
}

function platformAgreement(scene:Scene,h:History,o:NativeObservation,field:PlatformField,pose:PlatformPose) {
  if(encode(scene.active.cell)!==pose.actor)return false;
  const loads:number[]=[],reflectors:Cell[]=[];
  for(const [cell,tile] of scene.tiles){
    const encoded=encode(cell);
    if(tile.object&&encoded!==pose.actor&&!field.bindings[encoded])loads.push(encoded);
    if(tile.mirror)reflectors.push(cell);
  }
  if(JSON.stringify(sorted(loads))!==JSON.stringify(pose.loads)||reflectors.length!==pose.reflectors.length)return false;
  if(!pose.reflectors.every((cell,i)=>{
    const arms=scene.tiles.get(decodeCell(cell))?.mirror;
    return arms&&arms.map(toAxis).every(axis=>field.arms[i]!.includes(axis));
  }))return false;
  const medium=mediumInk(h,o);
  if(medium===undefined)return false;
  return field.platforms.every(mark=>{
    if(mark.cell===pose.actor||pose.loads.includes(mark.cell)||pose.reflectors.includes(mark.cell))return true;
    const tile=scene.tiles.get(decodeCell(mark.cell)),bind=field.bindings[mark.cell]!;
    const glyph=platformGlyph(tile,h.shape!.pitch,medium,bind.accent);
    return glyph?.frame===bind.frame&&glyph.active===platformAvailable(mark,pose)
      || !!tile?.preview&&observedProjection(scene,h,decodeCell(mark.cell));
  });
}

async function platformOffer(scene:Scene,h:History,o:NativeObservation,remaining:number,execution?:NativeExecution):Promise<Offer|undefined>{
  if(scene.actors.length!==1)return;
  if(h.platformPlan?.length&&h.platformField&&!platformAgreement(scene,h,o,h.platformField,h.platformPlan[0]!.before)){
    delete h.platformPlan;
    delete h.platformField;
  }
  if(!h.platformPlan?.length){
    const current=fieldWithPlatforms(scene,h,o);
    if(!current)return;
    const {field,pose}=current;
    const position=JSON.stringify([pose,field.platforms]);
    if(h.platformChecked?.includes(position)||(h.platformChecked?.length??0)>=4)return;
    const model={...field,floor:new Set(field.floor),water:new Set(field.water)};
    const path=await planPlatformRelay(model,pose,{yieldControl:execution?.yieldControl??(async()=>{}),signal:execution?.signal});
    if(execution?.signal?.aborted)return;
    (h.platformChecked??=[]).push(position);
    if(!path?.length)return;
    h.platformPlan=path;
    h.platformField=field;
  }
  const steps:Step[]=[];
  for(const phase of h.platformPlan.slice(0,Math.min(16,remaining))){
    steps.push({action:command(phase.action),actor:scene.active.ink,from:decodeCell(phase.before.actor),
      to:decodeCell(phase.after.actor),platform:phase});
    if(phase.projected.length)break;
  }
  if(!steps.length)return;
  const effect=steps.at(-1)!.platform!;
  const loadsControl=effect.projected.some(cell=>h.platformField!.platforms.some(mark=>mark.control===cell&&effect.after.loads.includes(cell)));
  return {ink:scene.active.ink,steps,score:900,kind:loadsControl?'reflect_loads_onto_linked_controls':'compose_reflection_and_conditional_platform_access'};
}

function actorSwitch(scene:Scene,h:History,actor:Actor):Step {
  return {action:address(actor.cell,h.shape!),from:scene.active.cell,actor:scene.active.ink,select:actor.ink};
}

function atOpportunity(scene:Scene,h:History,actor:Actor,steps:Step[],kind:string,score:number,test:string,target:Cell):Offer {
  return {ink:actor.ink,steps:actor.ink===scene.active.ink?steps:[actorSwitch(scene,h,actor),...steps],kind,score,test,target};
}

function accessAfterPush(scene:Scene,h:History,actor:Actor,contact:Cell,landing:Cell,
  blocked:readonly Cell[],remaining:number):Cell[] {
  const obstacle=scene.tiles.get(contact)!, ground=scene.tiles.get(landing)!;
  if(!blocked.length||!obstacle.object||!ground.passable||ground.plate||ground.gate||scene.goals.includes(landing))return [];
  const occupied={...actor,cell:contact};
  const tiles=new Map(scene.tiles);
  tiles.set(contact,{...obstacle,object:false,passable:true});
  tiles.set(landing,{...ground,object:true});
  const actors=scene.actors.map(part=>part.ink===actor.ink?occupied:part);
  const routes=walks({...scene,actors,tiles},h,occupied);
  return blocked.filter(goal=>(routes.get(goal)?.route.length??Infinity)<=remaining);
}

function pressureAccessTrial(scene:Scene,h:History,offers:readonly Offer[],remaining:number):Offer|undefined {
  if(!scene.goals.length||scene.actors.length<2)return;
  const bound=untestedDestinationBinding(scene,h);
  const trials:Offer[]=[];
  for(const offer of offers){
    if(offer.kind!=='test_reachable_pressure_composition'||offer.steps.length+1>=remaining||!offer.target)continue;
    const mark=offer.target, accent=scene.tiles.get(mark)?.plateAccent;
    if(accent===undefined||accent===null||scene.plates.filter(cell=>scene.tiles.get(cell)?.plateAccent===accent).length!==1)continue;
    const actors=scene.actors.map(actor=>actor.ink===offer.ink?{...actor,cell:mark}:actor);
    for(const [cell,tile] of scene.tiles){
      if(!tile.gate||tile.gate.open||tile.gate.accent!==accent)continue;
      const projected=withOpenedGate({...scene,actors},cell);
      const testsAccessTo=actors.flatMap(actor=>{
        if(actor.ink===offer.ink)return [];
        const prior=walks(scene,h,actor), paths=walks(projected,h,actor);
        return scene.goals.flatMap(goal=>{
          if(bound&&bound[actor.ink]!==goal)return [];
          const path=paths.get(goal)?.route;
          return !prior.has(goal)&&path?.some(step=>step.to===cell)&&path.length<=remaining-offer.steps.length-1
            ?[{actor:actor.ink,goal,blocker:cell}]:[];
        });
      });
      if(testsAccessTo.length)trials.push({...offer,testsAccessTo,gateTrial:{cell,accent},score:offer.score+300});
    }
  }
  return trials.sort((a,b)=>b.score-a.score||a.steps.length-b.steps.length)[0];
}

function withOpenedGate(scene:Scene,cell:Cell):Scene {
  const tiles=new Map(scene.tiles), tile=tiles.get(cell)!;
  tiles.set(cell,{...tile,gate:{...tile.gate!,open:true},passable:true});
  return {...scene,tiles};
}

function recordAccessTrial(h:History,before:Scene,after:Scene,trials:readonly AccessTrial[],reference:string,holder?:GateHolder,phase?:string[]) {
  for(const {actor,goal,blocker} of trials){
    const from=before.actors.find(part=>part.ink===actor), to=after.actors.find(part=>part.ink===actor);
    if(!from||!to||walks(before,h,from).has(goal))continue;
    const route=walks(after,h,to).get(goal)?.route;
    if(route?.some(step=>step.from===blocker||step.to===blocker))
      (h.accessTrials??={})[goal]={actor,cleared:blocker,reference,...(holder?{holder}:{}),...(phase?{phase}:{})};
  }
}

function hasHeldGate(scene:Scene,trial:PendingGate,open:boolean):boolean {
  const gate=scene.tiles.get(trial.gate.cell)?.gate;
  return gate?.accent===trial.gate.accent&&gate.open===open
    &&scene.actors.some(actor=>actor.ink===trial.holder.ink&&actor.cell===trial.holder.cell);
}

function observeHeldGateResponse(h:History,trial:PendingGate,before:Scene,after:Scene,reference:string):void {
  if(!hasHeldGate(before,trial,false))return;
  if(hasHeldGate(after,trial,true))recordAccessTrial(h,before,after,trial.targets,reference,
    trial.holder,[...new Set([trial.pressed,trial.reference])]);
  else if(hasHeldGate(after,trial,false))h.pendingGate={...trial,reference};
}

function measureHeldGate(scene:Scene,h:History,reference:string,remaining:number):Offer|undefined {
  const trial=h.pendingGate;
  if(!trial)return;
  if(trial.reference!==reference||!hasHeldGate(scene,trial,false)){
    delete h.pendingGate;
    return;
  }
  if(remaining<2)return;
  const active=scene.active;
  let step:Step|undefined;
  if(active.ink===trial.holder.ink&&h.available?.includes('ACTION6')){
    const actor=scene.actors.find(part=>trial.targets.some(target=>target.actor===part.ink)
      &&!h.guarded.includes(JSON.stringify([active.ink,active.cell,'ACTION6',part.ink])));
    if(actor)step=actorSwitch(scene,h,actor);
  }else if(trial.targets.some(target=>target.actor===active.ink)){
    const paths=walks(withOpenedGate(scene,trial.gate.cell),h,active), actual=walks(scene,h,active);
    const route=trial.targets.flatMap(target=>{
      const candidate=target.actor===active.ink?paths.get(target.goal)?.route:undefined;
      return candidate&&candidate.length<=remaining&&candidate.some(move=>move.to===trial.gate.cell)?[candidate]:[];
    }).sort((a,b)=>a.length-b.length)[0];
    const next=route?.[0]?.to;
    if(next&&next!==trial.gate.cell&&actual.get(next)?.route.length===1)step=actual.get(next)!.route[0];
  }
  if(!step)return;
  return {ink:step.select??step.actor,steps:[{...step,roster:[trial.holder]}],kind:'observe_gate_after_holding_pressure',
    score:900,evidence:[...new Set([trial.pressed,trial.reference])],measureGate:trial};
}

function continueMeasuredGateAccess(scene:Scene,h:History,remaining:number,phasedOnly=false):Offer|undefined {
  const offers:Offer[]=[];
  for(const [goal,{actor:ink,cleared,reference,holder,phase}] of Object.entries(h.accessTrials??{})){
    if((phasedOnly&&!phase)||!holder||!scene.tiles.get(cleared)?.gate?.open||scene.actors.some(actor=>actor.cell===goal)
      ||!scene.actors.some(actor=>actor.ink===holder.ink&&actor.cell===holder.cell))continue;
    const actor=scene.actors.find(part=>part.ink===ink);
    if(!actor)continue;
    const route=walks(scene,h,actor).get(goal)?.route;
    if(!route?.some(step=>step.to===cleared))continue;
    const steps=actor.ink===scene.active.ink?route:[actorSwitch(scene,h,actor),...route];
    if(steps.length>remaining)continue;
    const crossing=steps.findIndex(step=>step.to===cleared);
    offers.push({ink,kind:'bring_actor_through_measured_gate',steps:steps.map((step,index)=>
      index<=crossing?{...step,roster:[holder],gateHold:cleared}:step),
      target:goal,score:1000-steps.length,evidence:[...phase??[],reference]});
  }
  if(!offers.length)return;
  const shortestPrefix=offers.reduce((shortest,offer)=>Math.min(shortest,offer.steps.length),Infinity);
  type State={offer:number; index:number; actor:number; cell:Cell};
  const composed=composePlan<State,Step>({initial:{offer:-1,index:0,actor:scene.active.ink,cell:scene.active.cell},
    key:state=>`${state.offer}/${state.index}`,
    goal:{relation:'reach_destination_via_attested_gate',holds:state=>state.offer>=0&&state.index===offers[state.offer]!.steps.length},
    budget:{commands:remaining,states:1+offers.reduce((total,offer)=>total+offer.steps.length,0)},
    lowerBound:state=>state.offer<0?shortestPrefix:offers[state.offer]!.steps.length-state.index,
    choices:state=>(state.offer<0?offers.map((_,index)=>index):[state.offer]).flatMap(index=>{
      const offer=offers[index]!, step=offer.steps[state.index];
      if(!step||!h.available?.includes(step.action.action_ref))return [];
      const next=step.select===undefined?step.to:scene.actors.find(actor=>actor.ink===step.select)?.cell;
      return next===undefined?[]:[{action:step,after:{offer:index,index:state.index+1,actor:step.select??step.actor,cell:next},
        evidence:offer.evidence,requires:[{relation:'observed_actor_and_attested_gate',holds:before=>
          before.actor===step.actor&&before.cell===step.from&&(!step.gateHold||scene.tiles.get(step.gateHold)?.gate?.open===true)}]}];
    })});
  return composed&&{...offers[composed.end.offer]!,steps:composed.effects.map(effect=>effect.action)};
}

function testObservedObjects(scene:Scene,h:History,o:NativeObservation,objects:readonly ObservedObject[],remaining:number):Offer|undefined{
  const opportunities:Offer[]=[];
  const occupied=new Set(objects.map(object=>object.cell));
  const commands=h.available?.filter(ref=>ref!=='ACTION6')??[];
  for(const actor of scene.actors){
    if(actor.ink!==scene.active.ink&&h.guarded.includes(JSON.stringify([scene.active.ink,scene.active.cell,'ACTION6',actor.ink])))continue;
    const reachable=walks(scene,h,actor,occupied);
    const direct=scene.goals.length?walks(scene,h,actor):undefined;
    const blocked=scene.goals.filter(goal=>!scene.actors.some(part=>part.cell===goal)&&!direct?.has(goal));
    const directions=observedDirections(h,actor.ink);
    for(const object of objects){
      if(object.cell===actor.cell)continue;
      for(const axis of cardinal){
        const stance=next(object.cell,axis), approach=reachable.get(stance);
        if(!approach)continue;
        for(const ref of commands){
          const motion=directions.find(dir=>dir.action===ref)?.axis;
          const toward=motion&&next(stance,motion)===object.cell;
          const away=motion&&next(stance,motion)===next(stance,axis);
          if(motion&&!toward&&!away)continue;
          const landing=motion?next(toward?object.cell:stance,motion):undefined;
          const tile=landing?scene.tiles.get(landing):undefined;
          if(motion&&(!landing||!tile||background(tile,h.shape!)||tile.gate?.open===false||occupied.has(landing)
            ||toward&&isKnownMedium(tile,h,o)||away&&!tile.passable&&!supported(scene,h,landing)))continue;
          const probeLanding=landing?{cell:landing,glyph:tileKey(tile)}:undefined;
          const test=JSON.stringify(['object_interaction',object.cell,object.glyph,actor.ink,stance,ref,probeLanding?.glyph??null]);
          if(h.guarded.includes(test))continue;
          // A previous switch on this image invalidated the proposed contact.
          // The contact itself is still untested and may be valid in a different pose.
          if(actor.ink!==scene.active.ink&&h.guarded.includes(selectionSetupKey(o,test)))continue;
          const contact={action:command(ref),actor:actor.ink,from:stance,contact:object.cell,tile:object.glyph,
            ...(probeLanding?{probeLanding}:{})};
          if(refutedMovement(scene,h,contact))continue;
          const repeated=scene.goals.length>0&&h.objectTrialClasses?.[objectTrialClass(scene,contact,motion)];
          const stroke=h.detachedStroke;
          const contrastsStroke=!!(toward&&stroke?.receiverWasControl
            &&pressureHeld(scene,stroke.receiver)&&stroke.reflector?.cell===object.cell&&!!scene.tiles.get(object.cell)?.mirror);
          const opportunity=atOpportunity(scene,h,actor,[...approach.route,contact],'test_observed_object_interaction',
            45+(object.kind==='undetermined'?20:0)-approach.route.length-(repeated?24:0)+(contrastsStroke?500:0),test,object.cell);
          if(contrastsStroke)opportunity.evidence=[stroke.before,stroke.after];
          if(toward&&landing&&blocked.length&&opportunity.steps.length<remaining){
            const targets=accessAfterPush(scene,h,actor,object.cell,landing,blocked,remaining-opportunity.steps.length);
            if(targets.length){
              opportunity.testsAccessTo=targets.map(goal=>({actor:actor.ink,goal,blocker:object.cell}));
              opportunity.score+=300;
            }
          }
          opportunities.push(opportunity);
        }
      }
    }
  }
  opportunities.sort((a,b)=>b.score-a.score||a.steps.length-b.steps.length);
  const continuation=h.selectedContactIntent;
  if(continuation?.at===o.observation_ref&&continuation.actor===scene.active.ink){
    // Recompute the intended test with the new raster and actor. A click
    // proves control, while the contact itself still needs a fresh guard.
    const active=opportunities.filter(offer=>offer.ink===continuation.actor&&offer.steps[0]?.select===undefined);
    return active.find(offer=>offer.test===continuation.test)
      ??active.find(offer=>offer.target===continuation.target)
      ??active[0]??opportunities[0];
  }
  return contactForMissingAccess(scene,h,opportunities,remaining)??opportunities[0];
}

function objectTrialClass(scene: Scene, step: Step, motion: Point | undefined) {
  const relative=point(step.contact!).map((value,i)=>value-point(step.from)[i]!);
  return JSON.stringify([step.actor,step.action.action_ref,relative,motion,tileKey(scene.tiles.get(step.contact!)),step.probeLanding?.glyph]);
}

function reachableCompositions(scene:Scene,h:History,o:NativeObservation) {
  const pending:Offer[]=[];
  for(const actor of scene.actors){
    if(scene.goals.includes(actor.cell))continue;
    if(actor.ink!==scene.active.ink && h.guarded.includes(JSON.stringify([scene.active.ink,scene.active.cell,'ACTION6',actor.ink])))continue;
    for(const {cell,route} of walks(scene,h,actor).values()){
      if(route.length&&scene.plates.includes(cell)&&!scene.tiles.get(cell)?.object){
        const test=JSON.stringify(['plate',cell,scene.tiles.get(cell)?.plateAccent??h.switches[cell]??null]);
        if(!h.guarded.includes(test))pending.push(atOpportunity(scene,h,actor,route,'test_reachable_pressure_composition',60-route.length,test,cell));
      }
      for(const dir of observedDirections(h,actor.ink)){
        const cargo=next(cell,dir.axis), contact=scene.tiles.get(cargo);
        if(!portable(contact)||scene.plates.includes(cargo))continue;
        let last=cargo,n=0;
        const bodyKeys=[];
        while(portable(scene.tiles.get(last))){ bodyKeys.push(tileKey(scene.tiles.get(last)));last=next(last,dir.axis);n++; }
        const landing=scene.tiles.get(last);
        if(background(landing,h.shape!)||landing?.gate&&!landing.gate.open||isKnownMedium(landing,h,o)||scene.actors.some(a=>a.cell===last))continue;
        const test=JSON.stringify(['contact',actor.ink,cargo,dir.action,bodyKeys,tileKey(landing)]);
        if(h.guarded.includes(test))continue;
        const proved=h.roles[actor.ink]?.capacity??0;
        const extending=n>1&&n>proved;
        if(extending&&(proved<2||!(landing?.passable||supported(scene,h,last))))continue;
        const kind=extending?'test_extended_chain_capacity':n>1?'test_reachable_chain_composition':'test_reachable_object_composition';
        const step={action:command(dir.action),from:cell,actor:actor.ink,tile:tileKey(contact)};
        if(refutedMovement(scene,h,step))continue;
        pending.push(atOpportunity(scene,h,actor,[...route,step],kind,(n>1?85:35)-route.length,test,cargo));
      }
    }
  }
  return pending.sort((a,b)=>b.score-a.score||a.steps.length-b.steps.length);
}

function relayField(scene:Scene,h:History,o:NativeObservation,objects:readonly ObservedObject[]):RelayField|undefined {
  const traction=scene.actors.some(actor=>h.roles[actor.ink]?.pull);
  const pressureTrial=traction&&scene.plates.length===1;
  const hydraulic=h.hydraulic;
  const measuredMobileSupport=!!hydraulic?.evidence&&scene.actors.some(actor=>h.mobileSupportMotion?.[actor.ink]);
  if(scene.actors.length<2||scene.goals.length!==scene.actors.length||!h.trigger&&!pressureTrial&&!measuredMobileSupport)return;
  const mirrors=relayReflectors(scene);
  if(!mirrors.length&&!measuredMobileSupport)return;
  const law=h.transfer?.support;
  const observedRolePair=hasObservedTransportRoles(h);
  const phaseControls=observedRolePair&&!hydraulic&&observedPlatforms(scene,h,o)
    ?scene.plates.filter(cell=>!h.controlTrials?.[cell]).map(encode):[];
  const observedGates=Object.entries(h.gates);
  const measuredJointMotion=scene.actors.some(actor=>h.roles[actor.ink]?.parallel
    &&scene.actors.some(peer=>peer.ink!==actor.ink&&h.roles[peer.ink]?.verifiedPush));
  const linkedControls=mirrors.length>1;
  if(linkedControls&&(!traction&&!observedRolePair&&!measuredJointMotion||!h.trigger||!h.transfer?.gateReaction||!law||!observedGates.length))return;
  const controlConstraints=openRelayControls(scene,h);
  const released=scene.plates.length>0&&observedGates.length>0&&scene.plates.every(cell=>h.releasedControls?.[cell])
    && observedGates.every(([cell,gate])=>scene.tiles.get(cell)?.gate?.open&&scene.plates.some(plate=>h.switches[plate]===gate.accent));
  const bridge=law&&(released||controlConstraints||scene.plates.length===0&&observedGates.length===0)
    && [...scene.tiles.values()].some(tile=>tile.uniform&&color(o,tile.pixels[0]!)===law.medium);
  const plate=hydraulic?decodeCell(hydraulic.platforms[0]!.control):bridge||linkedControls||phaseControls.length?null:scene.plates[0]??null;
  let gates:RelayField['gates']=[];
  if(linkedControls||hydraulic){
    for(const [cell,gate] of observedGates){
      const controls=scene.plates.filter(plate=>h.switches[plate]===gate.accent);
      const control=controls[0];
      if(controls.length!==1||control===undefined)return;
      const visible=scene.tiles.get(cell)?.gate;
      const prior=h.linkedGateRules?.[cell];
      const hidden=observedProjection(scene,h,cell)||scene.actors.some(actor=>actor.cell===cell)||portable(scene.tiles.get(cell));
      if(!visible&&(!hidden||prior?.control!==control)){
        if(hydraulic)continue;
        return;
      }
      const closedWhenPressed=visible?closesOnPress(visible.open,pressureHeld(scene,control)):prior!.closedWhenPressed;
      (h.linkedGateRules??={})[cell]={control,closedWhenPressed};
      gates.push({cell:encode(cell),control:encode(control),closedWhenPressed});
    }
  }else if(pressureTrial&&plate!==null){
    const ink=h.switches[plate];
    const occupied=pressureHeld(scene,plate);
    gates=observedGates.filter(([,gate])=>gate.accent===ink)
      .map(([cell,gate])=>({cell:encode(cell),closedWhenPressed:closesOnPress(gate.open,occupied)}));
  }else if((released||controlConstraints)&&bridge){
    gates=observedGates.map(([cell])=>({cell:encode(cell),closedWhenPressed:true}));
  }else if(!bridge&&!phaseControls.length){
    if(plate===null||scene.plates.length!==1||!h.transfer?.gateReaction)return;
    const ink=h.switches[plate];
    const occupied=scene.actors.some(a=>a.cell===plate)||portable(scene.tiles.get(plate));
    const linked=Object.entries(h.gates).filter(([,gate])=>gate.accent===ink);
    if(!linked.some(([,gate])=>gate.open)||!linked.some(([,gate])=>!gate.open))return;
    gates=linked.map(([cell,gate])=>({cell:encode(cell),closedWhenPressed:closesOnPress(gate.open,occupied)}));
  }
  const floor:number[]=[],water:number[]=[];
  const waterInks:Record<number,number>={};
  const supportColors=measuredMobileSupport&&law
    ? law.pattern.map(ink=>o.palette ? o.palette.indexOf(ink) : Number(ink)) : undefined;
  const mobileSupportImprint=supportColors?.every(ink=>Number.isInteger(ink)&&ink>=0)
    ? supportColors.join(',') : undefined;
  const subjectPatterns=!hydraulic&&(linkedControls||plate!==null&&gates.some(gate=>!gate.closedWhenPressed))&&traction&&h.trigger
    ?[...new Map(objects.filter(object=>object.kind==='undetermined'&&!scene.goals.includes(object.cell)&&!scene.plates.includes(object.cell))
      .map(object=>[object.glyph,{glyph:object.glyph,interior:inset(scene.tiles.get(object.cell)!.pixels,h.shape!.pitch)}])).values()]:[];
  const experimentControls=linkedControls&&(subjectPatterns.length||h.circuitTrials)
    ?[...new Set(gates.flatMap(gate=>gate.control===undefined?[]:[gate.control]))]:[];
  for(const [cell,tile] of scene.tiles){
    const id=encode(cell);
    if(hydraulic?.bindings[id]){
      water.push(id);waterInks[id]=mediumInk(h,o)!;
      continue;
    }
    if(background(tile,h.shape!))continue;
    const observedMedium=(bridge||traction||measuredMobileSupport||hydraulic&&observedRolePair)&&law&&(tile.uniform||tile.preview)
      ?tile.pixels.find(ink=>color(o,ink)===law.medium):undefined;
    const knownSupport=(bridge||traction||measuredMobileSupport||hydraulic&&observedRolePair)&&law&&law.pattern.length===tile.pixels.length
      && tile.pixels.every((ink,i)=>color(o,ink)===law.pattern[i]);
    if(knownSupport||observedMedium!==undefined){
      const location=encode(cell);
      water.push(location);
      if(observedMedium!==undefined)waterInks[location]=observedMedium;
      if(knownSupport)h.supports[cell]=tileKey(tile);
    } else if(scene.goals.includes(cell)||scene.plates.includes(cell)||tile.gate||portable(tile)||tile.passable
      ||isRelaySubject(scene,{subjectPatterns},cell,tile,h.shape!.pitch)
      ||scene.actors.some(a=>a.cell===cell))floor.push(encode(cell));
    else if(tile.uniform&&!bridge){
      const location=encode(cell);
      water.push(location);
      waterInks[location]=tile.pixels[0]!;
    }
  }
  return {floor,water,waterInks,plate:plate===null?null:encode(plate),gates,arms:mirrors.map(mirror=>mirror.arms),goals:scene.goals.map(encode),
    ...(hydraulic?{platforms:hydraulic.platforms}:{}),
    ...(phaseControls.length?{phaseControls}:{}),
    ...(linkedControls?{linkedControls:true}:{}),
    ...(measuredJointMotion?{measuredJointMotion:true}:{}),
    ...(measuredMobileSupport?{measuredMobileSupport:true,mobileSupportImprint,observedLoadSupport:true}:{}),
    ...(traction||measuredJointMotion||measuredMobileSupport?{learnedMobility:true,...(!linkedControls&&pressureTrial&&!h.seenPlate&&!subjectPatterns.length?{finishAtPlate:true}:{})}:{}),
    ...(subjectPatterns.length?{subjectPatterns,...(plate!==null?{settleSubjectOnControl:true}:{})}:{}),
    ...(experimentControls.length?{experimentControls}:{}),
    ...(bridge&&controlConstraints?controlConstraints:released&&bridge?{unoccupiedControls:scene.plates.map(encode)}:{})};
}

// Bind only floors and the medium already measured by the transport interface.
function cargoHandoffField(scene:Scene,h:History,o:NativeObservation):RelayField|undefined {
  if(!hasObservedTransportRoles(h)||!h.transfer?.support||!h.trigger||scene.goals.length!==2||scene.actors.length!==2)return;
  const mirrors=relayReflectors(scene),medium=mediumInk(h,o);
  if(!mirrors.length||medium===undefined)return;
  const floor:number[]=[],water:number[]=[],waterInks:Record<number,number>={};
  for(const [cell,tile] of scene.tiles){
    if(background(tile,h.shape!))continue;
    const id=encode(cell);
    if((tile.uniform||tile.preview)&&tile.pixels.includes(medium)){water.push(id);waterInks[id]=medium;}
    else if(scene.goals.includes(cell)||scene.plates.includes(cell)||portable(tile)||tile.passable||scene.actors.some(a=>a.cell===cell))floor.push(id);
  }
  const peer=scene.actors.find(actor=>h.roles[actor.ink]?.exchange?.cargo);
  if(!peer)return;
  const land=new Set(floor),room=floorComponent(land,encode(peer.cell));
  const helper=scene.actors.find(a=>a.ink!==peer.ink)!;
  const helperRoom=floorComponent(land,encode(helper.cell)),goals=scene.goals.map(encode);
  if(room.has(encode(helper.cell))||room.size>=helperRoom.size
    ||goals.some(g=>room.has(g)||helperRoom.has(g))||floorComponent(land,goals[0]!).has(goals[1]!))return;
  return {floor,water,waterInks,goals:scene.goals.map(encode),plate:null,gates:[],arms:mirrors.map(m=>m.arms),cargoHandoff:true};
}

function proposeUnmeasuredPhase(scene:Scene,h:History,o:NativeObservation,frontier:readonly Offer[],remaining:number):Offer|undefined{
  // A distinct reachable control can explain an unbound effect even before a loop.
  if(!h.hydraulic?.platforms.length||scene.plates.length<2||!hasObservedTransportRoles(h))return;
  const ownPlatforms=new Set(h.hydraulic.platforms.map(platform=>decodeCell(platform.control)));
  const pending=h.pendingPhaseStroke;
  if(pending&&scene.active.cell===pending.control){
    const departure=[...walks(scene,h,scene.active).values()].find(path=>path.route.length===1)?.route[0];
    if(departure)return {ink:scene.active.ink,steps:[{...departure,testedPhaseRelease:pending.control}],
      kind:'verify_distant_response_on_releasing_control',score:401,evidence:[pending.reference],
      controlCheck: { control: pending.control, passage: pending.gate }};
  }
  const route=frontier.find(offer=>offer.kind==='test_reachable_pressure_composition'&&offer.target
    &&!ownPlatforms.has(offer.target)&&!h.testedPhaseControls?.[offer.target]);
  // Reserve a release to verify the return and one further experiment.
  if(!route?.target||route.steps.length+2>remaining)return;
  if(route.steps[0]!.select!==undefined)return route;
  const last=route.steps.at(-1)!;
  if(last.to!==route.target)return route;
  const step={...last,testedPhaseControl:route.target};
  if(route.steps.length!==1){
    const steps=route.steps.slice(0,-1), reference=steps.at(-1);
    const paired=reference?.to&&reference.to!==route.target&&inputKey(reference.action)===inputKey(step.action);
    if(paired){
      steps[steps.length-1]={...reference,phaseReference:route.target};
      step.phaseCompare=true;
    }
    return {...route,steps:[...steps,step],...(paired?{phaseContrast:true}:{})};
  }
  const battery:BatteryDecision={phase:'measure',from:batteryState(o),anchor:batteryState(o),command:step.action,
    prediction:'pressing_the_observed_control_exposes_a_distant_transition_or_leaves_other_elements_unchanged',
    hypotheses:['effect_limited_to_the_control','control_changes_a_distant_element'],
    recovery:'unverified_inverse_may_leave_a_material_change',alternatives:1,evidence:[o.observation_ref]};
  return {...route,steps:[step],battery,kind:'compare_control_with_distant_elements'};
}

function recordPhasedComparison(h:History,step:Step,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation){
  if(!step.phaseReference&&!step.phaseCompare)return;
  const from=batteryState(b), command=inputKey(step.action);
  const stored=step.phaseCompare?h.phaseBaseline:undefined;
  const baseline=stored?.after===from&&stored.command===command?stored:undefined;
  delete h.phaseBaseline;
  const decision:BatteryDecision={phase:'measure',from,anchor:baseline?.anchor??from,command:step.action,
    prediction:'the_same_command_at_a_different_distance_changes_only_the_actor_or_also_a_distant_element',
    hypotheses:['effect_limited_to_the_actor','control_changes_a_distant_element'],
    recovery:'release_control_and_verify_what_can_be_restored',alternatives:1,
    evidence:baseline?[baseline.reference,b.observation_ref]:[b.observation_ref],
    ...(baseline?{comparison:{anchor:baseline.anchor,evidence:baseline.reference,condition:'actor_position'}}:{})};
  recordBatteryOutcome(h,before,after,b,a,step.action,decision);
  if(step.phaseReference&&h.battery?.pending?.condition==='actor_position')
    h.phaseBaseline={anchor:from,after:batteryState(a),command,reference:a.observation_ref};
}

function learnControlStroke(h:History,step:Step,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation){
  const pending=h.pendingPhaseStroke;
  if(step.testedPhaseRelease&&pending?.control===step.testedPhaseRelease){
    if(h.battery)observeBatteryRecovery(h.battery,'physical_return',batteryState(a),a.observation_ref);
    delete h.pendingPhaseStroke;
    const gate=after.tiles.get(pending.gate),accent=h.switches[pending.control];
    const pitch=h.shape!.pitch, closed=pending.closed.split(',').map(Number);
    const corners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1];
    const sameFrame=gate&&corners.every(index=>gate.pixels[index]===closed[index])
      &&gate.pixels[Math.floor(gate.pixels.length/2)]===h.shape!.floor;
    if(!pressureHeld(after,pending.control)&&gate&&(sameFrame||gate.gate?.open)&&tileKey(gate)!==pending.closed&&accent!==undefined){
      (h.gateGlyphs??={})[pending.gate]={accent,closed:pending.closed,open:tileKey(gate)};
      h.gates[pending.gate]={accent,open:true};
      const evidence=[pending.reference,b.observation_ref,a.observation_ref];
      (h.revisionGateLaws??={})[pending.gate]={control:pending.control,closedWhenPressed:true,axis:pending.axis,evidence};
      h.revisionCause={signature:a.frame_hash,evidence};
      delete h.relayField;
      delete h.relay;
      h.relayChecked=[];
    }
    return;
  }
  const control=step.testedPhaseControl;
  if(!control||after.active.cell!==control||pressureHeld(before,control)||!pressureHeld(after,control))return;
  (h.testedPhaseControls??={})[control]=a.observation_ref;
  const kind=(tile:Tile|undefined)=>tile?.mirror?'reflector':portable(tile)?'load':undefined;
  const shifts:{gate:Cell;axis:number;closed:string}[]=[];
  for(const [cell,tile] of before.tiles){
    if(!portable(tile)||tileKey(tile)===tileKey(after.tiles.get(cell)))continue;
    for(const direction of cardinal){
      const axis=toAxis(direction);
      let current=encode(cell),length=0;
      for(;length<8;length++,current+=axis){
        const body=before.tiles.get(decodeCell(current));
        if(!kind(body))break;
        const arrival=after.tiles.get(decodeCell(current+axis));
        if(!arrival||kind(arrival)!==kind(body)||tileKey(body)!==tileKey(arrival)){
          const dest=decodeCell(current+axis);
          const sunkReflector=!!body?.mirror&&isKnownMedium(before.tiles.get(dest),h,b)&&isKnownMedium(arrival,h,a)
            &&!after.tiles.get(decodeCell(current))?.mirror;
          if(sunkReflector){length++;break;}
          length=0;break;
        }
      }
      if(length>=2)shifts.push({gate:cell,axis,closed:tileKey(after.tiles.get(cell))});
    }
  }
  if(shifts.length===1)h.pendingPhaseStroke={...shifts[0]!,control,reference:a.observation_ref};
}


function orderedDetachedStroke(before:Scene,after:Scene,h:History,frames:readonly NativeRows[]){
  const shape=h.shape;
  if(!shape||frames.length<3||before.active.ink!==after.active.ink||distance(before.active.cell,after.active.cell)!==1)return;
  const corners=new Set([0,shape.pitch-1,shape.pitch*(shape.pitch-1),shape.pitch**2-1]);
  const body=(tile:Tile|undefined)=>tile?.pixels.filter((_,i)=>!corners.has(i)).join(',');
  const facts=new Map<string,DetachedMotion>();
  const stages=frames.map(rows=>decode(rows,shape,h));
  for(const [index,part] of stages.entries()){
    if(!part||part.active.ink!==after.active.ink||part.actors.some(actor=>!after.actors.some(other=>actor.ink===other.ink&&actor.cell===other.cell)))continue;
    const local=[...before.tiles].filter(([cell,tile])=>tileKey(tile)!==tileKey(part.tiles.get(cell))).map(([cell])=>cell);
    if(!local.includes(before.active.cell)||!local.includes(after.active.cell))continue;
    const changed=[...part.tiles].filter(([cell,tile])=>!local.includes(cell)&&tileKey(tile)!==tileKey(after.tiles.get(cell)));
    for(const [origin,tile] of changed){
      if(!tile.object||tile.gate||part.actors.some(actor=>actor.cell===origin))continue;
      const appearance=body(tile);
      if(!appearance||body(after.tiles.get(origin))===appearance)continue;
      for(const [receiver,previous] of changed){
        if(distance(origin,receiver)!==1||body(previous)===appearance)continue;
        const arrived=after.tiles.get(receiver);
        if(!arrived?.object||arrived.gate||body(arrived)!==appearance||after.actors.some(actor=>actor.cell===receiver))continue;
        if(stages.slice(0,index).some(early=>early&&body(early.tiles.get(origin))!==appearance&&body(early.tiles.get(receiver))===appearance))continue;
        const seats=local.filter(cell=>cell!==before.active.cell&&cell!==after.active.cell)
          .filter(cell=>tileKey(part.tiles.get(cell))===tileKey(after.tiles.get(cell)))
          .map(cell=>({cell,appearance:tileKey(after.tiles.get(cell))}));
        const previousReflector=before.tiles.get(after.active.cell);
        const start=point(before.active.cell),end=point(after.active.cell);
        const landed=next(after.active.cell,[end[0]-start[0],end[1]-start[1]]);
        const stencil=previousReflector?.pixels.map(ink=>ink===shape.floor?null:ink);
        const stationary=seats.find(seat=>seat.cell===landed);
        const target=after.tiles.get(landed);
        const reflector=previousReflector?.mirror&&stencil&&stationary&&target&&!target.mirror
          &&stencil.every((ink,i)=>ink===null||target.pixels[i]===ink)
          &&!after.actors.some(a=>a.cell===landed)
          ? {cell:landed,appearance:stationary.appearance,substrate:tileKey(before.tiles.get(landed)),arms:previousReflector.mirror,opaque:stencil}
          : undefined;
        const identified={stage:index,origin,receiver,local,seats,reflector,activeFrom:before.active.cell,activeTo:after.active.cell,
          receiverWasControl:part.plates.includes(receiver)&&!pressureHeld(part,receiver)&&pressureHeld(after,receiver)};
        const witness=JSON.stringify([origin,receiver,local]);
        if(!facts.has(witness))facts.set(witness,identified);
      }
    }
  }
  return facts.size===1?[...facts.values()][0]:undefined;
}

function hypothesisReflector(h:History,cell:Cell,pixels:readonly number[]){
  const part=h.detachedStroke?.receiverWasControl?h.detachedStroke.reflector:undefined;
  return part?.cell===cell&&part.opaque.every((ink,i)=>ink===null||pixels[i]===ink)?part.arms:undefined;
}


function detachedReflectors(scene:Scene,h:History){
  const visible=relayReflectors(scene);
  const witness=h.detachedStroke?.reflector;
  if(!witness||visible.length)return visible;
  const matches=[...scene.tiles].filter(([cell,tile])=>!scene.actors.some(actor=>actor.cell===cell)
    &&witness.opaque.every((ink,i)=>ink===null||ink===tile.pixels[i]));
  return matches.length===1?[{cell:encode(matches[0]![0]),arms:witness.arms.map(toAxis)}]:visible;
}
function detachedControlPose(scene:Scene,h:History):RelayState {
  return {
    actors:h.shape!.inks.map(ink=>encode(scene.actors.find(actor=>actor.ink===ink)!.cell)),
    loads:sorted(loadCells(scene).filter(cell=>{
      const fact=h.detachedControlOutput;
      return !fact?.outputs.some(site=>site.cell===cell&&tileKey(scene.tiles.get(cell))===site.pressed)
        &&!fact?.finished?.support.some(site=>site.cell===cell&&tileKey(scene.tiles.get(cell))===site.active);
    }).map(encode)),
    reflectors:detachedReflectors(scene,h).map(mirror=>mirror.cell),
    supports:sorted([...scene.tiles.keys()].filter(cell=>supported(scene,h,cell)).map(encode)),
  };
}


async function finishDetachedAccess(scene:Scene,h:History,o:NativeObservation,remaining:number,execution?:NativeExecution):Promise<Offer|undefined>{
  const fact=h.detachedControlOutput, proof=fact?.finished;
  if(!fact||!proof?.confirmed||proof.receiver===undefined||fact.finishFailed||remaining<2)return;
  const state=detachedControlPose(scene,h), held=encode(fact.required), weight=encode(proof.receiver);
  if(!state.loads.includes(held)||!state.loads.includes(weight))return;
  const goals=scene.goals.map(encode);
  if(goals.length!==state.actors.length)return;
  const actors=h.shape!.inks.map(ink=>scene.actors.find(actor=>actor.ink===ink)!);
  const continuation=fact.finishRoute?.at===o.observation_ref&&fact.finishRoute.route[0]
    &&sameRelayPose(state,fact.finishRoute.route[0].before)?fact.finishRoute:undefined;
  const floor=new Set<number>(),water=new Set<number>(), control=encode(fact.control);
  const gates=fact.outputs.map(site=>({cell:encode(site.cell),control,closedWhenPressed:true}));
  for(const [cell,tile] of scene.tiles){
    if(tile.gate?.open===false)continue;
    const id=encode(cell);
    if(state.supports.includes(id)||isKnownMedium(tile,h,o))water.add(id);
    else if(tile.passable||state.loads.includes(id)||state.actors.includes(id)||scene.plates.includes(cell)
      ||state.reflectors.includes(id)||goals.includes(id))floor.add(id);
  }
  for(const gate of gates)floor.add(gate.cell);
  const currentSupport=proof.support.filter(site=>tileKey(scene.tiles.get(site.cell))===site.active||state.actors.includes(encode(site.cell)));
  if(currentSupport.length!==proof.support.length)return;
  for(const site of currentSupport)floor.add(encode(site.cell));
  const model={floor,water,gates,plate:null,goals,arms:detachedReflectors(scene,h).map(mirror=>mirror.arms),
    controls:actors.map(actor=>observedDirections(h,actor.ink).map(d=>({action:d.action,axis:toAxis(d.axis)}))),
    capacity:actors.map(actor=>h.roles[actor.ink]?.capacity??0),parallel:actors.map(actor=>h.roles[actor.ink]?.parallel?.radius),
    heldLoadControls:[held,weight],trigger:'',activeActor:actors.findIndex(actor=>actor.ink===scene.active.ink),jointActorsRequireSupport:true};
  const route=continuation?.route??await findRelayPlan(model,state,{
    maxNodes:40000,singleStep:true,yieldControl:execution?.yieldControl??(async()=>{}),signal:execution?.signal});
  if(!route?.length||route.length>remaining)return;
  const step=route[0]!,actor=actors[step.actor]!;
  const evidence=[...fact.evidence,proof.reference];
  if(actor.ink!==scene.active.ink)return {ink:actor.ink,steps:[{...actorSwitch(scene,h,actor),detachedFinishSelection:{route}}],
    kind:'continue_to_goals_after_held_effect',score:700,evidence};
  return {ink:actor.ink,steps:[{action:command(step.action),actor:actor.ink,from:actor.cell,to:decodeCell(step.after.actors[step.actor]!),
    detachedQuestion:{target:proof.receiver,required:fact.required,before:state,after:step.after,arrives:false,finish:{route:route.slice(1)}}}],
    kind:'continue_to_goals_after_held_effect',score:700,evidence};
}
async function prepareDetachedPayload(scene:Scene,h:History,o:NativeObservation,remaining:number,execution?:NativeExecution):Promise<Offer|undefined>{
  const fact=h.detachedControlOutput;
  if(!fact?.release||fact.finished||remaining<3||!pressureHeld(scene,fact.required)||pressureHeld(scene,fact.control))return;
  const state=detachedControlPose(scene,h);
  const order=h.shape!.inks.map(ink=>scene.actors.find(a=>a.ink===ink)!);
  const activeIndex=order.findIndex(actor=>actor.ink===scene.active.ink);
  const guaranteed=encode(fact.required);
  const pitch=h.shape!.pitch,center=Math.floor(pitch*pitch/2);
  const modes=fact.outputs.flatMap(site=>{
    const open=site.released.split(',').map(Number),closed=site.pressed.split(',').map(Number);
    const frame=open[0],corners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1];
    if(frame===undefined||!corners.every(i=>open[i]===frame&&closed[i]===frame)||open[center]!==h.shape!.floor
      ||closed[center]===h.shape!.floor||closed[center]===frame)return [];
    const closedRing=closed.every((ink,i)=>i===center||ink===frame);
    const axis=pistonAxis(open,pitch,frame);
    return closedRing&&axis!==undefined?[{...site,axis}]:[];
  });
  const gates=modes.map(site=>({cell:encode(site.cell),control:encode(fact.control),closedWhenPressed:true}));
  const targets=modes.filter(site=>!pressureHeld(scene,site.cell)&&tileKey(scene.tiles.get(site.cell))===site.released
    &&!fact.failed?.includes(site.cell));
  const continuation=fact.continuation;
  const trials=[];
  if(continuation?.at===o.observation_ref&&continuation.route[0]&&sameRelayPose(state,continuation.route[0].before))trials.push(continuation);
  for(const site of trials.length?[]:targets){
    const floor=new Set<number>(),water=new Set<number>();
    const target=encode(site.cell);
    for(const [cell,tile] of scene.tiles){
      if(tile.gate?.open===false&&cell!==site.cell)continue;
      const id=encode(cell);
      if(state.supports.includes(id)||isKnownMedium(tile,h,o))water.add(id);
      else if(tile.passable||state.loads.includes(id)||state.actors.includes(id)||scene.plates.includes(cell)||state.reflectors.includes(id))floor.add(id);
    }
    for(const gate of gates)floor.add(gate.cell);
    const route=await findRelayPlan({floor,water,gates:[],plate:null,goals:[target],trialControl:target,
      arms:detachedReflectors(scene,h).map(m=>m.arms),
      controls:order.map(actor=>observedDirections(h,actor.ink).map(d=>({action:d.action,axis:toAxis(d.axis)}))),
      capacity:order.map(actor=>h.roles[actor.ink]?.capacity??0),parallel:order.map(actor=>h.roles[actor.ink]?.parallel?.radius),
      heldLoadControls:state.loads.includes(guaranteed)?[guaranteed]:[],trigger:'',activeActor:activeIndex,jointActorsRequireSupport:true},
      state,{maxNodes:18000,singleStep:true,objective:{
      accept:next=>next.loads.includes(target)&&[...next.actors,...next.loads,...next.reflectors].includes(encode(fact.control)),
      admit:next=>![...next.actors,...next.loads,...next.reflectors].includes(encode(fact.control))||next.loads.includes(target),
      rank:next=>Math.min(...next.loads.filter(cell=>cell!==guaranteed).map(cell=>distance(decodeCell(cell),site.cell)),12)*3},yieldControl:execution?.yieldControl??(async()=>{}),signal:execution?.signal});
    if(route?.length&&route.length<remaining-1&&route.every(step=>step.before.reflectors.every((cell,i)=>step.after.reflectors[i]===cell))
         &&route.at(-1)?.after.loads.includes(target))trials.push({site,route});
  }
  trials.sort((a,b)=>a.route.length-b.route.length);
  const trial=trials[0];if(!trial)return;
  const moved=trial.route[0]!, actor=order[moved.actor]!;
  const evidence=fact.evidence;
  if(actor.ink!==scene.active.ink)return {ink:actor.ink,steps:[{...actorSwitch(scene,h,actor),detachedPayloadSelect:{site:trial.site,route:trial.route}}],kind:'prepare_payload_test_actor',score:670,evidence};
  const step:Step={action:command(moved.action),actor:actor.ink,from:actor.cell,to:decodeCell(moved.after.actors[moved.actor]!),
    detachedQuestion:{target:trial.site.cell,required:fact.required,before:state,after:moved.after,arrives:trial.route.length===1,payload:true,pulse:true,continuation:{site:trial.site,route:trial.route.slice(1)}}};
  return {ink:actor.ink,steps:[step],kind:'prepare_payload_under_measured_control',score:670,evidence};
}

async function proposeDetachedControlQuestion(scene:Scene,h:History,o:NativeObservation,remaining:number,execution?:NativeExecution):Promise<Offer|undefined>{
  const stroke=h.detachedStroke, face=stroke?.reflector?.substrate;
  if(!h.shape?.witnessedPeerRim||!face||!stroke.receiverWasControl||!pressureHeld(scene,stroke.receiver)||remaining<2)return;
  const candidates=[...scene.tiles].flatMap(([cell,tile])=>tile.passable&&!tile.object&&!tile.gate
    &&!scene.plates.includes(cell)&&!pressureHeld(scene,cell)&&tileKey(tile)===face&&(!h.detachedQuestionResults?.[cell]||h.detachedControlOutput?.control===cell&&h.detachedControlOutput.loaded&&!h.detachedControlOutput.retested)?[cell]:[]);
  if(candidates.length!==1)return;
  const target=candidates[0]!;
  const order=h.shape.inks.map(ink=>scene.actors.find(actor=>actor.ink===ink)!);
  const activeIndex=order.findIndex(actor=>actor.ink===scene.active.ink);
  const controls=order.map(actor=>h.roles[actor.ink]?.parallel
    ? observedDirections(h,actor.ink).map(d=>({action:d.action,axis:toAxis(d.axis)}))
    : []);
  if(!controls.some(list=>list.length))return;
  const state=detachedControlPose(scene,h),floor=new Set<number>(),water=new Set<number>();
  for(const [cell,tile] of scene.tiles){
    if(tile.gate?.open===false)continue;
    const id=encode(cell);
    if(state.supports.includes(id)||isKnownMedium(tile,h,o))water.add(id);
    else if(tile.passable||state.loads.includes(id)||state.actors.includes(id)||scene.plates.includes(cell)||state.reflectors.includes(id))floor.add(id);
  }
  const anchor=encode(stroke.receiver);
  const plan=await findRelayPlan({floor,water,gates:[],plate:null,goals:[encode(target)],trialControl:encode(target),
    arms:detachedReflectors(scene,h).map(m=>m.arms),controls,capacity:order.map(actor=>h.roles[actor.ink]?.capacity??0),
    parallel:order.map(actor=>h.roles[actor.ink]?.parallel?.radius),heldLoadControls:state.loads.includes(anchor)?[anchor]:[],
    trigger:'',activeActor:activeIndex,jointActorsRequireSupport:true},state,
    {maxNodes:4000,singleStep:true,yieldControl:execution?.yieldControl??(async()=>{}),signal:execution?.signal});
  if(!plan?.length||plan.length>remaining)return;
  const moved=plan[0]!, actor=order[moved.actor]!;
  if(plan.some(step=>step.before.reflectors.some((cell,i)=>step.after.reflectors[i]!==cell)))return;
  const witness=[stroke.before,stroke.after];
  if(actor.ink!==scene.active.ink)return {ink:actor.ink,steps:[actorSwitch(scene,h,actor)],kind:'prepare_control_question',score:615,evidence:witness,
    detachedChoice: { target: point(target), required: point(stroke.receiver), payload: false, finish: false, arrives: false, known: false } };
  const data={target,required:stroke.receiver,before:state,after:moved.after,arrives:plan.length===1};
  const step={action:command(moved.action),actor:actor.ink,from:actor.cell,to:decodeCell(moved.after.actors[moved.actor]!),detachedQuestion:data};
  return {ink:actor.ink,steps:[step],kind:'test_control_separate_from_observed_receiver',score:615,evidence:witness};
}

function transferableControlAppearance(tile:Tile|undefined,shape:Shape){
  if(!tile||tile.uniform||tile.pixels.length!==shape.pitch**2)return;
  const symbols=new Map([[shape.floor,0]]);
  const pattern=tile.pixels.map(ink=>{
    if(!symbols.has(ink))symbols.set(ink,symbols.size);
    return symbols.get(ink);
  });
  if((symbols.size!==3&&symbols.size!==2)||!pattern.includes(0))return;
  return pattern.join(',');
}

function proposeLoadHeldGate(scene:Scene,h:History,o:NativeObservation):Offer|undefined{
  const witness=h.transfer?.loadControlContour;
  const actor=scene.active;
  const shape=h.shape;
  if(!witness||!h.roles[actor.ink]?.verifiedPush||h.loadHeldGate||h.detachedControlOutput||!shape)return;
  const options=observedDirections(h,actor.ink).flatMap(direction=>{
    const cargo=next(actor.cell,direction.axis), landing=next(cargo,direction.axis);
    const load=scene.tiles.get(cargo),surface=scene.tiles.get(landing);
    if(!load?.object||load.gate||!surface||surface.object||surface.gate||surface.mirror||scene.actors.some(peer=>peer.cell===landing)
      ||transferableControlAppearance(surface,shape)!==witness.appearance)return [];
    const key=JSON.stringify([actor.ink,actor.cell,cargo,landing,tileKey(load),tileKey(surface),direction.action]);
    if(h.guarded.includes(key))return [];
    return [{cargo,landing,action:direction.action,evidence:direction.evidence,key}];
  });
  if(options.length!==1)return;
  const trial=options[0]!;
  const step:Step={action:command(trial.action),from:actor.cell,actor:actor.ink,to:trial.cargo,contact:trial.cargo,
    loadHeldTrial:{at:o.observation_ref,cargo:trial.cargo,landing:trial.landing,key:trial.key}};
  return {ink:actor.ink,steps:[step],kind:'test_load_as_persistent_control',score:780,target:trial.landing,evidence:[witness.evidence,trial.evidence]};
}

function verifyIndependentHolder(scene:Scene,h:History):Offer|undefined{
  const held=h.loadHeldGate;
  if(!held||held.retained||tileKey(scene.tiles.get(held.control))!==held.weight||tileKey(scene.tiles.get(held.site))!==held.open)return;
  const actor=scene.active;
  const steps=[...walks(scene,h,actor).values()].flatMap(({route})=>{
    const step=route[0];
    return route.length===1&&step?.to&&distance(held.control,step.to)>distance(held.control,actor.cell)
      ?[step]:[];
  });
  if(!steps.length)return;
  return {ink:actor.ink,steps:[steps[0]!],kind:'measure_gate_retained_after_actor_leaves',score:780,evidence:held.evidence};
}
function learnLoadHeldGate(h:History,step:Step,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation,frames:readonly NativeRows[]){
  const trial=step.loadHeldTrial;
  if(!trial||trial.at!==b.observation_ref)return;
  h.guarded.push(trial.key);
  const shape=h.shape!, pitch=shape.pitch, cargo=before.tiles.get(trial.cargo), landed=after.tiles.get(trial.landing);
  if(!cargo?.object||!landed||inset(cargo.pixels,pitch)!==inset(landed.pixels,pitch)||after.active.cell!==trial.cargo
    ||after.active.ink!==before.active.ink||after.actors.length!==before.actors.length
    ||before.actors.some(actor=>actor.ink!==before.active.ink&&!after.actors.some(part=>part.ink===actor.ink&&part.cell===actor.cell)))return;
  const local=frames.map(rows=>decode(rows,shape,h)).find(scene=>scene&&scene.active.cell===trial.cargo
    &&inset(scene.tiles.get(trial.landing)?.pixels??[],pitch)===inset(landed.pixels,pitch));
  if(!local)return;
  const middle=Math.floor(pitch*pitch/2), corners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1];
  const touched=new Set([before.active.cell,trial.cargo,trial.landing]);
  const sites=[...local.tiles].flatMap(([cell,first])=>{
    const final=after.tiles.get(cell), start=before.tiles.get(cell);
    if(!final||!start||touched.has(cell)||after.actors.some(actor=>actor.cell===cell)
      ||tileKey(start)!==tileKey(first)||tileKey(first)===tileKey(final))return [];
    const frame=first.pixels[0]!;
    if(frame===shape.floor||first.pixels[middle]===shape.floor||final.pixels[middle]!==shape.floor
      ||corners.some(i=>first.pixels[i]!==frame||final.pixels[i]!==frame))return [];
    const sides=[-pitch,pitch,-1,1].map(offset=>final.pixels[middle+offset]!);
    return sides.includes(shape.floor)?[{cell,closed:tileKey(first),open:tileKey(final),accent:frame}]:[];
  });
  if(sites.length!==1)return;
  const site=sites[0]!, evidence=[b.observation_ref,a.observation_ref];
  (h.gateGlyphs??={})[site.cell]=site;
  h.gates[site.cell]={open:true,accent:site.accent};
  h.switches[trial.landing]=site.accent;
  if(!h.plates.includes(trial.landing))h.plates.push(trial.landing);
  (h.revisionGateLaws??={})[site.cell]={control:trial.landing,closedWhenPressed:false,evidence};
  (h.linkedGateRules??={})[site.cell]={control:trial.landing,closedWhenPressed:false};
  h.loadHeldGate={control:trial.landing,weight:tileKey(landed),site:site.cell,open:site.open,evidence,sourceActor:before.active.ink};
  if(h.transfer)h.transfer.gateReaction=a.observation_ref;
  delete h.relayField;delete h.relay;h.relayChecked=[];
}

function revisionGateTrial(scene:Scene,h:History):Offer|undefined{
  for(const [gate,tile] of scene.tiles){
    if(!tile.gate||h.revisionGateLaws?.[gate])continue;
    for(const actor of scene.actors){
      const control=actor.cell;
      if(!scene.plates.includes(control)||h.switches[control]!==tile.gate.accent)continue;
      const key=JSON.stringify([control,gate,actor.ink,tile.gate.open]);
      if(h.revisionGateTrials?.includes(key))continue;
      const depart=[...walks(scene,h,actor).values()].find(path=>path.route.length===1)?.route[0];
      if(!depart)continue;
      const steps=actor.ink===scene.active.ink
        ?[{...depart,revisionGate:{control,gate,key}}]
        :[actorSwitch(scene,h,actor)];
      return {ink:actor.ink,steps,kind:'test_gate_response_after_repeated_route',score:330,controlCheck:{control,passage:gate}};
    }
  }
}

function measureIndependentControls(scene: Scene, h: History, o: NativeObservation, remaining: number): Offer | undefined {
  const controls = scene.plates.filter(cell => h.switches[cell] !== undefined);
  const gates = Object.entries(h.gates);
  if (h.relayField || controls.length < 2 || gates.length < 2 || !h.trigger
    || new Set(controls.map(control => h.switches[control])).size !== controls.length) return;
  const offers: Offer[] = [];
  for (const control of controls) {
    if (pressureHeld(scene, control)) continue;
    const matches = gates.filter(([, gate]) => gate.accent === h.switches[control]);
    const needed = matches.find(([gate]) => !h.revisionGateLaws?.[gate] && scene.tiles.get(gate)?.gate);
    if (!needed || matches.some(([gate]) => scene.actors.some(actor => actor.cell === gate))) continue;
    for (const actor of scene.actors) {
      const test = JSON.stringify(['press', control, needed[0], actor.ink, matches.map(([, gate]) => gate.open)]);
      if (h.revisionGateTrials?.includes(test)) continue;
      const heldLoads = loadCells(scene).filter(cell => pressureHeld(scene, cell) && scene.plates.includes(cell));
      const route = walks(scene, h, actor).get(control)?.route
        ?? (h.roles[actor.ink]?.verifiedPush ? pressureRoute(scene, h, o, actor, control, 'either', heldLoads, []) : undefined);
      if (!route?.length || route.length + Number(actor.ink !== scene.active.ink) >= remaining) continue;
      const last = route.at(-1)!;
      const steps: Step[] = actor.ink === scene.active.ink
        ? [...route.slice(0, -1), {...last, revisionGate: {control, gate: needed[0], key: test, measurePress:true}}]
        : [actorSwitch(scene, h, actor)];
      offers.push({ink:actor.ink, steps, kind:'measure_effect_of_independent_control', score:400-route.length,
        controlCheck: { control, passage: needed[0] } });
    }
  }
  return offers.sort((a,b)=>b.score-a.score)[0];
}

function controlChainSubjectPatterns(scene:Scene,h:History,o:NativeObservation){
  return [...new Set([...scene.tiles].filter(([cell,tile])=>alternatingBody(tile)
    && !h.supports[cell]&&!matchesSupport(scene,h,o,cell)).map(([,tile])=>tileKey(tile)))]
    .map(glyph=>({glyph,interior:inset(glyph.split(',').map(Number),h.shape!.pitch)}));
}

function bindIndependentControls(scene: Scene, h: History, o: NativeObservation, partialChain=false): RelayField | undefined {
  if (!h.trigger || h.directions.length !== 4 || scene.goals.length !== scene.actors.length
    || !scene.actors.some(actor => h.roles[actor.ink]?.parallel)) return;
  const gates: RelayModel['gates'] = [];
  const independentControls: Record<number,Cell> = {};
  const unmeasured: number[] = [];
  for (const [cell, gate] of Object.entries(h.gates)) {
    const law = h.revisionGateLaws?.[cell];
    const marks = scene.plates.filter(control => h.switches[control] === gate.accent);
    if (marks.length !== 1) return;
    if (law) gates.push({cell:encode(cell),control:encode(law.control),closedWhenPressed:law.closedWhenPressed});
    else {
      const control = encode(marks[0]!);
      independentControls[control] = cell;
      unmeasured.push(control);
    }
  }
  const mirrors = relayReflectors(scene);
  if (!mirrors.length||!partialChain&&Object.keys(h.gates).length<2) return;
  const subjectPatterns=partialChain?controlChainSubjectPatterns(scene,h,o):[];
  const floor = [...scene.tiles].filter(([cell, tile]) => {
    if (tile.gate) return tile.gate.open || !!h.revisionGateLaws?.[cell];
    return tile.passable || tile.mirror || portable(tile) || isRelaySubject(scene,{subjectPatterns,trialSubjectOverlay:true},cell,tile,h.shape!.pitch)
      || scene.plates.includes(cell)
      || scene.goals.includes(cell) || scene.actors.some(actor => actor.cell === cell);
  }).map(([cell]) => encode(cell));
  const rayTransparent = [...scene.tiles].filter(([, tile]) => tile.uniform && !background(tile,h.shape!))
    .map(([cell]) => encode(cell));
  const waterInks: Record<number,number> = {};
  const water = [...scene.tiles].filter(([cell,tile]) => {
    const knownMedium = h.transfer?.support?.medium;
    const knownSupport = !!h.supports[cell] && h.supports[cell] === tileKey(tile);
    if (knownSupport) return true;
    const sameMedium = knownMedium !== undefined && tile.uniform && color(o,tile.pixels[0]!) === knownMedium;
    if (sameMedium) waterInks[encode(cell)] = tile.pixels[0]!;
    return sameMedium;
  }).map(([cell]) => encode(cell));
  return {floor,water,waterInks,plate:null,gates,linkedControls:true,learnedMobility:true,
    arms:mirrors.map(mirror => mirror.arms),goals:scene.goals.map(encode),independentControls,rayTransparent,
    ...(subjectPatterns.length ? {subjectPatterns,trialSubjectOverlay:true,observedAdjacentResponse:!!h.adjacentSubjectEffect} : {}),
    ...(unmeasured.length ? {experimentControls:[...new Set(unmeasured)]} : {})};
}

function recordRevisionGate(h:History,step:Step,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation){
  const trial=step.revisionGate;
  if(!trial)return;
  (h.revisionGateTrials??=[]).push(trial.key);
  if (after.active.cell !== step.to) return;
  if (trial.measurePress) {
    const occupancy = (scene: Scene) => new Map(scene.plates.map(cell => [cell, pressureHeld(scene, cell)]));
    if (!isolatesControlChange(occupancy(before), occupancy(after), trial.control, true)) return;
  } else if (after.actors.some(actor => actor.cell === trial.control)) return;
  const activeAccent=h.switches[trial.control];
  const changed:{cell:Cell;closedWhenPressed:boolean;axis?:number;provisional?:true}[]=[];
  for (const [cell, tile] of before.tiles) {
    const prior = tile.gate, result = after.tiles.get(cell)?.gate;
    if (!result || result.accent !== activeAccent) continue;
    if (prior && prior.accent === result.accent && prior.open !== result.open) {
      changed.push({cell,closedWhenPressed:trial.measurePress ? !result.open : !prior.open,
        axis:pistonAxis(tile.pixels,h.shape!.pitch,prior.accent)});
    } else if (trial.measurePress && cell === trial.gate && !prior && tile.object && !result.open && h.gates[cell]?.open) {
      // The current return proves the closed phase. The covered earlier phase remains a prediction.
      changed.push({cell,closedWhenPressed:true,provisional:true});
    }
  }
  const piston=trial.measurePress?undefined:observedRevisionPiston(h,step,before,after,b,a);
  if(piston&&!changed.some(gate=>gate.cell===piston.cell)){
    changed.push({cell:piston.cell,closedWhenPressed:false,axis:piston.axis});
    h.supports[piston.support]=tileKey(after.tiles.get(piston.support));
  }
  if (trial.measurePress && h.relayField?.independentControls) {
    delete h.relayField;
    delete h.relay;
    h.relayChecked=[];
  }
  if(!changed.length)return;
  const evidence=[b.observation_ref,a.observation_ref];
  const laws=h.revisionGateLaws??={};
  const combined=after.tiles.get(trial.control);
  if(trial.measurePress&&combined?.reflectorOnControl&&!before.tiles.get(trial.control)?.mirror
    &&changed.some(gate=>gate.cell===trial.gate)){
    (h.compositeReflectors??={})[tileKey(combined)]={...combined.reflectorOnControl,evidence:a.observation_ref};
  }
  for(const gate of changed)laws[gate.cell]={control:trial.control,closedWhenPressed:gate.closedWhenPressed,evidence,
    ...(gate.axis===undefined?{}:{axis:gate.axis}),...(gate.provisional?{provisional:true as const}:{})};
  h.revisionCause={signature:a.frame_hash,evidence};
}

function pistonAxis(pixels:readonly number[],pitch:number,accent:number){
  const center=Math.floor(pixels.length/2), mid=Math.floor(pitch/2);
  const ring=cardinal.map(([x,y])=>pixels[center+mid*(y*pitch+x)]===accent);
  if(ring.filter(Boolean).length!==3)return;
  const [x,y]=cardinal[ring.indexOf(false)]!;
  return -toAxis([x,y]);
}

function alternatingBody(tile:Tile){
  const width=Math.sqrt(tile.pixels.length);
  if(!Number.isInteger(width)||width<3||tile.uniform||tile.mirror||tile.gate||tile.preview)return false;
  return tile.pixels[0]!==tile.pixels[1]&&tile.pixels.every((ink,index)=>ink===tile.pixels[(index%width+Math.floor(index/width))%2]);
}

function revisionMirrorKey(scene:Scene){
  return JSON.stringify(relayReflectors(scene).map(mirror=>[mirror.cell,mirror.arms]));
}

function revisionReflectorObservation(scene:Scene, observation:string):RevisionReflectorObservation {
  return { observation, reflectors: [...scene.tiles].flatMap(([cell,tile]) => tile.mirror
    ? [{at:point(cell),arms:tile.mirror.map(axis=>[axis[0],axis[1]] as const)}] : []) };
}

function revisionRelayField(scene:Scene,h:History,o:NativeObservation):RelayField|undefined{
  if(!h.trigger||!h.transfer?.triggerEvidence||!h.transfer.support||scene.actors.length!==2||scene.goals.length!==2
    ||h.directions.length!==4)return;
  const gates=Object.entries(h.gates).map(([cell])=>{
    const law=h.revisionGateLaws?.[cell];
    return law&&{cell:encode(cell),control:encode(law.control),closedWhenPressed:law.closedWhenPressed};
  });
  if(gates.some(gate=>!gate))return;
  const mirrors=relayReflectors(scene), medium=mediumInk(h,o);
  if(!mirrors.length||medium===undefined)return;
  const floor:number[]=[],water:number[]=[],waterInks:Record<number,number>={};
  const support=h.transfer.support;
  const observedPistons:Record<number,number>={};
  for(const [cell,law] of Object.entries(h.revisionGateLaws??{}))if(law.axis!==undefined)observedPistons[encode(cell)]=law.axis;
  const subjectPatterns=[...new Set([...scene.tiles.values()].filter(alternatingBody)
    .filter(tile=>!tile.pixels.every((ink,i)=>color(o,ink)===support.pattern[i])).map(tileKey))]
    .map(glyph=>({glyph,interior:''}));
  for(const [cell,tile] of scene.tiles){
    if(background(tile,h.shape!))continue;
    const id=encode(cell);
    const knownSupport=support.pattern.length===tile.pixels.length&&tile.pixels.every((ink,i)=>color(o,ink)===support.pattern[i]);
    if(h.hydraulic?.bindings[id]||knownSupport||(tile.uniform||tile.preview)&&tile.pixels.includes(medium)){
      water.push(id);
      waterInks[id]=medium;
      if(knownSupport)h.supports[cell]=tileKey(tile);
    }else if(tile.passable||tile.mirror||tile.gate||portable(tile)||isRelaySubject(scene,{subjectPatterns},cell,tile,h.shape!.pitch)||scene.goals.includes(cell)||scene.actors.some(actor=>actor.cell===cell)){
      floor.push(id);
    }
  }
  return {floor,water,waterInks,plate:null,gates:gates.filter(gate=>gate!==undefined),revisionRelay:true,learnedMobility:true,
    subjectPatterns,observedPistons,sinkingSubjects:true,observedLoadSupport:true,
    ...(h.hydraulic?.platforms.length?{platforms:h.hydraulic.platforms}:{}),
    goals:scene.goals.map(encode),arms:mirrors.map(mirror=>mirror.arms)};
}

function jointSignal(field?:RelayField){
  const reason=field?.requirements;
  return reason&&'signal' in reason?reason:undefined;
}

async function prepareSharedMark(scene:Scene,shape:Shape,h:History,o:NativeObservation,rows:NativeRows,
  remaining:number,execution?:NativeExecution){
  const memory=h.transfer,roster=memory?.verifiedRoster,motion=memory?.motionRoles;
  if(h.shape||h.study||h.relayField||!memory||!motion||!roster?.observation||!memory.goalColor||
    !memory.trigger||!memory.triggerEvidence||!compatibleRoles(o,memory)||
    shape.inks.length!==1||roster.colors.length!==2||motion.members.length!==roster.colors.length||
    !scene.plates.length||!roster.colors.includes(color(o,scene.active.ink)))return;
  const inks=roster.colors.map(c=>o.palette?o.palette.indexOf(c):Number(c)).sort((a,b)=>a-b);
  if(inks.some(i=>!Number.isInteger(i)||i<0)||new Set(inks).size!==inks.length)return;
  const peer=inks.find(i=>!shape.inks.includes(i));
  if(peer===undefined)return;
  const marks=sharedMark(scene.tiles,shape,peer);
  if(!marks)return;
  const {covered,free,output,initial,rim,accent}=marks;
  const plates=[covered,free],bound:Shape={...shape,inks};
  const test:History={...h,shape:bound,plates,switches:{[covered]:accent,[free]:accent}};
  restoreRoles(test,bound,o);
  const decoded=decode(rows,bound,test);
  if(!decoded||decoded.plates.length!==plates.length||decoded.active.ink!==scene.active.ink||
    !decoded.actors.some(actor=>actor.cell===covered&&actor.ink===peer)||
    decoded.goals.length!==inks.length||decoded.goals.some(c=>color(o,decoded.tiles.get(c)!.pixels[0]!)!==memory.goalColor))return;
  const signal={sites:sorted(plates.map(encode)),output:encode(output),initial,rim,accent};
  const input=bindMarkedMotion(decoded,bound,motion,o,signal,'ACTION6',memory.trigger,encode);
  if(!input)return;
  const plan=await planCoincidence(input,signal,o.observation_ref,remaining,execution);
  if(!plan)return;
  const {base,state}=input;
  const field:RelayField={requirements:plan.reason,learnedMobility:true,
    relationEvidence:[...new Set([o.observation_ref,roster.observation,...input.evidence])],
    floor:[...base.floor],water:[...base.water],
    waterInks:Object.fromEntries([...base.water].map(p=>[p,decoded.tiles.get(decodeCell(p))!.pixels[0]!])),
    arms:base.arms.map(a=>[...a]),gates:[],plate:null,goals:base.goals};
  test.relayField=field;
  if(!sameRelayPose(relayPose(decoded,test),state))return;
  test.relay=plan.route;
  return {test,decoded,bound};
}

async function resumeSharedMark(scene:Scene,h:History,o:NativeObservation,remaining:number,execution?:NativeExecution){
  const field=h.relayField,j=jointSignal(field);
  if(!j||!field||h.relay?.length)return;
  const pose=relayPose(scene,h);
  const active=h.shape!.inks.indexOf(scene.active.ink);
  const model:RelayModel={floor:new Set(field.floor),water:new Set(field.water),goals:field.goals,
    controls:[],capacity:[],gates:[],plate:null,arms:field.arms,trigger:'',nearestReflection:true};
  const proof=h.transfer?.triggerEvidence;
  const next=pose&&proof&&h.trigger===j.operator.trigger&&
    signalAgrees(j,pose,scene.tiles.get(decodeCell(j.signal.output))?.pixels)&&
    await continueSignal(j,model,pose,active,o.observation_ref,remaining,execution);
  if(!next||!proof){delete h.relayField;return;}
  h.relay=next.route;
  j.questions.push(next.question);
  if(next.route.some(t=>t.projected.length))field.relationEvidence!.push(proof);
  execution?.recordRelationRead?.([next.question.id as JointSignal['rules'][number]],next.route[0]?.action);
}

async function prepareConditionalAccess(scene:Scene,shape:Shape,h:History,o:NativeObservation,rows:NativeRows,
  remaining:number,execution?:NativeExecution) {
  const memory=h.transfer, roster=memory?.verifiedRoster;
  if(!memory||!roster||roster.colors.length!==2||memory.goalColor===undefined||!compatibleRoles(o,memory)
    ||memory.motif!==JSON.stringify([shape.pitch,shape.mask])||!o.available_action_refs.includes('ACTION6')
    ||!memory.gateReaction&&!memory.weightedAccess||!scene.plates.length)return;
  const pigment=(name:string)=>o.palette?o.palette.indexOf(name):Number(name);
  const inks=roster.colors.map(pigment).sort((a,b)=>a-b);
  if(inks.some(ink=>!Number.isInteger(ink)||ink<0||!memory.roles[color(o,ink)]))return;
  const roles=inks.map(ink=>memory.roles[color(o,ink)]!);
  const controls=roles.map(r=>(r.controls?.length===4?r.controls:memory.directions)
    .map(d=>({action:d.action,axis:toAxis(d.axis)})));
  if(controls.some(ds=>ds.length!==4||ds.some(d=>!o.available_action_refs.includes(d.action))))return;
  const result=await composeAccess({tiles:scene.tiles,pitch:shape.pitch,mask:shape.mask,backing:shape.backing,
    inks,goalInk:pigment(memory.goalColor),roles,controls,
    rosterProof:roster.observation,gateProof:memory.gateReaction??memory.weightedAccess,evidence:o.observation_ref,
    trigger:memory.trigger&&o.available_action_refs.includes(memory.trigger)?memory.trigger:undefined,
    triggerProof:memory.triggerEvidence,cargo:memory.support?.subject?.map(pigment)},remaining,h.disputes??[],
    {yieldControl:execution?.yieldControl??(async()=>{}),signal:execution?.signal});
  if(!result)return;
  const {access,model,floor,start,bank,water,arms,line}=result;
  const bound:Shape={...shape,inks,floor};
  access.applications=otherSituations(memory.explanations??[],o.observation_ref,access.claims);
  const field:RelayField={access,relationEvidence:access.evidence,learnedMobility:true,
    floor:bank,water,waterInks:Object.fromEntries(water.map(c=>[c,access.medium])),arms,
    goals:model.goals,plate:null,gates:model.gates};
  const switches=Object.fromEntries(Object.entries(access.switches).map(([c,v])=>[decodeCell(Number(c)),v]));
  const test:History={...h,shape:bound,plates:Object.keys(switches),switches,relayField:field,
    goals:model.goals.map(decodeCell),relay:line};
  restoreRoles(test,bound,o);
  const decoded=decode(rows,bound,test);
  if(!decoded||decoded.active.ink!==inks[model.activeActor!]||!sameRelayPose(relayPose(decoded,test),start))return;
  return {test,decoded,bound};
}

function accessPose(scene:Scene,h:History,a:Access):RelayState{
  const actors=h.shape!.inks.map(ink=>encode(scene.actors.find(actor=>actor.ink===ink)!.cell));
  const loads=sorted([...scene.tiles].flatMap(([c,t])=>carries(t.pixels,a.glyph,h.shape!.mask)?[encode(c)]:[]));
  const reflectors=relayReflectors(scene).map(r=>r.cell);
  const supports=h.relayField!.water.filter(c=>{
    if(a.platforms.some(p=>p.cell===c))return false;
    const cell=decodeCell(c),tile=scene.tiles.get(cell);
    if(!tile)return false;
    if(actors.includes(c)||loads.includes(c)||reflectors.includes(c)||tile.preview)return !!h.supports[cell];
    return !tile.uniform&&!tile.pixels.includes(a.medium)&&!tile.object;
  });
  return {actors,loads,reflectors,supports:sorted(supports)};
}
function accessLinksAgree(scene:Scene,h:History,expected:RelayState,a:Access){
  const pitch=h.shape!.pitch;
  for(const mark of a.platforms){
    if(relayControlOccupied(expected,mark.cell))continue;
    const tile=scene.tiles.get(decodeCell(mark.cell));
    if(!tile)return false;
    const active=relayPlatformAvailable(mark,expected);
    if(!tile.pixels.every((v,i)=>i===Math.floor(pitch*pitch/2)?v===a.switches[mark.control]:
      v===(h.shape!.mask.includes(i)&&!active?a.medium:a.frame)))return false;
  }
  for(const gate of h.relayField!.gates){
    if(relayControlOccupied(expected,gate.cell))continue;
    const t=scene.tiles.get(decodeCell(gate.cell))?.gate;
    if(!t||t.accent!==a.links[gate.cell]||t.open===relayGateClosed(gate,expected,null))return false;
  }
  return true;
}
function relayPose(scene: Scene,h:History):RelayState|undefined {
  if(h.relayField?.access)return accessPose(scene,h,h.relayField.access);
  if(!h.relayField)return;
  const field=h.relayField;
  const mirrors=field.measuredGround?[]:relayReflectors(scene);
  if(mirrors.length!==field.arms.length||mirrors.some((mirror,i)=>mirror.arms.join(',')!==field.arms[i]!.join(',')))return;
  const reflectors=mirrors.map(mirror=>mirror.cell);
  const actors=h.shape!.inks.map(ink=>encode(scene.actors.find(a=>a.ink===ink)!.cell));
  const subjects=field.subjectPatterns?sorted([...scene.tiles].flatMap(([cell,tile])=>
    isRelaySubject(scene,field,cell,tile,h.shape!.pitch)?[encode(cell)]:[])):undefined;
  const concurrent=jointSignal(field);
  const loads=sorted([...scene.tiles].filter(([cell,tile])=>{
    const id=encode(cell),binding=h.hydraulic?.bindings[id];
    if(concurrent)return concurrent.operator.cargo.some(g=>carries(tile.pixels,g,h.shape!.mask));
    if(field.requirements&&field.cargoGlyph&&(field.goals.includes(id)||field.gates.some(g=>g.control===id)))
      return carries(tile.pixels,field.cargoGlyph.split(',').map(Number),h.shape!.mask);
    if(field.cargoGlyph)return tileKey(tile)===field.cargoGlyph;
    return tile.object&&!(h.barrierMarks?.[id]?.closed===tileKey(tile))&&(!field.measuredGround||field.floor.includes(id))&&!subjects?.includes(id)
      &&(!binding||!platformGlyph(tile,h.shape!.pitch,field.waterInks[id]!,binding.accent));
  }).map(([cell])=>encode(cell)));
  for(const plate of scene.plates) {
    // The control's corner pixels remain on top of a load, not on top
    // of a bare pressure mark. Rebind using the previously seen load inset.
    const cell=encode(plate), target=scene.tiles.get(plate);
    if(!target||target.plate||target.preview||actors.includes(cell)||reflectors.includes(cell)||loads.includes(cell)||subjects?.includes(cell))continue;
    const stock=Array.from(scene.tiles.values()).find(tile=>tile.object);
    const center=Math.floor(target.pixels.length/2);
    if(h.relayLoads?.includes(target.pixels[center]!)||stock?.pixels[center]===target.pixels[center])loads.push(cell);
  }
  // The moving material can cross a cell whose substrate was not visible
  // when we measured the terrain. Bind its imprint independently of that map.
  const supports=field.mobileSupportImprint?[...scene.tiles].flatMap(([id,tile])=>{
    const cell=encode(id);
    const occupied=actors.includes(cell)||loads.includes(cell)||reflectors.includes(cell)||subjects?.includes(cell);
    const visible=!occupied&&!tile.preview&&tileKey(tile)===field.mobileSupportImprint;
    const masked=field.cargoGlyph&&tile.preview&&h.shape&&tile.pixels.every((ink,index)=>
      h.shape!.mask.includes(index)?ink===tile.pixels[Math.floor(tile.pixels.length/2)]
        :String(ink)===field.mobileSupportImprint!.split(',')[index]);
    const knownUnderlay=h.supports[id]===field.mobileSupportImprint
      && (occupied||masked||supported(scene,h,id));
    return visible||knownUnderlay?[cell]:[];
  }):field.water.filter(cell=>{
    const id=decodeCell(cell), tile=scene.tiles.get(id);
    return !!tile&&!tile.uniform&&!tile.object&&!tile.preview&&!tile.mirror&&!actors.includes(cell)&&!subjects?.includes(cell)&&tile.pixels.every(ink=>ink!==field.waterInks[cell])
      ||!!h.supports[id]&&(actors.includes(cell)||loads.includes(cell)||reflectors.includes(cell)||supported(scene,h,id));
  });
  return {actors,loads:sorted(loads),reflectors,supports:sorted(supports),...(subjects?{subjects}:{})};
}

const relayPoseKey=(pose:RelayState)=>JSON.stringify([pose.actors,pose.loads,pose.reflectors,pose.supports,pose.subjects??[]]);
const sameRelayPose=(a:RelayState|undefined,b:RelayState)=>!!a&&relayPoseKey(a)===relayPoseKey(b);

function controlSites(scene:Scene,h:History):Set<Cell> {
  const sites=new Set([...scene.plates,...Object.keys(h.gates)]);
  for(const [cell,tile] of scene.tiles)if(tile.gate||tile.mirror)sites.add(cell);
  return sites;
}

function measuredGroundFloor(scene:Scene,h:History):number[] {
  const excluded=controlSites(scene,h);
  return [...scene.tiles].flatMap(([cell,tile])=>!excluded.has(cell)&&(tile.passable||tile.object||scene.goals.includes(cell)
    ||scene.actors.some(actor=>actor.cell===cell))?[encode(cell)]:[]);
}

// Re-read the scene with the witnessed contour. The relay reader supplies
// its own occupants and path. Do not install a trial model in its history.
function projectedReplacement(study:MotionStudy,h:History,o:NativeObservation,rows:NativeRows,remaining:number) {
  const c=study.corner, memory=study.projection, binding=h.shape;
  if(!binding||!c||!memory?.replacement||c.exchange===undefined||c.observed!==memory.after||
    c.tested!==memory.replacement.after||c.trigger!==memory.input||memory.replacement.subject!=='load'||
    !study.proofs[c.exchange]?.length||!study.proofs[c.exchange]!.every(ref=>memory.replacement!.proofs.includes(ref)))return;
  // The two readers can enumerate the same actors in opposite orders.
  // Join uniquely by their observed inks before comparing indexed poses.
  if(binding.inks.length!==study.inks.length||new Set(study.inks).size!==study.inks.length||
    !study.inks.every(ink=>binding.inks.includes(ink)))return;
  const shape={...binding,inks:[...study.inks]};
  const local:History={...h,shape,projectionInk:c.contour,plates:[...new Set([...h.plates,...study.plates.map(decodeCell)])]};
  const scene=decode(rows,shape,local);
  if(!scene||shape.inks.some(ink=>!scene.actors.some(a=>a.ink===ink)))return;
  const pivot=decodeCell(c.pivot),tile=scene.tiles.get(pivot);
  if(!tile||tile.pixels.join()!==c.pixels.join())return;
  const axes=outlinedAperture(tile.pixels,shape.pitch,shape.floor);
  if(!axes||axes.map(toAxis).join()!==c.arms.join())return;
  tile.mirror=axes;
  const reflectors=relayReflectors(scene);
  if(reflectors.length!==1)return;
  const source=decodeCell(memory.to), destination=controlRay(scene,local,source,pivot,axes);
  if(!destination||!observedProjection(scene,local,destination)||!scene.tiles.get(source)?.object)return;
  const floor=[...scene.tiles].flatMap(([key,t])=>!background(t,shape)&&!t.gate?[encode(key)]:[]);
  const field={floor,water:[],waterInks:{},plate:null,gates:[],arms:reflectors.map(r=>r.arms),goals:scene.goals.map(encode)} satisfies RelayField;
  local.relayField=field;
  const pose=relayPose(scene,local);
  if(!pose)return;
  const model:RelayModel={...field,floor:new Set(floor),water:new Set(),controls:[],capacity:[],
    nearestReflection:true,trigger:c.trigger};
  const projected=projectRelayReflection(model,pose,shape.inks.indexOf(scene.active.ink));
  if(!projected||projected.projected[0]!==encode(destination))return;
  return relayProjectionTrial(study,o,rows,remaining,projected);
}

function matchingMeasuredGround(scene:Scene,h:History,field:RelayField):boolean {
  const floor=measuredGroundFloor(scene,h);
  return floor.length===field.floor.length&&floor.every((cell,index)=>cell===field.floor[index]);
}

function canPlanOnFixedGround(scene:Scene,h:History):boolean {
  if(scene.actors.length<2)return false;
  const excluded=controlSites(scene,h);
  return !scene.actors.some(actor=>excluded.has(actor.cell))&&!scene.goals.some(goal=>excluded.has(goal))
    && ![...excluded].some(cell=>{
      const tile=scene.tiles.get(cell);
      return tile?.object&&!tile.gate&&!tile.mirror;
    });
}

function bindMeasuredGroundRelay(scene:Scene,h:History,testedActorPlacement?:string):void {
  if(!scene.goals.length||scene.goals.length>scene.actors.length||!canPlanOnFixedGround(scene,h))return;
  if(h.relayField&&(!h.relayField.measuredGround||!testedActorPlacement||h.relayField.testedActorPlacement||h.relay?.length))return;
  if(!scene.actors.some(actor=>h.roles[actor.ink]?.verifiedPush||h.roles[actor.ink]?.pull)
    ||!Array.from(scene.tiles.values()).some(tile=>tile.object))return;
  h.relayField={floor:measuredGroundFloor(scene,h),goals:scene.goals.map(encode),water:[],waterInks:{},arms:[],plate:null,gates:[],
    measuredGround:true,learnedMobility:true,...(testedActorPlacement?{testedActorPlacement}:{})};
  h.relayChecked=[];
}

function bindCargoDestinationTrial(scene:Scene,h:History):void {
  if(!scene.goals.length||h.cargoDestinationTrials?.[destinationSet(scene.goals)]
    ||scene.goals.some(goal=>!scene.actors.some(actor=>actor.cell===goal)))return;
  const reference=h.arrangements?.[destinationOccupancy(scene.actors,scene.goals)];
  const cargo=[...scene.tiles.values()].filter(tile=>tile.object&&!tile.gate&&!tile.mirror).length;
  if(reference&&cargo>=scene.goals.length)bindMeasuredGroundRelay(scene,h,reference);
}

function learnRemoteBarrier(h:History,before:Scene,after:Scene,step:RelayStep,b:NativeObservation,a:NativeObservation) {
  const field=h.relayField,real=relayPose(after,h);
  if(!field?.platforms||!real||!h.hydraulic?.evidence||a.level_epoch!==b.level_epoch
    ||!sameRelayPose({...real,loads:step.after.loads},step.after))return;
  const changed=[...new Set([...real.loads,...step.after.loads])].filter(c=>real.loads.includes(c)!==step.after.loads.includes(c));
  if(changed.length!==1)return;
  const cell=changed[0]!, controls=[...new Set(field.platforms.map(p=>p.control))].filter(c=>relayControlOccupied(step.before,c)!==relayControlOccupied(step.after,c));
  if(controls.length!==1||field.platforms.some(mark=>mark.cell===cell)||field.plate===cell
    ||step.projected.includes(cell)||step.before.loads.includes(cell)!==step.after.loads.includes(cell)
    ||step.before.actors.includes(cell)||step.after.actors.includes(cell)||step.before.reflectors.includes(cell)||step.after.reflectors.includes(cell))return;
  const control=controls[0]!,old=before.tiles.get(decodeCell(cell)),next=after.tiles.get(decodeCell(cell));
  if(!old||!next||!!old.object===!!next.object)return;
  const sample:RemotePhaseSample={control,cell,pressed:relayControlOccupied(step.after,control),solid:!!next.object,
    before:tileKey(old),after:tileKey(next),from:b.observation_ref,to:a.observation_ref};
  const mark=confirmRemoteBarrier(h.barrierSamples?.[cell],sample);
  (h.barrierSamples??={})[cell]=sample;
  if(!mark)return;
  (h.barrierMarks??={})[cell]=mark;
  if(!field.gates.some(g=>g.cell===cell))field.gates.push({cell,control,closedWhenPressed:mark.closedWhenPressed});
  if(!field.floor.includes(cell))field.floor.push(cell);
  h.relayChecked=[];
}

function relayAgreement(scene:Scene,h:History,expected:RelayState,policy:Readonly<PhaseResumePolicy>,stage:'before'|'after',step?:RelayStep,
  onPoseMismatch?: (actual: RelayState) => void){
  const actual = relayPose(scene,h);
  const explained=stage==='after'&&step&&explainedDeposit(h,step,scene,actual);
  if(!sameRelayPose(actual,expected)&&!explained){
    if (actual) onPoseMismatch?.(actual);
    return false;
  }
  const field=h.relayField!;
  const simultaneous=jointSignal(field);
  if(simultaneous)return signalAgrees(simultaneous,expected,scene.tiles.get(decodeCell(simultaneous.signal.output))?.pixels);
  if(field.access)return accessLinksAgree(scene,h,expected,field.access);
  if(field.measuredGround&&(!canPlanOnFixedGround(scene,h)||!matchingMeasuredGround(scene,h,field)))return false;
  const platformsAgree=field.platforms?.every(mark=>{
    if(relayControlOccupied(expected,mark.cell)||expected.supports.includes(mark.cell))return true;
    const cell=decodeCell(mark.cell),tile=scene.tiles.get(cell),binding=h.hydraulic!.bindings[mark.cell]!;
    const active=relayPlatformAvailable(mark,expected);
    const sample=h.hydraulic?.witnesses?.[mark.cell];
    const witness=policy.capture==='both'||sample?.activeAfter?sample:undefined;
    return compareMeasuredPhase(witness,mark.control,mark.cell,h.hydraulic?.evidence,
      tileKey(tile),active,() => {
        const glyph=platformGlyph(tile,h.shape!.pitch,field.waterInks[mark.cell]!,binding.accent);
        return glyph?.frame===binding.frame&&glyph.active===active||observedProjection(scene,h,cell);
      },policy[stage]);
  });
  return platformsAgree!==false&&field.gates.every(gate=>{
    const tile=scene.tiles.get(decodeCell(gate.cell)), mark=h.barrierMarks?.[gate.cell];
    if(mark&&!relayControlOccupied(expected,gate.cell))
      return tileKey(tile)===(relayGateClosed(gate,expected,field.plate)?mark.closed:mark.open);
    const seen=tile?.gate;
    if(seen)return seen.open!==relayGateClosed(gate,expected,field.plate);
    if (field.measuredJointMotion&&step&&step.action!==h.trigger) {
      const ink=h.shape?.inks[step.actor];
      const direction=ink===undefined?undefined:observedDirections(h,ink).find(item=>item.action===step.action);
      if (relayTranslationIndependentOfGate(step,gate,field.plate,direction&&toAxis(direction.axis))) return true;
    }
    return !field.linkedControls&&!field.subjectPatterns&&!field.requirements||!relayGateClosed(gate,expected,field.plate)
      && (expected.actors.includes(gate.cell)||expected.reflectors.includes(gate.cell)||expected.loads.includes(gate.cell)
        ||scene.tiles.get(decodeCell(gate.cell))?.preview);
  });
}

async function relayOffer(scene:Scene,h:History,o:NativeObservation,remaining:number,execution?:NativeExecution,handoff=false):Promise<Offer|undefined> {
  const field=h.relayField;
  if(!field||!h.trigger&&!field.learnedMobility)return;
  const pose=relayPose(scene,h);
  if(!pose)return;
  const observedRolePair=hasObservedTransportRoles(h);
  if(h.relay?.length&&!sameRelayPose(pose,h.relay[0]!.before))delete h.relay;
  if(field.relationEvidence&&!h.relay?.length)return;
  const fingerprint=JSON.stringify([relayPoseKey(pose),scene.active.ink]);
  const spare=h.available?.filter(ref=>ref!=='ACTION6'&&!h.directions.some(direction=>direction.action===ref))??[];
  const {rayTransparent,...relayField} = field;
  const model:RelayModel={...relayField,floor:new Set(field.floor),water:new Set(field.water),
       ...(rayTransparent ? {rayTransparent:new Set(rayTransparent)} : {}),
       ...(field.observedAdjacentResponse ? {trialSubjectMotion:true,cancelAdjacentSubjects:true} : {}),
       ...(field.measuredMobileSupport&&field.measuredJointMotion
         ||field.independentControls&&pose.supports.length&&h.adjacentSubjectEffect
         ? {jointActorsRequireSupport:true} : {}),
      trigger:field.measuredGround||!field.arms.length?'':h.trigger??(spare.length===1?spare[0]!:'') ,
      ...(field.testedActorPlacement?{cargoGoal:true}:{}),
      controls:h.shape!.inks.map(ink=>observedDirections(h,ink).map(d=>({action:d.action,axis:toAxis(d.axis)}))),
      capacity:h.shape!.inks.map(ink=>{
        const role=h.roles[ink];
        if(field.revisionRelay&&role?.exchange&&!role.verifiedPush)return 0;
        if((field.measuredGround||field.measuredMobileSupport)&&!role?.verifiedPush)return 0;
        if(observedRolePair&&field.platforms&&role?.exchange&&!role.verifiedPush)return 0;
        return role?.capacity||(field.learnedMobility&&!role?.pull?1:0);
      }),
      ...(observedRolePair?{exchanges:h.shape!.inks.map(ink=>{
        const role=h.roles[ink]?.exchange;
        return role&&{actor:role.actor,cargo:role.cargo,...((field.platforms||field.phaseControls||field.linkedControls||field.cargoHandoff||field.revisionRelay)&&role.bent?{bent:role.bent}:{})};
      })}:{}),
      ...(h.relayRefutations?{refuted:new Set(Object.keys(h.relayRefutations))}:{}),
    ...(field.measuredMobileSupport?{mobileSupports:h.shape!.inks.map(ink=>h.mobileSupportMotion?.[ink]?.radius)}:{}),
    ...(field.independentControls||field.measuredJointMotion ? {parallel:h.shape!.inks.map(ink => h.roles[ink]?.parallel?.radius)} : {}),
      ...(field.learnedMobility?{pull:h.shape!.inks.map(ink=>!!h.roles[ink]?.pull),nearestReflection:true,
        ...(field.plate===null||field.subjectPatterns||field.platforms?{activeActor:h.shape!.inks.indexOf(scene.active.ink)}:{})}: {})};
  const bound=field.measuredGround?untestedDestinationBinding(scene,h):undefined;
  if(bound)model.orderedGoals=h.shape!.inks.map(ink=>encode(bound[ink]!));
  if((field.platforms||field.linkedControls||field.phaseControls)&&observedRolePair){
    const occupied=new Set([...pose.actors,...pose.loads,...pose.reflectors,...(pose.subjects??[])]);
    const visible=[...scene.tiles.keys()].filter(cell=>observedProjection(scene,h,cell)&&!occupied.has(encode(cell))).map(encode);
    const projection=(values:number[])=>values.filter(cell=>!occupied.has(cell)).sort((a,b)=>a-b).join();
    if(!h.nearestReflectionProof&&visible.length){
      const nearest=projection(relayReflectionTargets({...model,nearestReflection:true},pose));
      const full=projection(relayReflectionTargets({...model,nearestReflection:false},pose));
      if(nearest===projection(visible)&&nearest!==full){
        h.nearestReflectionProof=o.observation_ref;
        delete h.relay;
        h.relayChecked=[];
      }
    }
    if(h.nearestReflectionProof)model.nearestReflection=true;
    const next=h.relay?.[0];
    if(next?.projected.some(cell=>!occupied.has(cell)&&!scene.tiles.get(decodeCell(cell))?.preview)){
      const key=relayTransitionKey(next.before,next.actor,next.action,next.after);
      (h.relayRefutations??={})[key]=o.observation_ref;
      model.refuted=new Set(Object.keys(h.relayRefutations));
      delete h.relay;
      h.relayChecked=[];
    }
  }
  if(!h.relay?.length){
    if(h.relayChecked.includes(fingerprint)||(!field.independentControls&&h.relayChecked.length>=4))return;
    const search={yieldControl:execution?.yieldControl??(async()=>{}),signal:execution?.signal};
    let route:RelayStep[]|undefined;
    const revisionAttempts:RevisionRouteSearch['attempts'][number][]=[];
    delete h.circuitTarget;
    delete h.relayPurpose;
    const phaseControls=field.phaseControls?.filter(control=>!relayControlOccupied(pose,control)&&!h.controlTrials?.[decodeCell(control)])??[];
    if(phaseControls.length){
      const distanceToPhase=(state:RelayState)=>Math.min(...state.actors.flatMap(actor=>phaseControls.map(control=>distance(decodeCell(actor),decodeCell(control)))));
      route=await findRelayPlan({...model,observedTargets:phaseControls},pose,{...search,maxNodes:3500,
        objective:{accept:state=>distanceToPhase(state)===0,rank:distanceToPhase}});
      if(route?.length){
        h.circuitTarget=phaseControls.find(control=>route!.at(-1)!.after.actors.includes(control));
        h.relayPurpose='test_observed_hydraulic_phase';
      }
    }
    if(field.platforms){
      const untested=scene.plates.map(encode).filter(cell=>cell!==field.plate&&!h.circuitTrials?.[cell]);
      // A held prerequisite can enable a different actor. Replan from the measured
      // pose and keep all phase, occupancy and ticket guards on the emitted steps.
      let exhausted=false;
      const mobileModel={...model,plate:null};
      const mobileRoute=field.measuredMobileSupport?await findRelayPlan(mobileModel,pose,
        {...search,maxNodes:96000,onExhausted:()=>{exhausted=true;}}):undefined;
      const entry=h.mobileSupportEntry;
      if(exhausted&&entry&&!h.mobileSupportRestarted&&!sameRelayPose(pose,entry.pose)){
        const fromEntry=await findRelayPlan({...mobileModel,activeActor:entry.actor},entry.pose,{...search,maxNodes:96000});
        if(fromEntry?.length){
          let actor=entry.actor, cost=fromEntry.length;
          for(const step of fromEntry){ if(step.actor!==actor)cost++; actor=step.actor; }
          if(cost<remaining){
            h.mobileSupportRestart={at:o.observation_ref,route:fromEntry,cost,budget:remaining};
            return;
          }
        }
      }
      const existing=field.measuredMobileSupport
        ?mobileRoute?.length?{steps:mobileRoute,purpose:'compose_observed_mobile_support_and_phase',trial:undefined}:undefined
        :await planHydraulicRelay(model,pose,untested,search);
      const ready=!existing&&!execution?.signal?.aborted&&handoff&&model.plate!==null&&pose.actors.includes(model.plate)&&observedRolePair
        &&h.hydraulic?.evidence&&model.goals.length===2&&pose.actors.length===2;
      const world=ready?handoffWorld(model,pose):undefined;
      const attempt=world&&world.peer>=0?resumeHandoff(world,['exchange','peer'],{
        states:2000,actions:Math.min(remaining,32),width:80,
      },{partial:true,signal:execution?.signal}):undefined;
      const cargoTransfer=world&&world.peer>=0&&!attempt?.steps.length
        ?await planCargoHandoff(model,pose,1000,search):undefined;
      const plan=attempt?.steps.length?{steps:attempt.steps,purpose:'resume_peer_after_observed_support',trial:undefined}
        :cargoTransfer?.length?{steps:cargoTransfer,purpose:'release_peer_by_observed_cargo_exchange',trial:undefined}:existing;
      if(plan){
        route=plan.steps;
        h.relayPurpose=plan.purpose;
        if(plan.trial!==undefined)h.circuitTarget=plan.trial;
      }
      if(observedRolePair&&!route?.length&&field.plate!==null&&!relayControlOccupied(pose,field.plate)){
        const control=field.plate;
        const approach=(state:RelayState)=>Math.min(...state.actors.map(actor=>distance(decodeCell(actor),decodeCell(control))));
        route=await findRelayPlan({...model,observedTargets:[control]},pose,{...search,maxNodes:6500,
          objective:{accept:state=>approach(state)===0,rank:approach}});
        if(route?.length){
          h.circuitTarget=control;
          h.relayPurpose='reach_the_controller_of_observed_platforms';
        }
      }
    }
    // A preparation that changes the scene can consume a position needed
    // for a later transfer. Compare a continuation from the measured support
    // before committing another material control experiment.
    if(!route?.length&&field.independentControls&&pose.supports.length&&h.adjacentSubjectEffect){
      const alternatives=(field.experimentControls??[]).flatMap(control=>{
        const gate=field.independentControls![control];
        const visible=gate&&scene.tiles.get(gate)?.gate;
        if(!gate||!visible||relayControlOccupied(pose,control))return [];
        return [{cell:encode(gate),control,closedWhenPressed:visible.open}];
      });
      if(alternatives.length){
        const forecast={...model,floor:new Set([...model.floor,...alternatives.map(gate=>gate.cell)]),
          gates:[...model.gates,...alternatives]};
        // Evaluate the effect of every step when a coupled movement can
        // invalidate another actor's landing or consume a support.
        const continuation=await findRelayPlan(forecast,pose,{...search,maxNodes:24000,singleStep:true});
        if(continuation?.length&&continuation.length<=remaining){
          route=continuation;
          const firstTest=continuation.find(step=>alternatives.some(gate=>
            !relayControlOccupied(step.before,gate.control)&&relayControlOccupied(step.after,gate.control)));
          const plannedGate=firstTest&&alternatives.find(gate=>
            !relayControlOccupied(firstTest.before,gate.control)&&relayControlOccupied(firstTest.after,gate.control));
          if(plannedGate)h.circuitTarget=plannedGate.control;
        }
        if(execution?.signal?.aborted)return;
      }
    }
    const pending=route?.length?[]:field.experimentControls?.filter(control=>!relayControlWeighted(pose,control))??[];
    for(const control of pending){
      route=await findRelayPlan({...model,trialControl:control,trialWeightOnly:true},pose,{...search,maxNodes:2500});
      if(!route?.length&&!h.circuitTrials?.[control]&&!relayControlOccupied(pose,control))
        route=await findRelayPlan({...model,trialControl:control},pose,{...search,maxNodes:2000});
      if(execution?.signal?.aborted)return;
      if(route?.length){h.circuitTarget=control;break;}
    }
    if(field.cargoHandoff){
      route=await planCargoHandoff(model,pose,0,search);
      if(route?.length)h.relayPurpose='release_peer_by_observed_cargo_exchange';
    }
    if(!field.cargoHandoff&&!route?.length&&(!field.platforms&&!field.phaseControls||field.revisionRelay)){
      const maxNodes=field.revisionRelay?24000:field.measuredGround?6000:field.experimentControls?9000:field.settleSubjectOnControl?15000:field.plate===null?150000:75000;
      if(field.revisionRelay){
        const distanceToGoals=(state:RelayState)=>{
          const [a,b]=state.actors.map(decodeCell),[x,y]=model.goals.map(decodeCell);
          return Math.min(distance(a!,x!)+distance(b!,y!),distance(a!,y!)+distance(b!,x!));
        };
        for(const cancelAdjacentSubjects of field.subjectPatterns?.length?[false,true]:[false]){
          const searchLimit=cancelAdjacentSubjects||!field.subjectPatterns?.length?maxNodes:3500;
          let exhausted=false;
          route=await findRelayPlan({...model,cancelAdjacentSubjects},pose,{...search,
            maxNodes:searchLimit,onExhausted:()=>{exhausted=true;},
            objective:{accept:state=>model.goals.every(goal=>state.actors.includes(goal)),
              rank:state=>7*distanceToGoals(state)+12*(state.subjects?.length??0)}});
          revisionAttempts.push({maxNodes:searchLimit,cancelAdjacentSubjects,returnedMoves:route?.length??0,
            result:execution?.signal?.aborted?'interrupted':route?.length?'route_found'
              :route?'at_destinations':exhausted?'model_exhausted':'state_limit'});
          if(route?.length||execution?.signal?.aborted)break;
        }
      }else route=await findRelayPlan(field.experimentControls?{...model,guidingControls:field.experimentControls}:model,pose,
        {...search,maxNodes,...(model.jointActorsRequireSupport?{singleStep:true}:{})});
    }
    if (field.independentControls && !route?.length && !h.adjacentSubjectEffect && (pose.subjects?.length??0)>1 && remaining>2) {
      const subjectCount = pose.subjects!.length;
      const rank = (state:RelayState) => Math.min(...(state.subjects??[]).flatMap((left,i) =>
        (state.subjects??[]).slice(i+1).map(right => distance(decodeCell(left),decodeCell(right)))), 25);
      route = await findRelayPlan({...model,trialSubjectMotion:true,cancelAdjacentSubjects:true},pose,{
        ...search,maxNodes:5000,objective:{accept:state=>(state.subjects?.length??0)<subjectCount,rank}});
      if (route?.length && route.length<remaining) h.relayPurpose='test_response_when_movable_subjects_meet';
      else route=undefined;
    }
    if (field.independentControls && !route?.length && !h.transfer?.support && pose.loads.length && remaining > 2) {
      const medium = new Set(field.rayTransparent?.filter(cell => !model.floor.has(cell)) ?? []);
      const original = new Set(pose.supports);
      if (medium.size) {
        const rank = (state:RelayState) => Math.min(...state.actors.flatMap(actor => field.goals
          .map(goal => distance(decodeCell(actor),decodeCell(goal)))));
        const holderGate = model.gates.find(gate => gate.control !== undefined && !gate.closedWhenPressed
          && pose.actors.includes(gate.control) && scene.tiles.get(decodeCell(gate.cell))?.gate?.open === true);
        const heldBy = holderGate?.control === undefined ? undefined
          : {actor:pose.actors.indexOf(holderGate.control),cell:holderGate.control};
        const trialModel = {...model,water:medium,trialSupport:true};
        const options = {...search,maxNodes:4500,objective:{accept:(state:RelayState)=>state.supports.some(cell=>!original.has(cell)),rank}};
        if (heldBy) route = await findRelayPlan({...trialModel,heldBy},pose,options);
        if (!route?.length && !execution?.signal?.aborted) route = await findRelayPlan(trialModel,pose,options);
        if (route?.length && route.length < remaining) h.relayPurpose='verify_support_created_by_joint_motion';
        else route=undefined;
      }
    }
    if(execution?.signal?.aborted)return;
    if(field.measuredGround&&route?.length){
      let commands=route.length, active=h.shape!.inks.indexOf(scene.active.ink);
      for(const step of route){
        if(step.actor!==active)commands++;
        active=step.actor;
      }
      if(commands>remaining)return;
    }
    if(handoff&&route&&route.length>1&&field.platforms&&h.hydraulic?.evidence&&h.circuitTarget===undefined
      &&(h.relayPurpose==='resume_peer_after_observed_support'||h.relayPurpose==='compose_group_destination_after_access')){
      const activeActor=h.shape!.inks.indexOf(scene.active.ink);
      const world=handoffWorld({...model,activeActor},pose);
      route=commuteHandoff(world,route,80).steps;
    }
    h.relayChecked.push(fingerprint);
    if(field.revisionRelay)(h.revisionSearches??={})[fingerprint]={observation:o.observation_ref,
      actors:pose.actors.map(cell=>point(decodeCell(cell))),reflectors:pose.reflectors.map(cell=>point(decodeCell(cell))),
      goals:model.goals.map(cell=>point(decodeCell(cell))),returnedMoves:route?.length??0,
      atDestinations:model.goals.every(goal=>pose.actors.includes(goal)),attempts:revisionAttempts};
    if(!route?.length)return;
    h.relay=route;
  }
  const line=h.relay;
  const initial=line[0]!, actor=scene.actors.find(a=>a.ink===h.shape!.inks[initial.actor])!;
  const groundEvidence=field.measuredGround?line.flatMap(step=>{
    if(step.before.loads.every((cell,i)=>step.after.loads[i]===cell))return [];
    const role=h.roles[h.shape!.inks[step.actor]!];
    return [role?.verifiedPush,role?.pull].filter(ref=>ref!==undefined);
  }):[];
  if(field.cargoHandoff||h.relayPurpose==='resume_peer_after_observed_support'||h.relayPurpose==='release_peer_by_observed_cargo_exchange'){
    for(const role of Object.values(h.roles))for(const ref of [role.exchange?.cargo,role.exchange?.actor,role.exchange?.bent,role.verifiedPush])if(ref)groundEvidence.push(ref);
  }
  for(const gate of field.gates){
    const mark=h.barrierMarks?.[gate.cell];if(mark)groundEvidence.push(...mark.evidence);
    const law=h.revisionGateLaws?.[decodeCell(gate.cell)];if(law)groundEvidence.push(...law.evidence);
    const occupant=gate.control===undefined?undefined:scene.tiles.get(decodeCell(gate.control));
    const combined=occupant?.reflectorOnControl&&h.compositeReflectors?.[tileKey(occupant)];
    if(combined)groundEvidence.push(combined.evidence);
  }
  if(field.relationEvidence)groundEvidence.push(...field.relationEvidence);
  if(field.testedActorPlacement)groundEvidence.push(field.testedActorPlacement);
  if(field.measuredMobileSupport){
    for(const role of Object.values(h.mobileSupportMotion??{}))groundEvidence.push(role.reference);
  }
  if (field.independentControls||field.measuredJointMotion) {
    for (const role of Object.values(h.roles)) if (role.parallel) groundEvidence.push(role.parallel.evidence);
  }
  const evidence=groundEvidence.length?{evidence:[...new Set(groundEvidence)]}:{};
  const goal=field.testedActorPlacement?{cargoDestinations:scene.goals}:field.learnedMobility?{destinations:scene.goals}:{};
  if(scene.active.ink!==actor.ink)return {ink:actor.ink,steps:[actorSwitch(scene,h,actor)],kind:'select_actor_for_relay_plan',score:650,
    ...goal,...evidence};
  const steps:Step[]=[];
  for(const predicted of line){
    if(predicted.actor!==initial.actor||steps.length>=remaining)break;
    const from=decodeCell(predicted.before.actors[predicted.actor]!),to=decodeCell(predicted.after.actors[predicted.actor]!);
    const pressure=field.finishAtPlate&&predicted.after.actors.includes(field.plate!);
    const circuitTrial=h.circuitTarget!==undefined&&relayControlOccupied(predicted.after,h.circuitTarget)
      &&(!relayControlOccupied(predicted.before,h.circuitTarget)||predicted===line.at(-1))?h.circuitTarget:undefined;
    const gate = circuitTrial === undefined ? undefined : field.independentControls?.[circuitTrial];
    const measured = gate && circuitTrial !== undefined
      ? {control:decodeCell(circuitTrial),gate,key:JSON.stringify(['linked_trial',circuitTrial,gate]),measurePress:true as const}
      : undefined;
    const created = h.relayPurpose === 'verify_support_created_by_joint_motion'
      ? predicted.after.supports.find(cell => !predicted.before.supports.includes(cell)) : undefined;
    const subjectsMeet = h.relayPurpose === 'test_response_when_movable_subjects_meet'
      && (predicted.after.subjects?.length??0)<(predicted.before.subjects?.length??0);
    steps.push({action:command(predicted.action),from,actor:actor.ink,to,relay:predicted,
      ...(field.access?{coherences:field.access.claims[steps.length],
        applications:field.access.applications.filter(a=>a.start===field.access!.observations.length+steps.length)}:{}),...(pressure?{pressureTrial:to}:{}),
      ...(created!==undefined?{supportTrial:decodeCell(created)}:{}),
      ...(subjectsMeet?{subjectTrial:true as const}:{}),
      ...(circuitTrial!==undefined&&field.phaseControls?.includes(circuitTrial)?{hydraulicTrial:decodeCell(circuitTrial)}:{}),
      ...(circuitTrial!==undefined&&!measured?{circuitTrial}:{}),...(measured?{revisionGate:measured}:{})});
    // A freshly formed support must be recorded while still visible, before an
    // actor can cover it on the next ticket of this prefix.
    if((field.access||field.requirements)&&predicted.after.supports.length>predicted.before.supports.length)break;
    const simultaneous=jointSignal(field);
    if(simultaneous&&simultaneous.signal.sites.some(p=>predicted.before.actors.includes(p)!==predicted.after.actors.includes(p)||
      predicted.before.loads.includes(p)!==predicted.after.loads.includes(p)))break;
    const range=rangeOf(field);
    if(range&&exchangeSpan(range.actor,predicted,new Set(field.water)))break;
    const use=maintenanceOf(field)?.use;
    if(use&&((!relayControlOccupied(predicted.before,use.control)&&relayControlOccupied(predicted.after,use.control))
      ||predicted.before.actors[use.holder]===use.control&&predicted.after.loads.includes(use.control)))break;
    if(predicted.projected.length||pressure||circuitTrial!==undefined||created!==undefined||subjectsMeet)break;
  }
  const phaseEvidence=h.hydraulic?.evidence;
  if(phaseEvidence&&field.platforms){
    const planned=steps.map(step=>step.relay!);
    const qualified=qualifyHydraulicPrefix(planned,field.platforms,phaseEvidence);
    if(!qualified?.length){delete h.relay;return;}
    if(qualified!==planned)for(const step of steps)step.phaseEvidence=phaseEvidence;
  }
  return {ink:actor.ink,steps,kind:h.relayPurpose??(h.circuitTarget!==undefined?'test_linked_control_effect':field.settleSubjectOnControl?'compose_subject_with_linked_control':field.finishAtPlate?'prepare_access_to_test_linked_control'
    :field.testedActorPlacement?'bring_cargo_to_observed_destinations':field.learnedMobility?'compose_group_destination_after_access'
    :field.plate===null?'compose_reflection_and_support_access':'compose_reflection_and_linked_gate_access'),score:800,
    ...goal,...evidence};
}

function observeMirrorTraction(h:History,before:Scene,after:Scene,o:NativeObservation,action:string) {
  const remember=(ink:number,effect:string)=>{
    const role=h.roles[ink];
    if(!role)return;
    role.effects[effect]=o.observation_ref;
    if(h.transfer)h.transfer.roles[color(o,ink)]=role;
  };
  const attached=h.mirrorPull;
  if(attached){
    const prior=before.actors.find(peer=>peer.ink===attached.ink);
    const actor=after.actors.find(peer=>peer.ink===attached.ink);
    const bound=prior?.cell===attached.stance&&!!before.tiles.get(attached.reflector)?.mirror;
    const stays=!!after.tiles.get(attached.reflector)?.mirror;
    if(bound&&stays&&actor&&actor.cell!==attached.stance){
      const from=point(attached.stance),to=point(actor.cell);
      if(action===h.trigger)remember(attached.ink,'leave_reflector_in_place_by_transfer');
      else if(before.active.ink===attached.ink&&observedDirections(h,attached.ink).some(dir=>dir.action===action
        &&next(attached.stance,dir.axis)===actor.cell)
        &&(to[0]-from[0])*attached.axis[0]+(to[1]-from[1])*attached.axis[1]===0)
        remember(attached.ink,'leave_reflector_in_place_by_turning');
    }
    if(!bound||!stays||!actor||actor.cell!==attached.stance)delete h.mirrorPull;
  }
  const actor=before.active, moved=after.active;
  const direction=observedDirections(h,actor.ink).find(dir=>dir.action===action);
  if(!h.roles[actor.ink]?.pull||!direction||moved.ink!==actor.ink||moved.cell!==next(actor.cell,direction.axis))return;
  const rear=next(actor.cell,[-direction.axis[0],-direction.axis[1]]);
  if(!before.tiles.get(rear)?.mirror||after.tiles.get(rear)?.mirror||!after.tiles.get(actor.cell)?.mirror)return;
  h.mirrorPull={ink:actor.ink,reflector:actor.cell,stance:moved.cell,axis:direction.axis};
  remember(actor.ink,'move_reflector_by_withdrawal');
}

function fresh(epoch: number): History {
  return {epoch,directions:[],roles:{},selections:{},guarded:[],goals:[],plates:[],supports:{},gates:{},switches:{},relayChecked:[]};
}

function restoreRoles(h: History, shape: Shape, o: NativeObservation) {
  const commands = [...o.available_action_refs].sort().join(',');
  const motif = JSON.stringify([shape.pitch,shape.mask]);
  const previous = h.transfer;
  h.shape=shape;
  const compatible=!!previous&&previous.motif===motif&&compatibleRoles(o,previous);
  if (compatible) {
    const peers=shape.inks.map(ink=>[ink,previous.roles[color(o,ink)]] as const).filter(([,role])=>!!role);
    if(peers.length) {
      h.roles=Object.fromEntries(peers.map(([ink,role])=>[ink,structuredClone(role!)]));
      h.directions=structuredClone(previous.directions);
      if(previous.trigger&&o.available_action_refs.includes(previous.trigger))h.trigger=previous.trigger;
      if(previous.projectionColor!==undefined){
        const ink=o.palette?o.palette.indexOf(previous.projectionColor):Number(previous.projectionColor);
        if(Number.isInteger(ink)&&ink>=0)h.projectionInk=ink;
      }
    }
  }
  const roles=Object.fromEntries(shape.inks.flatMap(ink=>h.roles[ink]?[[color(o,ink),h.roles[ink]!]]:[]));
  const rememberedTrigger=h.trigger??(compatible?previous.trigger:undefined);
  h.transfer={interface:compatible?previous.interface:commands,motif,
    roles:compatible?{...previous.roles,...roles}:roles,directions:h.directions,
    ...(compatible&&previous.motionRoles?{motionRoles:previous.motionRoles}:{}),
    ...(compatible&&previous.explanations?{explanations:previous.explanations}:{}),
    ...(compatible&&previous.verifiedRoster?{verifiedRoster:previous.verifiedRoster}:{}),
    ...(compatible&&previous.loadControlContour?{loadControlContour:previous.loadControlContour}:{}),
    ...(compatible&&previous.weightedAccess?{weightedAccess:previous.weightedAccess}:{}),
    ...(rememberedTrigger?{trigger:rememberedTrigger,...(previous?.triggerEvidence?{triggerEvidence:previous.triggerEvidence}:{})}:{}),
    ...(previous?.gateReaction?{gateReaction:previous.gateReaction}:{}),...(previous?.support?{support:previous.support}:{}),
    ...(compatible&&previous.goalColor?{goalColor:previous.goalColor}:{}),
    ...(h.projectionInk!==undefined?{projectionColor:color(o,h.projectionInk)}:{})};
}
function actorChoiceFacts(o: NativeObservation, offer: Offer, step: Step, index: number, h: History, scene: Scene): ActorChoiceFacts {
  const ink = step.select ?? step.actor, role = h.roles[ink];
  const follow = offer.steps.slice(index + 1).find(candidate => candidate.select === undefined && candidate.actor === ink);
  const linked = step.relay ?? (step.select !== undefined ? h.relay?.[0] : undefined);
  const linkedIndex = linked ? h.relay?.indexOf(linked) ?? -1 : -1;
  const relayLine = h.relay?.slice(Math.max(0, linkedIndex)) ?? [];
  const plannedNext = follow ?? (linked ? { from: decodeCell(linked.before.actors[linked.actor]!),
    to: decodeCell(linked.after.actors[linked.actor]!), action: command(linked.action), actor: ink } : undefined);
  const terminal = offer.steps.at(-1)!;
  const alignment = offer.plannedAlignment ?? offer.alignment ?? offer.choiceAlignment;
  const target = offer.target ?? terminal.contact;
  const direction = observedDirections(h, ink).find(item => item.action === terminal.action.action_ref);
  const contactKinds = ['test_displacement_on_withdrawal', 'test_observed_object_interaction', 'test_reachable_object_contact',
    'test_reachable_object_composition', 'test_unmeasured_command_near_object', 'test_extended_chain_capacity',
    'contrast_capacity_at_a_row_of_objects', 'test_reachable_chain_composition'];
  let rowLength = target && scene.tiles.get(target)?.object ? 1 : 0;
  if (target && direction) {
    let cell = next(target, direction.axis);
    while (scene.tiles.get(cell)?.object && rowLength < scene.tiles.size) { rowLength++; cell = next(cell, direction.axis); }
  }
  const goals = offer.destinations ?? (actorDestinations(offer,h).length ? actorDestinations(offer,h) : scene.goals);
  const facts: ActorChoiceFacts = {
    kind: offer.kind, command: step.action.action_ref, actor: step.actor, index, planned: offer.steps.length,
    from: point(step.from), ...(step.to ? { to: point(step.to) } : {}), ...(step.select === undefined ? {} : { select: step.select }),
    ...(target ? { target: point(target) } : {}), goals: goals.map(point),
    unoccupied: scene.goals.filter(cell => !scene.actors.some(actor => actor.cell === cell)).map(point),
    actors: scene.actors.map(actor => ({ ink: actor.ink, cell: point(actor.cell) })), directions: observedDirections(h,ink),
    role: { moved: role?.moved ?? false, contact: role?.contact ?? false, capacity: role?.capacity ?? 0,
      ...(role?.verifiedPush ? { push: role.verifiedPush } : {}), ...(role?.pull ? { pull: role.pull } : {}),
      ...(role?.exchange?.cargo ?? role?.exchange?.actor ? { exchange: role?.exchange?.cargo ?? role?.exchange?.actor } : {}),
      ...(role?.jointMotion ? { joint: role.jointMotion.evidence } : {}) },
    ...(offer.choiceSelection ? { selection: offer.choiceSelection } : {}),
    ...(h.selections[ink] ? { knownSelection: h.selections[ink] } : {}), ...(offer.continuesSelection ? { continuesSelection: true } : {}),
    ...(offer.preserveDestination ? { preserved: point(offer.preserveDestination) } : {}),
    ...(offer.selectionTargets ? { selectionTargets: offer.selectionTargets.map(point) } : {}),
    ...(offer.battery ? { battery: offer.battery } : {}), ...(offer.coverageChoice ? { coverageCalibration: offer.coverageChoice } : {}),
    ...(offer.coverageSelection ? { coverageSelection: offer.coverageSelection } : {}),
    ...(offer.pressureChoice ? { pressure: offer.pressureChoice } : {}), ...(offer.hydraulicChoice ? { hydraulic: offer.hydraulicChoice } : {}),
    ...(plannedNext ? { next: { from: point(plannedNext.from), ...(plannedNext.to ? { to: point(plannedNext.to) } : {}),
      ...('contact' in plannedNext && plannedNext.contact ? { contact: point(plannedNext.contact) } : {}),
      command: plannedNext.action.action_ref, actor: plannedNext.actor } } : {}),
  };
  if (offer.calibration) facts.calibration = { mark: offer.calibration.mark, firstEligible: offer.calibration.firstEligible,
    ...(offer.calibration.reversal ? { reversal: { command: offer.calibration.reversal.command, from: point(offer.calibration.reversal.from), evidence: offer.calibration.reversal.evidence } } : {}) };
  if (target && contactKinds.includes(offer.kind)) facts.contact = { at: point(target), stance: point(terminal.from),
    rowLength: Math.max(1,rowLength), observedCapacity: role?.capacity ?? 0, unknownCommand: !direction,
    withdrawal: offer.kind === 'test_displacement_on_withdrawal',
    ...(offer.exchangeScope ? { exchangeEvidence: offer.exchangeScope } : {}),
    ...(offer.contactContrast ? { contrastEvidence: offer.contactContrast } : {}) };
  const proposal = h.proposedContact;
  if (!index && offer.kind === 'test_observed_object_interaction' && facts.contact && step.to
      && proposal?.after === o.observation_ref && proposal.actor === step.actor && proposal.from === step.from
      && proposal.command !== step.action.action_ref && proposal.target !== target)
    facts.replacedContact = { command: proposal.command, at: point(proposal.target),
      ...(proposal.tile && scene.tiles.has(proposal.target) && proposal.tile !== tileKey(scene.tiles.get(proposal.target))
        ? { previousPattern: proposal.tile, currentPattern: tileKey(scene.tiles.get(proposal.target)) } : {}),
      evidence: [proposal.before, proposal.after] };
  const interruptedRoute = h.approachChange;
  if (interruptedRoute && ink === interruptedRoute.actor && scene.active.ink === ink && !index
      && scene.active.cell === step.from && scene.tiles.has(interruptedRoute.square)) {
    const now = tileKey(scene.tiles.get(interruptedRoute.square));
    const retry = alignment && offer.kind === 'approach_a_visible_transfer_alignment'
      && interruptedRoute.start === step.from && interruptedRoute.stance === alignment.stance
      && interruptedRoute.mirror === alignment.mirror && interruptedRoute.destination === alignment.destination
      && now === interruptedRoute.expected && offer.steps.some(s => s.to === interruptedRoute.square && s.tile === now);
    const redirect = o.observation_ref === interruptedRoute.after && now === interruptedRoute.observed
      && step.to && step.to !== interruptedRoute.square && (alignment || facts.contact);
    if (retry || redirect) facts.routeChange = { retry: !!retry, at: point(interruptedRoute.square),
      expected: interruptedRoute.expected, observed: interruptedRoute.observed, current: now,
      evidence: [interruptedRoute.before, interruptedRoute.after, o.observation_ref] };
  }
  if (alignment) facts.alignment = { mirror: point(alignment.mirror), stance: point(alignment.stance), destination: point(alignment.destination),
    ...(alignment.placement ? { placement: point(alignment.placement) } : {}), ...(alignment.gain === undefined ? {} : { gain: alignment.gain }),
    ...(alignment.distanceToMarks === undefined ? {} : { distanceToMarks: alignment.distanceToMarks }),
    ...(alignment.clear ? { clear: alignment.clear.map(point) } : {}) };
  const projections = linked?.projected.map(decodeCell) ?? step.expectedActors?.map(actor => actor.to)
    ?? step.platform?.projected.map(decodeCell) ?? (offer.kind === 'verify_visible_transport_destination' && step.to ? [step.to] : []);
  if (projections.length) facts.reflection = { landings: projections.map(point), visible: projections.every(cell =>
    scene.tiles.get(cell)?.preview || scene.actors.some(actor => actor.cell === cell)),
    ...(h.trigger && h.transfer?.triggerEvidence ? { knownCommand: h.trigger, evidence: h.transfer.triggerEvidence } : {}), ...(alignment ? { mirror: point(alignment.mirror) } : {}) };
  const controlAt = step.controlContrast?.control ?? step.revisionGate?.control ?? step.testedPhaseRelease ?? step.testedPhaseControl
    ?? step.pressureTrial ?? step.hydraulicTrial ?? (step.circuitTrial === undefined ? undefined : decodeCell(step.circuitTrial))
    ?? weightControl(offer) ?? offer.controlCheck?.control ?? (offer.kind === 'measure_gate_retained_after_actor_leaves' ? h.loadHeldGate?.control : undefined)
    ?? step.loadHeldTrial?.landing ?? step.controlTransfer?.source ?? (step.clearLinkedObstruction ? step.from : undefined)
    ?? (offer.kind === 'release_tested_relay_control' ? step.from : undefined)
    ?? (offer.kind === 'test_reachable_relay_control' || offer.kind === 'test_reachable_pressure_composition'
      || offer.kind === 'test_linked_control_effect' ? target ?? (h.circuitTarget === undefined ? undefined : decodeCell(h.circuitTarget)) : undefined);
  if (controlAt) {
    const passage = controlPassage(controlAt,h);
    const sites = step.controlContrast ? [step.controlContrast.gate] : step.revisionGate ? [step.revisionGate.gate]
      : offer.controlCheck ? [offer.controlCheck.passage] : passage.sites;
    const held = h.loadHeldGate?.control === controlAt ? h.loadHeldGate : undefined;
    facts.control = { at: point(controlAt), passages: sites.map(point), evidence: passage.evidence,
      release: !!step.hydraulicRelease || !!step.testedPhaseRelease || step.from === controlAt && step.to !== undefined && step.to !== controlAt,
      matchingAppearance: !!step.controlContrast || sites.some(cell => h.gates[cell]?.accent === h.switches[controlAt]),
      heldByObject: !!weightControl(offer) || !!step.loadHeldTrial || !!held,
      independentlyRetained: !!held?.retained,
      ...(step.clearLinkedObstruction ? { obstruction: point(step.clearLinkedObstruction) } : {}) };
  }
  if (step.exchangeTrial) facts.exchangeTrial = { from: point(step.exchangeTrial.cells[0]), to: point(step.exchangeTrial.cells[1]), evidence: step.exchangeTrial.sample.evidence };
  const displacement = projectedLoadChange(step);
  const later = offer.steps.slice(index + 1).find(candidate => projectedLoadChange(candidate));
  const laterMove = later && projectedLoadChange(later);
  if (displacement || laterMove) facts.objectMove = { from: (displacement?.from ?? laterMove!.from).map(point),
    to: (displacement?.to ?? laterMove!.to).map(point), ...(step.loads?.support ? { support: point(step.loads.support) } : {}),
    ...(later ? { laterStance: point(later.from) } : {}) };
  if (offer.kind === 'compose_object_with_stationary_mark' && target && direction) {
    let end = target;
    while (scene.tiles.get(end)?.object) end = next(end,direction.axis);
    if (scene.plates.includes(end)) facts.control = { at: point(end), passages: controlPassage(end,h).sites.map(point),
      evidence: controlPassage(end,h).evidence, release: false, heldByObject: true };
  }
  if (step.coverage && h.cooperativeCoverage && h.shape) {
    const plan = step.coverage, field = h.cooperativeCoverage, cell = (site:number) => point(coverageSite(site,field,h.shape!));
    facts.coverage = { controls: field.controls.map(cell), gate: cell(field.gate), purpose: plan.purpose,
      ...(plan.coverage ? { openBefore: plan.coverage.openBefore, openAfter: plan.coverage.openAfter } : {}),
      changedPieces: plan.expected.pieces.filter(site => !plan.from.pieces.includes(site)).map(cell) };
  }
  if (linked) {
    const field = h.relayField;
    const held = field?.platforms?.find(mark => !linked.before.supports.includes(mark.cell)
      && relayPlatformAvailable(mark,linked.before) && relayControlOccupied(linked.before,mark.control));
    const future = relayLine.find(candidate => candidate.projected.length || candidate.before.loads.some(cell => !candidate.after.loads.includes(cell))
      || candidate.after.supports.some(cell => !candidate.before.supports.includes(cell)));
    const futureKind = future?.projected.length ? 'transfer' : future?.after.supports.some(cell => !future.before.supports.includes(cell)) ? 'support' : 'contact';
    const endpoints = relayLine.at(-1)?.after.actors ?? linked.after.actors;
    const actorLanding = linked.after.actors[linked.actor]!;
    // The command recipient can stay still while a different piece is reflected.
    // Bind both poses by the model's actor order, never by screen order.
    const inks = h.shape?.inks;
    // With observed traction, the object left behind the mover can occupy
    // its previous square. Follow that mover up to the next handoff, even
    // when the partner has the controls now. Otherwise track both poses.
    const tractionLeg = linkedIndex >= 0 && field && inks?.[linked.actor] === ink && relayLine[0] === linked
      && scene.actors.some(actor => h.roles[actor.ink]?.pull);
    if (!tractionLeg && inks && (step.relay || offer.kind === 'select_actor_for_relay_plan') &&
      inks[linked.actor] === ink && linked.before.actors.length === inks.length && linked.after.actors.length === inks.length) {
      const motions = (part: RelayStep) => inks.map((color, i) => ({ ink: color,
        from: point(decodeCell(part.before.actors[i]!)), to: point(decodeCell(part.after.actors[i]!)) }));
      const transfer = future?.projected.length && future.before.actors.length === inks.length && future.after.actors.length === inks.length
        ? { command: future.action, pieces: motions(future).filter(item =>
          future.projected.includes(encode(key(item.to))) && key(item.to) !== key(item.from)) } : undefined;
      const handoff = relayLine.findIndex(part => part.actor !== linked.actor);
      const endpoint = relayLine.at(-1)?.after.actors[linked.actor];
      const goal = endpoint !== undefined && actorDestinations(offer, h).includes(decodeCell(endpoint));
      const moves = relayLine.slice(1).filter(part => part.before.actors[linked.actor] !== part.after.actors[linked.actor]).length;
      const subsequent = relayLine[1];
      const nextHolder = handoff === 1 && held && subsequent && subsequent.before.actors[subsequent.actor] === held.control
        ? inks[subsequent.actor] : undefined;
      // The first change in the group can move a load or the partner.
      // Look past it for the projected transfer of this particular body.
      const later = linkedIndex >= 0 && goal && moves && step.select === undefined && !held
        && (offer.kind === 'compose_group_destination_after_access' || offer.kind === 'compose_reflection_and_linked_gate_access')
        && (!transfer?.pieces.length || offer.kind === 'compose_reflection_and_linked_gate_access')
        ? relayLine.find((part, i) => i > 0 && part.projected.length
          && part.before.actors[linked.actor] !== part.after.actors[linked.actor]
          && part.projected.includes(part.after.actors[linked.actor]!)) : undefined;
      const laterTransfer = later && later.action === h.trigger && h.transfer?.triggerEvidence && h.transfer.trigger === later.action
        && later.before.actors.length === inks.length && later.after.actors.length === inks.length
        ? { command: later.action, offset: relayLine.indexOf(later), evidence: h.transfer.triggerEvidence,
          piece: motions(later)[linked.actor]! } : undefined;
      facts.relayStep = {
        pieces: motions(linked),
        ...(linkedIndex >= 0 && goal && endpoint !== undefined && moves ? { remaining: { moves, goal: point(decodeCell(endpoint)) } } : {}),
        ...(linkedIndex >= 0 && nextHolder !== undefined ? { nextHolder } : {}),
        ...(transfer?.pieces.length ? { transfer } : {}),
        ...(laterTransfer ? { laterTransfer } : {}),
        ...(step.select !== undefined && handoff > 0 ? { turnLength: handoff } : {}),
      };
    }
    const goals = actorDestinations(offer,h);
    const goal = endpoints.find(cell => goals.includes(decodeCell(cell)));
    // Bind the next effect to its actual mover. The shared suffix may
    // contain a different piece's transfer after this piece stops.
    if (tractionLeg) {
      const turn = relayLine.findIndex(s=>s.actor!==linked.actor);
      const leg = turn < 0 ? relayLine : relayLine.slice(0,turn);
      const end = leg.at(-1)!.after.actors[linked.actor]!;
      const event = future && leg.includes(future) ? future : undefined;
      const route = event?.projected.length ? reflectedRoute(field,event,event.before.actors[event.actor]!,event.after.actors[event.actor]!) : undefined;
      const assigned = endpoints[linked.actor];
      facts.routeLeg = {actor:ink,from:point(decodeCell(linked.before.actors[linked.actor]!)),
        end:point(decodeCell(end)),moves:leg.length,
        ...(assigned!==undefined && goals.includes(decodeCell(assigned)) ? {assigned:point(decodeCell(assigned))} : {}),
        ...(event ? {event:true} : {}), ...(route ? {mirror:point(decodeCell(route.center))} : {}),
        gates:field.gates.flatMap(g=>{
          const closed=relayGateClosed(g,linked.before,field.plate), later=relayGateClosed(g,linked.after,field.plate);
          return closed===later ? [] : [{cell:point(decodeCell(g.cell)),open:!later}];
        })};
    }
    const passage = field?.gates.find(gate => gate.cell === actorLanding && !relayGateClosed(gate,linked.before,field.plate));
    facts.relay = { goals: goals.map(point), remaining: relayLine.length,
      addedSupports: linked.after.supports.filter(cell => !linked.before.supports.includes(cell)).map(cell => point(decodeCell(cell))),
      movedLoads: linked.after.loads.filter(cell => !linked.before.loads.includes(cell)).map(cell => point(decodeCell(cell))),
      finalActors: endpoints.map(cell => point(decodeCell(cell))),
      ...(held ? { held: { control: point(decodeCell(held.control)), before: relayControlOccupied(linked.before,held.control), after: relayControlOccupied(linked.after,held.control) } } : {}),
      ...(passage ? { passage: point(decodeCell(passage.cell)) } : {}),
      ...(future ? { future: { kind: futureKind, at: point(decodeCell(futureKind === 'support'
        ? future.after.supports.find(cell => !future.before.supports.includes(cell))! : future.before.actors[future.actor]!)),
        target: point(decodeCell(future.after.actors[future.actor]!)), remaining: relayLine.indexOf(future), command: future.action,
        ...(futureKind==='transfer'&&h.transfer?.triggerEvidence?{evidence:h.transfer.triggerEvidence}:{}),
        objectFrom: future.before.loads.filter(cell=>!future.after.loads.includes(cell)).map(cell=>point(decodeCell(cell))),
        objectTo: future.after.loads.filter(cell=>!future.before.loads.includes(cell)).map(cell=>point(decodeCell(cell))) } }
        : goal === undefined ? {} : { future: { kind: 'destination', at: point(decodeCell(goal)), remaining: relayLine.length } }),
      ...(h.transfer?.support ? { supportKnown: h.transfer.support.evidence } : {}), ...(field?.observedLoadSupport ? { observedSupport: true } : {}),
      ...(linked.before.loads.includes(actorLanding) && linked.after.loads.includes(linked.before.actors[linked.actor]!) ? { swap: 'object' }
        : linked.before.actors.some((cell,i) => i!==linked.actor && cell===actorLanding && linked.after.actors[i]===linked.before.actors[linked.actor]) ? { swap:'actor' } : {}),
    };
  }
  if (!facts.relay && step.platform && h.platformField) {
    const planned = step.platform, field = h.platformField;
    const line = h.platformPlan?.slice(Math.max(0,h.platformPlan.indexOf(planned))) ?? [];
    const held = field.platforms.find(mark => mark.activeWhenPressed && platformAvailable(mark,planned.before));
    const future = line.find(candidate => candidate.projected.length || candidate.before.loads.some(cell => !candidate.after.loads.includes(cell)));
    const cell = (value:number) => point(decodeCell(value));
    // Single-piece platform routes also carry a step-local pose. The roster in
    // the initial proposal cannot supply the origin of a later prefix edge.
    if (planned.after.actor === field.goal && planned.before.actor !== planned.after.actor)
      facts.relayStep = { pieces: [{ ink: step.actor, from: cell(planned.before.actor), to: cell(planned.after.actor) }] };
    else if (held && offer.kind === 'compose_reflection_and_conditional_platform_access'
        && planned.before.actor !== planned.after.actor && line.at(-1)?.after.actor === field.goal) {
      const moves = line.slice(1).filter(part => part.before.actor !== part.after.actor).length;
      if (moves) facts.relayStep = {
        pieces: [{ ink: step.actor, from: cell(planned.before.actor), to: cell(planned.after.actor) }],
        remaining: { moves, goal: cell(field.goal) },
      };
    }
    facts.relay = { goals: [cell(field.goal)], remaining: line.length, addedSupports: [],
      movedLoads: planned.after.loads.filter(value => !planned.before.loads.includes(value)).map(cell),
      finalActors: [cell(line.at(-1)?.after.actor ?? planned.after.actor)],
      ...(held ? { held: { control: cell(held.control), before: platformAvailable(held,planned.before), after: platformAvailable(held,planned.after) } } : {}),
      future: future ? { kind: future.projected.length ? 'transfer' : 'contact', at: cell(future.before.actor), target: cell(future.after.actor), remaining: line.indexOf(future),
        command: future.action, ...(future.projected.length&&h.transfer?.triggerEvidence?{evidence:h.transfer.triggerEvidence}:{}),
        objectFrom: future.before.loads.filter(value=>!future.after.loads.includes(value)).map(cell),
        objectTo: future.after.loads.filter(value=>!future.before.loads.includes(value)).map(cell) }
        : { kind: 'destination', at: cell(field.goal), remaining: line.length } };
  }
  if (!facts.relay && step.transport && h.transport) {
    const planned = step.transport, memory = h.transport;
    const line = memory.plan?.slice(Math.max(0,memory.plan.indexOf(planned))) ?? [];
    const cell = (value:number) => point(transportCell(memory.grid,value));
    const future = line.find(candidate => candidate.state.pieces.some(value => !candidate.after.pieces.includes(value))
      || candidate.after.supports.some(value => !candidate.state.supports.includes(value)));
    facts.relay = { goals: facts.goals, remaining: line.length,
      addedSupports: planned.after.supports.filter(value => !planned.state.supports.includes(value)).map(cell),
      movedLoads: planned.after.pieces.filter(value => !planned.state.pieces.includes(value)).map(cell),
      finalActors: (line.at(-1)?.after.subjects ?? planned.after.subjects).map(cell),
      ...(memory.supportRef ? { supportKnown: memory.supportRef } : {}),
      ...(future ? { future: { kind: future.after.supports.some(value => !future.state.supports.includes(value)) ? 'support' : 'contact',
        at: cell(future.after.supports.find(value => !future.state.supports.includes(value)) ?? future.state.subjects[future.state.active]),
        target: cell(future.after.subjects[future.after.active]), remaining: line.indexOf(future),
        objectFrom: future.state.pieces.filter(value=>!future.after.pieces.includes(value)).map(cell),
        objectTo: future.after.pieces.filter(value=>!future.state.pieces.includes(value)).map(cell) } } : {}),
    };
  }
  if (offer.supportRoute) {
    const newSupport = step.transport?.after.supports.find(site => !step.transport!.state.supports.includes(site));
    facts.supportRoute = { ...offer.supportRoute,
      ...(newSupport !== undefined && h.transport ? { newSupport: point(transportCell(h.transport.grid,newSupport)) } : {}) };
  }
  if (step.detachedQuestion) facts.detached = { target: point(step.detachedQuestion.target), required: point(step.detachedQuestion.required),
    payload: !!step.detachedQuestion.payload, finish: !!step.detachedQuestion.finish, arrives: step.detachedQuestion.arrives,
    known: !!h.detachedControlOutput?.release };
  else if (offer.detachedChoice) facts.detached = offer.detachedChoice;
  else if (step.detachedPayloadSelect && h.detachedControlOutput) facts.detached = { target: point(step.detachedPayloadSelect.site.cell), required: point(h.detachedControlOutput.required), payload: true, finish: false, arrives: false, known: true };
  else if (step.detachedFinishSelection && h.detachedControlOutput?.finished?.receiver) facts.detached = { target: point(h.detachedControlOutput.finished.receiver),
    required: point(h.detachedControlOutput.required), payload: false, finish: true, arrives: false, known: true };
  if (offer.experiment) {
    const goal = offer.experiment.goal, instruction = experimentInstruction(offer.experiment,step.experimentStep);
    facts.experiment = { goal: goal.kind, terminal: instruction.terminal, effect: instruction.effect,
      ...(goal.kind === 'gain_access' ? { destination: point(decodeCell(goal.expected)), ...(goal.passage === undefined ? {} : { passage: point(decodeCell(goal.passage)) }), holder: goal.holder } : {}),
      ...(goal.kind === 'separate_from_loss_risk' ? { before: goal.before, expected: goal.expected } : {}),
      ...(h.riskExperiment?.evidence ? { lossEvidence: h.riskExperiment.evidence } : {}),
      ...(h.riskExperiment?.link?.evidence ? { knownAccess: h.riskExperiment.link.evidence } : {}) };
  }
  const interrupted = offer.resumedApproach ?? offer.alternativeTo;
  if (!index && interrupted) facts.revision = { kind: offer.resumedApproach ? 'changed_appearance' : 'different_approach',
    at: point(interrupted.landing), evidence: [interrupted.evidence], remaining: interrupted.remaining };
  else if (!index && Object.values(h.relayRefutations ?? {}).includes(o.observation_ref)) facts.revision = {
    kind: h.relayPreviewRevision === o.observation_ref ? h.nearestRelayReflection === o.observation_ref ? 'nearer_preview' : 'different_preview' : 'refuted_effect', evidence: [o.observation_ref] };
  if (!index && h.relayDestinationDeficit?.observation === o.observation_ref) facts.deficit = { actors: h.relayDestinationDeficit.actors,
    goals: h.relayDestinationDeficit.goals.map(cell => point(decodeCell(cell))) };
  if (!index && offer.unsupportedProjection) facts.unsupported = { at: point(offer.unsupportedProjection.cell), medium: offer.unsupportedProjection.medium, command: offer.unsupportedProjection.command };
  return facts;
}

/** Retain the very targets compared by after(), before any command is issued.
 * Unknown trials have their own return contract and do not inherit a route forecast. */
function actorRouteForecast(step: Step, h: History): ActorRouteForecast | undefined {
  if (step.subjectTrial || step.supportTrial || step.experimentStep || step.coverage || step.detachedQuestion
    || step.pressureTrial || step.circuitTrial !== undefined || step.controlTransfer || step.exchangeTrial) return;
  const selection = step.select === undefined ? {} : { selection: { from: step.actor, to: step.select } };
  if (step.transport && h.transport) {
    const plan = step.transport, memory = h.transport;
    const cell = (value: number) => point(transportCell(memory.grid, value));
    return { kind: 'pose', guard: 'transport_pose', ...selection,
      actors: memory.inks.map((ink, index) => ({ ink, from: cell(plan.state.subjects[index]!), to: cell(plan.after.subjects[index]!) })),
      groups: [
        { kind: 'load', before: plan.state.pieces.map(cell), after: plan.after.pieces.map(cell) },
        { kind: 'support', before: plan.state.supports.map(cell), after: plan.after.supports.map(cell) },
      ], fields: [] };
  }
  if (step.select !== undefined) return { kind: 'selection', guard: 'selected_actor', selection: { from: step.actor, to: step.select } };
  const cell = (value: number) => point(decodeCell(value));
  if (step.relay && h.shape && h.relayField) {
    const plan = step.relay, field = h.relayField;
    if (h.shape.inks.length !== plan.before.actors.length || plan.before.actors.length !== plan.after.actors.length) return;
    return { kind: 'pose', guard: 'relay_pose',
      actors: h.shape.inks.map((ink, index) => ({ ink, from: cell(plan.before.actors[index]!), to: cell(plan.after.actors[index]!) })),
      groups: [
        { kind: 'load', before: plan.before.loads.map(cell), after: plan.after.loads.map(cell) },
        { kind: 'reflector', before: plan.before.reflectors.map(cell), after: plan.after.reflectors.map(cell) },
        { kind: 'support', before: plan.before.supports.map(cell), after: plan.after.supports.map(cell) },
        { kind: 'subject', before: (plan.before.subjects ?? []).map(cell), after: (plan.after.subjects ?? []).map(cell) },
      ], fields: [
        ...field.gates.map(gate => {
          const control = gate.control ?? field.plate;
          return { kind: 'passage' as const, at: cell(gate.cell), before: !relayGateClosed(gate, plan.before, field.plate), after: !relayGateClosed(gate, plan.after, field.plate),
            ...(control === null ? {} : { control: cell(control), heldBefore: relayControlOccupied(plan.before, control), heldAfter: relayControlOccupied(plan.after, control) }) };
        }),
        ...(field.platforms ?? []).filter(mark => !plan.after.supports.includes(mark.cell)).map(mark => ({ kind: 'platform' as const,
          at: cell(mark.cell), before: relayPlatformAvailable(mark, plan.before), after: relayPlatformAvailable(mark, plan.after),
          control: cell(mark.control), heldBefore: relayControlOccupied(plan.before, mark.control), heldAfter: relayControlOccupied(plan.after, mark.control) })),
      ] };
  }
  if (step.platform && h.platformField) {
    const plan = step.platform, field = h.platformField;
    return { kind: 'pose', guard: 'platform_pose', actors: [{ ink: step.actor, from: cell(plan.before.actor), to: cell(plan.after.actor) }],
      groups: [
        { kind: 'load', before: plan.before.loads.map(cell), after: plan.after.loads.map(cell) },
        { kind: 'reflector', before: plan.before.reflectors.map(cell), after: plan.after.reflectors.map(cell) },
      ], fields: field.platforms.map(mark => ({ kind: 'platform' as const, at: cell(mark.cell),
        before: platformAvailable(mark, plan.before), after: platformAvailable(mark, plan.after), control: cell(mark.control) })) };
  }
}

function proposed(o: NativeObservation, offer: Offer, steps: (Step & { point_binding?: unknown })[], evidence:string[], h: History, scene: Scene, link=false) {
  const strategy=offer.testsAccessTo?'test_effect_to_open_observed_access':offer.kind;
  const actions=steps.map(step=>step.action), reason=offer.experiment ? describeRiskExperiment(offer, steps[0]!, h).purpose : offer.phaseContrast
    ? 'compare the same command at two distances to test local and distant effects, then verify what releasing the control restores'
    : offer.battery ? [offer.battery.prediction, offer.battery.recovery].join(' / ').replaceAll('_',' ')
    : strategy.replaceAll('_',' ');
  const objectTest=offer.kind==='test_observed_object_interaction'&&offer.target!==undefined;
  const goal={kind:strategy,scope:o.observation_ref.split(':revision:',1)[0]!,
    subjects:offer.cargoDestinations?.map(cell=>'cargo_destination@'+cell)??(offer.testsAccessTo?[String(offer.ink),...new Set(offer.testsAccessTo.map(test=>'destination@'+test.goal))]
      :offer.destinations?.map(cell=>'destination@'+cell)??(objectTest?[String(offer.ink),'object@'+offer.target]:[String(offer.ink)])),
    parentObjective:'G_official_completion',satisfactionContract:offer.cargoDestinations?'observe_cargo_at_destinations_and_check_official_outcome':offer.testsAccessTo
      ?'execute_the_contact_and_measure_the_previously_blocked_route':offer.destinations
      ?'observe_all_matching_destinations_occupied_together_and_check_official_outcome'
      :objectTest?'execute_contact_with_the_observed_instance_and_measure_its_return':'observe_the_predicted_actor_or_interaction'};
  const needId=sicNeedId(goal);
  const id='actor-composition:'+needId;
  const explainedSteps = steps.map((step, index) => {
    const survey=h.controlSurvey;
    const surveyedPassage=survey?.press?.passage;
    const explanation = offer.experiment ? describeRiskExperiment(offer, step, h) : step.surveyStep==='release'&&survey&&surveyedPassage ? {
      why:`Occupying ${boardSquare(survey.control)} changed a foothold and the distant object. Step off the mark to check which of those changes persists.`,
      expected:`Compare the foothold and the object at ${boardSquare(surveyedPassage)} before and after leaving the mark.`,
    } : offer.kind==='test_traversal_of_the_released_passage'&&surveyedPassage ? {
      why:`Releasing the mark left the foothold in place and showed an opening at ${boardSquare(surveyedPassage)}. Follow the route to test access through that square.`,
      expected:step.to?`Check that the piece reaches ${boardSquare(step.to)} while the mark stays unoccupied.`:undefined,
    } : survey&&step.circuitTrial===encode(survey.control) ? {
      why:`The mark at ${boardSquare(survey.control)} shares its outline with a known control. Occupy it to test for an effect on the crossing.`,
      expected:'Compare nearby surfaces and movable objects before and after occupying the mark.',
    } : describeActorStep(o, offer, step, index, h);
    const plannedTest = plannedActorTest(offer, index);
    const continued = offer.continuesSelection && explanation?.why
      ? `The click confirmed which piece receives the controls. Continue the intended test with that piece. ${explanation.why}` : explanation?.why;
    const refutedHere = index === 0 && continued && Object.values(h.relayRefutations ?? {}).includes(o.observation_ref);
    const revised = refutedHere ? h.relayPreviewRevision===o.observation_ref
      ? `${h.nearestRelayReflection===o.observation_ref ? 'The visible outline supports only the nearer landing. SIC replans with that restriction.'
        : 'The visible outline differs from the planned landing. SIC excludes that forecast and replans.'} ${continued}`
      : `SIC excludes the effect contradicted by the last return and replans from this board. ${continued}` : continued;
    const deficit = index === 0 && h.relayDestinationDeficit?.observation === o.observation_ref ? h.relayDestinationDeficit : undefined;
    const topology = deficit
      ? `With the currently modeled crossings, ${deficit.actors === 0 ? 'no tracked piece can reach' : `only ${deficit.actors} ${deficit.actors === 1 ? 'tracked piece can reach' : 'tracked pieces can reach'}`} the region with ${deficit.goals.length === 1 ? 'the marked site' : 'the marked sites'} at ${deficit.goals.map(cell => boardSquare(decodeCell(cell))).join(' and ')}.`
      : '';
    const deferred = index === 0 ? offer.unsupportedProjection : undefined;
    const deferredWhy = deferred
      ? `SIC postpones ${observedCommandLabel(deferred.command) ?? deferred.command}. Its outline points to ${boardSquare(deferred.cell)} on the ${colorName(deferred.medium, o.palette ?? [])} surface, where no known foothold is visible.`
      : '';
    const why = [topology, deferredWhy, revised].filter(Boolean).join(' ');
    const facts = actorChoiceFacts(o,offer,step,index,h,scene);
    const references = [...new Set([...evidence, ...(facts.control?.evidence ?? []), ...(facts.revision?.evidence ?? []),
      ...(facts.exchangeTrial ? [facts.exchangeTrial.evidence] : []), ...(facts.replacedContact?.evidence ?? []), ...(facts.routeChange?.evidence ?? []), ...(facts.battery?.evidence ?? []),
      ...(facts.relay?.future?.evidence ? [facts.relay.future.evidence] : []),
      ...(facts.relayStep?.laterTransfer ? [facts.relayStep.laterTransfer.evidence] : []),
      ...(facts.pressure?.evidence ?? []), ...(facts.hydraulic?.supportEvidence ? [facts.hydraulic.supportEvidence] : []),
      ...(facts.hydraulic?.responseEvidence ? [facts.hydraulic.responseEvidence] : []),
      ...(facts.reflection?.evidence ? [facts.reflection.evidence] : [])])];
    const baseChoice = withActorRouteExpectation(actorChoiceRationale(facts,references),actorRouteForecast(step,h));
    // A joint pose already carries the checks for its own command.
    let choice = facts.relay && !facts.routeLeg ? baseChoice : withImmediateActorObligations(baseChoice);
    if (baseChoice && (baseChoice.criterion === 'actors.prepare_transfer_alignment' ||
        baseChoice.criterion === 'actors.test_reachable_object_response')) {
      const future = [];
      let origin = step.to;
      for (const next of offer.steps.slice(index+1)) {
        const cell = next.to ?? next.contact;
        if (!origin || next.from !== origin || next.actor !== step.actor || !cell || !next.tile || next.select !== undefined) break;
        future.push({at:point(cell), tile:next.tile, command:next.action.action_ref, contact:!next.to});
        origin = next.to;
      }
      choice = withRoutePremise(choice ?? baseChoice,h.shape,future);
    }
    return { ...step, expected_after: step.to ? point(step.to) : null,
      resolutionExplanation: explanation || plannedTest || why || choice ? { ...explanation, ...(why ? { why } : {}), ...(plannedTest ? { plannedTest } : {}), ...(choice ? { choice } : {}) } : null };
  });
  const attribution=link?relayPhases(h.relayField,observedActorCompositionId,o.observation_ref,steps):clearancePhases(observedActorCompositionId,o.observation_ref,actions,steps.map(s=>s.handle),h.handles?.linked);
  return {status:'proposed',kind:observedActorCompositionId,actions,steps:explainedSteps,offer,
    ...(attribution?{phasePlan:attribution}:{}),
    binding:{observation_ref:o.observation_ref,level_epoch:o.level_epoch},routeStartFrame:o.frame_hash,
    question:{reason,hypothesis_refs:evidence},route_refs:evidence,
    compositions:[{id,observed:false,open_question:reason,relations:['contributes_to:G_official_completion']}],
    sicSituationCard:{mode:offer.kind.startsWith('bring_')?'solving':'exploration',strategy,need:reason,situation:reason,evidence},
    sicLocalDecision:{strategy,objective:{id,label:reason,parent:'G_official_completion'},need:{...goal,id:needId,status:'assigned',evidence}},
    bundle_template:{operation_key:'OP18',composition_ref:id,objective_ref:'G_official_completion',purpose:reason,
      preconditions:{},preserve_refs:[],evidence,actions,outcome_guard:{path:['value'],contains:id}}};
}
type RemoteExchange = { action: string; offsets: readonly [Point, Point]; patterns: readonly [string, string]; evidence: string };

function appearance(observation: NativeObservation, ink: number): string {
  const name = observation.palette && colorName(ink, observation.palette);
  return name && !name.startsWith('color ') ? name + ' piece' : 'selected piece';
}

function describeCalibrationReturn(observation: NativeObservation, before: Actor, after: Actor): string {
  if (after.ink !== before.ink) return `The selection transferred to the piece at ${boardSquare(after.cell)}.`;
  const piece = appearance(observation, before.ink);
  if (after.cell !== before.cell) return `The ${piece} moved from ${boardSquare(before.cell)} to ${boardSquare(after.cell)}.`;
  const position = `The ${piece} stayed at ${boardSquare(after.cell)}.`;
  if (before.marker !== after.marker) return `${position} Its selection mark changed.`;
  return `${position} Its selection mark also stayed the same. The trial gives SIC no movement direction for this command.`;
}

type AccessPlan = { readonly source: NativeBox; readonly footing: NativeBox; readonly landing: NativeBox; readonly evidence: string;
  readonly region: string; readonly remaining: number; readonly committing: boolean; readonly crossing?: true; readonly completes: boolean };

type AccessControlTrial = { control: Cell; accent: number; medium: number; panels: readonly { cell: Cell; frame: number }[] };

type ControlSurvey = { control: Cell; accent: number; ref: string;
  press?: { support: Cell; passage: Cell; closed: string; evidence: string };
  opening?: { glyph: string; evidence: string }; crossing?: string };

type ExchangeTrial = { cells: ExchangePair; glyphs: readonly [string, string]; sample: RemoteExchange };

type ExchangePair = readonly [Cell, Cell];

type InterruptedApproach = { approach: Approach; ink: number; remaining: number; landing: Cell; evidence: string };

type Approach = { kind: 'contact' | 'alignment'; binding: string };

type FailedApproach = { prefix: string[]; interruption: InterruptedApproach };

type ControlContrast = { control: Cell; gate: Cell };

type TransferAlignment = { mirror: Cell; stance: Cell; destination: Cell; placement?: Cell; gain?: number;
  distanceToMarks?: number; clear?: readonly Cell[] };

function boardSquare(cell: Cell) {
  const [x, y] = point(cell);
  return `row ${y + 1}, column ${x + 1}`;
}

function actorDestinations(offer: Offer, history: History): readonly Cell[] {
  return offer.destinations ?? history.relayField?.goals.map(decodeCell)
    ?? (history.platformField ? [decodeCell(history.platformField.goal)] : []);
}

function actorCellBounds({ phase: [x, y], pitch }: Shape, cell: Cell): NativeBox {
  const [column, row] = point(cell), left = x + column * pitch, top = y + row * pitch;
  return [left, top, left + pitch - 1, top + pitch - 1];
}

function describeBatteryStep(trial: BatteryDecision, step: Step, actor: string) {
  const untried = trial.alternatives === 1 ? 'One input still awaits a test'
    : `${trial.alternatives} inputs still await tests`;
  if (trial.phase === 'return') {
    const known = trial.recovery === 'witnessed_return_path';
    const commands = trial.returnCommands ?? 1;
    return {
      purpose: 'Restore the starting arrangement for a fair comparison',
      why: `${untried} from the original arrangement. ${known
        ? `An observed route returns there in ${commands} ${commands === 1 ? 'command' : 'commands'}.`
        : 'SIC tests the control that may reverse the last change.'}`,
      expected: trial.expectedAfter === trial.anchor ? 'Check that the board and available commands match the original arrangement.'
        : known ? 'Check that this step reaches the next observed arrangement on the way back.'
          : 'Check whether this command reverses the recent change.',
      evidence: trial.evidence,
      ...(known && trial.evidence[0] ? { primaryEvidence: trial.evidence[0] } : {}),
    };
  }
  if (trial.comparison) {
    const change = trial.comparison.condition === 'selected_actor' ? 'the selected piece' : 'the selected piece’s position';
    return { purpose: 'Compare the same command in two arrangements', mode: 'measurement',
      why: `SIC measured this command before changing ${change}. Repeating it here tests whether the effect depends on that change.`,
      expected: 'Compare the movement and changes away from the controlled piece with the earlier return.',
      primaryEvidence: trial.comparison.evidence, evidence: trial.evidence };
  }
  const control = step.testedPhaseControl, contact = step.contact;
  const recovery = trial.recovery === 'witnessed_return_from_predicted_outcome'
    ? ' SIC has an observed route back if the board reaches the predicted arrangement.'
    : trial.inverse ? ' SIC can test an inverse command before trying another input from this arrangement.' : '';
  const counter = trial.alternatives > 0 ? ` ${untried} from here.` : '';
  const test = step.select !== undefined ? {
    purpose: 'Test which changes follow a selection',
    why: `Select the ${actor} to see whether changing control also affects the board.`,
    expected: 'Check whether only the selection mark changes or if any other visible element also changes.',
  } : control !== undefined ? {
    purpose: 'Test whether the marked control changes a distant element',
    why: `The selected piece can reach the mark at ${boardSquare(control)}. Test it and compare the rest of the board.`,
    expected: 'Check for an effect at the control and for a change away from it.',
  } : contact !== undefined ? {
    purpose: 'Test the response at the neighboring site',
    why: `This command can bring the selected piece into contact with ${boardSquare(contact)}.`,
    expected: 'Compare the element at that site and the controlled piece before and after the input.',
  } : {
    purpose: 'Measure what the candidate command affects',
    why: 'This command gives SIC a comparison from the current arrangement.',
    expected: 'Compare the selected piece and the other tracked elements. Check whether any of them move or change appearance.',
  };
  return { ...test, why: test.why + recovery + counter, mode: 'measurement', evidence: trial.evidence };
}

function projectedLoadChange(step: Step) {
  if (step.reflectorMove) return { from: [step.reflectorMove.from], to: [step.reflectorMove.to] };
  if (step.cargoReceipt) return { from: [step.cargoReceipt.from], to: [step.cargoReceipt.to] };
  if (!step.loads) return undefined;
  const { from, to, support } = step.loads;
  const released = from.filter(cell => !to.includes(cell));
  const occupied = to.filter(cell => !from.includes(cell));
  if (support) occupied.push(support);
  return released.length || occupied.length ? { from: released, to: occupied } : undefined;
}

const weightControl = (offer: Offer) => offer.kind === 'place_weight_for_shared_gate' || offer.kind === 'hold_relay_gate_with_observed_load'
  ? offer.target : undefined;

function controlPassage(control: Cell, h: History) {
  const held = h.loadHeldGate;
  if (held?.control === control) return { sites: [held.site], evidence: held.evidence };
  const effects = Object.entries(h.revisionGateLaws ?? {}).filter(([, law]) =>
    law.control === control && !law.closedWhenPressed && !law.provisional);
  if (effects.length) return { sites: effects.map(([site]) => site as Cell), evidence: effects.flatMap(([, law]) => law.evidence) };
  const accent = h.switches[control];
  return { sites: Object.entries(h.gates).filter(([, gate]) => gate.accent === accent).map(([site]) => site as Cell), evidence: [] };
}

function objectRouteExplanation(offer: Offer, step: Step, index: number, actor: string, h: History) {
  const projected = projectedLoadChange(step);
  const control = weightControl(offer);
  const passage = control ? controlPassage(control, h) : undefined;
  const later = projected ? undefined : offer.steps.slice(index + 1).find(candidate => projectedLoadChange(candidate));
  const contact = later && projectedLoadChange(later);
  const positions = (cells: readonly Cell[]) => cells.slice(0, 3).map(boardSquare).join(' and ');
  const source = projected?.from[0] ?? contact?.from[0];
  const destination = projected?.to[0] ?? contact?.to[0];
  const focus = h.shape && (source || control) ? [
    actorCellFocus(h.shape, step.from, 'Controlled piece'),
    ...(source ? [actorCellFocus(h.shape, source, 'Object before the projected move')] : []),
    ...(destination ? [actorCellFocus(h.shape, destination, 'Projected object position')] : []),
    ...(control && control !== destination ? [actorCellFocus(h.shape, control, 'Control the plan aims to hold')] : []),
  ] : undefined;
  const visual = focus?.length ? { boardFocus: focus, retainDecisionBoard: true } : {};
  const controlledPassage = passage?.sites.length === 1 ? `the passage at ${boardSquare(passage.sites[0]!)}` : 'the passage';
  const target = offer.target && boardSquare(offer.target);
  const objective = control ? (passage?.evidence.length
    ? ` The earlier test links this control at ${boardSquare(control)} to ${controlledPassage}. The plan uses an object to hold the control while the pieces move elsewhere.`
    : ` The plan puts an object on the control at ${boardSquare(control)} to test whether that can make ${controlledPassage} available.`)
    : !target ? ''
      : offer.kind === 'test_independent_pressure_before_transport'
        ? ` This prepares a test at the unoccupied control at ${target} to see which route it affects.`
        : offer.kind === 'prepare_actor_and_load_path_to_linked_control'
          ? ` The plan prepares the piece to stand at ${target}, the position projected for the transfer.`
          : offer.kind === 'align_reflector_with_occupied_control'
            ? ` The diagonal piece is being aligned for a transfer from the occupied control at ${target}.` : '';
  const landing = step.to && boardSquare(step.to);
  const actorCheck = landing ? `Check that the ${actor} reaches ${landing}.` : `Check the ${actor}’s position.`;
  const evidence = passage?.evidence;
  const cite = evidence?.length ? { evidence, primaryEvidence: evidence.at(-1) } : {};
  if (projected) {
    const { from, to } = projected;
    const single = from.length === 1 && to.length === 1;
    const change = step.loads?.support ? `use a movable object to make a foothold at ${boardSquare(step.loads.support)}`
      : single ? `move the object from ${positions(from)} to ${positions(to)}`
      : from.length && to.length ? `clear the tracked objects from ${positions(from)} and occupy ${positions(to)}`
        : from.length ? `move the tracked object away from ${positions(from)}` : `put an object at ${positions(to)}`;
    const check = single && !step.loads?.support
      ? `Compare the object’s appearance at ${positions(from)} and ${positions(to)}.`
      : 'Compare which of the projected object positions changed and what now occupies them.';
    return { why: `This command is projected to ${change}.${objective}`, expected: `${actorCheck} ${check}`, ...cite, ...visual };
  }
  const approach = contact?.from.length === 1 && later
    ? `From ${boardSquare(later.from)}, the ${actor} can try moving the object at ${boardSquare(contact.from[0]!)}. This command approaches that position.`
    : landing ? `Move the ${actor} to ${landing} along the planned route.` : `Continue the route with the ${actor} selected.`;
  return { why: approach + objective,
    expected: `${actorCheck} Check that the movable objects stay on their recorded squares during this move.`, ...cite, ...visual };
}

function describeActorStep(o: NativeObservation, offer: Offer, step: Step, index: number, h: History) {
  if (offer.kind === 'test_exchange_from_isolated_region') {
    const exchange = offer.steps.at(-1)?.cargoReceipt;
    if (exchange) return {
      mode: 'measurement',
      why: `The two pieces currently have separate walking regions. The isolated piece has a measured exchange and lines up with the object at ${boardSquare(exchange.from)}. ${step.select !== undefined
        ? 'Select it to test whether it can enter the region reached by the other piece.'
        : `Test that exchange to reach the shared region while keeping the object at ${boardSquare(exchange.to)} for later use.`}`,
      expected: step.select !== undefined ? 'Check that the selection mark transfers while the pieces stay in place.'
        : `Check that the piece appears at ${boardSquare(exchange.from)} and the object appears at ${boardSquare(exchange.to)}.`,
    };
  }
  const accessTrial = offer.steps.at(-1)?.accessControlTrial;
  if (accessTrial) {
    const target = boardSquare(accessTrial.control), count = accessTrial.panels.length;
    const reason = `The piece at the edge found no continued route after testing its control. The mark at ${target} shares its center color with ${count} nearby ${count === 1 ? 'surface' : 'surfaces'} that look unavailable.`;
    return { mode: 'measurement', why: `${reason} ${step.select !== undefined ? 'Temporarily move the placed piece to test that possible link.'
      : step.accessControlTrial ? 'Occupy the mark to test that possible link.' : `Continue the approach to ${target} so the mark can be tested.`}`,
      expected: step.accessControlTrial ? 'Check whether the mark responds and whether the matching surfaces take on a traversable appearance.'
        : step.select !== undefined ? 'Check that control transfers while both pieces keep their positions.' : 'Check that the controlled piece reaches the next square on the approach.' };
  }
  const actor = appearance(o, step.select ?? step.actor);
  if (offer.battery) return describeBatteryStep(offer.battery, step, actor);
  const landing = step.to === undefined ? undefined : boardSquare(step.to);
  const target = offer.target === undefined ? undefined : boardSquare(offer.target);
  if (offer.kind === 'measure_motion_for_cooperative_coverage') {
    const finalStep = offer.steps.at(-1)!;
    const stance = boardSquare(finalStep.from);
    if (index < offer.steps.length - 1) return {
      purpose: 'Reach the position for comparing joint movement',
      why: `The next test starts at ${stance}. Reaching it prepares a comparison of the controlled piece and any movable objects nearby.`,
      expected: landing ? `Check that the ${actor} reaches ${landing} on the approach.` : 'Check the next position on the way to the test.',
    };
    return { purpose: 'Measure which pieces this direction moves', mode: 'measurement',
      why: `SIC tests this direction from ${stance} to learn how movable pieces can be positioned on the marked controls. It favors positions near more movable pieces, short approaches and directions whose movement still needs measuring.`,
      expected: 'Compare the controlled piece and the positions of the nearby movable pieces with the starting board.',
    };
  }
  const routeLength = offer.steps.length - index;
  const commandsLeft = `${routeLength} ${routeLength === 1 ? 'command' : 'commands'}`;
  const supportRoute = offer.supportRoute;
  if (step.transport && h.transport && supportRoute) {
    const { state, after } = step.transport, { grid } = h.transport;
    const foothold = after.supports.find(site => !state.supports.includes(site));
    const next = boardSquare(transportCell(grid, after.subjects[after.active]));
    const purpose = supportRoute.purpose === 'create_a_support_between_regions' ? 'prepare a foothold between the two regions'
      : supportRoute.purpose === 'move_the_pushing_subject_to_a_nearer_region' ? 'bring the piece with the measured push closer to the marked destinations'
      : 'bring both pieces to the marked destinations using the available footholds';
    const continuation = ` ${supportRoute.remaining} ${supportRoute.remaining === 1 ? 'command remains' : 'commands remain'} in this projected route.`;
    if (step.select !== undefined) return {
      why: `The next part of the route uses the ${actor} to ${purpose}.` + continuation,
      expected: `Check that the selection mark passes to the ${actor} while the positions stay fixed.`,
    };
    if (foothold !== undefined) {
      const tile = boardSquare(transportCell(grid, foothold));
      return { why: `The route uses a movable piece to create the foothold at ${tile} and connect the two regions.`,
        expected: `Check for the foothold at ${tile} and the active piece at ${next}.` };
    }
    return { why: `This step places the ${actor} at ${next} to ${purpose}.` + continuation,
      expected: `Compare the returned actor at ${next}, the movable pieces and every known foothold with the projection.` };
  }
  if (supportRoute?.purpose === 'measure_exchange_across_gap' && target) {
    if (step.select !== undefined) return { why: `Select the ${actor} to measure whether its command reaches the object across the gap at ${target}.`,
      expected: 'Check that the selection mark changes while the positions stay fixed.' };
    if (step.contact) return { why: `The object at ${target} lines up with this piece across a gap. Test whether the command exchanges their positions.`,
      expected: 'Compare the selected piece and the aligned object on both sides of the gap.', mode: 'measurement' };
  }
  if (step.coverage && h.cooperativeCoverage && h.shape) {
    const plan = step.coverage, field = h.cooperativeCoverage;
    const square = (site: number) => boardSquare(coverageSite(site, field, h.shape!));
    const targets = field.controls.map(square).join(' and '), gate = square(field.gate);
    const active = plan.from.active, from = square(plan.from.subjects[active]), to = square(plan.expected.subjects[active]);
    if (exploratoryCoverage(plan)) return { mode: 'measurement',
      why: `From ${from}, try this command to see which nearby pieces move with the selected piece. Their positions determine whether the controls at ${targets} can be held together.`,
      expected: 'Compare the position of each actor and movable piece with the starting board.' };
    if (plan.purpose === 'reach_a_site_for_motor_calibration') return {
      why: `Reach ${to} to test the same movement at another position relative to the movable pieces.`,
      expected: `Check that the selected piece reaches ${to} and note any pieces that move with it.` };
    const changedPieces = plan.expected.pieces.filter(site => !plan.from.pieces.includes(site));
    const open = plan.coverage?.openBefore, keepsOpen = plan.coverage?.openAfter;
    if (step.select !== undefined) return {
      why: `The next movement in the placement plan needs the ${actor}. The controls at ${targets} determine access through ${gate}.`,
      expected: `Check that the selection mark moves to the ${actor} while the other positions stay fixed.` };
    if (open && keepsOpen) return {
      why: `The controls at ${targets} are occupied. Move toward the destinations through the passage at ${gate} while keeping the controls held.`,
      expected: `Check that the selected piece reaches ${to} and that each control still carries a movable piece.` };
    if (keepsOpen) return {
      why: `Fill the remaining control and see whether the passage at ${gate} changes when all the matching controls are occupied.`,
      expected: `Check whether the movable pieces reach ${plan.expected.pieces.map(square).join(' and ')} and whether the passage changes.` };
    const placed = changedPieces.map(square).join(' and ');
    const projection = changedPieces.length === 1
      ? `The model projects that one movable piece will reach ${placed}.`
      : `The model projects movable pieces at ${placed}.`;
    return {
      why: changedPieces.length ? `${projection} This placement prepares the controls at ${targets}, which the plan aims to hold together.`
        : `Reach ${to} to line up the next placement on the controls at ${targets}.`,
      expected: `Check the selected piece at ${to} and the movable pieces at ${plan.expected.pieces.map(square).join(' and ')}.` };
  }
  if (step.controlContrast) {
    const control = boardSquare(step.controlContrast.control), gate = boardSquare(step.controlContrast.gate);
    return { mode: 'measurement',
      why: `The control at ${control} and the passage at ${gate} share a colour. Hold this control to test their link.`,
      expected: 'Check whether the passage opens, closes or stays the same while the other controls stay in their current state.' };
  }
  if (offer.kind === 'test_reflector_move_for_access' && offer.alignment?.placement) {
    const { mirror, placement, stance, destination, clear } = offer.alignment;
    return {
      why: `Moving the diagonal piece from ${boardSquare(mirror)} to ${boardSquare(placement)} would line up a departure at ${boardSquare(stance)} with a landing on the side of the matching marks at ${boardSquare(destination)}.${reflectionSpan(placement, stance, destination)} The current position offers no equally useful landing from the reachable squares.${clear?.length ? ` The path also requires clearing ${cellsNamed(clear.map(encode))}.` : ''}`,
      expected: step.select !== undefined ? `Check whether the ${actor} receives the selection mark.`
        : step.reflectorMove ? `Check whether contact moves the diagonal piece to ${boardSquare(placement)} before using it for a transfer.`
          : landing ? `Check that the ${actor} reaches ${landing} on the way to the contact.` : 'Check the approach to the diagonal piece.',
    };
  }
  if (offer.resumedApproach && index === 0) {
    const interrupted = offer.resumedApproach;
    const objective = interrupted.approach.kind === 'contact' ? 'contact test' : 'transfer alignment';
    const site = offer.alignment ? boardSquare(offer.alignment.stance) : target;
    return {
      why: `The updated route can still reach the same ${objective}${site ? ` at ${site}` : ''} in ${commandsLeft}. The earlier plan had ${interrupted.remaining} commands left when the square at ${boardSquare(interrupted.landing)} changed appearance.`,
      expected: step.select !== undefined ? `Look for the selection mark on the ${actor}.`
        : landing ? `Check that the ${actor} reaches ${landing} on the updated route.`
        : 'Check the selected piece and the target after applying the command from the verified position.',
      revision: { observationRef: interrupted.evidence, explanation: `The expected square at ${boardSquare(interrupted.landing)} changed appearance.` },
    };
  }
  if (offer.alternativeTo && index === 0) {
    const interrupted = offer.alternativeTo.approach.kind === 'contact' ? 'contact test' : 'transfer alignment';
    const nextTest = offer.approach?.kind === 'contact' ? 'This route prepares a contact with the object.'
      : offer.approach?.kind === 'alignment' ? 'This route prepares a test of a possible transfer.'
        : 'SIC now takes a different reachable route or tests another command.';
    return {
      why: `From this same board, the previous route toward a ${interrupted} stopped when the square at ${boardSquare(offer.alternativeTo.landing)} changed appearance. ${nextTest}${target ? ` The new target is at ${target}.` : ''}`,
      expected: step.select !== undefined ? `Look for the selection mark on the ${actor}.`
        : landing ? `Check whether the ${actor} reaches ${landing} on this route.`
          : 'Compare the selected piece and the nearby objects with their positions before the test.',
      revision: { observationRef: offer.alternativeTo.evidence, explanation: 'The new plan takes a different sequence of commands before the unverified step.' },
    };
  }
  if (step.loadHeldTrial) {
    const { cargo, landing } = step.loadHeldTrial;
    return { mode: 'measurement',
      why: `A measured push can put the object at ${boardSquare(cargo)} onto the marked square at ${boardSquare(landing)}. That mark resembles a control seen earlier. Check whether an object can hold it and change a distant passage.`,
      expected: `Compare the object’s appearance at ${boardSquare(landing)} and look for a passage that changes away from the contact.`,
      ...(offer.evidence?.length ? { evidence: offer.evidence, primaryEvidence: offer.evidence[0] } : {}) };
  }
  if (offer.kind === 'measure_gate_retained_after_actor_leaves' && h.loadHeldGate && landing) {
    const { control, site, evidence } = h.loadHeldGate;
    const shape = h.shape;
    return { mode: 'measurement', purpose: 'Check whether the object holds the passage open',
      why: `An earlier push put an object on the control at ${boardSquare(control)} and the passage at ${boardSquare(site)} opened. The ${actor} can take a measured step to ${landing}, farther from the control, to test whether the object keeps the passage open as the piece moves away.`,
      expected: `Check the ${actor} at ${landing}, the object on the control and the open appearance of the passage.`,
      evidence, primaryEvidence: evidence.at(-1),
      ...(shape ? { boardFocus: [actorCellFocus(shape, step.from, 'Piece before moving away'),
        actorCellFocus(shape, control, 'Control occupied by an object'),
        actorCellFocus(shape, site, 'Passage that opened after the push')], retainDecisionBoard: true } : {}) };
  }
  if (step.testedPhaseRelease && offer.controlCheck && landing) {
    const { control, passage } = offer.controlCheck;
    return { mode: 'measurement',
      why: `The passage at ${boardSquare(passage)} changed when the piece occupied the control at ${boardSquare(control)}. Releasing that control tests whether the passage changes back.`,
      expected: `Check the ${actor} at ${landing} and compare the passage with its appearance while the control was held.`,
      ...(offer.evidence?.length ? { evidence: offer.evidence, primaryEvidence: offer.evidence[0] } : {}) };
  }
  if (offer.kind === 'test_gate_response_after_repeated_route' && offer.controlCheck) {
    const { control, passage } = offer.controlCheck;
    const site = boardSquare(control), opening = boardSquare(passage);
    return step.select !== undefined ? {
      why: `The ${actor} is on the control at ${site}, which shares a color with the passage at ${opening}. Select this piece so it can release the control.`,
      expected: `Check that the selection mark moves to the ${actor} while both pieces stay in place.`,
    } : {
      mode: 'measurement',
      why: `The control at ${site} and the passage at ${opening} share a color. Move off the control to test whether releasing it changes this passage.`,
      expected: `Check the ${actor} at ${landing ?? site} and compare the passage with its appearance while the control was held.`,
    };
  }
  if (offer.controlCheck && !step.revisionGate) {
    const { control, passage } = offer.controlCheck;
    const aim = `The mark at ${boardSquare(control)} shares a color with the passage at ${boardSquare(passage)}. SIC needs to test whether occupying the mark changes that passage.`;
    const selection = step.select === undefined ? h.selections[step.actor] : undefined;
    return { why: `${aim} ${step.select !== undefined ? `Select the ${actor} to approach the mark.`
      : `Move the ${actor} along the route toward the mark.`}`,
      expected: step.select !== undefined ? `Look for the selection mark on the ${actor}.`
        : `Check the ${actor} at ${landing ?? boardSquare(control)} before the control test.`,
      ...(selection ? { evidence: [selection], primaryEvidence: selection } : {}) };
  }
  if (step.exchangeTrial) return {
    mode: 'measurement',
    why: 'The previous command made two distant patterns trade places while the selected piece and the nearby object stayed in place. Repeat the command once from the same square to check whether it reverses that exchange.',
    expected: 'Both patterns should return to their original squares. The selected piece should stay where it is.',
  };
  if (step.select !== undefined) {
    const control = weightControl(offer);
    const pressure = control ? controlPassage(control, h) : undefined;
    return {
      why: offer.kind === reflectedControlAccess
        ? `The reflection put the first piece across the gap. Select the ${actor}, whose exchange can use that position to reach the other side.`
        : offer.kind === reserveSpanApproach
          ? `Both pieces can now reach the same region. Select the ${actor}, whose push can prepare a weight for a foothold beside the possible crossing.`
          : actorSelectionReason(offer, index, actor, h),
      expected: 'Look for the selection mark on the ' + actor + ' while the pieces stay where they are.',
      ...(pressure?.evidence.length ? { evidence: pressure.evidence, primaryEvidence: pressure.evidence.at(-1) } : {}),
    };
  }
  if (step.clearLinkedObstruction !== undefined) return {
    why: `The occupied control at ${boardSquare(step.from)} is linked to the obstructed square at ${boardSquare(step.clearLinkedObstruction)}. Moving its occupant away tests whether the obstruction depends on the control.`,
    expected: `Check that the ${actor} leaves the control${landing ? ` for ${landing}` : ''}. Compare the object and the surface at ${boardSquare(step.clearLinkedObstruction)} after the change.`,
    mode: 'measurement',
  };
  const linked = describeLinkedStep(offer, step, h, actor);
  if (linked) return linked;
  if (step.contact && offer.kind === 'test_displacement_on_withdrawal') return {
    why: `The object at ${boardSquare(step.contact)} sits beside the selected piece. Moving away tests whether the object follows into the square the piece frees.`,
    expected: 'Check the direction of the selected piece and whether the adjacent object takes its previous position.', mode: 'measurement',
  };
  if (step.contact && offer.kind === 'test_unmeasured_command_near_object') return {
    why: `The object at ${boardSquare(step.contact)} is in reach. This available command still needs a test from a position next to it.`,
    expected: 'Compare the position and appearance of the selected piece and the object after the command.', mode: 'measurement',
  };
  if (offer.target && step.to === undefined && step.select === undefined) {
    const target = boardSquare(offer.target);
    if (offer.kind === 'compose_object_with_stationary_mark') return {
      why: `The object at ${target} lies in a line that ends at a visible control. This contact tests whether it can be left holding that control.`,
      expected: 'Check where the objects end up and whether the control or a passage changes.',
    };
    if (offer.kind === 'test_extended_chain_capacity') {
      const known = h.roles[step.actor]?.capacity ?? 0;
      return { why: `The reachable row beginning at ${target} is longer than the ${known} objects already moved together in a measured test. Try it with a clear landing.`,
        expected: 'Compare the whole row before and after. Check which objects moved together and where the row ends.', mode: 'measurement' };
    }
    if (offer.kind === 'contrast_capacity_at_a_row_of_objects' || offer.kind === 'test_reachable_chain_composition') return {
      why: `Several objects line up from ${target}. This arrangement tests whether one contact can move a row together.`,
      expected: 'Compare the piece and each object in the row with their positions before contact.', mode: 'measurement',
    };
    if (offer.kind === 'prepare_transfer_by_moving_reflector') return {
      why: `Moving the reflector at ${target} in this direction brings it closer to the alignment projected for a transfer.`,
      expected: 'Check the reflector’s new position and look for the resulting preview of the transfer.',
    };
    if (offer.kind === 'test_reachable_object_contact' || offer.kind === 'test_reachable_object_composition') return {
      why: `The object at ${target} is reachable with a measured direction. Test whether this actor can move it or enter the square.`,
      expected: 'Compare the positions of the actor and the visible object after contact.', mode: 'measurement',
    };
  }
  if (offer.kind === 'calibrate_actor_action') {
    const selection = h.selections[step.actor];
    const verifyMovement = selection && !h.roles[step.actor]?.moved;
    const input = observedCommandLabel(step.action.action_ref) ?? 'This command';
    const contact = h.deferredContact;
    if (contact) return { mode: 'measurement',
      why: `The other piece can still approach the object at ${boardSquare(contact.target)}. Test ${input} with the selected piece while its possible moves leave that approach clear.`,
      expected: 'Measure the displacement, then check that the other piece, object and approach are still visible.',
      evidence: [contact.evidence] };
    if (offer.preserveDestination) return { mode: 'measurement',
      why: `The selected piece has reached the closest reachable square to the remaining destination. Test ${input} from here before moving the piece already on ${boardSquare(offer.preserveDestination)}.`,
      expected: 'Check whether the selected piece, a visible object or the passage changes, and whether the other destination stays occupied.' };
    const calibration = offer.calibration;
    const cue = verifyMovement ? `An earlier click put the selection mark on the ${actor}.`
      : !calibration ? `SIC is tracking the ${actor} as the selected piece.`
        : calibration.mark === null ? `The ${actor} is the only piece that matches the detected controllable shape.`
          : `A ${colorName(calibration.mark, o.palette ?? [])} mark singles out the ${actor} as the likely recipient of the controls.`;
    const choice = calibration?.firstEligible
      ? `${input} comes first in the available input order among commands whose movement is still unmeasured and which SIC can test here.`
      : `SIC tries ${input} to measure how this piece responds from its current square.`;
    const reversal = calibration?.reversal;
    const previous = reversal && (observedCommandLabel(reversal.command) ?? 'The previous command');
    return { mode: 'measurement',
      why: `${cue} ${choice}${reversal ? ` ${previous} moved the piece here from ${boardSquare(reversal.from)}. The opposite command label gives SIC a return to test.` : ''}`,
      expected: reversal ? `Check whether the ${actor} returns to ${boardSquare(reversal.from)}. If it stays in place, check its selection mark.`
        : `Compare the ${actor} and its selection mark. The command could move the piece, change the mark or leave both as they are.`,
      ...(h.shape ? { boardFocus: [actorCellFocus(h.shape, step.from, 'Piece and selection mark under test'),
        ...(reversal ? [actorCellFocus(h.shape, reversal.from, 'Earlier position to test revisiting')] : [])], retainDecisionBoard: true } : {}),
      ...(reversal ? { primaryEvidence: reversal.evidence } : {}),
      ...(verifyMovement ? { evidence: [selection] } : {}),
    };
  }
  if (offer.kind === 'test_movement_after_preserving_destination' && offer.target && offer.preserveDestination) {
    return { mode: 'measurement', why: `The click transferred control to the ${actor}. Test its movement toward ${boardSquare(offer.target)} with the other piece still on the destination at ${boardSquare(offer.preserveDestination)}.`,
      expected: `Check whether the ${actor} enters the adjacent square and whether the other destination stays occupied.` };
  }
  if (offer.kind === 'approach_frontier_of_preserved_destination' && offer.target && offer.preserveDestination) {
    return { why: `The current floor model reaches ${boardSquare(offer.target)}, its closest square to the remaining destination. Move the ${actor} to this edge while the other piece stays at ${boardSquare(offer.preserveDestination)}.`,
      expected: `Check that the ${actor} reaches ${step.to ? boardSquare(step.to) : boardSquare(offer.target)} and that the visited destination stays occupied.` };
  }
  if (step.expectedActors?.length) return {
    why: 'The plan predicts that one interaction can move several pieces. That is worth checking before planning their routes separately.',
    expected: 'Check the landing position of each piece involved in the transfer.',
  };
  if (step.loads || step.cargoReceipt || step.reflectorMove) return objectRouteExplanation(offer, step, index, actor, h);
  if (offer.kind === 'release_tested_relay_control' && landing) {
    const passage = controlPassage(step.from, h);
    return { why: `Move the ${actor} off the control at ${boardSquare(step.from)} to test what changes when the control is released.`,
      expected: `Check the ${actor} at ${landing} and compare ${passage.sites.length === 1
        ? `the passage at ${boardSquare(passage.sites[0]!)}` : 'the nearby passages'} after the control is released.`,
      ...(passage.evidence.length ? { evidence: passage.evidence } : {}) };
  }
  if (step.circuitTrial !== undefined || step.pressureTrial || step.controlTransfer) return {
    why: 'SIC can reach the marked control and change what occupies it. This tests a possible link with a blocked route.',
    expected: 'Check which piece holds the mark and whether a passage changes.',
  };
  if (offer.kind === 'bring_actor_to_unoccupied_destination' || offer.destinations?.length) {
    const endpoint = offer.steps.at(-1)?.to;
    const mark = endpoint && (offer.kind === 'bring_actor_to_unoccupied_destination' || offer.destinations?.includes(endpoint))
      ? ` at ${boardSquare(endpoint)}` : '';
    return {
      why: `A marked destination${mark} is still empty. Earlier movement tests provide a route with ${commandsLeft} remaining.`,
      expected: `Check the ${actor}${landing ? ` at ${landing}` : ' on the route to the mark'} and check that the pieces already in position stay there.`,
    };
  }
  if (offer.kind === 'verify_visible_transport_destination') {
    const mirror = offer.alignment?.mirror, site = step.to ?? offer.target;
    const origin = boardSquare(step.from), predicted = site ? boardSquare(site) : undefined;
    const fromHere = predicted
      ? `The visible outline at ${predicted} suggests a transfer from ${origin}. Test whether the ${actor} reaches it.`
      : `The visible outline suggests a landing from ${origin}. Test whether the ${actor} reaches the outlined square.`;
    return {
      why: mirror && site
        ? `The visible outline at ${boardSquare(site)} matches the transfer projected from ${origin} around the diagonal piece at ${boardSquare(mirror)}.${reflectionSpan(mirror, step.from, site)} Test whether the piece reaches that square.`
        : fromHere,
      expected: predicted ? `Check whether the ${actor} arrives at ${predicted}.`
        : `Compare the ${actor}’s actual position with the indicated landing square.`,
      ...(site && h.shape ? { retainDecisionBoard: true,
        boardFocus: [actorCellFocus(h.shape, step.from, 'Piece before testing the transfer'),
          ...(mirror ? [actorCellFocus(h.shape, mirror, 'Diagonal piece used in the projection')] : []),
          actorCellFocus(h.shape, site, 'Projected landing shown by the outline')] } : {}),
    };
  }
  if (landing && offer.plannedAlignment) {
    const { mirror, stance, placement, destination } = offer.plannedAlignment;
    const purpose = offer.kind === 'prepare_transfer_by_moving_reflector'
      ? `The projected transfer to ${boardSquare(destination)} needs the diagonal piece moved from ${boardSquare(mirror)} toward ${boardSquare(placement ?? mirror)}.`
      : `The planned joint transfer needs a piece at ${boardSquare(stance)} to project a landing at ${boardSquare(destination)} around the diagonal piece at ${boardSquare(mirror)}.`;
    return { why: `${purpose} The next step goes through ${landing}, with ${commandsLeft} remaining in this preparation.`,
      expected: `Check that the ${actor} reaches ${landing}.` };
  }
  if (landing && offer.alignment) {
    const { mirror, stance, destination, placement, gain, distanceToMarks } = offer.alignment;
    const reflector = boardSquare(mirror), origin = boardSquare(stance), arrival = boardSquare(destination);
    const why = placement && placement !== mirror
      ? `The part at ${reflector} needs to move toward ${boardSquare(placement)} to line up the transfer from ${origin} to ${arrival}. This walk gets the piece into position to move it.`
      : `From ${origin}, the part at ${reflector} could redirect the piece to ${arrival}.${distanceToMarks !== undefined
        ? ` The landing is on the far side, ${distanceToMarks === 0 ? 'on a matching mark' : `${distanceToMarks} ${distanceToMarks === 1 ? 'cell' : 'cells'} from the nearest matching mark`}.`
        : gain !== undefined
        ? ` That landing would bring the piece at least ${gain} ${gain === 1 ? 'cell' : 'cells'} closer to an empty marked destination.`
        : ' This alignment prepares one of the transfers the plan needs to make together.'}`;
    return { why: `${why} This route has ${commandsLeft} remaining.`,
      expected: `Check that the ${actor} reaches ${landing}. When the pieces are in place, look for a landing preview at ${arrival}.` };
  }
  if (landing && target && offer.kind === 'align_reflector_with_occupied_control') {
    const nextSlide = offer.steps.slice(index + 1).find(candidate => candidate.reflectorMove);
    if (nextSlide?.reflectorMove) return {
      why: `The ${actor} approaches the diagonal piece at ${boardSquare(nextSlide.reflectorMove.from)} to prepare a transfer from the occupied control at ${target}.`,
      expected: `Check that the ${actor} reaches ${landing} and the diagonal piece stays where it is during the approach.`,
    };
  }
  if (landing && offer.kind === 'test_observed_hydraulic_phase' && (step.hydraulicTrial || offer.target)) {
    const control = (step.hydraulicTrial ?? offer.target)!;
    const site = boardSquare(control);
    return { ...(step.hydraulicTrial ? { mode: 'measurement' as const } : {}),
      why: step.hydraulicRelease ? `The ${actor} is on the control at ${site}. Stepping off tests whether any temporary supports retract.`
        : step.hydraulicTrial ? `The marked control at ${site} is in reach. Occupy it to test whether nearby surfaces become available.`
        : `Reach ${landing} on the approach to the control at ${site}. Occupying it will test whether it makes nearby surfaces available.`,
      expected: `Check that the ${actor} reaches ${landing}.${step.hydraulicTrial ? ' Compare the visible supports after the change in control occupancy.' : ''}` };
  }
  if (landing && target && (offer.kind === 'test_reachable_relay_control' || offer.kind === 'test_reachable_pressure_composition')) {
    const control = offer.target!, passages = controlPassage(control, h), passage = passages.sites.length === 1 ? passages.sites[0] : undefined;
    const effect = passage ? `test whether occupying the control changes the passage at ${boardSquare(passage)}`
      : 'compare which supports or passages respond when the control is occupied';
    return { why: `The next step reaches ${landing} on the approach to the control at ${target}. The route lets SIC ${effect}. It has ${commandsLeft} remaining.`,
      expected: `Check that the ${actor} reaches ${landing}.${step.to === control ? ' Compare the visible passage after the piece occupies the control.' : ''}`,
      ...(passages.evidence.length ? { evidence: passages.evidence, primaryEvidence: passages.evidence.at(-1) } : {}) };
  }
  if (landing && target && (offer.kind === 'test_displacement_on_withdrawal' || offer.kind === 'test_reachable_object_contact'
    || offer.kind === 'test_reachable_object_composition' || offer.kind === 'test_unmeasured_command_near_object')) {
    const stance = boardSquare(offer.steps.at(-1)!.from);
    const test = offer.kind === 'test_displacement_on_withdrawal' ? 'check whether the object follows a step away'
      : offer.kind === 'test_unmeasured_command_near_object' ? 'test what the unmeasured command does next to it'
        : 'check whether the piece can enter its square or move the object';
    return { why: `At ${stance}, the piece will be beside the object at ${target}. Follow this route to ${test}. It has ${commandsLeft} remaining.`,
      expected: `Check that the ${actor} reaches ${landing} and the object stays at ${target} during the approach.` };
  }
  if (landing && target && (offer.kind === 'contrast_capacity_at_a_row_of_objects' || offer.kind === 'test_reachable_chain_composition')) {
    const stance = boardSquare(offer.steps.at(-1)!.from);
    return { why: `Several objects line up from ${target}. The route reaches ${stance} to test how many one contact can move together. It has ${commandsLeft} remaining.`,
      expected: `Check that the ${actor} reaches ${landing}. The objects are still waiting for the contact test.` };
  }
  if (landing) return {
    why: (offer.exchangeScope ? 'The command already produced a distant exchange. This route changes where it is tested. '
      : offer.contactContrast ? `A command already moved two distant patterns. Testing the nearby object${target ? ` at ${target}` : ''} can reveal a separate interaction. ` : '')
      + `The measured route next reaches ${landing}${target && !offer.contactContrast ? ` on the way to ${target}` : ''}. It has ${commandsLeft} remaining.`,
    expected: `Check the ${actor} at ${landing} before continuing to the interaction.`,
    ...(offer.exchangeScope || offer.contactContrast ? { evidence: [offer.exchangeScope ?? offer.contactContrast!] } : {}),
  };
  if (step.contact && offer.kind === 'test_observed_object_interaction') return {
    why: offer.exchangeScope
      ? 'This command already made two distant patterns exchange places. From a different square, SIC can test whether it still affects those patterns or changes something near the selected piece.'
      : offer.contactContrast
      ? 'Another available command already produced a distant exchange. SIC gives this unmeasured contact priority to learn what the nearby object does.'
      : 'The object is within reach. Its response to contact at this position is still open.',
    expected: offer.exchangeScope ? 'Compare the two distant patterns and the nearby object across the boards.'
      : 'Look for entry into the marked square, movement of the object, or another visible change.',
  };
  if (offer.approach?.kind === 'contact') return {
    why: 'The selected piece can now try the planned contact with the object still in view.',
    expected: 'Check whether the selected piece enters the object’s square and whether the object moves or changes.',
  };
  return undefined;
}

function coverageSite(site: number, coverage: Coverage, shape: Shape): Cell {
  const [x, y] = sitePoint(coverage.grid, site) as [number, number];
  return key([Math.floor((x - shape.phase[0]) / shape.pitch), Math.floor((y - shape.phase[1]) / shape.pitch)]);
}

const exploratoryCoverage = (step: TransportForecast) => step.purpose === 'measure_direction_for_coverage';

function reflectionSpan(mirror: Cell, origin: Cell, landing: Cell): string {
  const [mx, my] = point(mirror);
  const [ox, oy] = point(origin), [lx, ly] = point(landing);
  const departure = [ox - mx, oy - my] as const;
  const arrival = [lx - mx, ly - my] as const;
  const horizontalDeparture = departure[1] === 0;
  const offset = horizontalDeparture ? departure[0] : departure[1];
  const reflected = horizontalDeparture ? arrival[1] : arrival[0];
  if (!offset || Math.abs(offset) !== Math.abs(reflected) || (horizontalDeparture ? arrival[0] : arrival[1])) return '';
  const originSide = horizontalDeparture ? (offset > 0 ? 'right' : 'left') : (offset > 0 ? 'below' : 'above');
  const landingSide = horizontalDeparture ? (reflected > 0 ? 'below' : 'above') : (reflected > 0 ? 'right' : 'left');
  const relative = (side: string) => side === 'left' || side === 'right' ? `to its ${side}` : `${side} it`;
  const distance = Math.abs(offset);
  return ` Starting ${distance} ${distance === 1 ? 'cell' : 'cells'} ${relative(originSide)} would send the piece just as far ${relative(landingSide)}.`;
}

const cellsNamed = (cells: readonly number[]) => cells.map(relaySquare).join(' and ');

const relaySquare = (cell: number) => boardSquare(decodeCell(cell));

function describeRelayHandoff(offer: Offer, actor: string, h: History) {
  const leg = h.relay?.[0];
  if (!leg || h.shape?.inks[leg.actor] !== offer.ink) return undefined;
  const input = observedCommandLabel(leg.action);
  const from = leg.before.actors[leg.actor], to = leg.after.actors[leg.actor];
  if (!input || from === undefined || to === undefined) return undefined;
  const move = from === to ? `The next command is ${input}, from ${relaySquare(from)}.`
    : `${input} should move it from ${relaySquare(from)} to ${relaySquare(to)}.`;
  const objectSource = leg.before.loads.filter(cell => !leg.after.loads.includes(cell));
  const objectDestination = leg.after.loads.filter(cell => !leg.before.loads.includes(cell));
  const support = leg.after.supports.find(cell => !leg.before.supports.includes(cell));
  const otherEffect = support !== undefined ? ` That step is projected to create a foothold at ${relaySquare(support)}.`
    : objectSource.length === 1 && objectDestination.length === 1
      ? ` The projected object position changes from ${relaySquare(objectSource[0]!)} to ${relaySquare(objectDestination[0]!)}.` : '';
  const steps = h.relay?.findIndex(step => step.actor !== leg.actor) ?? -1;
  const handoff = steps > 0 ? ` The planned route uses this piece for ${steps} ${steps === 1 ? 'command' : 'commands'} before control changes again.` : '';
  return `The planned route needs the ${actor} to act next. ${move}${otherEffect}${handoff}`;
}

function actorSelectionReason(offer: Offer, index: number, actor: string, h: History) {
  if (offer.kind === 'select_actor_for_relay_plan') {
    const handoff = describeRelayHandoff(offer, actor, h);
    if (handoff) return handoff;
  }
  if (offer.kind === 'resume_movement_measurement_after_control_test') {
    return `The previous click confirmed that the other piece can be selected. Return control to the ${actor}, whose movement is already observed, to measure the remaining directions from its last observed position.`;
  }
  if (offer.preserveDestination) {
    return `A piece already occupies the marked destination at ${boardSquare(offer.preserveDestination)}. Another destination is still open. Test whether clicking the ${actor} transfers control while preserving that placement.`;
  }
  if (offer.selectionTargets) {
    const count = offer.selectionTargets.length;
    return `The board shows ${count} matching destinations and ${count} similar pieces. The controls already moved one piece. Test whether clicking the ${actor} transfers control before deciding which piece can reach each destination.`;
  }
  const intended = offer.steps[index]!.select;
  const follow = offer.steps.slice(index + 1).filter(step => step.select === undefined && step.actor === intended);
  const release = follow.find(step => step.clearLinkedObstruction !== undefined);
  if (release?.clearLinkedObstruction !== undefined) return `The ${actor} occupies the control at ${boardSquare(release.from)}. The planned move takes it away to test whether the obstruction at ${boardSquare(release.clearLinkedObstruction)} clears.`;
  const control = weightControl(offer);
  if (control) {
    const passage = controlPassage(control, h);
    const contact = follow.map(step => projectedLoadChange(step)).find(change => change?.from.length === 1);
    const object = contact ? `the object at ${boardSquare(contact.from[0]!)}` : 'a movable object';
    const site = passage.sites.length === 1 ? ` at ${boardSquare(passage.sites[0]!)}` : '';
    const purpose = passage.evidence.length ? `The earlier control test provides evidence for keeping the passage${site} accessible.`
      : `The marked control is a candidate for keeping the passage${site} accessible while the pieces move elsewhere.`;
    return `Select the ${actor} so it can place ${object} on the control at ${boardSquare(control)}. ${purpose}`;
  }
  if (offer.target && offer.kind === 'test_displacement_on_withdrawal') {
    return `Select the ${actor} to test whether the object at ${boardSquare(offer.target)} follows when this piece steps away.`;
  }
  if (offer.target && (offer.kind === 'test_observed_object_interaction' || offer.kind === 'test_reachable_object_contact'
    || offer.kind === 'test_reachable_object_composition')) {
    return `The ${actor} can approach the object at ${boardSquare(offer.target)} using the measured controls. Select this piece to test whether contact allows entry or moves the object.`;
  }
  const movement = follow.find(step => step.loads?.from.length && step.loads.to.length);
  if (movement?.loads) {
    const source = movement.loads.from.find(cell => !movement.loads!.to.includes(cell));
    const destination = movement.loads.to.find(cell => !movement.loads!.from.includes(cell));
    if (source && destination) return `The route uses the ${actor} to move the objects, freeing ${boardSquare(source)} and filling ${boardSquare(destination)}. Confirm its selection before trying that move.`;
  }
  return follow[0]?.to ? `The next planned move uses the ${actor} to reach ${boardSquare(follow[0].to)}. Check that it receives the controls before starting the move.`
    : `Select the ${actor} for the next test and confirm that the controls now apply to it.`;
}

function describeLinkedStep(offer: Offer, step: Step, h: History, actor: string) {
  const relay = step.relay, platform = step.platform;
  if (!relay && !platform) return undefined;
  const trial = step.circuitTrial ?? h.circuitTarget;
  const transfer = relay?.projected ?? platform?.projected ?? [];
  const sources = relay?.before.loads ?? platform!.before.loads;
  const loaded = (relay?.after.loads ?? platform!.after.loads).filter(cell => !sources.includes(cell));
  const supports = relay?.after.supports.filter(cell => !relay.before.supports.includes(cell)) ?? [];
  const held = relay && (h.relayField?.platforms ?? []).find(mark => !relay.before.supports.includes(mark.cell)
    && relayPlatformAvailable(mark, relay.before) && relayControlOccupied(relay.before, mark.control));
  const relaySuffix = relay && h.relay?.slice(h.relay.indexOf(relay) + 1);
  const platformSuffix = platform && h.platformPlan?.slice(h.platformPlan.indexOf(platform) + 1);
  const relayTransfer = relay && relaySuffix?.find(next => next.projected.length
    && next.before.actors[relay.actor] !== next.after.actors[relay.actor]);
  const platformTransfer = platformSuffix?.find(next => next.projected.length
    && next.before.actor !== next.after.actor);
  const alignment = relayTransfer && relay ? relayTransfer.before.actors[relay.actor] : platformTransfer?.before.actor;
  const destinations = actorDestinations(offer, h);
  const destination = step.to && step.to !== step.from && destinations.includes(step.to) ? step.to : undefined;
  const actorLanding = step.to && step.to !== step.from ? encode(step.to) : undefined;
  const departure = encode(step.from);
  const swap = relay && actorLanding !== undefined && (
    (relay.before.loads.includes(actorLanding) && relay.after.loads.includes(departure))
      ? 'object'
      : relay.before.actors.some((cell, index) => index !== relay.actor && cell === actorLanding && relay.after.actors[index] === departure)
        ? 'other piece' : undefined);
  const reflection = transfer.length === 1 && transfer[0] === actorLanding && actorLanding !== undefined && relay
    ? reflectedRoute(h.relayField, relay, encode(step.from), actorLanding) : undefined;
  const purpose = offer.kind === reflectedControlAccess || offer.kind === reserveSpanApproach || offer.kind === releaseForSharedDestinations
    ? controlPlanTitles[offer.kind]
    : offer.kind === 'cross_while_the_observed_platforms_are_held' ? 'Reach the far side while the other piece holds the crossing'
    : offer.kind === 'prepare_reserved_loads_and_hold_crossing' ? 'Put the crossing under control and leave room to move the weights'
    : offer.kind === 'load_the_platforms_for_permanent_crossing' ? 'Put weights on the temporary crossing'
      : offer.kind === 'release_control_to_build_permanent_crossing' ? 'Turn the weighted crossing into permanent footholds'
        : trial !== undefined ? 'Test the effect of holding the linked control'
          : offer.kind === 'complete_destinations_after_permanent_crossing' ? 'Reach the marked destinations over the stable crossing'
            : transfer.length ? 'Use the measured reflection to move the aligned pieces' : 'Advance the route to a marked destination';
  let why: string;
  if (offer.kind === releaseForSharedDestinations && relay && held && !relayPlatformAvailable(held,relay.after)) {
    const finalTransfer = h.relay?.find(next => next.projected.length && next.before.actors.some((cell, i) => cell !== next.after.actors[i]));
    why = `The search found no route to both marked destinations with the control at ${relaySquare(held.control)} held. The selected route releases it${finalTransfer
      ? ` and uses a later reflection to reach ${cellsNamed(finalTransfer.projected)}` : ''}.`;
  }
  else if (offer.kind === reserveSpanApproach && relay) {
    const projected = h.relay?.at(-1)?.after.supports.find(cell => !relay.before.supports.includes(cell));
    const gap = projected === undefined ? '' : ` at ${relaySquare(projected)}`;
    why = supports.length ? `The reflection outline leads to the gap beside the patterned surfaces${gap}. Send the weight there and check whether it becomes a foothold.`
      : loaded.length ? `Move the weight to ${cellsNamed(loaded)} to line it up with the reflection toward the gap${gap}.`
        : `Approach the weight while both pieces still share access. The plan places the weight beside the possible crossing${gap} so the other piece can use it later.`;
  }
  else if (offer.kind === reflectedControlAccess && actorLanding !== undefined) {
    const link = h.relay?.at(-1);
    if (transfer.length) why = `The other piece still has no walking route to the platforms. The visible reflection places the ${actor} at ${relaySquare(actorLanding)}, where the other piece can reach it with its measured exchange. Taking that reflection releases the control at ${boardSquare(step.from)}.`;
    else if (swap) why = `The two pieces are now aligned. Use the measured exchange to bring the ${actor} to ${relaySquare(actorLanding)}, beyond its previous walking region.`;
    else {
      const stance = link?.before.actors[link.actor];
      const destination = link?.after.actors[link.actor];
      why = stance !== undefined && destination !== undefined
        ? `Move the ${actor} to ${relaySquare(stance)} to line it up with the other piece at ${relaySquare(destination)}. This prepares an exchange across the gap.`
        : `Continue the approach to ${relaySquare(actorLanding)} for the planned exchange.`;
    }
  }
  else if (step.circuitTrial !== undefined) why = held && offer.kind === 'cross_on_held_platforms_and_test_control'
    ? `The planner found a route to the untested control at ${relaySquare(step.circuitTrial)} with the crossing held. Occupy it to see which passages change.`
    : `Holding the control at ${relaySquare(step.circuitTrial)} lets SIC compare the passages before and after this test.`;
  else if (offer.kind === 'cross_while_the_observed_platforms_are_held' && held) why =
    `The piece at ${relaySquare(held.control)} is holding the control that keeps the platforms available. Send the other piece toward a marked destination while that control stays occupied.`;
  else if (offer.kind === 'prepare_reserved_loads_and_hold_crossing') {
    const holder = h.relay?.at(-1)?.actor;
    const inks = h.shape?.inks ?? [];
    const assigned = holder === undefined ? undefined : h.roles[inks[holder]!];
    const control = holder === undefined ? undefined : h.relay?.at(-1)?.after.actors[holder];
    const pusher = inks.some((ink, index) => index !== holder && h.roles[ink]?.effects.push_object);
    why = control !== undefined && h.relayField?.platforms?.some(mark=>mark.control===control)
      && relay?.actor === holder && assigned?.exchange?.cargo && !assigned.effects.push_object && pusher
      ? `The piece with a measured exchange heads for the control at ${relaySquare(control)}. This keeps the piece with a measured push free to move the weights.`
      : 'The route needs the linked crossing to stay available while a second piece reaches the weights. This move prepares that arrangement.';
  }
  else if (offer.kind === 'load_the_platforms_for_permanent_crossing') why = held
    ? `The control at ${relaySquare(held.control)} keeps the temporary crossing available. Use that time to position the weights before releasing it.`
    : 'The plan needs weights on the temporary platforms so the crossing can survive a change of control state.';
  else if (offer.kind === 'release_control_to_build_permanent_crossing') why = 'The temporary crossing has been loaded. Releasing its control tests whether the weights turn into footholds that stay available.';
  else if (trial !== undefined) why = `The route reaches the available test at ${relaySquare(trial)}. Earlier steps preserve the access it needs.`;
  else if (supports.length) why = h.transfer?.support
    ? 'An earlier placement showed how a weight can form a foothold on a matching surface. This move applies that effect to extend the crossing.'
    : 'The model predicts that placing a weight here can form a foothold. Test that effect to see whether it extends the route.';
  else if (swap) why = `Use the measured exchange to switch the ${actor} with the ${swap} at ${boardSquare(step.to!)}. This advances the route toward the marked destinations.`;
  else if (reflection) why =
    `From ${boardSquare(step.from)}, the reflection around the diagonal piece at ${relaySquare(reflection.center)} projects the ${actor} to ${boardSquare(step.to!)}${destinations.includes(step.to!) ? ', on a marked destination' : ''}.`;
  else if (transfer.length) why = `The measured reflection predicts ${transfer.length === 1 ? 'a landing' : 'landings'} at ${cellsNamed(transfer)} from the current arrangement.`;
  else if (loaded.length) why = `This move prepares the route by shifting the ${loaded.length === 1 ? 'weight' : 'weights'} to ${cellsNamed(loaded)}.`;
  else if (held && relayControlOccupied(relay!.after, held.control)) why = `The control at ${relaySquare(held.control)} keeps an available crossing in the model. Continue toward a marked destination while it stays held.`;
  else if (destination) why = `The movement measured earlier predicts a landing on the marked destination at ${boardSquare(destination)}.`;
  else if (alignment !== undefined) why = `The later reflection needs the ${actor} aligned at ${relaySquare(alignment)}. This move follows the approach to that square.`;
  else {
    const endpoint = relay ? relaySuffix?.at(-1)?.after.actors[relay.actor] : platformSuffix?.at(-1)?.after.actor;
    const path = relay && h.relayField?.gates.find(gate => gate.cell === relay.after.actors[relay.actor]
      && !relayGateClosed(gate, relay.before, h.relayField!.plate));
    const peer = relay?.after.actors.find((cell, i) => i !== relay.actor && cell === relay.before.actors[i]);
    if (path) why = `This move goes through the passage at ${relaySquare(path.cell)}, which is open in the current arrangement.`;
    else if (endpoint !== undefined && destinations.includes(decodeCell(endpoint))) {
      const moves = relay ? relaySuffix!.filter(next => next.before.actors[relay.actor] !== next.after.actors[relay.actor]).length
        : platformSuffix!.filter(next => next.before.actor !== next.after.actor).length;
      why = `This step takes the ${actor} to ${boardSquare(step.to!)}. The route needs ${moves} more ${moves === 1 ? 'move' : 'moves'} of this piece to reach the marked destination at ${relaySquare(endpoint)}.`;
    } else if (peer !== undefined) why = `Move the ${actor} to ${boardSquare(step.to!)} while the other piece stays at ${relaySquare(peer)} for this step.`;
    else why = `The projected route advances through ${boardSquare(step.to!)}${endpoint === undefined ? '' : ` toward ${relaySquare(endpoint)}`}.`;
  }

  const expected = [step.to === step.from ? `The ${actor} should stay on its present square.`
    : `Check the ${actor} at ${boardSquare(step.to!)}.`];
  const otherLandings = transfer.filter(cell => cell !== actorLanding);
  if (swap) expected.push(`Check that the ${swap} appears at the ${actor}’s previous square, ${boardSquare(step.from)}.`);
  else if (otherLandings.length) expected.push(`Check the reflected ${otherLandings.length === 1 ? 'piece' : 'pieces'} at ${cellsNamed(otherLandings)}.`);
  else if (loaded.length) expected.push(`Check the ${loaded.length === 1 ? 'weight' : 'weights'} at ${cellsNamed(loaded)}.`);
  if (supports.length) expected.push(`Check for ${supports.length === 1 ? 'a stable foothold' : 'stable footholds'} at ${cellsNamed(supports)}.`);
  const changes: LinkedFieldChange[] = [];
  if (step.circuitTrial !== undefined || step.pressureTrial) expected.push('Check which passages or platforms change while the control is held.');
  else if (relay && h.relayField) {
    for (const gate of h.relayField.gates) {
      const prior = relayGateClosed(gate, relay.before, h.relayField.plate);
      if (prior !== relayGateClosed(gate, relay.after, h.relayField.plate)) {
        changes.push({ cell: gate.cell, subject: 'passage', effect: prior ? 'open' : 'close' });
      }
    }
    for (const mark of h.relayField.platforms ?? []) {
      const available = relayPlatformAvailable(mark, relay.after);
      if (!relay.after.supports.includes(mark.cell) && available !== relayPlatformAvailable(mark, relay.before)) {
        changes.push({ cell: mark.cell, subject: 'platform', effect: available ? 'become available' : 'retract' });
      }
    }
  } else if (platform && h.platformField) {
    for (const mark of h.platformField.platforms) {
      const available = platformAvailable(mark, platform.after);
      if (available !== platformAvailable(mark, platform.before)) {
        changes.push({ cell: mark.cell, subject: 'platform', effect: available ? 'become available' : 'retract' });
      }
    }
  }
  const singular = { open: 'opens', close: 'closes', 'become available': 'becomes available', retract: 'retracts' };
  const detailed = [...expected, ...changes.map(({ cell, subject, effect }) =>
    `Check whether the ${subject} at ${relaySquare(cell)} ${singular[effect]}.`)].join(' ');
  const decisionBoard = destination && h.shape ? { retainDecisionBoard: true,
    boardFocus: [{ label: 'Controlled piece before this command', box: actorCellBounds(h.shape, step.from) },
      { label: 'Marked destination predicted for this command', box: actorCellBounds(h.shape, destination) }] } : {};
  if (detailed.length <= maximumResolutionExplanationLength) return { purpose, why, expected: detailed, ...decisionBoard };
  const groups = groupLinkedFieldChanges(changes);
  const compact = [...expected, ...groups.map(group =>
    `Check the ${linkedFieldCount(group)} predicted to ${group.effect} at ${linkedFieldSites(group.cells)}.`)].join(' ');
  return { purpose, why, expected: compact.length <= maximumResolutionExplanationLength ? compact
    : [...expected, ...groups.map(group => `Check the ${linkedFieldCount(group)} predicted to ${group.effect}.`)].join(' '), ...decisionBoard };
}

function reflectedRoute(field: RelayField | undefined, relay: RelayStep, origin: number, landing: number) {
  for (const [index, center] of relay.before.reflectors.entries()) {
    const arms = field?.arms[index];
    if (arms?.length !== 2) continue;
    for (const [departure, arrival] of [arms, [...arms].reverse()]) {
      const span = (origin - center) / departure!;
      if (Number.isInteger(span) && span > 0 && center + span * arrival! === landing) {
        return { center, departure: departure!, arrival: arrival!, span };
      }
    }
  }
}

const controlPlanTitles: Readonly<Record<string, string>> = {
  [reflectedControlAccess]: 'Use the visible reflection to give the other piece access',
  [reserveSpanApproach]: 'Build a foothold beside the possible crossing',
  [releaseForSharedDestinations]: 'Release the control to complete both placements',
  test_movement_after_preserving_destination: 'Test movement while the other piece stays on its marked destination',
  approach_frontier_of_preserved_destination: 'Approach the nearest reachable edge with the selected piece',
  test_matching_control_for_remaining_access: 'Test the mark that may open access to the other destination',
  test_exchange_from_isolated_region: 'Bring the isolated piece into the shared region by exchange',
  test_reflector_move_for_access: 'Test moving the diagonal piece to reach the far side',
  verify_gate_release_on_blocking_object: 'Test whether releasing the marked control clears an obstruction',
  place_weight_for_shared_gate: 'Keep the linked passage available with an object on the control',
  hold_relay_gate_with_observed_load: 'Hold the marked control with a movable object',
  compare_release_of_the_tested_control: 'Measure what changes when the tested mark is released',
  test_traversal_of_the_released_passage: 'Test whether the opened passage can be entered',
};

type LinkedFieldChange = {
  cell: number;
  subject: 'passage' | 'platform';
  effect: 'open' | 'close' | 'become available' | 'retract';
};

function groupLinkedFieldChanges(changes: readonly LinkedFieldChange[]) {
  const grouped = new Map<string, Omit<LinkedFieldChange, 'cell'> & { cells: number[] }>();
  for (const { cell, subject, effect } of changes) {
    const key = `${subject}:${effect}`;
    const group = grouped.get(key) ?? { subject, effect, cells: [] };
    group.cells.push(cell);
    grouped.set(key, group);
  }
  return [...grouped.values()];
}

const linkedFieldCount = ({ subject, cells }: ReturnType<typeof groupLinkedFieldChanges>[number]) =>
  `${cells.length} ${subject}${cells.length === 1 ? '' : 's'}`;

function linkedFieldSites(cells: readonly number[]) {
  if (cells.length < 2) return cells.map(relaySquare).join(' · ');
  const ordered = [...cells].sort((a, b) => a - b);
  const first = ordered[0]!, last = ordered[ordered.length - 1]!;
  const firstRow = Math.floor(first / 64) + 1, lastRow = Math.floor(last / 64) + 1;
  const firstColumn = first % 64 + 1, lastColumn = last % 64 + 1;
  if (ordered.every((cell, index) => cell === first + 64 * index)) return `rows ${firstRow}–${lastRow} in column ${firstColumn}`;
  if (firstRow === lastRow && ordered.every((cell, index) => cell === first + index)) {
    return `columns ${firstColumn}–${lastColumn} in row ${firstRow}`;
  }
  return ordered.map(relaySquare).join(' · ');
}

function plannedActorTest(offer: Offer, index: number) {
  const remainingSteps = offer.steps.length - index - 1;
  if (offer.kind === 'approach_a_visible_transfer_alignment' && offer.alignment) {
    const { stance, destination } = offer.alignment;
    return { question: `Does the planned alignment at ${boardSquare(stance)} show a landing preview at ${boardSquare(destination)}?`,
      setupCommands: remainingSteps };
  }
  if (remainingSteps <= 0 || !offer.target) return undefined;
  const interaction = offer.steps.at(-1);
  if (!interaction || !(interaction.contact || offer.approach?.kind === 'contact')) return undefined;
  const input = observedCommandLabel(interaction.action.action_ref) ?? 'the planned command';
  return { question: `How does the object at ${boardSquare(offer.target)} respond to ${input} from ${boardSquare(interaction.from)}?`,
    setupCommands: remainingSteps - 1, testPending: true as const };
}

function reflectionAccessOffer(scene: Scene, h: History): Offer | undefined {
  if (!h.reflectedRoster || !h.trigger || !scene.goals.length) return;
  const mirrors = [...scene.tiles].filter(([, tile]) => tile.mirror);
  if (mirrors.length !== 1) return;
  const [mirror, aperture] = mirrors[0]!;
  const arms = aperture.mirror!;
  const footing = (cell: Cell) => {
    const tile = scene.tiles.get(cell);
    return !portable(tile) && (tile?.passable && !tile.preview || supported(scene, h, cell) || scene.goals.includes(cell));
  };
  const goalBank = new Set(scene.goals), frontier = [...goalBank];
  for (const cell of frontier) for (const axis of cardinal) {
    const adjacent = next(cell, axis);
    if (!goalBank.has(adjacent) && footing(adjacent)) { goalBank.add(adjacent); frontier.push(adjacent); }
  }
  const approaches = scene.actors.map(actor => ({ actor, routes: walks(scene, h, actor) }))
    .filter(({ actor }) => !goalBank.has(actor.cell));
  if (!approaches.length) return;
  const projected = (pivot: Cell, view: Scene, occupied: ReadonlySet<Cell> = new Set()) => {
    const options: { stance: Cell; destination: Cell; gain: number; clear: Cell[] }[] = [];
    const geometry = { ...view, actors: [] };
    for (const { routes } of approaches) for (const [stance, path] of routes) {
      if (stance === pivot || occupied.has(stance) || !footing(stance) || goalBank.has(stance)
        || path.route.some(step => step.to !== undefined && occupied.has(step.to))) continue;
      const destination = controlRay(geometry, h, stance, pivot, arms);
      if (!destination || !goalBank.has(destination)) continue;
      const lane = new Set(rays(pivot, stance, destination, arms));
      const clear = scene.actors.flatMap(actor => actor.cell !== stance && lane.has(actor.cell) ? [actor.cell] : []);
      const distanceToMarks = Math.min(...scene.goals.map(goal => distance(goal, destination)));
      options.push({ stance, destination, gain: -distanceToMarks, clear });
    }
    return options.sort((a, b) => a.clear.length - b.clear.length || b.gain - a.gain)[0];
  };
  const current = projected(mirror, scene);
  if (current) {
    const launch = approaches.flatMap(({ actor, routes }) => {
      const route = routes.get(current.stance)?.route;
      if (!route) return [];
      const test = JSON.stringify([actor.ink, current.stance, h.trigger, current.destination]);
      if (h.guarded.includes(test)) return [];
      const { gain, ...geometry } = current;
      const alignment = { ...geometry, mirror, distanceToMarks: -gain };
      if (route.length) return [{ ...atOpportunity(scene, h, actor, route, 'approach_a_visible_transfer_alignment',
        820 - route.length * 7, test, current.destination), alignment }];
      if (current.clear.length || !observedProjection(scene, h, current.destination)) return [];
      const step = { action: command(h.trigger!), from: current.stance, actor: actor.ink, to: current.destination };
      return [{ ...atOpportunity(scene, h, actor, [step], 'verify_visible_transport_destination', 850, test, current.destination), alignment }];
    }).sort((a, b) => b.score - a.score)[0];
    if (launch) return launch;
  }
  const trials: Offer[] = [];
  for (const { actor, routes } of approaches) for (const direction of observedDirections(h, actor.ink)) {
    const [dx, dy] = direction.axis;
    const from = next(mirror, [-dx, -dy]), to = next(mirror, direction.axis), route = routes.get(from)?.route;
    const landing = scene.tiles.get(to);
    if (!route || !landing?.passable || landing.gate || portable(landing) || landing.plate || landing.preview
      || scene.actors.some(piece => piece.cell === to)) continue;
    const test = JSON.stringify(['reach_new_bank_by_moving_reflector', actor.ink, mirror, to, from]);
    if (h.guarded.includes(test)) continue;
    const shifted = new Map(scene.tiles);
    shifted.set(mirror, { ...aperture, mirror: null, passable: true });
    shifted.set(to, { ...landing, mirror: arms });
    const result = projected(to, { ...scene, tiles: shifted }, new Set([to]));
    if (!result || current && (current.clear.length < result.clear.length
      || current.clear.length === result.clear.length && current.gain >= result.gain)) continue;
    const offer = atOpportunity(scene, h, actor, [...route, { action: command(direction.action), actor: actor.ink, from,
      to: mirror, reflectorMove: { from: mirror, to } }], 'test_reflector_move_for_access',
    700 + result.gain * 3 - route.length * 8 + (h.roles[actor.ink]?.capacity ? 50 : 0), test, result.destination);
    trials.push({ ...offer, alignment: { ...result, mirror, placement: to, distanceToMarks: -result.gain } });
  }
  return trials.sort((a, b) => b.score - a.score)[0];
}

function sharedAccessOffer(scene: Scene, h: History, o: NativeObservation, rows: NativeRows): Offer | undefined {
  const law = h.transfer?.support;
  if (!law?.subject || !h.shape || scene.actors.length !== 2 || !scene.goals.length) return;
  const [pusher] = scene.actors.filter(actor => (h.roles[actor.ink]?.capacity ?? 0) > 0 && !h.roles[actor.ink]?.pull);
  const [puller] = scene.actors.filter(actor => h.roles[actor.ink]?.pull && !h.roles[actor.ink]?.capacity);
  if (!pusher || !puller) return;
  const push = observedDirections(h, pusher.ink), pull = observedDirections(h, puller.ink);
  const motions = push.filter(direction => pull.some(peer => peer.action === direction.action && key(peer.axis) === key(direction.axis)))
    .map(({ action, axis: [dx, dy] }) => ({ action, dx, dy }));
  if (motions.length !== 4) return;
  const { pitch, phase: [x, y], floor } = h.shape;
  const grid = { columns: Math.floor(((rows[0]?.length ?? 0) - x) / pitch), rows: Math.floor((rows.length - y) / pitch),
    cellWidthPx: pitch, cellHeightPx: pitch, originXPx: x, originYPx: y };
  const box = (cell: Cell): NativeBox => {
    const [column, row] = point(cell), l = x + column * pitch, t = y + row * pitch;
    return [l, t, l + pitch - 1, t + pitch - 1];
  };
  const board = boardOf({ grid, floor, currentActor: box(scene.active.cell) }, rows, o.available_action_refs, motions);
  const at = (cell: Cell) => board.index(box(cell));
  const cellOf = (index: number) => key([index % grid.columns, Math.floor(index / grid.columns)]);
  const crossing = h.pendingCrossing;
  if (crossing) {
    const landing = cellOf(board.index(crossing.landing));
    const path = walks(scene, h, scene.active).get(landing);
    if (path?.route.length) return { ink: scene.active.ink, steps: path.route, kind: 'test_the_reserved_crossing', score: 850,
      access: { ...crossing, committing: false, crossing: true }, target: landing };
  }
  const crates = [...scene.tiles].flatMap(([cell, tile]) => portable(tile) && tile.pixels.map(ink => color(o, ink)).join(',') === law.subject!.join(',') ? [at(cell)] : []);
  if (!crates.length) return;
  const actors = [at(pusher.cell), at(puller.cell)] as const, active = scene.active.ink === pusher.ink ? 0 : 1;
  const dry = new Set([...actors, ...crates, ...[...scene.tiles].flatMap(([cell, tile]) => (tile.passable || supported(scene, h, cell))
    && !tile.object && !tile.mirror && !tile.plate && !tile.gate ? [at(cell)] : []), ...scene.goals.map(at)]);
  const medium = new Set([...scene.tiles].flatMap(([cell, tile]) => isKnownMedium(tile, h, o) ? [at(cell)] : []));
  const initial: CargoState = { actors, active, crates, supports: [], cost: 0 };
  h.accessAnchor ??= scene.active.cell;
  for (const target of accessBridges(board, [actors[active]], scene.goals.map(at), dry, medium, crates.length).slice(0, 4)) {
    if (mechanismDisposition({ evidence: law.evidence, consumptionRisk: true, objectiveGain: target.gain > 0 }) !== 'commit') continue;
    const move = firstCargoMove(board, initial, dry, target.placements, -1, []);
    if (!move) continue;
    const actor = move.actor === 0 ? pusher : puller;
    const source = cellOf(move.from), destination = cellOf(move.to), actorEnd = cellOf(move.end);
    const [startX, startY] = point(h.accessAnchor), [landX, landY] = point(cellOf(target.landing));
    const region = [landY < startY ? 'upper' : landY > startY ? 'lower' : '', landX < startX ? 'left' : landX > startX ? 'right' : ''].filter(Boolean).join('-') || 'adjacent';
    const access = { source: box(source), footing: board.boxes[move.support ? move.to : target.footing]!, landing: board.boxes[target.landing]!,
      region, evidence: law.evidence, remaining: target.gap + target.placements.length - 1, committing: move.support && active === move.actor,
      completes: target.placements.length === 1 };
    const test = JSON.stringify(['shared_access', source, destination, actor.ink, move.action, o.frame_hash]);
    if (h.guarded.includes(test)) continue;
    const steps: Step[] = [];
    let from = actor.cell;
    for (const step of move.path) {
      const to = cellOf(board.index(step.position));
      steps.push({ action: command(step.action), from, to, actor: actor.ink, tile: tileKey(scene.tiles.get(to)) });
      from = to;
    }
    steps.push({ action: command(move.action), from, to: actorEnd, actor: actor.ink, contact: source, tile: tileKey(scene.tiles.get(source)),
      ...(move.actor === 0 ? { probeLanding: { cell: destination, glyph: tileKey(scene.tiles.get(destination)) } } : {}),
      ...(move.support ? { supportAccess: destination } : { cargoReceipt: { from: source, to: destination, glyph: tileKey(scene.tiles.get(source)) } }) });
    return { ink: actor.ink, steps: active === move.actor ? steps : [actorSwitch(scene, h, actor)],
      kind: access.committing ? 'build_the_reserved_crossing' : 'reserve_a_resource_for_reachable_access', score: 850, test, access };
  }
}

const selectionSetupKey = (observation: NativeObservation, test: string) => JSON.stringify(['object_selection', observation.frame_hash, test]);

// A square projection on a non-walkable medium is visually distinct
// from an actor preview. Accept only an unchanged, single predicted
// aperture onto that medium when exactly one repeated subject disappears.
function projectedSubjectOutline(scene:Scene,h:History,step:RelayStep,cell:number):boolean {
  const field=h.relayField, subjects=step.before.subjects, after=step.after.subjects;
  if(!field?.cargoGlyph||!subjects||!after||subjects.length!==after.length+1||
    !after.every(p=>subjects.includes(p))||step.projected.length!==1||
    step.action!==h.trigger||field.waterInks[cell]===undefined)return false;
  const tile=scene.tiles.get(decodeCell(cell));
  const middle=tile&&Math.floor(tile.pixels.length/2);
  return !!tile && tile.pixels.length>=9 && tile.object && tileKey(tile)!==field.cargoGlyph &&
    tile.pixels.every((p,i)=>i===middle?p===field.waterInks[cell]:p===tile.pixels[0]) &&
    tile.pixels[0]!==field.waterInks[cell];
}

function actorStepIsBound(scene: Scene, h: History, observation: NativeObservation, step: Step): boolean {
  const direction = step.tile && observedDirections(h, step.actor).find(candidate => candidate.action === step.action.action_ref);
  const destination = step.contact ?? step.to ?? (direction ? next(step.from, direction.axis) : undefined);
  const choice = materialChoice(observation,step.action);
  return !h.rejectedLossChoices?.includes(choice) && !h.rejectedGameOverChoices?.includes(choice)
    && scene.active.ink === step.actor && scene.active.cell === step.from
    && (step.tile === undefined || !!destination && tileKey(scene.tiles.get(destination)) === step.tile)
    && (!step.probeLanding || tileKey(scene.tiles.get(step.probeLanding.cell)) === step.probeLanding.glyph
      && !scene.actors.some(actor => actor.cell === step.probeLanding!.cell))
    && (!step.loads || scene.tiles.get(step.to!)?.gate?.open !== false
      && JSON.stringify(loadCells(scene)) === JSON.stringify(step.loads.from));
}

function bindObservedMechanisms(h: History, scene: Scene, o: NativeObservation, mechanisms: readonly ObservedMechanism[]) {
  if (!h.shape || !h.transfer || !mechanisms.length) return;
  const { mask, pitch } = h.shape;
  const silhouette = Array.from({ length: pitch * pitch }, (_, index) => mask.includes(index) ? 1 : 0).join('');
  const patterns = new Set([...scene.tiles.values()].filter(portable).map(tile => tile.pixels.map(ink => color(o, ink)).join(',')));
  const compatible = mechanisms.filter(witness => witness.footprint.every(size => size === pitch)
    && (witness.epoch < o.level_epoch || witness.epoch === o.level_epoch && witness.supportsActor));
  if (!compatible.length) return;
  const support = compatible.filter(witness => witness.effect === 'replace_surface' && witness.consumesSubject
    && witness.context.length === 1 && patterns.has(witness.subject.join(','))
    && [...scene.tiles.values()].some(tile => tile.uniform && color(o, tile.pixels[0]!) === witness.context[0]));
  if (!h.transfer.support && support.length === 1) {
    const witness = support[0]!;
    h.transfer.support = { medium: witness.context[0]!, pattern: [...witness.result], subject: witness.subject, evidence: witness.evidence };
  }
  for (const witness of support) if (witness.supportsActor) {
    for (const [cell, tile] of scene.tiles) {
      if (tile.pixels.length === witness.result.length && tile.pixels.every((ink, index) => color(o, ink) === witness.result[index])) {
        h.supports[cell] = tileKey(tile);
      }
    }
  }
  for (const actor of scene.actors) {
    const tint = color(o, actor.ink);
    const role = h.roles[actor.ink] ?? { moved: false, contact: false, capacity: 0, effects: {} };
    for (const witness of compatible) {
      if (witness.subject[0] !== tint || witness.subject[1] !== silhouette) continue;
      if (witness.effect === 'translate_actor' && witness.context.length === 1 && o.available_action_refs.includes(witness.context[0]!)) {
        const axis = witness.result.map(Number) as unknown as Point;
        if (cardinal.some(candidate => key(candidate) === key(axis))
          && !(role.controls ?? []).some(known => known.action === witness.context[0] || key(known.axis) === key(axis))) {
          role.controls = [...(role.controls ?? []), { action: witness.context[0]!, axis, evidence: witness.evidence }];
          role.moved = true;
        }
      }
      if (!patterns.has(witness.context.join(','))) continue;
      if (witness.effect === 'push_object') {
        role.contact = true;
        role.capacity = Math.max(role.capacity, 1);
        role.effects.push_object ??= witness.evidence;
      }
      if (witness.effect === 'pull_object' && !role.pull) {
        role.contact = true;
        role.pull = witness.evidence;
      }
    }
    h.roles[actor.ink] = role;
    h.transfer.roles[tint] = role;
  }
}

function brightDestinations(scene: Scene, shape: Shape, palette: readonly string[]) {
  const repeats = new Map<number, Cell[]>();
  for (const [cell, tile] of scene.tiles) {
    const ink = tile.pixels[0]!;
    if (!tile.uniform || lightness(palette[ink]) <= lightness(palette[shape.floor])) continue;
    const group = repeats.get(ink) ?? [];
    group.push(cell);
    repeats.set(ink, group);
  }
  const candidates = [...repeats.values()].filter(group => group.length === scene.actors.length);
  return candidates.length === 1 ? candidates[0] : undefined;
}

function applyReflectedRoster(h: History, o: NativeObservation, rows: NativeRows, witness: ObservedMechanism) {
  if (h.reflectedRoster === witness.evidence) return;
  const grid = inferFrameRoleGrid(rows), pitch = witness.footprint[0];
  if (!grid || grid.cellWidthPx !== pitch || grid.cellHeightPx !== pitch) return;
  const floor = proposeFrameRoles(rows, o.palette ?? [], grid)?.floor?.color;
  const paletteIndex = (tint: string) => o.palette ? o.palette.indexOf(tint) : Number(tint);
  const inks = witness.subject.map(paletteIndex);
  const mask = Array.from(witness.result[0] ?? '').flatMap((value, index) => value === '1' ? [index] : []);
  const [trigger, evidence] = witness.context;
  if (floor === undefined || inks.length !== 2 || new Set(inks).size !== 2 || inks.some(ink => !Number.isInteger(ink) || ink < 0)
    || !mask.length || !trigger || !evidence || !o.available_action_refs.includes(trigger)) return;
  const shape: Shape = { pitch, phase: [grid.originXPx, grid.originYPx], mask, inks, floor, backing: backingColor(rows) };
  const projectionInk = paletteIndex(witness.result[1] ?? '');
  if (!decode(rows, shape, { ...h, goals: [], projectionInk })) return;
  restoreRoles(h, shape, o);
  h.goals = [];
  delete h.destinationGroups;
  delete h.relay;
  delete h.relayField;
  delete h.platformPlan;
  delete h.platformField;
  h.reflectedRoster = witness.evidence;
  h.selections[inks[1]!] = witness.evidence;
  h.trigger = trigger;
  h.projectionInk = projectionInk;
  if (h.transfer) {
    h.transfer.trigger = trigger;
    h.transfer.triggerEvidence = evidence;
    h.transfer.projectionColor = color(o, projectionInk);
  }
}

function observeActorCompletion(first: NativeRows, frames: readonly NativeRows[], proposal: Proposal, index: number, h: History, nextLevel?: NativeRows) {
  const shape = h.shape, step = proposal.steps[index];
  if (!shape || !step) return undefined;
  const before = decode(first, shape, h);
  if (!before) return undefined;
  const goals = proposal.offer.destinations ?? (step.platform && h.platformField ? [decodeCell(h.platformField.goal)] : before.goals);
  if (goals.length !== before.actors.length || new Set(goals).size !== goals.length || goals.some(goal => !before.tiles.has(goal))) return undefined;
  const alreadyPlaced = goals.every(goal => before.actors.some(piece => piece.cell === goal));
  const positions = before.actors.map(piece => {
    const projected = step.relay?.after.actors[shape.inks.indexOf(piece.ink)];
    const joint = step.expectedActors?.find(actor => actor.ink === piece.ink)?.to;
    return { ink: piece.ink, cell: projected === undefined ? joint ?? (piece.ink === step.actor ? step.to : undefined) ?? piece.cell
      : decodeCell(projected) };
  });
  if (!goals.every(goal => positions.some(piece => piece.cell === goal))) return undefined;
  const origins = before.actors.map(piece => piece.cell);
  const shown = [...goals, ...origins].map(point);
  const [x, y] = shape.phase, pitch = shape.pitch;
  const bounds: NativeBox = [x + Math.min(...shown.map(([col]) => col)) * pitch, y + Math.min(...shown.map(([, row]) => row)) * pitch,
    x + (Math.max(...shown.map(([col]) => col)) + 1) * pitch - 1, y + (Math.max(...shown.map(([, row]) => row)) + 1) * pitch - 1];
  if (alreadyPlaced) return proposal.offer.kind === 'test_complete_destination_arrangement' ? {
    resolutionCompletion: { frameIndex: null, bounds },
    reviewEvidence: 'The arrangement at submission shows all of the marked destinations occupied together.',
  } : undefined;

  const affected = new Set([...origins, ...goals, ...before.plates, ...Object.keys(h.supports), ...Object.keys(h.gates),
    ...(step.relay?.projected ?? step.platform?.projected ?? []).map(decodeCell),
    ...(step.relay?.after.loads ?? step.platform?.after.loads ?? []).map(decodeCell),
    ...(step.relay?.after.supports ?? []).map(decodeCell),
    ...(h.relayField?.platforms ?? h.platformField?.platforms ?? []).map(mark => decodeCell(mark.cell))]);
  if (step.relay?.projected.length) for (const [index, piece] of positions.entries()) {
    const landing = encode(piece.cell);
    if (!step.relay.projected.includes(landing) || piece.cell === origins[index]) continue;
    const route = reflectedRoute(h.relayField, step.relay, encode(origins[index]!), landing);
    if (!route) continue;
    for (let distance = 0; distance < route.span; distance++) {
      affected.add(decodeCell(route.center + distance * route.departure));
      affected.add(decodeCell(route.center + distance * route.arrival));
    }
  }
  const anchors = [...before.tiles].filter(([cell, tile]) => !affected.has(cell) && !tile.preview && !tile.gate
    && !tile.object && !tile.mirror && tile.plateAccent === null && !background(tile, shape));
  if (anchors.length < 6) return undefined;
  const pixelsAt = (rows: NativeRows, cell: Cell) => {
    const [column, row] = point(cell);
    return readTile(rows, x + column * pitch, y + row * pitch, pitch);
  };
  const sameSize = (rows: NativeRows) => rows.length === first.length && rows.every((row, index) => row.length === first[index]!.length);
  const samePixels = (left: readonly number[], right: readonly number[]) => left.every((ink, index) => ink === right[index]);
  const distinctAnchors = nextLevel && sameSize(nextLevel) ? anchors.flatMap(([cell, tile]) => {
    const nextPixels = pixelsAt(nextLevel, cell);
    return samePixels(tile.pixels, nextPixels) ? [] : [{ cell, before: tile.pixels }];
  }) : [];
  const footprintMatches = (rows: NativeRows) => positions.every((piece, index) => {
    const start = origins[index]!;
    if (motif(pixelsAt(rows, piece.cell), shape.mask, shape.floor)?.ink !== piece.ink) return false;
    return start === piece.cell || motif(pixelsAt(rows, start), shape.mask, shape.floor)?.ink !== piece.ink;
  });
  const proof = observedCompletionFrame(frames, bounds, rows => {
    if (!sameSize(rows)) return false;
    const scene = decode(rows, shape, h);
    const tracked = scene && positions.every(piece => scene.actors.some(actor => actor.ink === piece.ink && actor.cell === piece.cell));
    if (!tracked && (!step.relay?.projected.length || !footprintMatches(rows))) return false;
    const stable = anchors.filter(([cell, tile]) => samePixels(pixelsAt(rows, cell), tile.pixels)).length;
    if (stable >= anchors.length * 0.95) return true;
    // A reflected arrival can flash across the board. Compare only sites that
    // distinguish the two levels before accepting such an animation image.
    if (!step.relay?.projected.length || distinctAnchors.length < 6 || !footprintMatches(rows)) return false;
    const stillOnOldBoard = distinctAnchors.filter(({ cell, before }) => samePixels(pixelsAt(rows, cell), before)).length;
    return stillOnOldBoard > distinctAnchors.length / 2;
  });
  return proof ? { resolutionCompletion: proof,
    ...(step.relay && goals.length === 2 ? { resolutionObservation: {kind:'shared_arrival',frame:proof.frameIndex,
      pieces:positions.map(p=>({ink:p.ink,cell:point(p.cell)}))} } : {}),
    reviewEvidence: goals.length === 1
    ? 'The winning animation shows the controlled piece on the marked destination.'
    : 'The winning animation shows all of the marked destinations occupied together in one frame.' } : undefined;
}

function describeUnverifiedActorArrival(first: NativeRows, proposal: Proposal, index: number, history: History) {
  const step = proposal.steps[index];
  const destination = step?.to;
  if (!destination || destination === step.from || !actorDestinations(proposal.offer, history).includes(destination)) return;
  const reviewEvidence = `The last move was projected to place the controlled piece on the mark at ${boardSquare(destination)}. The images of the return leave that arrival unverified before the game advanced.`;
  const shape = history.shape;
  const scene = shape && decode(first, shape, history);
  if (!shape || !scene?.tiles.has(destination) || !scene.actors.some(actor => actor.ink === step.actor && actor.cell === step.from)) {
    return { reviewEvidence };
  }
  const origin = actorCellBounds(shape, step.from), goal = actorCellBounds(shape, destination);
  return {
    reviewEvidence,
    resolutionCompletion: { frameIndex: null, effectOnly: true as const, bounds: encloseReturnRegions(origin, [goal]),
      focus: [{ label: 'Controlled piece before the move', box: origin },
        { label: scene.goals.includes(destination) ? 'Marked destination before the move' : 'Projected destination', box: goal }],
      projectedMove: projectedMoveBetween(origin, goal, 'Projected final move') },
  };
}

function occupiedCoverageFrame(coverage: Coverage, frames: readonly NativeRows[]) {
  const bounds = coverageBounds(coverage, [...coverage.goals, ...coverage.controls, coverage.gate]);
  const proof = observedCompletionFrame(frames, bounds, frame => {
    const reading = readCoverage(coverage, frame);
    return !!reading && coverage.goals.every(site => reading.subjects.includes(site))
      && coverage.controls.every(site => reading.pieces.includes(site));
  });
  return proof ? { resolutionCompletion: proof,
    reviewEvidence: 'The winning animation shows both pieces on the destination marks while each linked control remains occupied.' } : undefined;
}

function coverageBounds(coverage: Coverage, locations: readonly number[]): NativeBox {
  const sites = locations.map(site => sitePoint(coverage.grid, site));
  const columns = sites.map(point => point[0]!), rows = sites.map(point => point[1]!);
  const margin = Math.floor(coverage.grid.pitch / 2);
  return [Math.min(...columns) - margin, Math.min(...rows) - margin,
    Math.max(...columns) + margin, Math.max(...rows) + margin];
}

function reportLostLanding(before: NativeObservation, first: NativeRows, second: NativeRows, frames: readonly NativeRows[],
  h: History, step: Step) {
  const shape = h.shape;
  if (!shape || step.action.action_ref !== h.trigger) return;
  const scene = decode(first, shape, h);
  if (!scene) return;
  const projected = unsupportedActorProjection(scene, h, before);
  if (!projected) return observeContactAfterArrival(before, scene, first, frames, h, shape, step);
  const { cell: landing, medium } = projected;
  const focus = [actorCellFocus(shape, step.from, 'Selected piece before the command'),
    actorCellFocus(shape, landing, 'Outlined landing with no recorded foothold')];
  const arrival = actorInkAt(first, focus[1]!.box, step.actor) === 0 && actorInkAt(second, focus[1]!.box, step.actor) > 0
    && actorInkAt(first, focus[0]!.box, step.actor) > 0 && actorInkAt(second, focus[0]!.box, step.actor) === 0;
  const observed = `The preview pointed to ${boardSquare(landing)} on the ${colorName(medium, before.palette ?? [])} surface, where no known foothold was visible.`
    + (arrival ? ` The returned image shows the ${appearance(before, step.actor)}’s color at that square.` : '');
  const resolutionAnimation = observedTrackedRegions(frames, second, focus);
  return { observed, ...(resolutionAnimation ? { resolutionAnimation } : {}) };
}

function unsupportedActorProjection(scene: Scene, h: History, observation: NativeObservation) {
  const shape = h.shape, ink = h.projectionInk, medium = mediumInk(h, observation), command = h.trigger;
  if (!shape || ink === undefined || medium === undefined || !command) return;
  const landings = [...scene.tiles].filter(([cell, tile]) => {
    if (tile.passable || tile.plate || tile.gate || scene.goals.includes(cell) || supported(scene, h, cell)) return false;
    const glyph = motif(tile.pixels, shape.mask);
    return glyph?.ink === ink && glyph.floor === medium && glyph.marker === null && !shape.inks.includes(ink);
  });
  if (landings.length === 1) return { cell: landings[0]![0], medium, command };
}

function observeContactAfterArrival(before: NativeObservation, scene: Scene, first: NativeRows, frames: readonly NativeRows[],
  h: History, shape: Shape, step: Step) {
  const projection = h.projectionInk;
  if (projection === undefined || shape.inks.includes(projection)) return;
  const origins = observedMoverOrigins(scene, h, shape, before);
  const possible = [...scene.tiles].flatMap(([cell, tile]) => {
    const glyph = motif(tile.pixels, shape.mask);
    if (glyph?.ink !== projection || glyph.marker !== null || glyph.floor !== shape.floor) return [];
    const destination = actorCellFocus(shape, cell, 'Outlined landing');
    return origins.flatMap(actor => {
      if (actor.cell === cell || actorInkAt(first, destination.box, actor.ink)) return [];
      const source = actorCellFocus(shape, actor.cell, 'Starting square of the piece that moved');
      const frame = frames.findIndex(rows => actorInkAt(rows, source.box, actor.ink) === 0
        && actorInkAt(rows, destination.box, actor.ink) >= shape.mask.length - 1);
      return frame < 0 ? [] : [{ cell, source, destination, frame, actor }];
    });
  });
  if (possible.length !== 1) return;
  const { cell, source, destination, frame, actor } = possible[0]!;
  const arrival = frames[frame]!;
  const knownInks = new Set([shape.floor, shape.backing, projection, mediumInk(h, before), ...origins.map(item => item.ink)]);
  const contacts = cardinal.flatMap(axis => {
    const adjacent = next(cell, axis), tile = scene.tiles.get(adjacent);
    if (!tile || tile.uniform || tile.plate || tile.gate || tile.mirror) return [];
    const neighbor = actorCellFocus(shape, adjacent, 'Neighboring sprite');
    return [...new Set(tile.pixels)].flatMap(ink => {
      if (knownInks.has(ink) || actorInkAt(arrival, destination.box, ink) !== 0) return [];
      const original = actorInkAt(first, neighbor.box, ink);
      if (original < 2 || original !== actorInkAt(arrival, neighbor.box, ink)) return [];
      const contact = frames.findIndex((rows, index) => {
        if (index <= frame) return false;
        const across = actorInkAt(rows, destination.box, ink);
        return across >= 2 && original - actorInkAt(rows, neighbor.box, ink) === across;
      });
      return contact < 0 ? [] : [{ adjacent, neighbor, ink, contact }];
    });
  });
  const named = actor.ink === step.actor ? '' : `SIC associated the command with the ${appearance(before, step.actor)}. `;
  const moved = `${named}The animation shows the ${appearance(before, actor.ink)} at the outlined landing at ${boardSquare(cell)}.`;
  if (contacts.length !== 1) {
    const resolutionAnimation = observedTrackedRegions(frames, arrival, [source, destination]);
    return { observed: moved, ...(resolutionAnimation ? { resolutionAnimation } : {}) };
  }
  const { adjacent, neighbor, ink, contact } = contacts[0]!;
  const color = colorName(ink, before.palette ?? []);
  const resolutionAnimation: NativeReturnAnimation = { beforeFrameIndex: frame, frameIndex: contact,
    bounds: encloseReturnRegions(destination.box, [neighbor.box]), comparison: 'tracked_sites',
    focus: [destination, { ...neighbor, label: `Neighboring ${color} sprite` }] };
  return {
    observed: `${moved} Later, ${color} pixels appear on the landing as the sprite at ${boardSquare(adjacent)} loses the same number. Landing beside that sprite may be unsafe.`,
    resolutionAnimation,
  };
}

function observedMoverOrigins(scene: Scene, h: History, shape: Shape, observation: NativeObservation) {
  const found = new Map(scene.actors.map(actor => [actor.ink, actor.cell]));
  const extra = new Map<number, Cell[]>();
  for (const [cell, tile] of scene.tiles) {
    if (tile.uniform || tile.gate || tile.mirror) continue;
    const glyph = motif(tile.pixels, shape.mask, shape.floor);
    if (!glyph || found.has(glyph.ink)) continue;
    const role = h.roles[glyph.ink] ?? h.transfer?.roles[color(observation, glyph.ink)];
    if (!role?.moved) continue;
    const locations = extra.get(glyph.ink) ?? [];
    locations.push(cell);
    extra.set(glyph.ink, locations);
  }
  for (const [ink, cells] of extra) if (cells.length === 1) found.set(ink, cells[0]!);
  return [...found].map(([ink, cell]) => ({ ink, cell }));
}

function actorCellFocus(shape: Shape, cell: Cell, label: string) {
  const { phase, pitch } = shape;
  const [column, row] = point(cell), left = phase[0] + column * pitch, top = phase[1] + row * pitch;
  return { label, box: [left, top, left + pitch - 1, top + pitch - 1] as NativeBox };
}

function actorInkAt(rows: NativeRows, [left, top, right, bottom]: NativeBox, ink: number) {
  return rows.slice(top, bottom + 1).reduce((sum, row) =>
    sum + row.slice(left, right + 1).filter(value => value === ink).length, 0);
}

function checkLearnedExchange(before: Scene, after: Scene, h: History, o: NativeObservation, action: string) {
  const actor = before.active;
  const sample = matchingRemoteExchange(before, h, o, actor, actor.cell, action);
  if (!sample) return;
  const first = next(actor.cell, sample.offsets[0]), second = next(actor.cell, sample.offsets[1]);
  if (after.actors.some(peer => peer.cell === first || peer.cell === second)) return;
  if (tileKey(before.tiles.get(first)) === tileKey(after.tiles.get(second))
    && tileKey(before.tiles.get(second)) === tileKey(after.tiles.get(first))) return;
  (h.contradictedExchanges ??= []).push(exchangeTrialKey(actor.ink, sample));
}

function matchingRemoteExchange(scene: Scene, h: History, o: NativeObservation, actor: Actor, stance: Cell, action: string) {
  return h.roles[actor.ink]?.exchanges?.find(sample => {
    if (sample.action !== action || h.contradictedExchanges?.includes(exchangeTrialKey(actor.ink, sample))) return false;
    const first = next(stance, sample.offsets[0]), second = next(stance, sample.offsets[1]);
    if (scene.actors.some(peer => peer.cell === first || peer.cell === second)) return false;
    const a = patternColors(o, scene.tiles.get(first)), b = patternColors(o, scene.tiles.get(second));
    const [left, right] = sample.patterns;
    return (a === left && b === right) || (a === right && b === left);
  });
}

const exchangeTrialKey = (actor: number, sample: RemoteExchange) =>
  JSON.stringify(['remote_exchange', actor, sample.action, sample.offsets, [...sample.patterns].sort()]);

const patternColors = (o: NativeObservation, tile: Tile | undefined) => JSON.stringify(tile?.pixels.map(ink => color(o, ink)) ?? []);

function measureBeforeContact(scene: Scene, h: History, direct: Offer | undefined, contact: Offer | undefined) {
  if (direct?.kind !== 'calibrate_actor_action' || h.directions.length >= cardinal.length || !contact?.test
    || contact.target === undefined || contact.steps[0]?.select !== contact.ink || !scene.tiles.get(contact.target)?.object) return;
  // The other actor keeps its approach unless this probe can enter it or move one of its controls.
  const nearby = cardinal.map(axis => next(scene.active.cell, axis)).filter(cell => {
    const tile = scene.tiles.get(cell);
    return tile && !(tile.uniform && tile.pixels[0] === h.shape?.backing);
  });
  if (nearby.some(cell => !scene.tiles.get(cell)?.passable || scene.tiles.get(cell)?.object || scene.plates.includes(cell))
    || scene.plates.includes(scene.active.cell) || nearby.includes(contact.target)
    || contact.steps.slice(1).some(step => nearby.includes(step.from) || step.to !== undefined && nearby.includes(step.to))) return;
  return direct;
}

function markedSupport(pixels: number[], mask: number[]) {
  const outside = pixels.filter((_, index) => !mask.includes(index));
  if (outside.length < 4) return;
  const [a, b, c] = outside;
  const floor = a === b || a === c ? a : b === c ? b : undefined;
  if (floor === undefined) return;
  const accents = outside.filter(ink => ink !== floor);
  return accents.length === 1 ? { floor, accent: accents[0]! } : undefined;
}

function reverseExchangeOffer(scene: Scene, h: History, o: NativeObservation): Offer | undefined {
  const trial = h.exchangeTrial;
  if (!trial || trial.sample.evidence !== o.observation_ref || !o.available_action_refs.includes(trial.sample.action)
    || !boundExchange(scene, trial)) return;
  const { ink, cell } = scene.active;
  return { ink, kind: 'verify_remote_exchange_reversal', score: 150,
    steps: [{ action: command(trial.sample.action), actor: ink, from: cell, exchangeTrial: trial }] };
}

function boundExchange(scene: Scene, trial: ExchangeTrial) {
  return trial.cells.every((cell, index) => tileKey(scene.tiles.get(cell)) === trial.glyphs[index]);
}

function observedRemoteTrial(before: Scene, after: Scene, contact: Cell, action: string, o: NativeObservation): ExchangeTrial | undefined {
  const cells = remoteSwap(before, after, contact);
  if (!cells) return;
  const [x, y] = point(before.active.cell);
  const offset = (cell: Cell): Point => { const [u, v] = point(cell); return [u - x, v - y]; };
  const [first, second] = cells;
  return {
    cells,
    glyphs: [tileKey(after.tiles.get(first)), tileKey(after.tiles.get(second))],
    sample: { action, offsets: [offset(first), offset(second)],
      patterns: [patternColors(o, after.tiles.get(first)), patternColors(o, after.tiles.get(second))], evidence: o.observation_ref },
  };
}

function remoteSwap(before: Scene, after: Scene, excluded?: Cell): ExchangePair | undefined {
  if (before.active.ink !== after.active.ink || before.actors.length !== after.actors.length
    || before.actors.some(actor => !after.actors.some(peer => peer.ink === actor.ink && peer.cell === actor.cell && peer.marker === actor.marker))) return;
  const changed = [...before.tiles].filter(([cell, tile]) => tileKey(tile) !== tileKey(after.tiles.get(cell)));
  if (changed.length !== 2) return;
  const [first, left] = changed[0]!, [second, right] = changed[1]!;
  if (left.uniform || right.uniform || first === excluded || second === excluded
    || before.actors.some(actor => actor.cell === first || actor.cell === second)) return;
  if (tileKey(left) === tileKey(after.tiles.get(second)) && tileKey(right) === tileKey(after.tiles.get(first))) return [first, second];
}

function reversedExchange(before: Scene, after: Scene, trial: ExchangeTrial) {
  return boundExchange(before, trial) && !!remoteSwap(before, after)?.every((cell, index) => cell === trial.cells[index]);
}

function changedApproach(p: Proposal, index: number, scene: Scene, observation: NativeObservation): InterruptedApproach | undefined {
  const step = p.steps[index], upcoming = p.steps[index + 1];
  const approach = p.offer.approach;
  if (!approach || observation.state !== 'NOT_FINISHED' || !step?.to || !upcoming?.to || upcoming.tile === undefined
    || scene.active.cell !== step.to || scene.active.cell !== upcoming.from || scene.active.ink !== upcoming.actor
    || !scene.tiles.has(upcoming.to) || tileKey(scene.tiles.get(upcoming.to)) === upcoming.tile) return;
  return { approach, ink: upcoming.actor, remaining: p.offer.steps.length - index - 1,
    landing: upcoming.to, evidence: observation.observation_ref };
}

function approachStep(step: Step) {
  return JSON.stringify([step.actor, step.action.action_ref, step.select, step.from, step.to, step.tile]);
}

const changedApproachResult = 'The next square on the route changed appearance. SIC must check it on the updated board before proceeding.';

function describeSelectionCheck(observation: NativeObservation, prior: Scene, current: Scene | null, target: number,
  rows: NativeRows, shape: Shape) {
  const name = (ink: number) => `${colorName(ink, observation.palette ?? [])} piece`;
  if (current?.active.marker != null) {
    const { active } = current;
    const retained = prior.actors.every(piece => current.actors.some(returned => returned.ink === piece.ink && returned.cell === piece.cell));
    return [`The selection mark is on the ${name(active.ink)} at ${boardSquare(active.cell)}.`,
      prior.active.ink !== active.ink ? `It left the ${name(prior.active.ink)}.` : '',
      retained ? 'The pieces stayed on their squares.' : ''].filter(Boolean).join(' ');
  }
  const clicked = prior.actors.find(actor => actor.ink === target);
  const former = prior.active;
  if (!clicked || clicked.marker !== null || former.marker === null || clicked.cell === former.cell) return undefined;
  const at = (cell: Cell) => {
    const [x, y, right, bottom] = actorCellBounds(shape, cell);
    return rows[y]?.[x] === undefined || rows[bottom]?.[right] === undefined
      ? undefined : motif(readTile(rows, x, y, shape.pitch), shape.mask, shape.floor);
  };
  const oldMark = prior.tiles.get(former.cell)?.pixels[former.marker];
  const receiver = at(clicked.cell), source = at(former.cell);
  if (oldMark === undefined || receiver?.ink !== clicked.ink || receiver.marker === null
    || source?.ink !== former.ink || source.marker !== null) return undefined;
  const [left, top] = actorCellBounds(shape, clicked.cell);
  const markerInk = rows[top + Math.floor(receiver.marker / shape.pitch)]?.[left + receiver.marker % shape.pitch];
  return markerInk === oldMark
    ? `The selection mark appeared on the ${name(clicked.ink)} at ${boardSquare(clicked.cell)}. It left the ${name(former.ink)} at ${boardSquare(former.cell)}.`
    : undefined;
}
function describeActorReturn(o: NativeObservation, step: Step, prior: Scene, current: Scene, matched: boolean): string {
  const actor = prior.actors.find(piece => piece.ink === step.actor);
  const after = current.actors.find(piece => piece.ink === step.actor);
  if (step.select !== undefined) return current.active.ink === step.select
    ? 'The selection mark identified the ' + appearance(o, step.select) + ' after the click.'
    : 'The selection mark did not identify the intended piece.';
  if (!actor || !after) return 'The original piece could not be tracked across the two boards.';
  const [x,y] = point(actor.cell), [nextX,nextY] = point(after.cell);
  const distance = Math.abs(nextX-x) + Math.abs(nextY-y);
  const direction = nextX === x ? (nextY > y ? 'down' : 'up') : nextY === y ? (nextX > x ? 'right' : 'left') : null;
  const name = 'The ' + appearance(o, step.actor);
  const movement = !distance ? name + ' stayed on its square.'
    : direction ? name + ' moved ' + distance + (distance === 1 ? ' square ' : ' squares ') + direction + '.'
      : name + ' changed position.';
  if (step.expectedActors?.length && matched) return 'Each piece in the projected transfer reached its expected square.';
  if ((step.loads || step.cargoReceipt || step.reflectorMove) && matched) return movement + ' The object reached its expected position.';
  if (step.to && after.cell !== step.to) return movement + ' The piece did not reach the predicted square.';
  if (!distance && actor.marker !== after.marker) return movement + ' Its selection mark changed.';
  return movement;
}

type CompositionReturn = { observed: string; focus: NativeBoardFocus[] };

function compositionPositions(step: Step, shape: Shape) {
  const positions = new Map<number, Cell>();
  if (step.to) positions.set(step.actor, step.to);
  for (const piece of step.roster ?? []) if (piece.ink !== step.actor) positions.set(piece.ink, piece.cell);
  step.relay?.after.actors.forEach((cell, index) => {
    const ink = shape.inks[index];
    if (ink !== undefined) positions.set(ink, decodeCell(cell));
  });
  for (const piece of step.expectedActors ?? []) positions.set(piece.ink, piece.to);
  return positions;
}

function describeContactObject(step: Step, offer: Offer, index: number, before: Scene, after: Scene, shape: Shape): CompositionReturn | undefined {
  const priorLoads = step.relay?.before.loads ?? step.platform?.before.loads;
  const nextLoads = step.relay?.after.loads ?? step.platform?.after.loads;
  const projected = projectedLoadChange(step);
  const sources = projected?.from ?? priorLoads?.filter(cell => !nextLoads?.includes(cell)).map(decodeCell);
  const destinations = projected?.to ?? nextLoads?.filter(cell => !priorLoads?.includes(cell)).map(decodeCell);
  const approach = step.to && (offer.kind === 'test_displacement_on_withdrawal' || offer.kind === 'test_reachable_object_contact'
    || offer.kind === 'test_reachable_object_composition' || offer.kind === 'test_unmeasured_command_near_object') ? offer.target : undefined;
  const nextContact = step.loads && !projected
    ? offer.steps.slice(index + 1).map(projectedLoadChange).find(change => change?.from.length === 1)?.from[0] : undefined;
  const contact = step.reflectorMove?.from ?? step.cargoReceipt?.from ?? step.contact
    ?? (sources?.length === 1 ? sources[0] : undefined) ?? approach ?? nextContact;
  const tile = contact ? before.tiles.get(contact) : undefined;
  if (!contact || !portable(tile)) return undefined;
  const pattern = tileKey(tile);
  const current = after.tiles.get(contact);
  const name = tile?.mirror ? 'diagonal piece' : 'patterned object';
  if (tileKey(current) === pattern && !after.actors.some(piece => piece.cell === contact)) {
    return { observed: `The ${name} stayed at ${boardSquare(contact)}.`,
      focus: [actorCellFocus(shape, contact, `Unmoved ${name}`)] };
  }
  const target = step.reflectorMove?.to ?? step.cargoReceipt?.to ?? step.probeLanding?.cell
    ?? (destinations?.length === 1 ? destinations[0] : undefined);
  const candidates = target ? [target] : step.contact ? [...after.tiles.keys()] : [];
  const found = candidates.filter(cell => tileKey(after.tiles.get(cell)) === pattern
    && tileKey(before.tiles.get(cell)) !== pattern && !after.actors.some(piece => piece.cell === cell));
  const landing = found.length === 1 ? found[0] : undefined;
  const focus = [actorCellFocus(shape, contact, `${name} before the command`)];
  if (landing) {
    focus.push(actorCellFocus(shape, landing, `${name} after the command`));
    return { observed: `The pattern from ${boardSquare(contact)} appeared at ${boardSquare(landing)}.`, focus };
  }
  if (target) {
    focus.push(actorCellFocus(shape, target, `Predicted position of the ${name}`));
    const appears = before.tiles.get(contact)?.object && !current?.object
      && !before.tiles.get(target)?.object && after.tiles.get(target)?.object;
    if (appears && step.loads && sources?.length === 1 && destinations?.length === 1
      && JSON.stringify(loadCells(after)) === JSON.stringify(step.loads.to)) {
      return { observed: `A movable object left ${boardSquare(contact)} and a movable object appeared at ${boardSquare(target)} as projected. Its visible pattern at the destination differs from the starting pattern.`, focus };
    }
  }
  return { observed: `The pattern at ${boardSquare(contact)} changed. The ${name}’s new position remains unverified.`, focus };
}

function observedControlChange(step: Step, offer: Offer, before: Scene, after: Scene, h: History): CompositionReturn | undefined {
  const release = offer.kind === 'release_tested_relay_control';
  const control = release ? step.from : weightControl(offer);
  if (!control || !h.shape || !before.tiles.has(control) || !after.tiles.has(control)) return undefined;
  const checked = release || step.loads?.from.includes(control) !== step.loads?.to.includes(control);
  if (!checked) return undefined;
  const findings: string[] = [];
  const label = `The control at ${boardSquare(control)}`;
  if (portable(after.tiles.get(control)) && !after.actors.some(actor => actor.cell === control))
    findings.push(`${label} holds a movable object in the return.`);
  else if (after.actors.some(actor => actor.cell === control)) findings.push(`${label} is occupied by a piece.`);
  else if (release && pressureHeld(before, control)) findings.push(`${label} is clear in the return.`);
  else return undefined;
  const focus = [actorCellFocus(h.shape, control, 'Control checked after the command')];
  for (const site of controlPassage(control, h).sites) {
    const prior = before.tiles.get(site)?.gate, current = after.tiles.get(site)?.gate;
    if (!current) continue;
    const status = prior && prior.open !== current.open ? (current.open ? 'opened' : 'closed')
      : current.open ? 'is visibly open' : 'is visibly closed';
    findings.push(`The passage at ${boardSquare(site)} ${status}.`);
    focus.push(actorCellFocus(h.shape, site, 'Passage checked after the command'));
  }
  return { observed: findings.join(' '), focus };
}

function observedHeldPassage(observation: NativeObservation, step: Step, offer: Offer, after: Scene, h: History): CompositionReturn | undefined {
  const held = h.loadHeldGate, shape = h.shape;
  if (!held || !shape) return undefined;
  const placed = step.loadHeldTrial && held.evidence.at(-1) === observation.observation_ref;
  const departed = offer.kind === 'measure_gate_retained_after_actor_leaves';
  if (!placed && !departed) return undefined;
  const onControl = tileKey(after.tiles.get(held.control)) === held.weight;
  const appearance = tileKey(after.tiles.get(held.site));
  const open = appearance === held.open, closed = appearance === h.gateGlyphs?.[held.site]?.closed;
  const retained = departed && held.retained === observation.observation_ref;
  const control = onControl ? `The tracked object is on the control at ${boardSquare(held.control)}.`
    : `The object’s position on the control at ${boardSquare(held.control)} remains unverified.`;
  const passage = open ? `The passage at ${boardSquare(held.site)} ${placed ? 'shows its newly opened appearance'
    : retained ? 'kept its open appearance as the piece moved away' : 'shows the measured open appearance'}.`
    : closed ? `The passage at ${boardSquare(held.site)} shows its closed appearance.`
      : `The open appearance of the passage at ${boardSquare(held.site)} remains unverified.`;
  return { observed: `${control} ${passage}`,
    focus: [actorCellFocus(shape, held.control, 'Control after the command'),
      actorCellFocus(shape, held.site, 'Passage after the command')] };
}

// Measure visible pieces and gate glyphs on the two public boards. Agreement
// with the plan cannot establish an open gate under an obscuring piece.
function readRelayPair(step:RelayStep, before:Scene, after:Scene, field:RelayField, beforeRef:string, afterRef:string) {
  const pieces=after.actors.map(p=>({ink:p.ink,cell:point(p.cell)}));
  const prior=before.actors.map(p=>({ink:p.ink,cell:point(p.cell)}));
  const gates=field.gates.flatMap(g=>{
    const cell=decodeCell(g.cell), old=before.tiles.get(cell)?.gate, now=after.tiles.get(cell)?.gate;
    return old && now ? [{cell:point(cell),before:old.open,after:now.open}] : [];
  });
  const start=step.before.loads.filter(x=>!step.after.loads.includes(x)).map(decodeCell);
  const end=step.after.loads.filter(x=>!step.before.loads.includes(x)).map(decodeCell);
  const from=start[0],to=end[0];
  const tile=from && before.tiles.get(from);
  const shift=from && to && start.length===1 && end.length===1 && tile && portable(tile)
    && tileKey(after.tiles.get(from))!==tileKey(tile) && tileKey(before.tiles.get(to))!==tileKey(tile)
    && tileKey(after.tiles.get(to))===tileKey(tile) && !after.actors.some(p=>p.cell===to)
    ? {from:point(from),to:point(to)} : undefined;
  return {kind:'relay_pair',beforeRef,afterRef,pieces,prior,gates,...(shift?{shift}:{})};
}

function observedPassagesAfterLoadShift(step: Step, before: Scene, after: Scene, h: History): CompositionReturn | undefined {
  const transfer = step.relay ?? step.platform;
  const prior = transfer?.before.loads, projected = transfer?.after.loads;
  const from = step.loads ? projectedLoadChange(step)?.from : prior?.filter(cell => !projected?.includes(cell)).map(decodeCell);
  if (!h.shape || !from?.length && !step.loads?.support) return undefined;
  const shifted = from?.some(cell => portable(before.tiles.get(cell))
    && tileKey(before.tiles.get(cell)) !== tileKey(after.tiles.get(cell)));
  if (!shifted && !step.loads?.support) return undefined;
  const sites = [...new Set([
    ...(h.relayField?.gates.map(gate => decodeCell(gate.cell)) ?? []),
    ...Object.keys(h.gates) as Cell[],
  ])];
  const passages = sites.flatMap(cell => {
    const previous = before.tiles.get(cell)?.gate, current = after.tiles.get(cell)?.gate;
    return previous && current ? [{ cell, open: current.open, changed: previous.open !== current.open }] : [];
  });
  if (!passages.length) {
    return transfer ? { observed: 'The effect on passage access remains unverified in this return.', focus: [] } : undefined;
  }
  const changes = passages.filter(site => site.changed);
  const shown = changes.length ? changes : passages;
  const observed = shown.slice(0, 3).map(({ cell, open, changed }) =>
    `The passage at ${boardSquare(cell)} ${changed ? open ? 'opened' : 'closed' : open ? 'stayed open' : 'stayed closed'}.`).join(' ');
  return { observed, focus: shown.slice(0, 3).map(({ cell }) => actorCellFocus(h.shape!, cell, 'Passage compared after moving the weight')) };
}
function describeCompositionReturn(observation: NativeObservation, step: Step, offer: Offer, index: number, before: Scene, after: Scene,
  shape: Shape, h: History): CompositionReturn | undefined {
  if (offer.battery || step.transport || step.supportTrial || step.subjectTrial) return undefined;
  const name = (ink: number) => `${colorName(ink, observation.palette ?? [])} piece`;
  const focus: NativeBoardFocus[] = [];
  const findings: string[] = [];
  if (offer.kind === 'calibrate_actor_action' && step.select === undefined && before.active.ink === step.actor) {
    focus.push(actorCellFocus(shape, before.active.cell, 'Selected piece before this command'));
    if (after.active.cell !== before.active.cell || after.active.ink !== before.active.ink) {
      focus.push(actorCellFocus(shape, after.active.cell, 'Selected piece in the return'));
    }
    const reversal = offer.calibration?.reversal;
    const returned = reversal && after.active.ink === step.actor && after.active.cell === reversal.from;
    const observed = describeCalibrationReturn(observation, before.active, after.active);
    return { observed: returned ? `${observed} The piece returned to its position before ${observedCommandLabel(reversal.command) ?? 'the previous move'}.` : observed, focus };
  }
  if (step.select !== undefined) {
    const { active } = after;
    if (active.marker === null) return undefined;
    findings.push(`The selection mark is on the ${name(active.ink)} at ${boardSquare(active.cell)}.`);
    if (before.active.ink !== active.ink) findings.push(`It left the ${name(before.active.ink)}.`);
    if (active.ink !== step.select) findings.push(`The click was aimed at the ${name(step.select)}.`);
    if (before.actors.every(piece => after.actors.some(other => other.ink === piece.ink && other.cell === piece.cell)))
      findings.push('The pieces stayed on their squares.');
    focus.push(actorCellFocus(shape, before.active.cell, 'Selection before the click'),
      actorCellFocus(shape, active.cell, 'Selection after the click'));
    return { observed: findings.join(' '), focus };
  }
  const predicted = compositionPositions(step, shape);
  if (!predicted.size && !step.contact && !step.cargoReceipt && !step.reflectorMove && !step.loads) return undefined;
  const predictedLanding = predicted.get(step.actor);
  const actualLanding = after.actors.find(piece => piece.ink === step.actor)?.cell;
  const contrastPeers = offer.kind === 'test_reachable_pressure_composition' && predictedLanding !== undefined
    && actualLanding !== undefined && actualLanding !== predictedLanding;
  for (const piece of before.actors) {
    const actual = after.actors.find(other => other.ink === piece.ink);
    const expected = predicted.get(piece.ink);
    if (!actual || piece.ink !== step.actor && !expected && piece.cell === actual.cell && !contrastPeers) continue;
    const outcome = piece.cell === actual.cell ? `stayed at ${boardSquare(actual.cell)}`
      : `moved from ${boardSquare(piece.cell)} to ${boardSquare(actual.cell)}`;
    findings.push(`The ${name(piece.ink)} ${outcome}.`);
    focus.push(actorCellFocus(shape, piece.cell, piece.cell === actual.cell ? name(piece.ink) : `${name(piece.ink)} before the command`));
    if (piece.cell !== actual.cell) focus.push(actorCellFocus(shape, actual.cell, `${name(piece.ink)} after the command`));
    if (expected && actual.cell !== expected) {
      findings.push(`Its predicted position was ${boardSquare(expected)}.`);
      focus.push(actorCellFocus(shape, expected, `Predicted position of the ${name(piece.ink)}`));
    }
  }
  const heldPassage = observedHeldPassage(observation, step, offer, after, h);
  const object = step.loadHeldTrial && heldPassage ? undefined : describeContactObject(step, offer, index, before, after, shape);
  const observedControl = observedControlChange(step, offer, before, after, h) ?? (!heldPassage
    ? observedPassagesAfterLoadShift(step, before, after, h) : undefined);
  for (const result of [object, observedControl, heldPassage]) {
    if (!result) continue;
    findings.push(result.observed);
    focus.push(...result.focus);
  }
  return findings.length ? { observed: findings.join(' '), focus } : undefined;
}

function describeCoverageReturn(field: Coverage, shape: Shape, observation: NativeObservation,
  first: NativeRows, second: NativeRows, actorsAlreadyDescribed: boolean): CompositionReturn | undefined {
  const before = readCoverage(field, first), after = readCoverage(field, second);
  if (!before || !after) return undefined;
  const square = (site: number) => boardSquare(coverageSite(site, field, shape));
  const boxAt = (site: number, label: string) => actorCellFocus(shape, coverageSite(site, field, shape), label);
  const focus = field.controls.map(control => boxAt(control, 'Linked control'));
  const findings: string[] = [];
  if (!actorsAlreadyDescribed) {
    const name = (side: 0 | 1) => `${colorName(field.inks[side], observation.palette ?? [])} piece`;
    if (before.active !== after.active) {
      findings.push(`The selection mark moved from the ${name(before.active)} to the ${name(after.active)} at ${square(after.subjects[after.active])}.`);
    }
    for (const side of [0, 1] as const) {
      const origin = before.subjects[side], location = after.subjects[side];
      if (side !== before.active && origin === location && before.active === after.active) continue;
      findings.push(origin === location ? `The ${name(side)} stayed at ${square(location)}.`
        : `The ${name(side)} moved from ${square(origin)} to ${square(location)}.`);
      focus.push(boxAt(location, `Returned position of the ${name(side)}`));
      if (origin !== location) focus.push(boxAt(origin, `Starting position of the ${name(side)}`));
    }
  }
  const away = after.pieces.filter(site => !field.controls.includes(site));
  if (away.length) {
    findings.push(`${away.length === 1 ? 'A movable piece is' : 'Movable pieces are'} at ${away.map(square).join(' and ')}.`);
    focus.push(...away.map(site => boxAt(site, 'Movable piece away from a control')));
  }
  findings.push(...field.controls.map(control =>
    `The control at ${square(control)} ${after.pieces.includes(control) ? 'holds a movable piece' : 'is clear of movable pieces'}.`));
  const gate = coverageGateChanged(field, second, after);
  const prior = coverageGateChanged(field, first, before);
  const appearance = gate === undefined ? 'is covered in the return, so its appearance remains unverified'
    : gate ? prior === false ? 'changed from its closed appearance' : 'shows a different pattern from its closed appearance'
      : prior ? 'returned to its closed appearance' : 'shows its closed appearance';
  findings.push(`The passage at ${square(field.gate)} ${appearance}.`);
  focus.push(actorCellFocus(shape, coverageSite(field.gate, field, shape), 'Linked passage'));
  return { observed: findings.join(' '), focus };
}

function showObservedCells(shape: Shape, scene: Scene, cells: readonly Cell[], frames: readonly NativeRows[]) {
  if (cells.some(cell => !scene.tiles.has(cell))) return;
  const visible = cells.map(cell => {
    const [cx, cy] = point(cell);
    return { x: shape.phase[0] + cx * shape.pitch, y: shape.phase[1] + cy * shape.pitch, pixels: scene.tiles.get(cell)!.pixels };
  });
  const frameIndex = frames.findIndex(frame => visible.every(({ x, y, pixels }) => pixels.every((ink, i) =>
    frame[y + Math.floor(i / shape.pitch)]?.[x + i % shape.pitch] === ink)));
  if (frameIndex < 0) return;
  const xs = visible.map(cell => cell.x), ys = visible.map(cell => cell.y);
  const bounds: NativeBox = [Math.min(...xs), Math.min(...ys), Math.max(...xs) + shape.pitch - 1, Math.max(...ys) + shape.pitch - 1];
  return { frameIndex, bounds };
}


export function createObservedActorComposition(policy:Readonly<PhaseResumePolicy>=measuredPhasePolicy,handoff=true,transitions?:TransitionPilot,progress?:Parameters<typeof nextMotion>[5]): NativeFamily<Proposal> {
  let h=fresh(-1);
  let handlePolicy:HandlePolicy|undefined;
  // One observation can be read twice. Keep the failing guard separate
  // from learned history: earlier steps are recorded only after sealing.
  const missedSupports = new WeakMap<NativeObservation, { step: Step; before: NativeObservation; first: number[] }>();
  let controlHolding: Awaited<ReturnType<typeof loadControlHoldingPolicy>> | undefined;
  const family: NativeFamily<Proposal> = {
    id:observedActorCompositionId,
    proposeInGroup(group, o, rows, inputs, remaining, execution) {
      if (group === observedPressureRecoveryGroup) {
        // A single contact beside the active piece can distinguish several similar peers.
        // Let the contact family take that experiment before committing to a roster.
        if (!h.shape && o.revision === 1 && o.palette && findFrameContactTrial(rows,o.palette,o.available_action_refs,2)) {
          h.openingContactEpoch = o.level_epoch;
        }
        if (h.openingContactEpoch === o.level_epoch) return null;
      }
      if (group === observedMechanicsGroup && h.openingContactEpoch !== o.level_epoch) return null;
      return family.propose(o,rows,inputs,remaining,execution);
    },
    async propose(o,rows,_,remaining,execution) {
      if (h.epoch!==o.level_epoch) h={...fresh(o.level_epoch),...(h.transfer?{transfer:h.transfer}:{}),...(h.gripMemory?{gripMemory:h.gripMemory}:{})};
      if(h.battery?.awaitingUndo)observeBatteryRecovery(h.battery,'undo',batteryState(o),o.observation_ref);
      h.available=[...o.available_action_refs];
      const mechanisms = execution?.readObservedMechanisms?.() ?? [];
      const roster = mechanisms.find(witness => witness.effect === 'selectable_reflection_roster' && witness.epoch === o.level_epoch);
      if (roster) applyReflectedRoster(h, o, rows, roster);
      if(h.trigger&&!h.available.includes(h.trigger))delete h.trigger;
      if(!h.trigger&&h.shape&&h.transfer?.trigger&&compatibleRoles(o,h.transfer)
        && h.available.includes(h.transfer.trigger))h.trigger=h.transfer.trigger;
      if(!h.shape&&!h.study&&!h.handleChecked&&o.available_action_refs.includes('ACTION6')){
        h.handleChecked=true;
        handlePolicy??=await loadHandlePolicy();
        const binding=startHandles(rows,o,handlePolicy,h.gripMemory);
        if(binding)h.handles=binding;
      }
      if(h.handles&&!h.handles.suspended){
        handlePolicy??=await loadHandlePolicy();
        const study=h.handles;
        const trial=nextHandles(study,rows,o,remaining,handlePolicy);
        if(trial){
          const evidence=[...new Set([o.observation_ref,study.origin,...trial.flatMap(t=>t.proofs)])];
          const steps:Step[]=[];
          const kind=trial.some(t=>t.activation||t.interaction||t.test&&!study.known[t.test])?'compare_contact_motion':'bring_objects_to_matching_outlines';
          for(const handle of trial){
            const from=motionCell(handle.before.actors[handle.before.active]!);
            const to=motionCell(handle.after.actors[handle.actor]!);
            const [x,y]=handlePoint(study.grid,handle.after.actors[handle.actor]!);
            const action=handle.selection?{action_ref:'ACTION6',data:{x,y}}:command(handle.input);
            const step: Step & {point_binding?:unknown}={handle,action,from,actor:study.ink,
              ...(handle.selection?{select:study.ink}:{to})};
            if(handle.selection)step.point_binding=await ObservedInputDomain.makeLocusWitness(o,rows,[x,y],{reason:kind,evidence});
            steps.push(step);
          }
          const actors=study.pose.actors.map(n=>({ink:study.ink,cell:motionCell(n),marker:null}));
          const view:Scene={active:actors[study.pose.active]!,actors,goals:study.goals.map(g=>motionCell(g.at)),plates:[],tiles:new Map(),destinationGroups:[]};
          const proposal = proposed(o,{kind,steps,ink:study.ink,score:220,evidence,cargoDestinations:view.goals},steps,evidence,h,view);
          if (transitions && (steps.length > 1 || trial[0]?.pressures?.length)) {
            const series = projectHandles(o.observation_ref,study,rows,trial,proposal.actions);
            transitions.planned(series);
            // A single unresolved pressure test is still a native experiment.
            if (steps.length > 1 || series.status === 'complete') return {...proposal,series};
          }
          return proposal;
        }
        study.suspended=true;
      }
      // Re-enter a measured actor interface before extending it from geometry alone.
      let shape=h.shape??(h.transfer
        ? spotSelectableRoster(o,rows,false)??rebindKnownActors(o,rows,h.transfer)??spotSelectableRoster(o,rows,true)
        : spotSelectableRoster(o,rows,true)??spotSelectableRoster(o,rows,false));
      // When all peers are covered, the former lattice is only a candidate.
      // Require every member to reappear on a matched pressure mark.
      const priorGeometry=h.transfer?.motionRoles?.geometry;
      const layered=!shape&&priorGeometry&&h.transfer?.motionRoles
        ?recoverCoveredMotion(o,rows,h,{...priorGeometry,phase:[...priorGeometry.phase],inks:[]},h.transfer.motionRoles):undefined;
      if(layered)shape=layered.shape;
      if (!shape) return null;
      if(shape.inks.length===1&&h.transfer?.goalColor!==undefined){
        const ink=o.palette?o.palette.indexOf(h.transfer.goalColor):Number(h.transfer.goalColor);
        if(Number.isInteger(ink)&&ink>=0)h.goalInk=ink;
      }
      const recovered=layered??(!h.shape&&!h.study&&h.transfer?.motionRoles
        ? recoverCoveredMotion(o,rows,h,shape,h.transfer.motionRoles):undefined);
      if(recovered){shape=recovered.shape;h.study=recovered.study;restoreRoles(h,shape,o);}
      let scene=recovered?.scene??decode(rows,shape,h);
      if(scene&&!h.shape&&!h.study){
        const opened=h.transfer?.motionRoles?transferMotion(h.transfer.motionRoles,scene,shape,o)
          :!h.transfer?startMotionStudy(scene,shape,o,rows,remaining)??startControlledStudy(scene,shape,o,rows):undefined;
        if(opened){h.study=opened;restoreRoles(h,shape,o);}
      }
      if(h.study&&!h.study.suspended){
        const study=h.study;
        const trial=study.passage?undefined:await nextMotion(study,o,rows,remaining,execution,progress);
        const ordinary=trial??(!study.passage?projectedReplacement(study,h,o,rows,remaining):undefined);
        const sequence=ordinary??await passageMotion(study,o,rows,remaining,execution,
          h.directions.map(d=>({action:d.action,axis:toAxis(d.axis),evidence:d.evidence})));
        if(sequence?.[0]?.passage && study.passage && shape.pitch===study.shape.pitch
          && shape.mask.join()===study.shape.mask.join() && shape.phase.join()===study.shape.phase.join()
          && study.inks.length===shape.inks.length && study.inks.every(ink=>shape!.inks.includes(ink))){
          for(const d of study.passage.directions){
            const axis=cardinal.find(pair=>toAxis(pair)===d.axis);
            if(axis&&!h.directions.some(old=>old.action===d.action||toAxis(old.axis)===d.axis))
              h.directions.push({action:d.action,axis,evidence:d.evidence});
          }
        }
        if(sequence){
          const active=study.inks[study.position.active]!;
          const evidence=[...new Set([o.observation_ref,study.initial,...study.proofs.flat(),
            ...(sequence[0]?.passage?.refs??[]),...(sequence[0]?.contact?.refs??[]),...(study.contactResult?[study.contactResult.source,study.contactResult.after]:[]),
            ...(sequence[0]?.reuse?.refs??[]),...(sequence[0]?.corner?.refs??[]),...(study.corner?.tested?[study.corner.tested]:[]),
            ...(study.inherited?[study.inherited,...study.directions]:[]),...(study.rebound?.refs??[]),...(study.phase?.refs??[]),...(study.surfaceReading?.refs??[]),...(study.assignment?.pair.refs??[]),...(study.crossing?.refs??[]),
            ...(study.gates??[]).flatMap(g=>[...(g.group?.proofs??[]),...(g.opened?[g.opened]:[]),...(g.closed?[g.closed]:[])]),
            ...(study.surfaces??[]).flatMap(s=>s.crossed?[s.crossed]:[]),...(study.occluded?[study.occluded]:[]),...(study.later?[study.later.source]:[]),...(study.reflection?[study.reflection]:[])])];
          const kind=study.pending||sequence[0]!.contrast?'compare_visible_motion_hypotheses':'bring_actors_to_joint_destinations';
          const steps:Step[]=[];
          for(const motion of sequence){
            const action=motion.selection?address(motionCell(motion.to),shape):command(motion.input);
            if(h.rejectedLossChoices?.includes(materialChoice(o,action)))break;
            const step:Step & {point_binding?:unknown}={motion,action,from:motionCell(motion.from),actor:active,
              ...(motion.selection?{select:study.inks[motion.actor]!}:motion.contrast?{}:{to:motionCell(motion.to)})};
            if(motion.selection)step.point_binding=await ObservedInputDomain.makeLocusWitness(o,rows,[action.data.x!,action.data.y!],{reason:kind,evidence});
            steps.push(step);
          }
          if(steps.length){
            const actors=study.position.state.actors.map((n,i)=>({ink:study.inks[i]!,cell:motionCell(n),marker:null}));
            const view:Scene=scene??{active:actors[study.position.active]!,actors,goals:study.goals.map(motionCell),plates:[],tiles:new Map(),destinationGroups:[]};
            return proposed(o,{kind,steps,ink:active,score:220,evidence},steps,evidence,h,view);
          }
        }
        study.suspended=true;
      }
      if((!h.shape||h.disputes?.length&&!h.relayField&&!h.relay)&&scene&&h.transfer?.verifiedRoster){
        const access=await prepareConditionalAccess(scene,shape,h,o,rows,remaining,execution)
          ??await prepareSharedMark(scene,shape,h,o,rows,remaining,execution);
        if(access){h=access.test;scene=access.decoded;shape=access.bound;}
      }
      if(h.shape&&!h.reflectedRoster&&o.state==='NOT_FINISHED'&&(!scene||Object.keys(h.transfer?.roles??{}).length>shape.inks.length)){
        const rebound=rebindKnownActors(o,rows,h.transfer,h.shape,h.rosterReviewAt===o.observation_ref);
        if(rebound&&rebound.inks.join(',')!==shape.inks.join(',')){
          shape=rebound;
          scene=decode(rows,shape,h);
          if(scene){
            restoreRoles(h,shape,o);
            delete h.relay;
            delete h.relayField;
            delete h.platformPlan;
            delete h.platformField;
          }
        }
      }
      if (!scene) return null;
      if(!h.shape){
        restoreRoles(h,shape,o);
        // Read the new scene again with the projection cue learned in the
        // previous room. Otherwise a preview may be mistaken for solid cargo.
        if(h.projectionInk!==undefined)scene=decode(rows,shape,h);
        if(!scene)return null;
      }
      bindObservedMechanisms(h, scene, o, mechanisms);
      if (h.reflectedRoster && !scene.goals.length) {
        const goals = brightDestinations(scene, shape, o.palette ?? []);
        if (goals) { scene.goals = goals; scene.destinationGroups = [goals]; }
      }
      h.goals=scene.goals;
      if (scene.partialGoalInk === undefined) delete h.partialGoalInk;
      else h.partialGoalInk=scene.partialGoalInk;
      if(scene.destinationGroups.length)h.destinationGroups=scene.destinationGroups;
      else if(h.destinationsByInk)delete h.destinationGroups;
      if(scene.destinationsByInk)h.destinationsByInk=scene.destinationsByInk;
      else delete h.destinationsByInk;
      if(h.transfer&&scene.goals.length===scene.actors.length&&!h.transfer.goalColor){
        const shades=new Set(scene.goals.map(cell=>scene.tiles.get(cell)!.pixels[0]!));
        if(shades.size===1)h.transfer.goalColor=color(o,[...shades][0]!);
      }
      h.plates=scene.plates;
      bindTransferableControlExperiment(scene, h, o);
      await resumeControlledExchange(scene,h,o,remaining,execution);
      await resumeSharedMark(scene,h,o,remaining,execution);
      const risk = h.relayField?.access||h.relayField?.requirements&&h.relay?.length?undefined:await riskExperimentOffer(scene, h, o, remaining, execution);
      if (risk) {
        if (risk.experiment?.goal.kind === 'gain_access' && risk.experiment.goal.holder === 'reflector') {
          controlHolding ??= await loadControlHoldingPolicy();
        }
        const first = risk.steps[0]!, evidence = [...new Set([o.observation_ref, ...risk.experiment!.basis])];
        risk.choiceSelection = { method: 'bound_experiment', selectedRank: 0, alternatives: [], excluded: [] };
        if (first.select === undefined) return proposed(o, risk, risk.steps, evidence, h, scene);
        const locus: Point = [first.action.data.x!, first.action.data.y!];
        return proposed(o, risk, [{ ...first, point_binding: await ObservedInputDomain.makeLocusWitness(o, rows, locus, {
          reason: 'Select the piece that can prepare the next experiment', evidence,
        }) }], evidence, h, scene);
      }
      if (h.riskExperiment?.recovery?.at === o.observation_ref) return null;
      const holdProof=verifyIndependentHolder(scene,h)??proposeLoadHeldGate(scene,h,o);
      if(holdProof&&remaining>0){
        holdProof.choiceSelection = { method: 'measured_holder', selectedRank: 0, alternatives: [], excluded: [] };
        return proposed(o,holdProof,holdProof.steps,[o.observation_ref,...holdProof.evidence??[]],h,scene);
      }
      const cargo=[...scene.tiles.values()].find(tile=>tile.object&&!tile.gate);
      if(scene.actors.length>1&&!h.cargoPattern&&cargo)h.cargoPattern=inset(cargo.pixels,shape.pitch);
      for(const [cell,tile] of scene.tiles){
        if(tile.gate)h.gates[cell]=tile.gate;
        if(tile.plateAccent!==null)h.switches[cell]=tile.plateAccent;
      }
      traceSimilarPressureMarks(scene,h,o);
      h.plates=scene.plates;
      if(!h.hydraulic&&!h.maskedPressureCandidates?.length&&scene.actors.length>1&&h.trigger&&h.transfer?.support&&h.transfer.gateReaction){
        const observed=observedPlatforms(scene,h,o);
        if(observed)h.hydraulic={bindings:observed.bindings,platforms:observed.platforms};
      }
      rememberMobileSupportEntry(scene,h,o);
      const objects=observedObjects(scene,h,o);
      if(h.relayField?.measuredGround&&(!canPlanOnFixedGround(scene,h)||!matchingMeasuredGround(scene,h,h.relayField)
        ||h.relayField.testedActorPlacement&&h.cargoDestinationTrials?.[destinationSet(scene.goals)])){
        delete h.relayField;
        delete h.relay;
        h.relayChecked=[];
      }
      if(h.relayField?.cargoHandoff&&!h.relay?.length){delete h.relayField;h.relayChecked=[];}
      await prepareReflectedExchange(scene,h,o,remaining,execution);
      await prepareSeparatedAccess(scene,h,o,remaining,execution);
      let early:Offer|undefined;
      if(handoff&&!h.relayField){
        const field=cargoHandoffField(scene,h,o);
        if(field){
          const key=JSON.stringify([scene.actors.map(a=>a.cell),objects.map(o=>o.cell),field.arms]);
          if(h.handoffTrial!==key){
            h.handoffTrial=key;
            h.relayField=field;
            early=await relayOffer(scene,h,o,remaining,execution,handoff);
            if(!early){delete h.relayField;h.relayChecked=[];}
          }
        }
      }
      if(!early&&h.relayField?.cargoHandoff&&h.relay?.length)early=await relayOffer(scene,h,o,remaining,execution,handoff);
      const revisitGroundRelay=h.relayField?.measuredGround&&!h.relay?.length
        && (!!h.trigger&&relayReflectors(scene).length>0||!!h.hydraulic?.evidence&&!!h.mobileSupportMotion);
      const cargoGate=h.loadHeldGate;
      if(cargoGate?.retained&&!h.relayField&&tileKey(scene.tiles.get(cargoGate.control))===cargoGate.weight
        &&tileKey(scene.tiles.get(cargoGate.site))===cargoGate.open){
        const field=revisionRelayField(scene,h,o)??bindIndependentControls(scene,h,o,true);
        if(field){
          h.relayField={...field,heldLoadControls:[encode(cargoGate.control)],linkedControls:true,measuredJointMotion:true,trialSupport:true,allowIntermediatePeerPush:true,trialSubjectMotion:true,cancelAdjacentSubjects:true};
          h.revisionCause={signature:o.frame_hash,evidence:[...cargoGate.evidence,cargoGate.retained]};
        }
      }
      if(!h.relayField||revisitGroundRelay){
        const subjectPatterns=Object.keys(h.gates).length<2?controlChainSubjectPatterns(scene,h,o):[];
        const partialChain=!!h.partiallyObservedControlChain||subjectPatterns.length>0&&[...scene.tiles].some(([cell,tile])=>
          !subjectPatterns.some(pattern=>pattern.glyph===tileKey(tile))
          &&isRelaySubject(scene,{subjectPatterns,trialSubjectOverlay:true},cell,tile,shape.pitch));
        const observed=()=>relayField(scene,h,o,objects);
        const independent=()=>bindIndependentControls(scene,h,o,partialChain);
        const field=partialChain?independent()??observed():observed()??independent();
        if(partialChain&&field?.independentControls)h.partiallyObservedControlChain=true;
        if(field){
          if(revisitGroundRelay) h.relayChecked=[];
          h.relayField=field;
          const marked=Math.floor(shape.pitch*shape.pitch/2);
          h.relayLoads=[...new Set([...scene.tiles.values()].filter(tile=>tile.object).map(tile=>tile.pixels[marked]!))];
        }
      }
      if(h.relayField?.independentControls){
        const masks=h.reflectorMasks??=[];
        for(const [cell,tile] of scene.tiles){
          if(!tile.mirror||tile.preview||scene.plates.includes(cell)||masks.some(mask=>key(mask.arms[0]!)===key(tile.mirror![0]!)
            &&key(mask.arms[1]!)===key(tile.mirror![1]!)))continue;
          masks.push({arms:tile.mirror,opaque:tile.pixels.map(ink=>ink===shape.floor?null:ink)});
        }
      }
      if(h.revisionStartMirrors==null){
        h.revisionStartMirrors=revisionMirrorKey(scene);
        h.revisionStartReflectors=revisionReflectorObservation(scene,o.observation_ref);
      }
      const revision=h.revisionCause?.signature===o.frame_hash?h.revisionCause
        :h.revisionResetProof?{signature:o.frame_hash,evidence:h.revisionResetProof}:undefined;
      const usesMeasuredChain=h.relayField?.independentControls&&h.adjacentSubjectEffect&&h.transfer?.support;
      if(revision&&!usesMeasuredChain&&!h.relayField?.revisionRelay&&!h.relay?.length){
        const field=revisionRelayField(scene,h,o);
        if(field){h.relayField=field;h.relayChecked=[];delete h.revisionResetProof;}
      }
      const frontier=reachableCompositions(scene,h,o);
      const learningRelay=h.relayField&&!h.relayField.unoccupiedControls&&!h.relayField.learnedMobility;
      const chain=learningRelay&&!h.seenChain?frontier.find(offer=>(offer.kind==='test_reachable_chain_composition'||offer.kind==='test_extended_chain_capacity')):undefined;
      const press=learningRelay&&!h.seenPlate?frontier.find(offer=>offer.kind==='test_reachable_pressure_composition'):undefined;
      const paired=scene.goals.length?pairedTransfer(scene,h,o):undefined;
      const temporal=measureHeldGate(scene,h,o.observation_ref,remaining)??continueMeasuredGateAccess(scene,h,remaining,true);
      if(!temporal)bindCargoDestinationTrial(scene,h);
      const cargoPlan=!temporal&&h.relayField?.testedActorPlacement?await relayOffer(scene,h,o,remaining,execution,handoff):undefined;
      const relay=!temporal&&!h.pendingHydraulic&&(h.relayField?.access||h.relayField?.linkedControls||h.relayField?.platforms)
        ?await relayOffer(scene,h,o,remaining,execution,handoff):undefined;
      if(h.mobileSupportRestart?.at===o.observation_ref)return null;
      const measuredContact=verifyIndependentHolder(scene,h)??proposeLoadHeldGate(scene,h,o);
      const preparedAccess = reflectionAccessOffer(scene,h) ?? sharedAccessOffer(scene,h,o,rows);
      const linked=h.relayField?.requirements&&h.relay?.length?await relayOffer(scene,h,o,remaining,execution,handoff):undefined;
      const planned=linked??preparedAccess??measuredContact??early??temporal??cargoPlan??await platformOffer(scene,h,o,remaining,execution)??relay??testPlatformPhase(scene,h,o,remaining)
        ??releaseBlockedControl(scene,h)??prepareRelayControls(scene,h,o)
        ??(paired?.kind==='prepare_transfer_by_moving_reflector'?paired:undefined)??measureIndependentControls(scene,h,o,remaining)
        ??chain??press??linkedTransport(scene,h,o)??paired??witnessedTransport(scene,h,o,rows,remaining)
        ??cooperativeCoverageOffer(scene,h,o,rows,remaining)??measureTransportExchange(scene,h,o,remaining)
        ??(h.relayField?.measuredGround&&!h.relay?.length?undefined:await relayOffer(scene,h,o,remaining,execution,handoff))
        ??continueMeasuredGateAccess(scene,h,remaining)??arrangeActors(scene,h);
      const directOffers=!planned||revision?draft(scene,h,o):[];
      const knownFatal = (step: Step) => execution?.knownFatalCommand?.(step.action);
      const direct=planned?undefined:directOffers.find(offer => knownFatal(offer.steps[0]!) === undefined);
      const directed=scene.goals.length&&direct&&direct.score>155&&!direct.repeatedEffect?direct:undefined;
      const searchAccess=!planned&&directed?.kind!=='bring_actor_to_unoccupied_destination';
      const generic=searchAccess&&h.directions.length>=4?testObservedObjects(scene,h,o,objects,remaining):undefined;
      const pressure=searchAccess?pressureAccessTrial(scene,h,frontier,remaining):undefined;
      const experiment=pressure&&pressure.score>(generic?.testsAccessTo?generic.score:0)?pressure:generic?.testsAccessTo?generic:undefined;
      if(searchAccess&&!experiment)bindMeasuredGroundRelay(scene,h);
      const composed=searchAccess&&!experiment&&h.relayField?.measuredGround?await relayOffer(scene,h,o,remaining,execution,handoff):undefined;
      const interaction=generic&&(!frontier[0]||generic.score>frontier[0].score)?generic:frontier[0];
      const gateTrial=revision?revisionGateTrial(scene,h):undefined;
      const phaseTrial=!planned?.steps[0]?.relay?proposeUnmeasuredPhase(scene,h,o,frontier,remaining):undefined;
      const continuing=h.detachedControlOutput?.continuation?.at===o.observation_ref||!!h.detachedControlOutput?.finished?.confirmed;
      const question=!gateTrial&&!phaseTrial&&(!planned||continuing)?(await finishDetachedAccess(scene,h,o,remaining,execution)??await prepareDetachedPayload(scene,h,o,remaining,execution)??await proposeDetachedControlQuestion(scene,h,o,remaining,execution)):undefined;
      const interrupted = h.interruptedCalibration;
      const priorController = interrupted?.observation === o.observation_ref && direct?.kind === 'calibrate_actor_action'
        && h.directions.length < cardinal.length && o.available_action_refs.includes('ACTION6')
        ? scene.actors.find(actor => actor.ink === interrupted.actor && !scene.goals.includes(actor.cell)) : undefined;
      const resumeCalibration: Offer | undefined = direct && priorController && !h.guarded.includes(JSON.stringify([scene.active.ink, scene.active.cell, 'ACTION6', priorController.ink]))
        ? { ink: priorController.ink, kind: 'resume_movement_measurement_after_control_test', score: direct.score,
          steps: [actorSwitch(scene, h, priorController)] } : undefined;
      const selectedTest = h.selectedObjectTrial?.observation === o.observation_ref ? h.selectedObjectTrial.offer : undefined;
      const following = selectedTest?.steps[0];
      const continued = following && o.available_action_refs.includes(following.action.action_ref) && actorStepIsBound(scene,h,o,following)
        ? selectedTest : undefined;
      const pending = h.deferredContact;
      const retained = pending && frontier.find(candidate => candidate.test === pending.test
        && candidate.ink === pending.ink && candidate.target === pending.target);
      if (pending && !retained) delete h.deferredContact;
      const contact = retained ?? interaction;
      const calibration = !continued && !planned && !continuing ? measureBeforeContact(scene,h,direct,contact) : undefined;
      const exchange=h.relayField?.relationEvidence?undefined:projectJointAccess(scene,h,o,remaining);
      const transfer=h.relayField?.relationEvidence&&h.relay?.length?planned:undefined;
      const choices=[transfer,exchange,continued,resumeCalibration,calibration,retained,reverseExchangeOffer(scene,h,o),gateTrial,phaseTrial,continuing?question:undefined,transfer?undefined:planned,continuing?undefined:question,experiment,composed,directed,interaction,...frontier,direct,...(revision?directOffers:[])];
      const summarize = (candidate:Offer) => ({ kind:candidate.kind,score:candidate.score,commands:candidate.steps.length,
        actor:candidate.ink,...(candidate.target?{target:candidate.target}:{}) });
      const excluded: { offer:ReturnType<typeof summarize>; reason:string }[] = [];
      const admissible=choices.filter((candidate):candidate is Offer=>{
        if(!candidate)return false;
        const reason=refutedMovement(scene,h,candidate.steps[0]!)?'refuted_movement'
          :knownFatal(candidate.steps[0]!)!==undefined?'known_fatal_command'
          :h.rejectedGameOverChoices?.includes(materialChoice(o,candidate.steps[0]!.action))?'observed_game_over'
          :h.rejectedLossChoices?.includes(materialChoice(o,candidate.steps[0]!.action))?'observed_material_loss':undefined;
        if(reason)excluded.push({offer:summarize(candidate),reason});
        return reason===undefined;
      });
      const decision=reviseSubgoal(admissible,h.repeatedTransitions,candidate=>transitionKey(o,candidate.steps[0]!.action),revision?.evidence);
      const usual=decision.choice&&decision.evidence
        ?{...decision.choice,evidence:[...(decision.choice.evidence??[]),...decision.evidence]}:decision.choice;
      const repeated=usual && repeatedReturns(h.repeatedTransitions,transitionKey(o,usual.steps[0]!.action));
      const openExperiment=!usual || (usual.kind==='test_unmeasured_command_near_object' && usual.steps.length===1);
      const plannedContact=usual?.kind==='test_observed_object_interaction' && !usual.testsAccessTo?.length
        && usual.steps.length===1 && usual.steps[0]!.contact!==undefined;
      const pendingSurvey=h.battery?.pending;
      const resumeContact=pendingSurvey?.resumeInput!==undefined && pendingSurvey.anchor===batteryState(o) && !revision && !repeated;
      const surveyDue=openExperiment||!!repeated||!!revision||!!pendingSurvey;
      const acquiredPlan=!!(measuredContact||gateTrial||phaseTrial||question||usual?.steps[0]?.relay||usual?.steps[0]?.controlTransfer||usual?.kind==='select_actor_for_relay_plan'||h.revisionResetProof||revision&&usual);
      const survey=resumeContact || acquiredPlan ? undefined : batteryOffer(scene,h,o,remaining,openExperiment||!!repeated||!!revision||plannedContact,
        repeated??revision?.evidence??[o.observation_ref]);
      // Before an optional contact, do an outstanding comparison first when its
      // observed return route preserves the opportunity to make that contact.
      const preflight=!!survey && plannedContact && !surveyDue && survey.battery.returnCommands!==undefined;
      if(preflight)survey.battery.resumeInput=inputKey(usual!.steps[0]!.action);
      const offer: Offer | undefined = survey && (surveyDue || preflight) ? survey : usual;
      if(!offer || remaining<1) return null;
      offer.choiceSelection = { method: offer===survey ? preflight ? 'battery_before_contact' : 'battery_due'
        : decision.evidence ? 'revise_repeated_return' : 'ordered_admissible',
        selectedRank: decision.choice ? admissible.indexOf(decision.choice) : -1,
        alternatives: admissible.map(summarize), excluded, ...(decision.evidence ? { cause:decision.evidence } : {}) };
      if (decision.choice === calibration && offer === usual && contact?.test && contact.target !== undefined && !h.deferredContact) {
        h.deferredContact = { test: contact.test, ink: contact.ink, target: contact.target, evidence: o.observation_ref };
      }
      if(offer===linked&&h.relayField?.requirements?.source===o.observation_ref)
        execution?.recordRelationRead?.(h.relayField.requirements.rules,offer.steps[0]?.action.action_ref);
      const roleEvidence=Object.values(h.roles[offer.ink]?.effects??{});
      const evidence=[...new Set([o.observation_ref,...(offer.evidence??[]),...(h.relayField?.revisionRelay?h.revisionCause?.evidence??[]:[]),...observedDirections(h,offer.ink).map(d=>d.evidence),...Object.values(h.selections),...roleEvidence,
        ...(offer.supportRoute?.evidence??[]),...(offer.access?[offer.access.evidence]:[]),
        ...(h.deferredContact && (decision.choice===calibration || decision.choice===retained) ? [h.deferredContact.evidence] : []),
        ...Object.values(h.roles).flatMap(role=>Object.values(role.exchange??{})),
        ...Object.values(h.roles).flatMap(role=>role.pull?[role.pull]:[]),
        ...Object.values(h.releasedControls??{}),...Object.values(h.circuitTrials??{}),...Object.values(h.controlTrials??{}).map(trial=>trial.evidence),...(h.transfer?.triggerEvidence?[h.transfer.triggerEvidence]:[]),
        ...(h.transfer?.gateReaction?[h.transfer.gateReaction]:[]),...(h.transfer?.support?[h.transfer.support.evidence]:[]),
        ...(h.hydraulic?.evidence?[h.hydraulic.evidence]:[]),...(h.nearestReflectionProof?[h.nearestReflectionProof]:[])])];
      const steps=offer.steps.slice(0,Math.min(remaining,16));
      const first=steps[0]!;
      if(first.select!==undefined){
        const locus:Point=[first.action.data.x!,first.action.data.y!];
        return proposed(o,offer,[{...first,point_binding:await ObservedInputDomain.makeLocusWitness(o,rows,locus,{reason:'Test which visible actor the click selects',evidence})}],evidence,h,scene,offer===linked);
      }
      return proposed(o,offer,steps,evidence,h,scene,offer===linked);
    },
    before(p,index,packet,o) {
      if (h.rejectedGameOverChoices?.includes(materialChoice(o,p.steps[index]!.action))) {
        return { admitted:false, reason:'observed_loss_on_this_board' };
      }

      const step=p.steps[index]!, scene=h.shape&&decode(packet.frame_rows,h.shape,h);
      if (p.offer.selectedAccess && (!scene || !useCreatedAccess(p.offer.selectedAccess,
        o.observation_ref, [controlledRole(scene)], inputKey(step.action))))
        return {admitted:false,reason:'selected_control_changed'};
      if(step.handle){
        if (p.series && !p.series.steps[index]) return {admitted:false,reason:'missing_contact_projection'};
        const admitted=!!h.handles&&!h.handles.suspended&&!!handlePolicy&&handleGuard(h.handles,step.handle,packet.frame_rows,o.observation_ref,handlePolicy);
        return {admitted,reason:admitted?'visible_contact_pose':'contact_pose_changed'};
      }
      if(step.motion){
        const admitted=!!h.study&&!h.study.suspended&&admitMotion(h.study,step.motion,packet.frame_rows);
        return {admitted,reason:admitted?'observed_actor_and_cargo_pose':'changed_actor_or_cargo_pose'};
      }
      if (p.offer.experiment && step.experimentStep && h.riskExperiment) {
        const transition = step.experimentStep;
        const instruction = experimentInstruction(p.offer.experiment, transition);
        const link = h.riskExperiment.transferableControl && h.riskExperiment.link;
        const bound = !!scene && scene.active.ink === step.actor && sameRelayPose(riskPose(scene, h, h.riskExperiment), transition.before)
          && (!link || !link.evidence || !relayControlOccupied(transition.before, link.control)
            || tileKey(scene.tiles.get(decodeCell(link.passage))) !== link.closed)
          && (!instruction.projected || matchesRiskProjection(scene, h, transition));
        return { admitted: bound, reason: bound ? 'experiment_premises_measured' : 'experiment_premises_changed' };
      }
      const destination=step.contact??step.to??(step.tile&&observedDirections(h,step.actor).find(d=>d.action===step.action.action_ref)
        ?next(step.from,observedDirections(h,step.actor).find(d=>d.action===step.action.action_ref)!.axis):undefined);
      const admitted=!!scene && (!step.exchangeTrial || boundExchange(scene,step.exchangeTrial)) && (!p.offer.battery || p.offer.battery.from===batteryState(o))
        && !h.rejectedLossChoices?.includes(materialChoice(o,step.action)) && !refutedMovement(scene,h,step)
        && scene.active.ink===step.actor&&scene.active.cell===step.from
        && (step.tile===undefined||!!destination&&tileKey(scene.tiles.get(destination))===step.tile)
        && (!step.probeLanding||tileKey(scene.tiles.get(step.probeLanding.cell))===step.probeLanding.glyph
          &&!scene.actors.some(actor=>actor.cell===step.probeLanding!.cell))
        && (!step.loads||scene.tiles.get(step.to!)?.gate?.open!==false
          && JSON.stringify(loadCells(scene))===JSON.stringify(step.loads.from));
      const modelBound=!step.relay||!!scene&&relayAgreement(scene,h,step.relay.before,policy,'before',step.relay)
        &&(!step.phaseEvidence||step.phaseEvidence===h.hydraulic?.evidence)
        &&!h.relayRefutations?.[relayTransitionKey(step.relay.before,step.relay.actor,step.relay.action,step.relay.after)]
        && step.relay.projected.every(cell=>scene.tiles.get(decodeCell(cell))?.preview
          || projectedSubjectOutline(scene,h,step.relay!,cell)
          || step.relay!.before.actors.includes(cell)||step.relay!.before.loads.includes(cell));
      const joint = !step.expectedActors || step.expectedActors.every(actor=>scene?.actors.some(part=>part.ink===actor.ink&&part.cell===actor.from)&&scene.tiles.get(actor.to)?.preview);
      const pendingAccess=p.offer.testsAccessTo;
      const accessBound=!pendingAccess||!step.contact||!!(admitted&&scene&&step.probeLanding&&accessAfterPush(scene,h,scene.active,
        step.contact,step.probeLanding.cell,pendingAccess.map(trial=>trial.goal),Infinity).length);
      const gateTrial=p.offer.gateTrial, gate=gateTrial&&scene?.tiles.get(gateTrial.cell)?.gate;
      const gateTrialBound=!gateTrial||step.to!==p.offer.target||!!(gate&&!gate.open&&gate.accent===gateTrial.accent
        &&scene?.tiles.get(step.to!)?.plateAccent===gateTrial.accent);
      const reflector=step.reflectorMove,transfer=step.controlTransfer;
      const contactBound=!reflector||!!scene?.tiles.get(reflector.from)?.mirror
        && !!scene.tiles.get(reflector.to)?.passable&&!portable(scene.tiles.get(reflector.to))
        && !scene.actors.some(actor=>actor.cell===reflector.to);
      const projectionBound=!transfer||!!scene&&controlProjectionAgrees(scene,h,transfer);
      const platform=step.platform;
      const obstruction=step.clearLinkedObstruction;
      const linkedEffectBound=!obstruction||!!scene&&portable(scene.tiles.get(obstruction))
        &&pressureHeld(scene,step.from)&&h.gates[obstruction]?.accent===h.switches[step.from];
      const rosterBound=!step.roster||step.roster.every(actor=>scene?.actors.some(part=>part.ink===actor.ink&&part.cell===actor.cell));
      const gateHoldBound=!step.gateHold||scene?.tiles.get(step.gateHold)?.gate?.open===true;
      const measure=p.offer.measureGate;
      const measurementBound=!measure||!!(scene&&o.observation_ref===measure.reference
        &&h.pendingGate?.reference===measure.reference&&hasHeldGate(scene,measure,false));
      const platformBound=!platform||!!scene&&!!h.platformField&&platformAgreement(scene,h,o,h.platformField,platform.before)
        && (!platform.projected.length||[...scene.tiles.keys()].filter(cell=>observedProjection(scene,h,cell)).map(encode).sort((a,b)=>a-b).join(',')===platform.projected.join(','));
      const transport=step.transport&&h.transport&&scene&&transportPose(h.transport,scene,packet.frame_rows);
      const transportBound=!step.transport||!!transport&&poseId(transport)===poseId(step.transport.state);
      const coverage=step.coverage&&h.cooperativeCoverage&&readCoverage(h.cooperativeCoverage,packet.frame_rows);
      const coverageBound=!step.coverage||!!coverage&&poseId(coverage)===poseId(step.coverage.from);
      const press=step.revisionGate?.measurePress ? step.revisionGate : undefined;
      const visibleGate=press&&scene?.tiles.get(press.gate)?.gate;
      const knownGate=visibleGate??(press&&h.gates[press.gate]);
      const controlBound=!press||!!scene && scene.plates.includes(press.control) && !pressureHeld(scene, press.control)
        && !!knownGate && knownGate.accent === h.switches[press.control]
        && (!!visibleGate || !scene.actors.some(actor => actor.cell === press.gate));
      const setup=step.detachedQuestion;
      const setupBound=!setup||!!scene&&sameRelayPose(detachedControlPose(scene,h),setup.before)&&pressureHeld(scene,setup.required);
      const valid=admitted&&setupBound&&coverageBound&&controlBound&&joint&&modelBound&&contactBound&&projectionBound&&platformBound&&rosterBound&&linkedEffectBound&&transportBound&&accessBound&&gateTrialBound&&gateHoldBound&&measurementBound;
      return {admitted:valid,reason:valid?'observed_actor_and_local_contact_preserved':'actor_or_contact_changed'};
    },
    after(p,index,b,a,first,second,frames=[],undoAvailable,controls) {
      const contact=p.steps[index]?.handle;
      if(contact&&h.handles&&handlePolicy){
        const boundary=a.levels_completed>b.levels_completed;
        const matched=boundary||handleCheck(h.handles,contact,second,a.observation_ref,handlePolicy);
        if (p.series) {
          const seen = boundary ? null : matched ? observedHandles(h.handles,contact.after,second) : 'contradicted';
          const status = reviewStep(p.series,index,canonical(p.actions[index]),b.observation_ref,a.observation_ref,seen,boundary);
          transitions?.checked(p.series,index,a.observation_ref,status);
          if (matched && (status === 'unknown' || status === 'contradicted'))
            return {matched:status === 'unknown' ? null : false,seal_prefix:true,reason:'contact_projection_'+status};
        }
        if(!boundary&&matched&&contact.orientation&&controls){
          const returnReview=compareTurnRoutes(h.handles,contact,b,a,first,second,undoAvailable===true,controls.reset,controls.budget);
          if(returnReview)return {matched,seal_prefix:true,reason:'observed_contact_pose',returnReview};
        }
        return {matched,seal_prefix:boundary||!matched||contact.selection&&!h.handles?.linked,reason:boundary?'official_boundary':matched?'observed_contact_pose':'contact_prediction_revised'};
      }
      const instruction=p.steps[index]?.motion;
      if(instruction&&h.study)return checkMotion(h.study,instruction,second,a.levels_completed>b.levels_completed);
      const step=p.steps[index]!;
      const boundary=b.level_epoch!==a.level_epoch||b.levels_completed!==a.levels_completed;
      const scene=h.shape&&decode(second,h.shape,h);
      const prior=!boundary&&scene&&h.shape&&decode(first,h.shape,h);
      if (p.offer.experiment && h.riskExperiment) {
        const projected = step.experimentStep;
        const link = h.riskExperiment.link;
        const experiment = p.offer.experiment;
        const { actual, open: observedGate, decision: verdict } = measureRiskExperiment(experiment, step, h, scene, b, a);
        const test = verdict.reason === 'measured_target_effect';
        const departing = link && prior && prior.actors.find(actor => encode(actor.cell) === link.control);
        const holder = link && actual ? actual.reflectors.find(site => site === link.control) : undefined;
        const controlHoldingClaim = controlHolding && link && prior && departing && holder !== undefined && actual
          && experiment.goal.kind === 'gain_access' && experiment.goal.holder === 'reflector'
          ? controlHolding({
            sameLevel: !boundary, matched: verdict.reason === 'measured_target_effect',
            reflectorHoldsControl: true, controlledPiecesOffControl: !actual.actors.includes(link.control),
            passageOpenBefore: riskPassageOpened(prior, h, link), passageOpenAfter: observedGate,
            holderCell: holder, controlCell: link.control, passageCell: link.passage, departingInk: departing.ink, accentInk: link.pigment,
            pull: observeReflectorPull(prior, actual, link.control, h),
            returnRef: a.observation_ref,
          }) : undefined;
        const observed = verdict.reason === 'official_progress' ? 'The game recorded the level as complete. Stop testing this arrangement.'
          : verdict.reason === 'contradicted_prediction' ? 'The return contradicts the forecast. End this trial and look for another route.'
          : verdict.reason === 'incomplete_observation' ? 'The tracked pieces could not all be identified. Stop this trial and read the board again.'
          : verdict.reason === 'changed_premise' ? 'The preparation moved as expected. The next transfer has no matching landing outline, so stop this trial and look for another route.'
          : controlHoldingClaim ? 'End the holding test and prepare the transfers.'
          : observedGate ? experiment.goal.kind === 'gain_access' && experiment.goal.holder === 'reflector'
            ? `The reflector held the mark with both controlled pieces off it. The passage ${prior && riskPassageOpened(prior, h, link!) ? 'stayed open' : 'opened'}. End this test and prepare the transfers.`
            : 'The movable object stayed on the mark and the passage changed to its open appearance. End this test and plan through the opening.'
          : test && experiment.goal.kind === 'separate_from_loss_risk'
            ? `The number of matching patterns changed from ${experiment.goal.before} to ${actual?.subjects?.length ?? 0}. End this trial and plan from the new board.`
            : test ? 'The expected arrangement is visible. This experiment has reached its stopping condition.'
            : projected?.projected.length ? 'The transfer matched the visible landing outline. Recheck the board before the next command.'
            : 'The expected positions are visible. Continue preparing the experiment.';
        return { matched: verdict.verdict === 'undecided' ? null : verdict.verdict === 'supported',
          seal_prefix: verdict.stop || step.select !== undefined || index === p.steps.length - 1,
          reason: h.riskExperiment.transferableControl && projected?.projected.length && verdict.reason === 'verified_preparation'
            ? 'verified_transfer_preparation' : verdict.reason,
          observed, experimentReturn: verdict, ...(verdict.stop ? { experimentVerdict: verdict.verdict } : {}),
          ...(controlHoldingClaim ? { controlHoldingClaim } : {}) };
      }
      if(step.transport){
        const transport = h.transport, before = step.transport.state;
        const actual = scene && transport && transportOutcome(transport, scene, first, second, step.transport, a.observation_ref);
        const matched=boundary||!!actual&&poseId(actual)===poseId(step.transport.after);
        let observed: string | undefined;
        if (!boundary && step.select !== undefined && actual && transport && scene?.active.marker != null) {
          const name = (side: 0 | 1) => `${colorName(transport.inks[side], a.palette ?? [])} piece`;
          const selectedAt = boardSquare(transportCell(transport.grid, actual.subjects[actual.active]));
          const mark = `The selection mark is on the ${name(actual.active)} at ${selectedAt}.`;
          const transfer = before.active !== actual.active ? ` It left the ${name(before.active)}.` : '';
          const stationary = sameSites(before.subjects, actual.subjects) ? ' Both pieces stayed on their squares.' : '';
          observed = mark + transfer + stationary;
        }
        return {matched,seal_prefix:boundary||!matched||index===p.steps.length-1,
          reason:boundary?'official_boundary':matched?'transport_pose_confirmed':'transport_pose_contradicted',
          ...(observed ? { observed } : {}) };
      }
      if(prior&&scene&&unplannedMaterialLoss(h,step,prior,scene,b,a,observedTrialSupport(h,step,prior,scene)))
        return {matched:false,seal_prefix:true,reason:sicObservedUnplannedMaterialLoss};
       if(step.supportTrial&&!boundary)return {matched:null,seal_prefix:true,reason:'observe_possible_support_after_displacement'};
      if(step.subjectTrial&&!boundary)return {matched:null,seal_prefix:true,reason:'observe_response_to_joint_subject_motion'};
      if(step.coverage){
         if (!boundary && step.coverage.purpose === 'measure_direction_for_coverage')
           return { matched: null, seal_prefix: true, reason: 'measure_cooperative_control_effect' };
         const actual=h.cooperativeCoverage&&readCoverage(h.cooperativeCoverage,second);
         const matched=boundary||!!actual&&poseId(actual)===poseId(step.coverage.expected);
         return {matched,seal_prefix:true,
           reason:boundary?'official_boundary':matched?'cooperative_coverage_confirmed':'cooperative_coverage_refuted'};
       }
      const moved=scene?.active.cell===step.to && scene?.active.ink===step.actor
        && (!step.supportAccess||matchesSupport(scene,h,a,step.supportAccess))
        && (!step.loads||JSON.stringify(loadCells(scene))===JSON.stringify(step.loads.to)
          && (!step.loads.support||matchesSupport(scene,h,a,step.loads.support)))
        && (!step.cargoReceipt || tileKey(scene.tiles.get(step.cargoReceipt.to)) === step.cargoReceipt.glyph
          && tileKey(scene.tiles.get(step.cargoReceipt.from)) !== step.cargoReceipt.glyph)
        && (!step.reflectorMove||!!scene.tiles.get(step.reflectorMove.to)?.mirror&&!scene.tiles.get(step.reflectorMove.from)?.mirror);
      const selected=scene?.active.ink===step.select && scene?.active.cell!==undefined;
      const joint=step.expectedActors?.every(actor=>scene?.actors.some(part=>part.ink===actor.ink&&part.cell===actor.to));
      const question=step.detachedQuestion;
      const forecast=question&&scene?pressureHeld(scene,question.required)
        &&(question.arrives?pressureHeld(scene,question.target):sameRelayPose(detachedControlPose(scene,h),question.after))
        :step.relay&&scene?relayAgreement(scene,h,step.relay.after,policy,'after',step.relay, actual => {
          if (boundary || !index || !step.to || h.supports[step.to]
            || step.resolutionExplanation?.choice?.criterion !== 'actors.follow_required_route') return;
          const at = encode(step.to);
          if (actual.actors.includes(at) && !actual.supports.includes(at)
            && sameRelayPose({ ...actual, supports: sorted([...actual.supports, at]) }, step.relay!.after))
            missedSupports.set(a, { step, before:b, first:[...actual.supports] });
        }):undefined;
      const control=step.controlTransfer;
      const platform=step.platform;
      const othersStayed=!step.roster||step.roster.every(actor=>actor.ink===step.actor
        ||scene?.actors.some(part=>part.ink===actor.ink&&part.cell===actor.cell));
      const circuitPressed=step.circuitTrial!==undefined&&scene&&step.relay
        &&step.relay.after.actors.every((cell,index)=>scene.actors.some(actor=>actor.ink===h.shape!.inks[index]&&encode(actor.cell)===cell))
        &&(pressureHeld(scene,decodeCell(step.circuitTrial))||!!relayPose(scene,h)?.subjects?.includes(step.circuitTrial));
      if (p.offer.battery && !boundary) {
        const trial=p.offer.battery;
        const matched=!!scene && (trial.phase==='measure' || trial.expectedAfter===batteryState(a));
        const observed = !scene ? 'The return does not show the tracked elements clearly enough for this comparison.'
          : trial.phase === 'return' ? (matched ? trial.expectedAfter === trial.anchor
            ? 'The board and available commands match the arrangement used for the first test.'
            : 'The next arrangement matches the expected step on the return route.'
            : 'The returned arrangement differs from the predicted step back. The first test’s arrangement is still needed for the comparison.')
          : batteryState(b) === batteryState(a) ? 'The tested command leaves the same final board and the same available commands.' : undefined;
        return {matched,seal_prefix:true,reason:!scene?'element_observation_incomplete':trial.phase==='measure'
          ?'element_responses_measured':matched?'return_step_verified':'return_prediction_refuted', ...(observed ? { observed } : {})};
      }
      const reversed = step.exchangeTrial && prior && scene && reversedExchange(prior,scene,step.exchangeTrial);
      const projection=p.offer.exchangeProjection?.[index];
      const matched=boundary|| (projection ? !!scene&&!!prior&&exchangeReturn(scene,prior,h,projection)
        :step.exchangeTrial ? !!reversed : step.circuitTrial!==undefined?!!circuitPressed:step.pressureTrial?!!moved
        :platform?!!scene&&!!h.platformField&&platformAgreement(scene,h,a,h.platformField,platform.after)
        :control?!!scene&&releasedPressure(scene,control)
        :forecast!==undefined?forecast:joint!==undefined?joint:step.select!==undefined?selected:step.to!==undefined?moved&&othersStayed:b.frame_hash!==a.frame_hash);
      const interruption = matched && scene ? changedApproach(p,index,scene,a) : undefined;
      const sealed=!!interruption||boundary||!matched||!!step.pressureTrial||step.circuitTrial!==undefined||step.select!==undefined||step.to===undefined||index===p.steps.length-1;
      const selection = !boundary && step.select !== undefined && prior && h.shape
        ? describeSelectionCheck(a, prior, scene, step.select, second, h.shape) : undefined;
      const actorMotion = p.offer.kind === 'calibrate_actor_action' && prior && scene
        && prior.active.ink === step.actor && scene.active.ink === step.actor && prior.active.cell !== scene.active.cell
        ? { ink: step.actor, from: point(prior.active.cell), to: point(scene.active.cell) } : undefined;
      const observed = interruption ? changedApproachResult : selection ?? (p.offer.kind === 'calibrate_actor_action'
        && prior && scene && prior.active.ink === step.actor ? describeCalibrationReturn(a, prior.active, scene.active) : undefined);
      // Publish the current return before deferred recording or review can
      // replace it. Crossing levels needs an independent old-board witness.
      const choice = step.resolutionExplanation?.choice;
      const won = a.levels_completed > b.levels_completed;
      const arrival = won && choice?.criterion === 'actors.relay_destination'
        ? observeActorCompletion(first, frames, p, index, h, b.level_epoch !== a.level_epoch ? second : undefined)
          ?.resolutionCompletion?.frameIndex : undefined;
      const immediate = matched && (won || (!boundary && prior && scene))
        ? measureRelayReturn(choice, h.shape, b.observation_ref, a.observation_ref,
          { before: first, after: second, frames }, won, arrival) : undefined;
      const pairReading = !boundary && matched && step.relay && prior && scene
        && prior.actors.length===2 && scene.actors.length===2 && h.relayField
        ? readRelayPair(step.relay,prior,scene,h.relayField,b.observation_ref,a.observation_ref) : undefined;
      const handover = selection && selected && prior && scene && scene.active.marker != null
        && prior.active.marker != null && prior.active.ink !== scene.active.ink && prior.actors.length===2
        && scene.actors.length===2 && prior.actors.every(p=>scene.actors.some(q=>p.ink===q.ink && p.cell===q.cell))
        ? {kind:'stationary_selection',beforeRef:b.observation_ref,afterRef:a.observation_ref,
          source:prior.active.ink,target:scene.active.ink,pieces:scene.actors.map(p=>({ink:p.ink,cell:point(p.cell)}))} : undefined;
      // Keep the same frame witness here and in record. If there is none,
      // a stationary selection or a leg can still have a measured return.
      const resolutionObservation = immediate ?? handover ?? pairReading;
      return {matched,seal_prefix:sealed,...(observed?{observed}:{}), ...(actorMotion ? { actorMotion } : {}),
        ...(resolutionObservation ? {resolutionObservation}:{}),
        reason:boundary?'official_boundary':matched && step.supportAccess && p.offer.access
        ? 'reserved_support_formed' : matched && p.offer.access?.crossing && step.to === p.offer.target
          ? 'reserved_access_reached' : matched?'actor_outcome_observed':'actor_outcome_contradicted'};
    },
    record(b,a,action,first,second,p,index,frames=[]) {
      const contact=p.steps[index]?.handle;
      if(contact&&h.handles&&handlePolicy){
        if(a.level_epoch===b.level_epoch&&a.levels_completed===b.levels_completed)
          recordHandle(h.handles,contact,first,second,b,a,handlePolicy);
        if(contact.orientation&&b.frame_hash){
          const turn=h.handles.contours?.turns?.find(t=>t.source===a.observation_ref);
          if(turn)turn.priorFrame=b.frame_hash;
        }
        if(a.levels_completed>b.levels_completed){
          const {known,commands,changes,interact,teams,transfer,joint,fitLaw}=h.handles;
          h.gripMemory=structuredClone({known,commands,changes,interact,teams,...(fitLaw?{fitLaw}:{}),...(transfer?{transfer}:{}),...(joint?{joint}:{})});
        }
        return {events:[]};
      }
      const instruction=p.steps[index]?.motion;
      if(instruction&&h.study&&a.level_epoch===b.level_epoch)
        recordMotion(h.study,instruction,b,a,second,frames,first);
      const pendingGate=h.pendingGate?.reference===b.observation_ref?h.pendingGate:undefined;
      if(pendingGate)delete h.pendingGate;
      if(h.shape&&h.transfer&&a.levels_completed>b.levels_completed){
        if(instruction&&h.study){
          const learned=preserveMotion(h.study,b,a);
          if(learned)h.transfer.motionRoles=learned;
        }
        const access=h.relayField?.access;
        if(access&&h.relay?.length===1&&p.steps[index]?.coherences?.some(c=>c.rule==='C14')){
          const proofs=explainSuccess(access.source,access.observations,a.observation_ref);
          if(proofs.length)h.transfer.explanations=[...proofs,...(h.transfer.explanations??[])].slice(0,32);
        }
        const roster=decode(first,h.shape,h)?.actors ?? [];
        const colors=roster.map(actor=>color(b,actor.ink)).filter(ink=>h.transfer!.roles[ink]?.moved);
        if(colors.length>1)h.transfer.verifiedRoster={colors,observation:b.observation_ref,boundary:a.observation_ref};
      }
      const witness = a.levels_completed > b.levels_completed ? (p.steps[index]?.coverage && h.cooperativeCoverage
        ? occupiedCoverageFrame(h.cooperativeCoverage, frames ?? []) : undefined)
        ?? observeActorCompletion(first, frames ?? [], p, index, h, b.level_epoch !== a.level_epoch ? second : undefined)
        ?? describeUnverifiedActorArrival(first, p, index, h) : undefined;
      // A terminal victory can leave the epoch unchanged. Bind its actual
      // animation witness as well, without changing the learning path.
      const completion = witness && 'resolutionObservation' in witness && witness.resolutionObservation
        ? {...witness,resolutionObservation:{...witness.resolutionObservation,beforeRef:b.observation_ref,afterRef:a.observation_ref}}
        : witness;
      const resolutionObservation = measureRelayReturn(p.steps[index]?.resolutionExplanation?.choice, h.shape,
        b.observation_ref, a.observation_ref, { before: first, after: second, frames },
        a.levels_completed > b.levels_completed, completion?.resolutionCompletion?.frameIndex);
      const proof = resolutionObservation ? { ...completion, resolutionObservation } : completion;
      if(!h.shape||b.level_epoch!==a.level_epoch)return {events:[],...proof};

      const before=decode(first,h.shape,h), after=decode(second,h.shape,h), step=p.steps[index]!;
      // Record the independent reading before learning new bindings. The
      // renderer will compare it with the original forecast, never the next
      // plan (which may already have revised an occluded foothold).
      if (resolutionObservation && after && step.relay
        && step.resolutionExplanation?.choice?.criterion === 'actors.follow_required_route') {
        const pose = relayPose(after, h);
        const missed = missedSupports.get(a);
        if (pose && !sameRelayPose(pose, step.relay.after)) {
          const loc = (id: number) => point(decodeCell(id));
          Object.assign(resolutionObservation, { reading: {
            actors: pose.actors.map(loc), load: pose.loads.map(loc), reflector: pose.reflectors.map(loc),
            support: pose.supports.map(loc), subject: (pose.subjects ?? []).map(loc),
          } });
        } else if (pose && before && missed?.step === step && missed.before === b && step.to
          && h.supports[step.to] && h.supports[step.to] === tileKey(before.tiles.get(step.to))) {
          const loc = (id: number) => point(decodeCell(id));
          Object.assign(resolutionObservation, { recheckedSupport: {
            at: point(step.to), first: missed.first.map(loc), later: pose.supports.map(loc),
            pattern: [...before.tiles.get(step.to)!.pixels],
          } });
        }
      }
      if(!before) return {events:[],...proof};
      const risk = h.riskExperiment;
      if (p.offer.experiment && risk && !step.experimentStep) {
        const checked = measureRiskExperiment(p.offer.experiment, step, h, after, b, a);
        if (checked.decision.stop) {
          delete risk.plan;
          if (after && checked.actual) risk.exhausted = relayPoseKey(checked.actual) + ':' + after.active.ink;
        }
      }
      if (p.offer.experiment && risk && step.experimentStep) {
        const forecast = step.experimentStep, route = experimentTransitions(p.offer.experiment.clause);
        const key = experimentTransitionId(forecast), index = route.findIndex(part => experimentTransitionId(part) === key);
        const rest = route.slice(index + 1);
        const link = risk.link;
        const checked = measureRiskExperiment(p.offer.experiment, step, h, after, b, a);
        if (checked.matches && link && checked.open && a.state !== 'GAME_OVER') {
          link.evidence = a.observation_ref;
          if (h.transfer) h.transfer.weightedAccess = a.observation_ref;
        }
        if (!checked.decision.stop && rest.length) {
          risk.plan = prepareExperiment(p.offer.experiment.id, p.offer.experiment.goal, p.offer.experiment.basis, rest, p.offer.experiment.transferred);
        } else delete risk.plan;
        if (!checked.matches || checked.decision.verdict === 'refuted') risk.rejected[key] = a.observation_ref;
        if (checked.matches && checked.premiseChanged && checked.following) risk.rejected[experimentTransitionId(checked.following)] = a.observation_ref;
        if (checked.matches && checked.decision.verdict !== 'refuted' && forecast.projected.length) {
          h.trigger = action.action_ref;
          if (h.transfer) { h.transfer.trigger = h.trigger; h.transfer.triggerEvidence = a.observation_ref; }
        }
      }
      const sameBoard = b.levels_completed === a.levels_completed && b.state === a.state;
      let changedTestSites: readonly Cell[] | undefined;
      if (p.offer.battery && (a.state==='GAME_OVER' || !after && a.state==='NOT_FINISHED' && b.levels_completed===a.levels_completed))
        recordInterruptedTest(h.battery??=observedBattery(h),p.offer.battery,a.observation_ref,
          a.state==='GAME_OVER'?'game_over':'element_observation_incomplete',
          [...batteryElements(before,h,b).keys()],batteryInputs(before,h,b));
      else if(after && a.state==='NOT_FINISHED' && b.levels_completed===a.levels_completed)
        changedTestSites = recordBatteryOutcome(h,before,after,b,a,action,p.offer.battery);
      if(a.state==='GAME_OVER' && b.state!=='GAME_OVER'){
        retainLossContext(h, before, step, a.observation_ref);
        const failedRoute = movementLossRoute(before,step,action);
        if(failedRoute)h.terminalMovement={evidence:a.observation_ref,route:failedRoute};
        h.gameOverChoice=materialChoice(b,action);
        const landing = reportLostLanding(b, first, second, frames ?? [], h, p.steps[index]!);
        return { events: [], reviewEvidence:[landing?.observed, 'SIC will avoid this command if the same arrangement returns.'].filter(Boolean).join(' '),
          ...(landing?.resolutionAnimation ? { resolutionAnimation: landing.resolutionAnimation } : {}),
          resolutionFinding:{verdict:'refuted',observed:'The game reported game over after this action.'} };

      }
      if(!after) return {events:[],...proof, ...(sameBoard && (step.select !== undefined || step.expectedActors?.length)
        ? { reviewEvidence: 'SIC could not identify the tracked pieces in the final image. Their projected positions remain unverified.' } : {})};
      learnLoadHeldGate(h,step,before,after,b,a,frames);
      const weight=h.loadHeldGate;
      if(weight&&!weight.retained&&weight.evidence.at(-1)!==a.observation_ref&&tileKey(after.tiles.get(weight.control))===weight.weight
        &&tileKey(after.tiles.get(weight.site))===weight.open&&before.active.cell!==after.active.cell
        &&!after.actors.some(actor=>actor.cell===weight.control)){
        weight.retained=a.observation_ref;
      }
      const learned=h.detachedControlOutput;
      if(learned&&!learned.release&&pressureHeld(before,learned.control)&&!pressureHeld(after,learned.control)
        &&pressureHeld(after,learned.required)&&learned.outputs.every(site=>tileKey(after.tiles.get(site.cell))===site.released)){
        learned.release=a.observation_ref;
        learned.evidence.push(a.observation_ref);
        const stencil=transferableControlAppearance(after.tiles.get(learned.control),h.shape);
        if(h.transfer&&stencil)h.transfer.loadControlContour={appearance:stencil,evidence:a.observation_ref};
      }
      if(learned&&step.detachedPayloadSelect){
        const qualified=after.active.ink===step.select&&sameRelayPose(detachedControlPose(after,h),step.detachedPayloadSelect.route[0]!.before);
        if(qualified)learned.continuation={...step.detachedPayloadSelect,at:a.observation_ref};
      }
      if(learned&&step.detachedFinishSelection){
        const qualified=after.active.ink===step.select
          &&sameRelayPose(detachedControlPose(after,h),step.detachedFinishSelection.route[0]!.before);
        if(qualified)learned.finishRoute={...step.detachedFinishSelection,at:a.observation_ref};
      }
      if(learned&&step.detachedQuestion?.finish){
        const matched=sameRelayPose(detachedControlPose(after,h),step.detachedQuestion.after)
          &&pressureHeld(after,step.detachedQuestion.required);
        if(matched&&step.detachedQuestion.finish.route.length)learned.finishRoute={...step.detachedQuestion.finish,at:a.observation_ref};
        if(!matched)learned.finishFailed=a.observation_ref;
      }
      if(step.detachedQuestion?.payload){
        const {arrives,target,required,after:predicted}=step.detachedQuestion;
        const actual=detachedControlPose(after,h);
        const matched=sameRelayPose(actual,predicted)&&pressureHeld(after,required);
        if(learned&&matched&&!arrives&&step.detachedQuestion.continuation)
          learned.continuation={...step.detachedQuestion.continuation,at:a.observation_ref};
        if(learned&&arrives&&step.detachedQuestion.pulse){
          const controlChanged=!pressureHeld(before,learned.control)&&pressureHeld(after,learned.control);
          const local=frames.map(rows=>decode(rows,h.shape!,h)).find(part=>part&&sameRelayPose(detachedControlPose(part,h),predicted));
          const source=local?.tiles.get(target), pitch=h.shape.pitch, medium=mediumInk(h,b);
          const signature=source?.object?inset(source.pixels,pitch):undefined;
          const neighbours=cardinal.map(axis=>next(target,axis));
          const arrivals=!local||signature===undefined?[]:neighbours.filter(cell=>{
            const result=after.tiles.get(cell);
            return result?.object&&inset(result.pixels,pitch)===signature&&!local.tiles.get(cell)?.object;
          });
          const moved=arrivals.length===1&&!actual.loads.includes(encode(target));
          const support=local&&medium!==undefined?[...local.tiles].flatMap(([cell,tile])=>{
            const accent=tile.pixels[Math.floor(pitch*pitch/2)]!,old=platformGlyph(tile,pitch,medium,accent);
            const current=old?.active===false?platformGlyph(after.tiles.get(cell),pitch,medium,accent,old.frame):undefined;
            return current?.active&&current.frame===old!.frame?[{cell,active:tileKey(after.tiles.get(cell))}]:[];
          }):[];
          learned.finished={reference:a.observation_ref,confirmed:controlChanged&&moved&&support.length===1&&pressureHeld(after,required),
            receiver:arrivals[0],support};
        }
        if(learned&&(arrives||!matched)){
          if(matched&&actual.loads.includes(encode(target)))learned.loaded=a.observation_ref;
          else (learned.failed??=[]).push(target);
        }
      }
      if(step.detachedQuestion&&!step.detachedQuestion.payload&&!step.detachedQuestion.finish){
        const {arrives,target,required,after:predicted}=step.detachedQuestion;
        const failure=!pressureHeld(after,required)||!sameRelayPose(detachedControlPose(after,h),predicted);
        if(arrives||failure){
          const stable=before.plates.every(cell=>cell===target||pressureHeld(before,cell)===pressureHeld(after,cell));
          const isolated=stable&&pressureHeld(after,required)&&pressureHeld(after,target)&&!pressureHeld(before,target);
          (h.detachedQuestionResults??={})[target]={observation:a.observation_ref,isolated};
          if(isolated){
            h.revisionCause={signature:a.frame_hash,evidence:[b.observation_ref,a.observation_ref]};
            if(learned?.loaded){learned.retested=a.observation_ref;}
            else if(arrives){
              const intermediate=frames.map(rows=>decode(rows,h.shape!,h))
                .find(part=>part&&sameRelayPose(detachedControlPose(part,h),predicted));
              if(intermediate){
                const outputs=[...intermediate.tiles].flatMap(([cell,tile])=>{
                  const ended=after.tiles.get(cell),original=before.tiles.get(cell);
                  const released=tileKey(tile),pressed=tileKey(ended);
                  return cell!==target&&released===tileKey(original)&&released!==pressed&&!!ended
                    &&!after.actors.some(actor=>actor.cell===cell)
                    ?[{cell,released,pressed}]:[];
                });
                if(outputs.length>0&&outputs.length<=4)h.detachedControlOutput={control:target,required,outputs,
                  evidence:[b.observation_ref,a.observation_ref]};
              }
            }
          }
        }
      }
      if(frames.length>=3&&a.levels_completed===b.levels_completed){
        const detached=orderedDetachedStroke(before,after,h,frames);
        if(detached){
          if(detached.reflector&&detached.receiverWasControl)h.detachedStroke={...detached,reflector:detached.reflector,before:b.observation_ref,after:a.observation_ref};
        }
      }
      if (step.subjectTrial && step.relay && h.relayField?.subjectPatterns) {
        const field = h.relayField;
        const roster = (scene: Scene) => [...scene.tiles].filter(([cell,tile]) =>
          isRelaySubject(scene,field,cell,tile,h.shape!.pitch));
        const beforeRoster = roster(before), afterRoster = roster(after);
        const lost = beforeRoster.length-afterRoster.length;
        const visiblyReduced = field.subjectPatterns?.some(pattern => {
          const count = (members: typeof beforeRoster) => members.filter(([,tile]) => tileKey(tile)===pattern.glyph).length;
          return count(afterRoster)<count(beforeRoster);
        });
        if (lost>=2 && visiblyReduced) h.adjacentSubjectEffect=a.observation_ref;
        else (h.relayRefutations??={})[relayTransitionKey(step.relay.before,step.relay.actor,step.relay.action,step.relay.after)]=a.observation_ref;
      }
      const trialSupport=observedTrialSupport(h,step,before,after);
      if (step.supportTrial || step.subjectTrial) {
        if (trialSupport) {
          const substrate=before.tiles.get(trialSupport)!,surface=after.tiles.get(trialSupport)!;
          h.supports[trialSupport]=tileKey(surface);
          if (h.transfer) h.transfer.support={medium:color(b,substrate.pixels[0]!),pattern:surface.pixels.map(ink=>color(a,ink)),evidence:a.observation_ref};
        } else if (step.supportTrial && step.relay) {
          (h.relayRefutations??={})[relayTransitionKey(step.relay.before,step.relay.actor,step.relay.action,step.relay.after)]=a.observation_ref;
        }
        delete h.relay;
        delete h.relayField;
        h.relayChecked=[];
      }
      learnTransport(h,before,after,first,second,action,b,a,step.transport);
      learnCooperativeCoverage(h,before,after,first,second,action,a.observation_ref,step.coverage);
      const motor = h.cooperativeCoverage?.motors[action.action_ref];
      if (motor?.ref === a.observation_ref) {
        const coverage = h.cooperativeCoverage!;
        const side = coverage.inks.indexOf(before.active.ink) === 0 ? 0 : 1;
        const parallel = coverage.jointMotion?.[side];
        const joint = parallel && measuredJointMotion(parallel);
        if (joint?.evidence === a.observation_ref) {
          const role = h.roles[before.active.ink] ??= {moved:false,contact:false,capacity:0,effects:{}};
          role.parallel = {radius:joint.reach,evidence:a.observation_ref};
        }
        const axis: Point = [motor.dx, motor.dy];
        for (const contact of [next(before.active.cell, axis), next(before.active.cell, [-axis[0], -axis[1]])]) {
          learnProbedCargo(h, before, after, {...step, contact}, a);
        }
      }
      if(h.shape?.witnessedPeerRim&&p.offer.kind==='test_observed_object_interaction'&&p.offer.test
        &&step.select!==undefined&&step.select!==before.active.ink&&after.active.ink===step.select){
        h.selectedContactIntent={at:a.observation_ref,actor:step.select,test:p.offer.test,target:p.offer.target};
      }
      if (step.select !== undefined && p.offer.test && (p.offer.kind === 'compare_controller_for_cooperative_coverage'
        || p.offer.kind === 'verify_controller_for_cooperative_coverage')) h.guarded.push(p.offer.test);
      learnParallelMotion(h,before,after,action,a);
      if(sameBoard){
        noteExchangeEvidence(h,before,after,step,a.observation_ref);
        const exchanging=h.roles[before.active.ink];
        if(exchanging?.transpose&&before.active.cell!==after.active.cell&&before.active.ink===after.active.ink){
          const direction=observedDirections(h,before.active.ink).find(d=>d.action===action.action_ref);
          if(direction)retainStraightExchange(exchanging,readStraightExchange(before,after,exchanging.transpose,
            direction,h.shape,b.observation_ref,a.observation_ref,i=>color(b,i),h.transfer?.support));
        }
        const prediction=p.offer.exchangeProjection?.[index];
        if(prediction){
          if(exchangeReturn(after,before,h,prediction))h.exchangePath?.shift();
          else {delete h.exchangePath;h.exchangeSuspended=true;}
        }
      }
      learnDirectionalExchange(h,before,after,action.action_ref,a);
      if(step.hydraulicTrial&&(after.active.cell===step.hydraulicTrial||step.hydraulicRelease))
        learnPlatformPhase(before,after,h,b,a,step.hydraulicTrial);
      learnMobileSupportMotion(h,before,after,action,b,a);
      if(!step.hydraulicTrial)bindObservedPlatformPhase(before,after,h,b,a);
      const lossChoice = unplannedMaterialLoss(h,step,before,after,b,a,trialSupport);
      if(lossChoice){
        const failedRoute = movementLossRoute(before,step,action);
        h.materialLoss={evidence:a.observation_ref,choice:materialChoice(b,action),...(p.offer.test?{test:p.offer.test}:{}),
          ...(failedRoute?{route:failedRoute}:{}),choiceFacts:lossChoice};
        return {events:[]};
      }
      if(handoff)recordRepeatedTransition(h,b,a,action);
      if(p.offer.kind==='test_observed_object_interaction'&&!p.offer.testsAccessTo?.length&&step.to!==undefined
        &&!step.relay&&h.transfer?.verifiedRoster&&before.actors.length<h.transfer.verifiedRoster.colors.length){
        const proposed = p.offer.steps[index + 1];
        if (proposed?.contact && proposed.actor === step.actor && proposed.from === step.to
            && after.active.cell === step.to && after.active.ink === step.actor)
          h.proposedContact = { actor: step.actor, from: step.to, command: proposed.action.action_ref,
            target: proposed.contact, tile: proposed.tile, before: b.observation_ref, after: a.observation_ref };
        const prior=h.incompleteRosterReturns;
        const visits=prior?.at(-1)?.reference===b.observation_ref ? prior.slice(-18) : [{state:batteryState(b),reference:b.observation_ref}];
        visits.push({state:batteryState(a),reference:a.observation_ref});
        h.incompleteRosterReturns=visits;
        if(repeatedShortMotion(visits.map(visit=>visit.state)))h.rosterReviewAt=a.observation_ref;
      }
      recordRevisionGate(h,step,before,after,b,a);
      recordPhasedComparison(h,step,before,after,b,a);
      learnControlStroke(h,step,before,after,b,a);
      if(h.relayField?.revisionRelay&&!h.relay?.length&&!h.revisionRestarted&&h.relayChecked.length>=2
        &&h.revisionStartMirrors!==revisionMirrorKey(after)&&h.revisionGateLaws&&Object.keys(h.revisionGateLaws).length){
        h.revisionRestartAt=a.observation_ref;
        h.revisionRestartChoice={reason:'revision_restart',checked:h.relayChecked.length,previousMirrors:h.revisionStartMirrors??'',
          currentMirrors:revisionMirrorKey(after),laws:Object.keys(h.revisionGateLaws).length};
        if(h.revisionStartReflectors&&h.shape)h.revisionRestartDetail={schema:'sic.actor-revision-recovery.v1',
          baseline:h.revisionStartReflectors,current:revisionReflectorObservation(after,a.observation_ref),
          grid:{phase:h.shape.phase,pitch:h.shape.pitch},checkedArrangements:h.relayChecked.length,
          goals:h.relayField.goals.map(cell=>point(decodeCell(cell))),
          searches:h.relayChecked.flatMap(key=>h.revisionSearches?.[key]?[h.revisionSearches[key]!]:[]),
          gateLaws:Object.entries(h.revisionGateLaws).map(([passage,law])=>{
            const axis=law.axis===undefined?undefined:cardinal.find(candidate=>toAxis(candidate)===law.axis);
            return {control:point(law.control),passage:point(passage),closedWhenOccupied:law.closedWhenPressed,
              evidence:law.evidence,provisional:law.provisional===true,...(axis?{pistonAxis:axis}:{})};
          })};
      }
      if(p.offer.kind==='test_gate_response_after_repeated_route'&&step.select===after.active.ink&&h.revisionCause)
        h.revisionCause={...h.revisionCause,signature:a.frame_hash};
      keepMotionEvidence(h,b,a,before,after);
      const upcoming = p.steps[index + 1];
      const approach = p.offer.alignment;
      if (approach && p.offer.kind === 'approach_a_visible_transfer_alignment' && upcoming?.to && upcoming.tile
          && after.active.ink === step.actor && after.active.cell === step.to && upcoming.from === step.to
          && after.tiles.has(upcoming.to) && tileKey(after.tiles.get(upcoming.to)) !== upcoming.tile) {
        h.approachChange = { actor: step.actor, start: p.steps[0]!.from, mirror: approach.mirror,
          stance: approach.stance, destination: approach.destination, square: upcoming.to, expected: upcoming.tile,
          observed: tileKey(after.tiles.get(upcoming.to)), before: p.binding.observation_ref, after: a.observation_ref };
      }
      const interruption = changedApproach(p, index, after, a);
      if (interruption) {
        h.interruptedApproach = interruption;
        const attempts = ((h.failedApproaches ??= {})[p.routeStartFrame] ??= []);
        const prefix = p.steps.slice(0, index + 2).map(approachStep);
        if (!attempts.some(attempt => attempt.prefix.length === prefix.length && attempt.prefix.every((key, i) => key === prefix[i]))) {
          attempts.push({ prefix, interruption });
        }
      } else delete h.interruptedApproach;
      const actor=before.active, observed=after.active;
      const measurement=p.offer.measureGate&&pendingGate;
      if(measurement&&observed.ink===(step.select??step.actor)
        &&hasHeldGate(before,measurement,false)&&before.actors.every(part=>after.actors.some(end=>end.ink===part.ink
          &&end.cell===(part.ink===step.actor&&step.to?step.to:part.cell)))){
        observeHeldGateResponse(h,measurement,before,after,a.observation_ref);
      }else if(!p.offer.measureGate&&pendingGate&&hasHeldGate(after,pendingGate,true)){
        observeHeldGateResponse(h,pendingGate,before,after,a.observation_ref);
      }
      const role=h.roles[actor.ink]??={moved:false,contact:false,capacity:0,effects:{}};
      if(p.offer.destinations&&p.offer.destinations.every(cell=>after.actors.some(part=>part.cell===cell)))
        (h.arrangements??={})[destinationOccupancy(after.actors,p.offer.destinations)]=a.observation_ref;
      if(p.offer.cargoDestinations&&p.offer.cargoDestinations.every(cell=>after.tiles.get(cell)?.object)){
        (h.cargoDestinationTrials??={})[destinationSet(p.offer.cargoDestinations)]=a.observation_ref;
      }
      const control=step.controlTransfer,reflector=step.reflectorMove;
      if(step.platform){
        if(h.platformField&&platformAgreement(after,h,a,h.platformField,step.platform.after))h.platformPlan?.shift();
        else {delete h.platformPlan;delete h.platformField;}
      }
      if(control){
        if(p.offer.test)h.guarded.push(p.offer.test);
        if(releasedPressure(after,control))(h.releasedControls??={})[control.source]=a.observation_ref;
      }
      if(reflector&&p.offer.test&&(observed.cell!==step.to||!after.tiles.get(reflector.to)?.mirror))h.guarded.push(p.offer.test);
      for(const cell of after.plates){
        if(!pressureHeld(after,cell)||pressureHeld(before,cell))continue;
        if(!h.triedPlates?.includes(cell))(h.triedPlates??=[]).push(cell);
        if(hasIndependentRelayControls(before,h)){
          const opens=[...before.tiles].some(([gate,tile])=>tile.gate?.open===false&&tile.gate.accent===h.switches[cell]
            && after.tiles.get(gate)?.gate?.open===true);
          (h.controlTrials??={})[cell]={evidence:a.observation_ref,opens};
        }
      }
      const foundation=step.loads?.support??step.supportAccess;
      if(foundation&&matchesSupport(after,h,a,foundation)){
        h.supports[foundation]=tileKey(after.tiles.get(foundation));
        if (p.offer.access?.completes && step.supportAccess) h.pendingCrossing = p.offer.access;
      }
      if (p.offer.access?.crossing && observed.cell === p.offer.target) delete h.pendingCrossing;
      if (p.offer.access?.crossing && observed.cell !== step.to && step.tile) {
        h.guarded.push(JSON.stringify([actor.ink, actor.cell, action.action_ref, step.tile]));
      }
      if(p.offer.access&&p.offer.test&&(step.cargoReceipt||step.supportAccess)
        && (observed.cell!==step.to || (step.supportAccess ? !matchesSupport(after,h,a,step.supportAccess)
          : tileKey(after.tiles.get(step.cargoReceipt!.to)) !== step.cargoReceipt!.glyph))) h.guarded.push(p.offer.test);

      if(step.loads&&(observed.cell!==step.to||JSON.stringify(loadCells(after))!==JSON.stringify(step.loads.to)
        || foundation&&!matchesSupport(after,h,a,foundation)))
        h.guarded.push(pressureStepKey(actor.ink,actor.cell,action.action_ref,step.loads.from,before.tiles.get(step.to!)));
      if(step.select!==undefined){
        if(observed.ink===step.select && before.actors.every(part=>after.actors.some(end=>part.ink===end.ink&&part.cell===end.cell))){
          h.selections[observed.ink]=a.observation_ref;
          if (p.offer.kind === 'verify_controller_for_cooperative_coverage' && !h.cooperativeCoverage) {
            h.selectedAccess = createdAccess(b.observation_ref,a.observation_ref,inputKey(action),
              [controlledRole(before)], [controlledRole(after)]);
          }
          if (p.offer.selectionTargets && h.roles[actor.ink]?.moved && !h.roles[observed.ink]?.moved) {
            h.interruptedCalibration = { observation: a.observation_ref, actor: actor.ink };
          }
          const rest = p.offer.steps.slice(index + 1), following = rest[0];
          const contactTrial = p.offer.test && p.offer.target !== undefined;
          if ((contactTrial || p.offer.kind === 'test_matching_control_for_remaining_access' || p.offer.kind === 'test_exchange_from_isolated_region')
            && following?.actor === observed.ink && following.select === undefined) {
            if (actorStepIsBound(after,h,a,following)) {
              h.selectedObjectTrial = { observation: a.observation_ref, offer: { ...p.offer, steps: rest, continuesSelection: true } };
            } else if (p.offer.test) {
              h.guarded.push(selectionSetupKey(b,p.offer.test));
            }
          }

        }else h.guarded.push(JSON.stringify([actor.ink,actor.cell,'ACTION6',step.select]));
      }else if(p.offer.kind==='calibrate_actor_action'){
        const axis=markerAxis(observed.marker,h.shape.pitch), prior=markerAxis(actor.marker,h.shape.pitch);
        const moved=observed.cell!==actor.cell;
        if (observed.ink === actor.ink && distance(actor.cell, observed.cell) === 1) {
          h.lastCalibrationMove = { actor: actor.ink, command: action.action_ref, from: actor.cell, to: observed.cell, evidence: a.observation_ref };
        }
        if (axis&&(moved||JSON.stringify(prior)!==JSON.stringify(axis))
          && (moved?next(actor.cell,axis)===observed.cell:true)
          && !h.directions.some(d=>d.action===action.action_ref||key(d.axis)===key(axis))) {
          h.directions.push({action:action.action_ref,axis,evidence:a.observation_ref});
        }
        if(p.offer.test)h.guarded.push(p.offer.test);
      }
      // A shared input map is a starting hypothesis for a new actor. A witnessed
      // single step can contradict that hypothesis without discarding its peers.
      const expectedDirection=observedDirections(h,actor.ink).find(dir=>dir.action===action.action_ref);
      if(expectedDirection&&observed.ink===actor.ink&&distance(actor.cell,observed.cell)===1
        && next(actor.cell,expectedDirection.axis)!==observed.cell){
        const actual=cardinal.find(axis=>next(actor.cell,axis)===observed.cell)!;
        role.controls=[...(role.controls??[]).filter(dir=>dir.action!==action.action_ref&&key(dir.axis)!==key(actual)),
          {action:action.action_ref,axis:actual,evidence:a.observation_ref}];
      }
      if(h.transfer){
        h.transfer.roles[color(a,actor.ink)]=role;
        h.transfer.directions=h.directions;
      }
      if(observed.ink===actor.ink&&observed.cell!==actor.cell) role.moved=true;
      if(step.to&&step.to!==observed.cell){
        h.guarded.push(JSON.stringify([actor.ink,actor.cell,action.action_ref,step.tile??step.to]));
      }
      if (p.offer.kind === 'verify_visible_transport_destination' && step.to === observed.cell && observed.ink === actor.ink) {
        recordEffectUsefulness(h.transportUsefulness ??= {}, {
          before: transportUtilityContext(before, b, actor.ink), after: transportUtilityContext(after, a, actor.ink),
          outcome: observed.cell, reference: a.observation_ref, confirmed: true,
          transport: { source: b.observation_ref, expected: step.to, from: actor.cell, command: action.action_ref,
            goals: before.goals, ...(h.transfer?.trigger && h.transfer.triggerEvidence
              ? { learned: { command: h.transfer.trigger, source: h.transfer.triggerEvidence } } : {}) },
          satisfiesObligation: after.goals.includes(observed.cell) || a.levels_completed !== b.levels_completed,
        });
      }
      if((p.offer.kind==='verify_visible_transport_destination'&&step.to===observed.cell)||step.expectedActors?.every(expected=>after.actors.some(actor=>actor.ink===expected.ink&&actor.cell===expected.to))){
        h.trigger=action.action_ref;
        if(h.transfer){
          if(h.transfer.trigger!==action.action_ref||!h.transfer.triggerEvidence)h.transfer.triggerEvidence=a.observation_ref;
          h.transfer.trigger=action.action_ref;
        }
        const cue=step.to?before.tiles.get(step.to):undefined;
        if(cue?.preview){
          const ink=cue.pixels[Math.floor(cue.pixels.length/2)]!;
          h.projectionInk=ink;
          if(h.transfer)h.transfer.projectionColor=color(b,ink);
        }

        role.effects[action.action_ref]=a.observation_ref;
      }
      if(p.offer.test && step.select===undefined && (step.expectedActors||p.offer.kind==='verify_gate_release_on_blocking_object')){
        h.guarded.push(p.offer.test);
        if(p.offer.kind==='verify_gate_release_on_blocking_object'&&p.offer.target
          && tileKey(before.tiles.get(p.offer.target))!==tileKey(after.tiles.get(p.offer.target))&&h.transfer)
          h.transfer.gateReaction=a.observation_ref;
      }
      if(step.circuitTrial!==undefined){
        (h.circuitTrials??={})[step.circuitTrial]=a.observation_ref;
        if(h.transfer&&[...after.tiles].some(([cell,tile])=>tile.gate&&tile.gate.open!==before.tiles.get(cell)?.gate?.open))
          h.transfer.gateReaction=a.observation_ref;
        delete h.relay;
        delete h.relayField;
        delete h.circuitTarget;
        h.relayChecked=[];
      }else if(step.pressureTrial&&observed.cell===step.pressureTrial){
        h.seenPlate=true;
        delete h.relay;
        delete h.relayField;
        h.relayChecked=[];
        if(h.transfer&&[...after.tiles].some(([cell,tile])=>tile.gate&&tile.gate.open!==before.tiles.get(cell)?.gate?.open))
          h.transfer.gateReaction=a.observation_ref;
      }else if(step.relay){
        if(handoff)learnRemoteBarrier(h,before,after,step.relay,b,a);
        const maintenance=maintenanceOf(h.relayField);
        const actual=maintenance?relayPose(after,h):undefined;
        if(maintenance){
          const use=maintenance.use;
          const linked=h.relayField!.gates.filter(g=>g.control===use.control);
          const outputs=linked.map(g=>after.tiles.get(decodeCell(g.cell))?.gate);
          recordMaintenance(maintenance,step.relay,actual,b.observation_ref,a.observation_ref,outputs,
            after.tiles.get(decodeCell(use.boundary))?.gate);
          if(actual){
            const sample={shape:h.shape,before:b.observation_ref,after:a.observation_ref,prior:step.relay.before,actual,
              first,frames,last:second};
            if(maintenance.watch)continueHandover(maintenance.watch,sample);
            else if(maintenance.handover?.ref===a.observation_ref){
              const marks=linked.flatMap(({cell})=>{
                const t=before.tiles.get(decodeCell(cell));
                return t?.gate?.open?[{cell,rim:t.pixels[0]!,accent:t.gate.accent}]:[];
              });
              const watch=marks.length===linked.length&&startHandover(sample,
                {site:use.control,actor:use.holder,from:use.substitute},marks);
              if(watch)maintenance.watch=watch;
            }
          }
        }
        const range=rangeOf(h.relayField);
        let proceed=true;
        if(range){
          const field=h.relayField!, read=relayPose(after,h);
          const n=range.observed.length;
          proceed=checkExchange(range,step.relay,new Set(field.water),b.observation_ref,a.observation_ref,
            sameRelayPose(read,step.relay.after),sameRelayPose(read,step.relay.before));
          if(proceed&&range.observed.length>n)field.relationEvidence!.push(a.observation_ref);
        }
        const reason=h.relayField?.requirements;
        if(reason&&'construction' in reason){
          const n=reason.construction.receipts.length;
          proceed=checkConstruction(reason,step.relay,relayPose(after,h),b.observation_ref,a.observation_ref);
          if(proceed&&reason.construction.receipts.length>n)h.relayField!.relationEvidence!.push(a.observation_ref);
        }
        if(reason&&'signal' in reason){
          const observed=after.tiles.get(decodeCell(reason.signal.output))?.pixels;
          const returned=relayPose(after,h);
          proceed=sameRelayPose(returned,step.relay.after)&&
            receiveSignal(reason,step.relay,observed,b.observation_ref,a.observation_ref,returned);
          if(proceed&&(reason.observations.at(-1)?.ref===a.observation_ref||
              reason.crossings.at(-1)?.ref===a.observation_ref||
              reason.signal.sites.some(p=>step.relay!.before.loads.includes(p)!==step.relay!.after.loads.includes(p))))
            h.relayField!.relationEvidence!.push(a.observation_ref);
        }
        const interrupted=maintenance?.watch?.evidence.labels.some(t=>t.interruption===a.observation_ref);
        if(proceed&&!interrupted&&relayAgreement(after,h,step.relay.after,policy,'after',step.relay)&&!maintenance?.release?.reopen){
          if(h.relayField?.mobileSupportImprint){
            for(const site of step.relay.before.supports){
              if(!step.relay.after.supports.includes(site))delete h.supports[decodeCell(site)];
            }
          }
          for(const support of (actual??step.relay.after).supports.filter(cell=>!step.relay!.before.supports.includes(cell))){
            const cell=decodeCell(support);
            h.supports[cell]=tileKey(after.tiles.get(cell));
            const substrate=before.tiles.get(cell),surface=after.tiles.get(cell);
            if(h.transfer&&!h.transfer.support&&substrate?.uniform&&surface)
              h.transfer.support={medium:color(b,substrate.pixels[0]!),pattern:surface.pixels.map(ink=>color(a,ink)),evidence:a.observation_ref};
          }
          if(step.relay.projected.length&&h.relayField?.learnedMobility){
            h.trigger=action.action_ref;
            if(h.transfer){
              h.transfer.trigger=h.trigger;
              h.transfer.triggerEvidence??=a.observation_ref;
              if(h.projectionInk===undefined){
                const projection=step.relay.projected.map(cell=>before.tiles.get(decodeCell(cell))).find(tile=>tile?.preview);
                if(projection){
                  h.projectionInk=projection.pixels[Math.floor(projection.pixels.length/2)]!;
                  h.transfer.projectionColor=color(b,h.projectionInk);
                }
              }
            }
          }
          h.relay?.shift();
          const access=h.relayField?.access;
          if(access&&step.coherences){
            access.observations.push({claims:step.coherences,receipt:a.observation_ref});
            access.claims.shift();
          }
          const field=h.relayField;
          if(field?.settleSubjectOnControl&&field.plate!==null&&step.relay.after.subjects?.includes(field.plate)){
            const prior=step.relay.before;
            delete field.settleSubjectOnControl;
            field.keepSubjectOnControl=true;
            h.relayChecked=[];
            h.seenPlate=true;
            if(h.transfer&&field.gates.some(gate=>relayGateClosed(gate,prior,field.plate)
              &&after.tiles.get(decodeCell(gate.cell))?.gate?.open))h.transfer.gateReaction=a.observation_ref;
          }
        }
        else {
          const {before,actor,action}=step.relay;
          const key=relayTransitionKey(before,actor,action,step.relay.after);
          if(h.relayField?.requirements)delete h.relayField;
          if(h.relayField?.access){
            const item=disputeFor(h.relayField.access.scope,step.relay,relayPose(after,h),a.observation_ref);
            if(item.observed!=='unreadable'){
              item.reason=item.observed===item.forecast?'link':'pose';
              h.disputes=[...(h.disputes??[]),item].slice(-64);
            }
            delete h.relayField;
          }
          if((h.relayField?.measuredGround||h.relayField?.measuredMobileSupport||hasObservedTransportRoles(h))&&!h.relayRefutations?.[key]){
            (h.relayRefutations??={})[key]=a.observation_ref;
            h.relayChecked=[];
          }
          delete h.relay;
        }
      }
      if(p.offer.kind==='test_reachable_pressure_composition'&&p.offer.target===step.to&&p.offer.test){
        h.guarded.push(p.offer.test);
        h.seenPlate=observed.cell===step.to;
        if(h.seenPlate&&h.transfer&&!h.transfer.gateReaction
          && [...before.tiles].some(([cell,tile])=>tile.gate&&after.tiles.get(cell)?.gate
            && tile.gate.open!==after.tiles.get(cell)!.gate!.open))
          h.transfer.gateReaction=a.observation_ref;
        const trial=p.offer.gateTrial;
        if(trial&&p.offer.testsAccessTo&&h.seenPlate&&before.tiles.get(trial.cell)?.gate?.open===false){
          const candidate={gate:trial,holder:{ink:observed.ink,cell:observed.cell},targets:p.offer.testsAccessTo,
            reference:a.observation_ref,pressed:a.observation_ref};
          if(hasHeldGate(after,candidate,true))recordAccessTrial(h,before,after,candidate.targets,a.observation_ref,candidate.holder);
          else if(hasHeldGate(after,candidate,false))h.pendingGate=candidate;
        }
      }
      if((p.offer.kind==='test_reachable_chain_composition'||p.offer.kind==='test_extended_chain_capacity')&&step.select===undefined&&step.to===undefined)
        h.seenChain=true;
      if (step.exchangeTrial) {
        delete h.exchangeTrial;
        const trial = step.exchangeTrial;
        h.guarded.push(exchangeTrialKey(actor.ink, trial.sample));
        if (reversedExchange(before, after, trial)) {
          (role.exchanges ??= []).push({ ...trial.sample, evidence: a.observation_ref });
          const observed = 'The same command restored both patterns while the selected piece stayed put. This confirms a reversible exchange in this arrangement.';
          const witness = showObservedCells(h.shape, after, [...trial.cells, after.active.cell], frames);
          return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'supported', observed },
            ...(witness ? { resolutionAnimation: witness } : {}) };
        }
        return { events: [], resolutionFinding: { verdict: 'refuted',
          observed: 'The same command did not restore both patterns in this test. SIC has no verified way to reverse this exchange.' } };
      }
      if(p.offer.kind==='test_observed_object_interaction'&&step.contact&&p.offer.test){
        h.guarded.push(p.offer.test);
        if (!expectedDirection) {
          const trial = observedRemoteTrial(before, after, step.contact, action.action_ref, a);
          if (trial && !h.guarded.includes(exchangeTrialKey(actor.ink, trial.sample))) {
            h.exchangeTrial = trial;
            const observed = 'The nearby object and the selected piece stayed in place. Two distant patterns traded places. A repeat from the same square can test whether the exchange reverses.';
            const witness = showObservedCells(h.shape, after, [...trial.cells, after.active.cell, step.contact], frames);
            return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'undecided', observed },
              ...(witness ? { resolutionAnimation: witness } : {}) };
          }
        }

        h.guarded.push(p.offer.test);
        const motion=observedDirections(h,actor.ink).find(dir=>dir.action===step.action.action_ref)?.axis;
        (h.objectTrialClasses??={})[objectTrialClass(before,step,motion)]=a.observation_ref;
        const pushed=learnProbedCargo(h,before,after,step,a);
        if(pushed===1&&p.offer.testsAccessTo)recordAccessTrial(h,before,after,p.offer.testsAccessTo,a.observation_ref);
      }else if(p.offer.test && step.contact && p.offer.target) {
        const delta=tileKey(before.tiles.get(step.contact))!==tileKey(after.tiles.get(step.contact));
        if(delta){ role.contact=true; role.effects[p.offer.kind+':'+action.action_ref]=a.observation_ref; }
        if(delta&&p.offer.kind==='test_displacement_on_withdrawal'&&actor.cell!==observed.cell
          && tileKey(after.tiles.get(actor.cell))===tileKey(before.tiles.get(step.contact)))role.pull=a.observation_ref;
        h.guarded.push(p.offer.test);
      } else if(p.offer.test && step.to===undefined && action.action_ref!=='ACTION6' && p.offer.target) {
        const dir=observedDirections(h,actor.ink).find(d=>d.action===action.action_ref), cargo=p.offer.target;
        if(dir&&observed.cell===cargo){
          let cursor=cargo,count=0;
          while(portable(before.tiles.get(cursor))){count++;cursor=next(cursor,dir.axis);}
          delete h.obstruction;
          role.contact=true;
          h.guarded.push(p.offer.test);
          if(p.offer.kind!=='test_extended_chain_capacity'||verifiedExtendedPush(before,after,cargo,dir.axis))
            role.capacity=Math.max(role.capacity,count);
          role.effects[action.action_ref]=a.observation_ref;
          if(canPlanOnFixedGround(before,h))learnProbedCargo(h,before,after,{...step,contact:cargo},a);
          const trail=next(cargo,dir.axis);
          if(after.tiles.get(trail)?.object)h.lastPush={ink:actor.ink,direction:action.action_ref,object:trail};
          const prior=before.tiles.get(cursor), outcome=after.tiles.get(cursor);
          if(prior&&!prior.passable&&outcome&&!outcome.object&&!outcome.uniform){
            h.supports[cursor]=tileKey(outcome);
            if(prior.uniform&&!prior.gate&&!outcome.preview&&h.transfer&&!h.transfer.support)
              h.transfer.support={medium:color(b,prior.pixels[0]!),pattern:outcome.pixels.map(ink=>color(a,ink)),evidence:a.observation_ref};
          }
        }else {
          h.guarded.push(p.offer.test);
          h.obstruction={ink:actor.ink,stance:actor.cell,object:cargo};
        }
      }
      if (step.select === undefined && (p.offer.continuesSelection || p.offer.kind === 'test_matching_control_for_remaining_access')
        && observed.ink === step.actor && observed.cell === step.to
        && before.actors.every(peer=>peer.ink===step.actor||after.actors.some(part=>part.ink===peer.ink&&part.cell===peer.cell))) {
        const rest = p.offer.steps.slice(index + 1), following = rest[0];
        if (following && actorStepIsBound(after,h,a,following)) {
          h.selectedObjectTrial = { observation: a.observation_ref, offer: { ...p.offer, steps: rest } };
        }
      }
      observeMirrorTraction(h,before,after,a,action.action_ref);
      if (interruption) {
        const reviewEvidence = describeActorReturn(a, step, before, after, true) + ' ' + changedApproachResult;
        const witness = showObservedCells(h.shape, after, [step.from, after.active.cell, interruption.landing], frames);
        return { events: [], reviewEvidence, ...(witness ? { resolutionAnimation: witness } : {}) };
      }
      if (changedTestSites?.length) {
        const tested = step.testedPhaseControl ?? step.contact;
        const firstSite = tested && changedTestSites.includes(tested) ? tested : changedTestSites[0]!;
        const count = changedTestSites.length - 1;
        const reviewEvidence = `${describeActorReturn(a, step, before, after, true)} The comparison detected a change at ${boardSquare(firstSite)}${count
          ? ` and at ${count} other tracked ${count === 1 ? 'site' : 'sites'}` : ''}.`;
        const cells = [...new Set([step.from, after.active.cell, firstSite])];
        const witness = showObservedCells(h.shape, after, cells, frames);
        return { events: [], reviewEvidence, ...(witness ? { resolutionAnimation: { ...witness, comparison: 'tracked_sites' as const,
          focus: [{ label: 'Piece before this command', box: actorCellBounds(h.shape, step.from) },
            ...(after.active.cell === step.from ? [] : [{ label: 'Controlled piece in the return', box: actorCellBounds(h.shape, after.active.cell) }]),
            { label: 'Changed site in the return', box: actorCellBounds(h.shape, firstSite) }] } } : {}), ...proof };
      }
      if (sameBoard) {
        const actor = describeCompositionReturn(a, step, p.offer, index, before, after, h.shape, h);
        const coverage = step.coverage && h.cooperativeCoverage
          ? describeCoverageReturn(h.cooperativeCoverage, h.shape, a, first, second, !!actor) : undefined;
        if (actor || coverage) {
          const reviewEvidence = [actor?.observed, coverage?.observed].filter(Boolean).join(' ');
          const comparison = observedTrackedRegions(frames, second, [...(actor?.focus ?? []), ...(coverage?.focus ?? [])]);
          return { events: [], reviewEvidence, ...(comparison ? { resolutionAnimation: comparison } : {}), ...proof };
        }
      }
      return {events:[],...proof};
    },
    observePublicOutcome(b,a,command,first,second) {
      if(h.epoch!==b.level_epoch||!h.shape||b.level_epoch!==a.level_epoch)return;
      const before=decode(first,h.shape,h),after=decode(second,h.shape,h);
      const trial=h.pendingGate;
      if(trial?.reference===b.observation_ref){
        delete h.pendingGate;
        if(before&&after&&a.state==='NOT_FINISHED'&&b.levels_completed===a.levels_completed){
          observeHeldGateResponse(h,trial,before,after,a.observation_ref);
        }
      }
      if(before&&after){
        if(h.battery && a.state==='NOT_FINISHED' && b.levels_completed===a.levels_completed)
          recordBatteryEdge(h.battery,batteryState(b),command,batteryState(a),a.observation_ref);
        if(a.state==='NOT_FINISHED'&&b.levels_completed===a.levels_completed){
          learnMobileSupportMotion(h,before,after,command,b,a);
          bindObservedPlatformPhase(before,after,h,b,a);
        }
        checkLearnedExchange(before,after,h,b,command.action_ref);
        keepMotionEvidence(h,b,a,before,after);
        learnTransport(h,before,after,first,second,command,b,a);
        learnDirectionalExchange(h,before,after,command.action_ref,a);
      }
    },
    currentProposalRefusal(o) {
      const risk = h.riskExperiment;
      if (risk?.recovery?.at === o.observation_ref && risk.entry) {
        return { status: 'unknown', reason: sicObservedControlRecovery, observation_ref: o.observation_ref,
          level_epoch: o.level_epoch, frame_hash: o.frame_hash, release_authority: false, block_unrelated_probe: true,
          recovery_evidence: { entry: risk.entry.observation, planned_steps: risk.recovery.route.length } };
      }
      const restart=h.mobileSupportRestart, entry=h.mobileSupportEntry;
      if(!restart||!entry||restart.at!==o.observation_ref)return null;
      return {status:'unknown',reason:sicObservedRecoverableSupportRoute,observation_ref:o.observation_ref,
        level_epoch:o.level_epoch,frame_hash:o.frame_hash,release_authority:false,block_unrelated_probe:true,
        recovery_evidence:{entry:entry.reference,planned_steps:restart.route.length,phase:h.hydraulic?.evidence,
          motion:Object.values(h.mobileSupportMotion??{}).map(role=>role.reference)}};
    },
    requestedStopReason(o) {
      if (h.riskExperiment?.recovery?.at === o.observation_ref) return sicObservedControlRecovery;
      if(h.mobileSupportRestart?.at===o.observation_ref)return sicObservedRecoverableSupportRoute;
      if(h.revisionRestartAt===o.observation_ref)return sicObservedMotionCycle;
      if(h.terminalMovement?.evidence===o.observation_ref)return sicObservedGameOver;
      if(h.materialLoss?.evidence===o.observation_ref)return sicObservedUnplannedMaterialLoss;
      const cycle=h.motion?.cycle;
      if(h.epoch===o.level_epoch&&h.motion?.last===o.observation_ref&&cycle
        && (h.recoveredCycles?.length??0)<2&&!h.recoveredCycles?.some(prior=>JSON.stringify(prior)===JSON.stringify(cycle)))return sicObservedMotionCycle;
      return null;
    },
    requestedStopRationale(o,reason) {
      const evidence=[o.observation_ref];
      if(reason===sicObservedControlRecovery&&h.riskExperiment?.recovery?.at===o.observation_ref&&h.riskExperiment.entry){
        const risk=h.riskExperiment;
        return actorStopRationale({reason:'control_recovery',entry:risk.entry!.observation,
          route:risk.recovery!.route.map(({actor,action})=>({actor,action})),currentRouteRefuted:true},[...evidence,risk.entry!.observation,risk.evidence]);
      }
      if(reason===sicObservedRecoverableSupportRoute&&h.mobileSupportRestart?.at===o.observation_ref&&h.mobileSupportEntry){
        const restart=h.mobileSupportRestart;
        if(restart.cost===undefined||restart.budget===undefined)return;
        return actorStopRationale({reason:'support_recovery',entry:h.mobileSupportEntry.reference,
          route:restart.route.map(({actor,action})=>({actor,action})),cost:restart.cost,budget:restart.budget,currentSearchExhausted:true},
        [...evidence,h.mobileSupportEntry.reference,...(h.hydraulic?.evidence?[h.hydraulic.evidence]:[]),...Object.values(h.mobileSupportMotion??{}).map(role=>role.reference)]);
      }
      if(reason===sicObservedUnplannedMaterialLoss&&h.materialLoss?.evidence===o.observation_ref&&h.materialLoss.choiceFacts)
        return actorStopRationale(h.materialLoss.choiceFacts,[...evidence,h.materialLoss.choiceFacts.beforeRef]);
      if(reason===sicObservedGameOver&&h.terminalMovement?.evidence===o.observation_ref)
        return actorStopRationale({reason:'terminal_movement',route:h.terminalMovement.route},evidence);
      if(reason===sicObservedMotionCycle&&h.revisionRestartAt===o.observation_ref&&h.revisionRestartChoice)
        return withActorRevisionRecoveryEvidence(actorStopRationale(h.revisionRestartChoice,
          [...evidence,...Object.values(h.revisionGateLaws??{}).flatMap(law=>law.evidence)]),h.revisionRestartDetail);
      if(reason===sicObservedMotionCycle&&h.motion?.last===o.observation_ref&&h.motion.cycle)
        return actorStopRationale({reason:'motion_cycle',cycle:h.motion.cycle,visits:h.motion.visits,repetitions:3,recovered:h.recoveredCycles?.length??0},evidence);
    },
    stateAfterLevelReset(o,_rows,_entry,cause) {
      if(cause===sicProbeReset&&h.handles?.contours&&handlePolicy){
        const entry=startHandles(_rows,o,handlePolicy,h.gripMemory);
        if(!entry||!recoverTurn(entry,h.handles,o))return;
        return {...fresh(o.level_epoch),handleChecked:true,handles:entry,...(h.gripMemory?{gripMemory:h.gripMemory}:{})};
      }
      // Preserve negative evidence across a retry of this puzzle, never across
      // an unrelated epoch. Do not retain the abandoned route or its claims.
      if(h.disputes?.length&&h.transfer)return {...fresh(o.level_epoch),transfer:h.transfer,disputes:h.disputes};
      if(h.battery?.pending)observeBatteryRecovery(h.battery,'level_reset',batteryState(o),o.observation_ref);
      if (cause === sicObservedControlRecovery && h.riskExperiment?.entry && h.shape
        && o.frame_hash === h.riskExperiment.entry.frame && decode(_rows,h.shape,h)) {
        const riskExperiment = { ...h.riskExperiment, restarted: true as const };
        delete riskExperiment.recovery;
        delete riskExperiment.plan;
        delete riskExperiment.exhausted;
        return { ...fresh(o.level_epoch), shape: h.shape, directions: h.directions, roles: h.roles, goals: h.goals,
          ...(h.trigger ? { trigger: h.trigger } : {}), ...(h.transfer ? { transfer: h.transfer } : {}), riskExperiment };
      }
      if (cause === sicObservedGameOver && h.riskExperiment && h.shape && decode(_rows, h.shape, h)) {
        const riskExperiment = { ...h.riskExperiment };
        delete riskExperiment.plan;
        delete riskExperiment.exhausted;
        return { ...fresh(o.level_epoch), shape: h.shape, directions: h.directions, roles: h.roles, goals: h.goals,
          ...(h.transfer ? { transfer: h.transfer } : {}), riskExperiment,
          ...(h.battery ? { battery: h.battery } : {}),
          ...(h.gameOverChoice ? { rejectedGameOverChoices: [...new Set([...(h.rejectedGameOverChoices ?? []), h.gameOverChoice])] } : {}),
          ...(h.terminalMovement ? { rejectedLossRoutes: {
            ...h.rejectedLossRoutes, [h.terminalMovement.route]: h.terminalMovement.evidence,
          } } : {}) };
      }
      if(cause===sicObservedRecoverableSupportRoute&&h.mobileSupportRestart){
        const base={...fresh(o.level_epoch),transfer:h.transfer,mobileSupportRestarted:true as const,
          ...(h.battery?{battery:h.battery}:{})};
        const entry=h.mobileSupportEntry, field=h.relayField;
        if(!entry||!field?.measuredMobileSupport||!h.shape||o.frame_hash!==entry.frame)return base;
        const scene=decode(_rows,h.shape,h);
        if(!scene)return base;
        const supports:Record<Cell,string>={};
        for(const site of entry.pose.supports){
          const cell=decodeCell(site);
          if(!matchesSupport(scene,h,o,cell))return base;
          supports[cell]=tileKey(scene.tiles.get(cell));
        }
        return {...base,shape:h.shape,roles:h.roles,directions:h.directions,selections:h.selections,
          trigger:h.trigger,projectionInk:h.projectionInk,hydraulic:h.hydraulic,mobileSupportMotion:h.mobileSupportMotion,
          relayField:field,relay:h.mobileSupportRestart.route,relayPurpose:'compose_observed_mobile_support_and_phase',supports};
      }
      if(cause===sicObservedGameOver&&h.terminalMovement){
        return {...fresh(o.level_epoch),...(h.battery?{battery:h.battery}:{}),...(h.transfer?{transfer:h.transfer}:{}),
          ...(h.relayRefutations?{relayRefutations:h.relayRefutations}:{}),
          rejectedGameOverChoices:[...new Set([...(h.rejectedGameOverChoices??[]),...(h.gameOverChoice ? [h.gameOverChoice] : [])])],
          rejectedLossRoutes:{...h.rejectedLossRoutes,[h.terminalMovement.route]:h.terminalMovement.evidence}};
      }
      if(cause===sicObservedGameOver&&h.gameOverChoice){
        return {...fresh(o.level_epoch),...(h.transfer?{transfer:h.transfer}:{}),
          rejectedGameOverChoices:[...new Set([...(h.rejectedGameOverChoices??[]),h.gameOverChoice])]};
      }
      if(cause===sicObservedUnplannedMaterialLoss&&h.materialLoss){
        return {...fresh(o.level_epoch),...(h.battery?{battery:h.battery}:{}),...(h.transfer?{transfer:h.transfer}:{}),
          ...(h.relayRefutations?{relayRefutations:h.relayRefutations}:{}),
          rejectedLossRoutes:{...h.rejectedLossRoutes,...(h.materialLoss.route?{[h.materialLoss.route]:h.materialLoss.evidence}:{})},
          rejectedLossChoices:[...new Set([...(h.rejectedLossChoices??[]),h.materialLoss.choice])]};
      }
      if(cause===sicObservedMotionCycle&&h.revisionRestartAt){
        const evidence=Object.values(h.revisionGateLaws??{}).flatMap(law=>law.evidence);
        return {...fresh(o.level_epoch),...(h.transfer?{transfer:h.transfer}:{}),
          ...(h.battery?{battery:h.battery}:{}),revisionGateLaws:h.revisionGateLaws??{},gates:h.gates,switches:h.switches,
          ...(h.gateGlyphs?{gateGlyphs:h.gateGlyphs}:{}),revisionRestarted:true,revisionResetProof:evidence};
      }
      if(cause!==sicObservedMotionCycle||!h.motion?.cycle)return;
      return {...fresh(o.level_epoch),...(h.battery?{battery:h.battery}:{}),...(h.transfer?{transfer:h.transfer}:{}),
        ...(h.relayRefutations?{relayRefutations:h.relayRefutations}:{}),
        ...(h.rejectedLossRoutes?{rejectedLossRoutes:h.rejectedLossRoutes}:{}),
        recoveredCycles:[...(h.recoveredCycles??[]),h.motion.cycle]};
    },
    stateAfterActionUndo(entry,{cause,observed,restored}){
      if(cause===sicReversibleProbe&&h.handles?.contours){
        const checkpoint=structuredClone(entry as unknown as History);
        if(!checkpoint.handles||!recoverTurn(checkpoint.handles,h.handles,restored,observed))return;
        return checkpoint as unknown as NativeRecord;
      }
      if(!h.materialLoss)return;
      const recovered=structuredClone(entry as unknown as History);
      if(h.battery)recovered.battery={...structuredClone(h.battery),awaitingUndo:true};
      recovered.rejectedLossChoices=[...new Set([...(h.rejectedLossChoices??[]),h.materialLoss.choice])];
      recovered.rejectedLossRoutes={...h.rejectedLossRoutes,...(h.materialLoss.route?{[h.materialLoss.route]:h.materialLoss.evidence}:{})};
      if(h.materialLoss.test)recovered.guarded.push(h.materialLoss.test);
      delete recovered.relay;
      recovered.relayChecked=[];
      return recovered as unknown as NativeRecord;
    },
    state:()=>h,
    restore(value){ h={...fresh(-1),...structuredClone(value as History)}; },
  };
  return family;
}

// Observation only. No SIC hypothesis, role, command or route is requested.
export function readActorField(o: NativeObservation, rows: NativeRows, prior?: {
  shape: Shape; goals: string[]; plates: string[];
}) {
  const shape = prior?.shape ?? spotSelectableRoster(o, rows, true) ?? spotSelectableRoster(o, rows, false);
  if (!shape) return;
  const h = fresh(o.level_epoch);
  h.shape = shape;
  h.goals = prior?.goals ?? [];
  h.plates = prior?.plates ?? [];
  const scene = decode(rows, shape, h, true);
  if (scene) return { shape, scene };
}
