import { confirmRemoteBarrier } from './remote-phase-barrier.ts';
import type { RemotePhaseSample } from './remote-phase-barrier.ts';
import { floorComponent, planCargoHandoff } from './relay-cargo-handoff.ts';
import { commuteHandoff, handoffWorld, resumeHandoff } from './relay-handoff-search.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { sicObservedGameOver, sicObservedMotionCycle, sicObservedRecoverableMaterialRoute, sicObservedRecoverableSupportRoute, sicObservedUnplannedMaterialLoss } from '../logos-engine/v6-native-types.ts';
import { findRelayPlan, relayControlOccupied, relayControlWeighted, relayGateClosed, relayPlatformAvailable, relayReflectionTargets, relayTransitionKey, relayTranslationIndependentOfGate, type RelayModel, type RelayState, type RelayStep, type RelayPlatform } from './observed-relay-plan.ts';
import { measurePhaseWitness, compareMeasuredPhase, platformGlyph, measuredPhasePolicy, type PhaseResumePolicy, type PhaseWitness } from './observed-phase-witness.ts';
import { planHydraulicRelay, qualifyHydraulicPrefix } from './observed-hydraulic-relay.ts';
import { planPlatformRelay, platformAvailable, type PlatformPose, type PlatformRelayModel, type PlatformStep } from './observed-platform-relay.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseTransport } from './compose-transport.ts';
import { composePlan } from './effect-composer.ts';
import { isolatesControlChange } from './control-contrast.ts';
import { orderEffectOffers, recordEffectUsefulness, revisitedEffect, type EffectUsefulnessMemory } from './effect-usefulness.ts';
import { minimumAssignment } from './minimum-assignment.ts';
import { planConditionalAccess } from './access-policy.ts';
import { observeTransport, poseId, readTransport, transportState, type TransportMemory, type TransportStep, type TransportForecast } from './transport-observations.ts';
import { observeCoverage, readCoverage, registerCoverage, type Coverage } from './controlled-coverage.ts';
import { proposeCoverage } from './plan-controlled-coverage.ts';
import { measureDottedAura, projectAuraSubstrate } from './anchored-aura.ts';
import { revalidateSupport, usableSupport, type SupportProof } from './observed-support-ledger.ts';
import { alternatingSurface, matchesLayeredSupport, uniqueCargoRay } from './observed-pixel-transport.ts';
import { emptyGateLaws, observeGateLaws, projectGateStates, gateExpectations, verifyGateExpectations, occupiedGateConditions,
  type GateObservation, type GateLawMemory, type GateExpectation, type OccupiedGateCondition } from './observed-gate-contract.ts';

import { recordTransition, repeatedReturns, reviseSubgoal, type TransitionMemory } from './subgoal-revision.ts';
import { compatibleConditions, discriminatingConditionProbe, plannedConditionProbe, type ObservedCondition } from './condition-composition.ts';
import { frontierPlan, rememberFrontier, type FrontierMap } from './causal-frontier.ts';
import { emptyBattery, inputKey, observeBatteryRecovery, planElementTest, recordBatteryEdge, recordElementTest, recordInterruptedTest, suspendElementReference,
  type BatteryDecision, type BatteryMemory, type TestInput } from './element-test-battery.ts';
import { composeObservedLoads,inquireGateLoadRelease,type LoadConditionInquiry } from './observed-load-composition.ts';
import { observedLoadTransition,type LoadEffectWitness,type LoadPlacement,type LoadTransitionWorld,type LoadMotor } from './observed-load-transition.ts';

export const observedActorCompositionId = 'sic_observed_actor_composition';

type Point = readonly [number, number];
type Cell = string;
type Actor = { ink: number; cell: Cell; marker: number | null };
type Shape = { pitch: number; phase: Point; mask: number[]; inks: number[]; floor: number; backing: number; witnessedPeerRim?: true; dottedAura?: true; platformSites?:Record<Cell,PressurePlatformMark> };
type HeldPassenger = { ink: number; landing: Cell; exit: Cell };
type WeightedArrival = { passenger:number; carrier:number; origin:Cell; landing:Cell; exit:Cell; accent:number;
  controls:({cell:Cell; imprint:string}|{cell:Cell; holder:number})[]; evidence:string[]; trials:string[] };
type PressurePlatformMark = {medium:number;accent:number;frame:number;active:boolean};
type PassageProgress = { passenger:number; safe:Cell; passage:Cell; cargo:Cell; imprint:string; actor:number; actorCell:Cell;
  before:string; after:string };
type PlatformPassage = {actor:number; witness:WeightedCrossing; before:string; after:string};
type StagedSurfaces = {control:Cell; holder:number; pusher:number; opening:Cell; sites:{cell:Cell;mark:PressurePlatformMark}[];
  cargo:Cell[]; glyphs:string[]; remaining:number; axis:Point; departure:NativeCommand; target:Cell; evidence:string[]};
type PendingSurface = {cargo:Cell; landing:Cell; stance:Cell; cargoGlyph:string; mediumGlyph:string};
type WeightedCrossing = { gate:Cell; controls:{cell:Cell;imprint:string}[];
  platform?:PressurePlatformMark; holders?:{cell:Cell;ink:number}[] };
type Direction = { action: string; axis: Point; evidence: string };
// Capacity is the length of a witnessed displacement, a lower bound.
type Role = { moved: boolean; contact: boolean; capacity: number; effects: Record<string, string>; controls?: Direction[]; pull?:string;
  exchange?: {actor?:string; cargo?:string; bent?:string}; verifiedPush?:string;
  parallel?: {radius:number; evidence:string}; };
type SupportLaw = { medium: string; pattern: string[]; evidence: string };
type MaterialBody = {pattern:string[];evidence:string[]};
type RoleTransfer = { loadControlContour?:{appearance:string;evidence:string}; interface: string; motif: string; roles: Record<string, Role>; directions: Direction[];
  verifiedRoster?: {colors:string[]; observation:string; boundary:string}; trigger?: string; triggerEvidence?: string; gateReaction?: string; projectionColor?: string; support?: SupportLaw; materialBodies?:MaterialBody[]; goalColor?: string };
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
type OpposedPassages = { control: Cell; gate: Cell; platform: Cell; accent: number; frame: number; medium: number;
  platformWhenHeld: boolean; evidence: [string,string]; epoch: NativeObservation['level_epoch'] };
type OpposedStep = { proof: OpposedPassages; motion: RelayStep; inks: number[]; selected?: number };
type GroundMaterialEntry = {frame:string;reference:string;pose:RelayState;floor:number[];goals:number[];active:number;inks:number[]};
type SupportConversion = {actor:number; medium:number; material:string; glyph:string; evidence:[string,string]; epoch:NativeObservation['level_epoch']};
type MirrorHoldTrial = {control:Cell;source:Cell;landing:Cell;glyph:string;arms:Point[];opening:Cell;attempt:string;
  platform?:PressurePlatformMark};
type History = {
  stagedSurfaces?:StagedSurfaces;
  stagedSurfaceTried?:true;
  openedPassage?: {holder:number; control:Cell; opening:Cell; accent:number; platform?:PressurePlatformMark; evidence:[string,string]; surface?:PendingSurface; cleared?:{contact:Cell;landing:Cell;glyph:string;evidence:string}};
  mirrorHold?:{actor:number;witness:WeightedCrossing;references:[string,string]};
  mirrorHoldRefuted?:string[];
  supportConversion?: SupportConversion;
  supportConversionTrials?: string[];
  groundMaterialEntry?: GroundMaterialEntry;
  groundMaterialRestart?: {at:string;steps:RelayStep[];continuation:RelayStep[];evidence:string[]};
  groundMaterialContinuation?: RelayStep[];
  groundMaterialRestarted?: true;
  opposedPassages?: OpposedPassages;
  opposedRoute?: RelayStep[];
  opposedRejected?: string[];
  opposedTrials?: string[];
  observedLoadEffects?:LoadEffectWitness[];
  gateLoadTransformations?:{gate:Cell;control:Cell;loadContext:string;kind:'displacement'|'qualified_support'|'unqualified_change';
    from:Cell;to:Cell|null;evidence:string[]}[];
  cargoHandoff?:{opener:number;receiver:number;entrance:Cell;source:Cell;glyph:string;evidence:string};
  pixelPlatforms?:Record<Cell,{medium:number; accent:number; frame:number}>;
  platformControls?:Record<Cell,{site:Cell; imprint:string}>;
  crossingRadii?:Record<number,{radius:number; evidence:string}>;
  crossingDenied?:Record<number,{push?:string; pull?:string; exchangeCargo?:string}>;
  crossingRefutations?:Record<string,string[]>;
  crossingTried?:Record<string,string[]>;
  crossingSearches?:string[];
  crossingContext?:true;
  heldFieldCrossing?:true;
  heldArrival?:{ holder:number; control:Cell; origin:Cell; peers:HeldPassenger[];
    evidence:[string,string]; trials:string[] };
  sharedPress?:{ holder:number; home:Cell; waiters:{ink:number;cell:Cell}[]; controls:Cell[];
    checked:Cell[]; tried:string[]; evidence:string };
  opticalRevisits?:Record<string,{count:number; reference:string}>;
  pixelTerrain?: Record<Cell, number>;
  pixelRelays?: Record<Cell, SupportProof>;
  pixelTrials?: string[];
  layeredPressure?: LayeredPressure;
  weightedArrival?:WeightedArrival;
  passageProgress?:PassageProgress;
  pressurePlatforms?:Record<Cell,PressurePlatformMark>;
  weightedPlatforms?:Record<Cell,PlatformPassage>;
  weightedPassages?: Record<Cell,{ actor:number; controls:Cell[]; capacity:number; before:string; after:string }>;
  loadHeldGate?: LoadHeldGate;
  detachedStroke?: DetachedStroke;
  detachedQuestionResults?: Record<Cell,{observation:string;isolated:boolean}>;
  detachedControlOutput?: DetachedControl;
  epoch: number; shape?: Shape; directions: Direction[]; roles: Record<number, Role>; selections: Record<number, string>; transfer?: RoleTransfer;
  incompleteRosterReturns?: {state:string; reference:string}[];
  rosterReviewAt?:string;
  guarded: string[]; goals: Cell[]; plates: Cell[]; supports: Record<Cell,string>; trigger?: string; gates: Record<Cell,{accent:number;open:boolean}>; switches: Record<Cell,number>;
  lastPush?: { ink: number; direction: string; object: Cell };
  obstruction?: { ink: number; stance: Cell; object: Cell };
  handoffTrial?:string;
  repeatedTransitions?: TransitionMemory;
  frontierObservations?:FrontierMap;
  frontierContinuation?:string;
  conditionalGates?:Record<Cell,{ controls:Cell[]; samples:ObservedCondition[] }>;
  arrivalGateLaws?:GateLawMemory;
  transportUsefulness?: EffectUsefulnessMemory;
  cooperativeCoverage?: Coverage;
  parallelObservations?: Record<number,{radius:number;reference:string}>;
  mobileSupportMotion?: Record<number,{radius:number;reference:string}>;
  mobileSupportEntry?: {frame:string;reference:string;pose:RelayState;actor:number};
  mobileSupportRestart?: {at:string;route:RelayStep[]};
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
  revisionRestarted?: boolean;
  revisionResetProof?: string[];
  revisionRestartAt?: string;
  barrierSamples?:Record<number,RemotePhaseSample>;
  barrierMarks?:Record<number,NonNullable<ReturnType<typeof confirmRemoteBarrier>>>;
  projectionInk?: number; relayField?: RelayField; relay?: RelayStep[]; relayChecked: string[]; relayLoads?: number[]; seenChain?: boolean; seenPlate?: boolean;
  motion?: { last: string; visits: string[]; cycle?: string[] };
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
  mirrorPull?:{ink:number;reflector:Cell;stance:Cell;axis:Point};
  circuitTrials?:Record<number,string>;
  circuitTarget?:number;
  linkedGateRules?:Record<Cell,{control:Cell;closedWhenPressed:boolean}>;
  hydraulic?:{bindings:Record<number,PlatformBinding>;platforms:RelayPlatform[];evidence?:string;witnesses?:Record<number,PhaseWitness>;
    observedPhase?:{reference:string;witnesses?:Record<number,PhaseWitness>}};
  relayPurpose?:string;
  materialLoss?:{evidence:string;choice:string;test?:string;route?:string};
  linkedConversion?:{control:Cell;source:Cell;support:Cell;displayOnly:Cell[];evidence:string[]};
  terminalMovement?:{evidence:string;route?:string;choice?:string};
  rejectedLossChoices?:string[];
  rejectedLossRoutes?:Record<string,string>;
  objectTrialClasses?:Record<string,string>;
  objectSelectionGlyphs?:Record<string,{glyph:string;evidence:string[]}>;
  selectedObjectTrial?: {at:string;actor:number;test:string;target?:Cell};
  pendingExperiment?:{at:string;frame:string;objective:string;commands:string;origin:string;offer:Offer};
  pendingPassageExit?:{at:string;frame:string;exit:PassageExit};
  completedPassageExits?:Record<string,{before:string;after:string}>;
  accessTrials?:Record<Cell,{actor:number; cleared:Cell; reference:string; holder?:GateHolder; phase?:string[]}>;
  pendingGate?:PendingGate;
  cargoDestinationTrials?:Record<string,string>;
  transport?: TransportMemory;
  relayRefutations?:Record<string,string>;
  gateGlyphs?:Record<Cell,{closed:string;open:string;accent:number}>;
  pendingHydraulic?:{control:Cell;gate:Cell;closed:string;support:Cell;evidence:string};
  nearestReflectionProof?:string;
  maskedPressureCandidates?:Cell[];
};
type ReflectorOnControl = { accent: number; arms: Point[] };
type Tile = { pixels: number[]; uniform: boolean; passable: boolean; object: boolean; plate: boolean;
  mirror: Point[] | null; preview: boolean; gate: {accent:number;open:boolean}|null; plateAccent: number|null;
  pressurePlatform?:PressurePlatformMark;
  reflectorOnControl?: ReflectorOnControl; supportUnderReflector?:string };
type Scene = { actors: Actor[]; active: Actor; tiles: Map<Cell, Tile>; goals: Cell[]; plates: Cell[];
  destinationGroups:Cell[][]; destinationsByInk?:Record<number,Cell>; provisionalGoals?:true; layeredPressure?: LayeredPressure };
type LayeredPressure = { control:Cell; gate:Cell; goals:Cell[]; ink:number; frame:number; accent:number; closed:string };
type ObservedObject = { cell:Cell; glyph:string; kind:'actor'|'load'|'reflector'|'undetermined' };
type AccessTrial = { actor:number; goal:Cell; blocker:Cell };
type GateHolder = { ink:number; cell:Cell };
type GateTrial = { cell:Cell; accent:number };
type PendingGate = { gate:GateTrial; holder:GateHolder; targets:AccessTrial[]; reference:string; pressed:string };
type ControlTransfer = { source: Cell; destination: Cell; reflector: Cell; mark: number; subject: string; gates: Cell[] };
type PixelTrial = {source:Cell; landing:Cell; sourceGlyph:string; landingGlyph:string;
  optic?:{cell:Cell; glyph:string}; key:string; kind:'cargo'|'surface'};
type CrossingPrediction = {
  model:string; transition:string; phase:string;
  controlProbe?:Cell;
  actors:{ink:number;cell:Cell}[]; loads:Cell[]; reflectors:Cell[]; placed:Cell[]; removed:Cell[];
  gates:{cell:Cell;open:boolean}[];
  platforms:{cell:Cell;medium:number;accent:number;frame:number;active:boolean}[];
};
type PassageExit = {
  condition:OccupiedGateCondition; actor:number; from:Cell; to:Cell; tile:string;
  roster:{ink:number;cell:Cell}[]; loads:Cell[]; evidence:string[];
  displacedReference?:{anchor:string;observation:string};
};
type Step = { stagedSurface?:'push'|'release'; surfaceProbe?:{landing:Cell;attempt:string}; mirrorHoldTrial?:MirrorHoldTrial; supportConversion?: {cargo:Cell; landing:Cell; attempt:string}; capacityTrial?: Cell; opposed?: OpposedStep; opposedTrial?: { key:string; control:Cell; gate:Cell; platform:Cell; held:boolean }; cargoExchangeTrial?: { site: Cell; glyph: string; axis: Point; receiver?: number }; cargoHandoff?: true; pixelTrial?: PixelTrial; crossing?:CrossingPrediction; pixelSupport?: {site:Cell; glyph:string}; loadHeldTrial?: {at:string;cargo:Cell;landing:Cell;key:string}; weightedCrossing?:WeightedCrossing; advancePassageLoad?:{cargo:Cell}; weightedArrival?:WeightedArrival; detachedQuestion?: DetachedQuestion; detachedPayloadSelect?: DetachedRoute; detachedFinishSelection?: {route:RelayStep[]}; action: NativeCommand; from: Cell; actor: number; to?: Cell; tile?: string; select?: number; contact?: Cell; relay?: RelayStep; expectedActors?: {ink:number;from:Cell;to:Cell}[];
  passageExit?:PassageExit;
  loads?: { from: Cell[]; to: Cell[]; support?: Cell }; reflectorMove?: { from: Cell; to: Cell }; controlTransfer?: ControlTransfer; platform?: PlatformStep; pressureTrial?:Cell;
  loadInquiry?:{actorContext:string;loadContext:string;motion:'push'|'pull';loads:Cell[]};
  gateLoadInquiry?:{gate:Cell;control:Cell;loadContext:string;loads:Cell[]};
  roster?: {ink:number;cell:Cell}[]; gateHold?:Cell; arrivalGates?:GateExpectation[]; probeLanding?:{cell:Cell;glyph:string}; circuitTrial?:number; supportAccess?:Cell; clearLinkedObstruction?:Cell;
  transport?: TransportStep; coverage?: TransportForecast; supportTrial?: Cell; subjectTrial?: true; hydraulicTrial?:Cell; hydraulicRelease?:boolean; phaseEvidence?:string; revisionGate?:{control:Cell;gate:Cell;key:string;measurePress?:true}; testedPhaseControl?: Cell; testedPhaseRelease?: Cell; phaseReference?: Cell; phaseCompare?: boolean; };
type Offer = { ink: number; steps: Step[]; kind: string; score: number; test?: string; target?: Cell; destinations?:Cell[]; cargoDestinations?:Cell[];
  evidence?:string[]; testsAccessTo?:AccessTrial[]; gateTrial?:GateTrial; measureGate?:PendingGate; battery?: BatteryDecision; phaseContrast?: boolean; repeatedEffect?: string[];
  frontierArrival?:string; continuingExperiment?:string; loadExperiment?:true; loadConditionContext?:string };
type Proposal = ReturnType<typeof proposed>;
type Path = { cell: Cell; route: Step[] };
const cardinal: readonly Point[] = [[0,-1], [0,1], [-1,0], [1,0]];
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
  if(bound===tileKey(tile)||bound===tile.supportUnderReflector)return true;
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

function learnDirectionalExchange(h:History,before:Scene,after:Scene,action:string,o:NativeObservation) {
  const actor=before.active, moved=after.active;
  if((before.actors.length<3&&!h.transport&&!h.crossingContext&&!h.heldFieldCrossing&&!h.roles[actor.ink]?.exchange)
    ||actor.ink!==moved.ink||actor.cell===moved.cell)return;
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
  if(h.relayField&&(newRole||h.relayField.platforms)){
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

function learnCooperativeCoverage(h: History, before: Scene, after: Scene, first: NativeRows, second: NativeRows,
  action: NativeCommand, reference: string, forecast?: TransportForecast) {
  if (!h.cooperativeCoverage && action.action_ref === 'ACTION6' && before.active.ink !== after.active.ink
    && before.actors.length === 2 && before.plates.length > 1 && [...before.tiles.values()].some(tile => tile.gate)) {
    const [left, top] = h.shape!.phase;
    const pitch = h.shape!.pitch;
    const box = (cell: Cell): readonly [number, number, number, number] => {
      const [x, y] = point(cell);
      const x0 = left + x * pitch, y0 = top + y * pitch;
      return [x0, y0, x0 + pitch - 1, y0 + pitch - 1];
    };
    const support = registerCoverage(first, second, box(before.active.cell), box(after.active.cell), reference);
    if (support) {
      support.testContacts = true;
      h.cooperativeCoverage = support;
    }
  }
  if (h.cooperativeCoverage) observeCoverage(h.cooperativeCoverage, first, second,
    action.action_ref === 'ACTION6' ? 'ACTION6:' + [action.data.x, action.data.y].join(',') : action.action_ref, reference, forecast);
}

function cooperativeCoverageOffer(scene: Scene, h: History, o: NativeObservation, rows: NativeRows,
  remaining: number): Offer | undefined {
  const c = h.cooperativeCoverage;
  if (!c) {
    if (scene.actors.length !== 2 || scene.plates.length < 2 || !Object.values(h.gates).some(gate => !gate.open)
      || [...scene.tiles.values()].some(tile => tile.mirror) || !o.available_action_refs.includes('ACTION6')) return;
    const active = scene.active;
    const peer = scene.actors.find(subject => subject.ink !== active.ink)!;
    const test = JSON.stringify(['coverage_selection', transportUtilityContext(scene, o, active.ink), active.cell]);
    if (h.guarded.includes(test)) return;
    return { ink: active.ink, kind: 'verify_controller_for_cooperative_coverage', score: 0, test,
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

function inactivePressurePlatforms(rows:NativeRows,shape:Shape,h?:History){
  const {pitch,phase,floor,backing}=shape;
  const sites:Record<Cell,PressurePlatformMark>={};
  const knownAccents=h&&new Set(Object.values(h.switches));
  if(knownAccents&&!knownAccents.size)return sites;
  for(let y=phase[1];y+pitch<=rows.length;y+=pitch)for(let x=phase[0];x+pitch<=rows[0]!.length;x+=pitch){
    const pixels=readTile(rows,x,y,pitch),medium=pixels[1]!,accent=pixels[Math.floor(pixels.length/2)]!;
    if(pixels[0]===floor||pixels[0]===backing||medium===floor||medium===backing
      ||knownAccents&&!knownAccents.has(accent)||accent===pixels[0]||accent===medium)continue;
    const glyph=platformGlyph({pixels,preview:false},pitch,medium,accent);
    if(glyph&&!glyph.active)sites[key([(x-phase[0])/pitch,(y-phase[1])/pitch])]={medium,...glyph};
  }
  return sites;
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
  for (const part of o.entities) {
    const [x,y,right,bottom] = part.bbox, pitch = right-x+1;
    if (part.rectangular || pitch<3 || pitch>7 || pitch%2===0 || pitch!==bottom-y+1 || part.area<pitch+1) continue;
    const pixels = readTile(rows,x,y,pitch);
    const mask = pixels.flatMap((ink,i) => ink===part.palette_value?[i]:[]);
    if (mask.length!==part.area || mask.length>=pixels.length-2
      || mask.some(index => !mask.includes(pixels.length-1-index))) continue;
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
  const visible = proposals.size === 1 ? proposals.values().next().value : undefined;
  if (!layered.size) return visible;
  const covered = layered.size === 1 ? layered.values().next().value : undefined;
  if (!expand || !visible || visible.inks.length<3 || !covered || visible.pitch !== covered.pitch || visible.floor !== covered.floor
    || visible.phase.join(',') !== covered.phase.join(',') || visible.mask.join(',') !== covered.mask.join(',')
    || !covered.inks.some(ink => visible.inks.includes(ink))) return covered;
  return { ...visible, inks: [...new Set([...visible.inks, ...covered.inks])].sort((a,b)=>a-b) };
}

function spotGateFramedRoster(o: NativeObservation, rows: NativeRows): Shape | undefined {
  if (!o.available_action_refs.includes('ACTION6') || o.available_action_refs.length<5) return;
  const pitch=3, mask=[1,3,4,5,7], center=4;
  const proposals:Shape[]=[];
  const backing=backingColor(rows);
  for (let py=0;py<pitch;py++) for (let px=0;px<pitch;px++) {
    const phase:Point=[px,py];
    const bodyTiles:NonNullable<ReturnType<typeof motif>>[]=[];
    for(let y=py;y+pitch<=rows.length;y+=pitch) for(let x=px;x+pitch<=rows[0]!.length;x+=pitch) {
      const body=motif(readTile(rows,x,y,pitch),mask);
      if(body&&body.floor!==backing)bodyTiles.push(body);
    }
    const selected=bodyTiles.filter(body=>body.marker!==null&&body.marker!==center);
    if(selected.length!==1)continue;
    const [actor]=selected;
    const frames=new Set(gatePigments(rows,pitch,phase,actor!.floor).map(gate=>gate.frame));
    if(!frames.size)continue;
    const peers=bodyTiles.filter(body=>body.marker===null&&(body.floor===actor!.floor||frames.has(body.floor)));
    if(!peers.some(peer=>frames.has(peer.floor)))continue;
    const inks=[actor!.ink,...peers.map(peer=>peer.ink)].sort((a,b)=>a-b);
    if(inks.length>4||inks.length!==new Set(inks).size)continue;
    proposals.push({pitch,phase,mask,inks,floor:actor!.floor,backing});
  }
  return proposals.length===1?proposals[0]:undefined;
}

function spotOccupiedControlRoster(o:NativeObservation,rows:NativeRows):Shape|undefined {
  if(!o.available_action_refs.includes('ACTION6')||o.available_action_refs.length<5)return;
  const pitch=3, mask=[1,3,4,5,7], backing=backingColor(rows);
  const proposals:Shape[]=[];
  for(let py=0;py<pitch;py++)for(let px=0;px<pitch;px++){
    const phase:Point=[px,py], tiles:number[][]=[];
    for(let y=py;y+pitch<=rows.length;y+=pitch)for(let x=px;x+pitch<=rows[0]!.length;x+=pitch)
      tiles.push(readTile(rows,x,y,pitch));
    const ordinary=tiles.flatMap(pixels=>{const body=motif(pixels,mask);return body&&body.floor!==backing?[body]:[];});
    for(const floor of new Set(ordinary.map(body=>body.floor))){
      const shape:Shape={pitch,phase,mask,inks:[],floor,backing};
      const embedded=Object.entries(inactivePressurePlatforms(rows,shape));
      const marks=[...gatePigments(rows,pitch,phase,floor),...embedded.map(([,mark])=>mark)];
      const bound=marks.filter(mark=>tiles.some(tile=>motif(tile,mask,floor)&&occupiedControl(tile,mask,pitch,floor,[mark])));
      if(bound.length!==1)continue;
      const sites=embedded.filter(([,mark])=>mark===bound[0]);
      const marked=tiles.flatMap(tile=>{
        const body=motif(tile,mask,floor);
        return body&&occupiedControl(tile,mask,pitch,floor,bound)?[body]:[];
      });
      if(marked.length!==1)continue;
      const bodies=[...ordinary.filter(body=>body.floor===floor),...marked];
      const inks=bodies.map(body=>body.ink).sort((a,b)=>a-b);
      if(inks.length<2||inks.length>4||new Set(inks).size!==inks.length
        ||bodies.filter(body=>body.marker!==null&&body.marker!==4).length!==1)continue;
      proposals.push({...shape,inks,platformSites:Object.fromEntries(sites)});
    }
  }
  return proposals.length===1?proposals[0]:undefined;
}

function rebindGateFramedRoster(o:NativeObservation,rows:NativeRows,partial:Shape,
  transfer:RoleTransfer|undefined):Shape|undefined {
  const colors=transfer?.verifiedRoster?.colors;
  if(!transfer||!colors||colors.length<=partial.inks.length||!compatibleRoles(o,transfer))return;
  const visible=spotGateFramedRoster(o,rows);
  if(!visible||visible.inks.length!==colors.length||visible.pitch!==partial.pitch
    ||visible.mask.join(',')!==partial.mask.join(',')||visible.phase.join(',')!==partial.phase.join(',')
    ||!partial.inks.every(ink=>visible.inks.includes(ink)))return;
  if(!visible.inks.every(ink=>colors.includes(color(o,ink))))return;
  return visible;
}

function spotSoloDestination(o: NativeObservation, rows: NativeRows): {shape:Shape;goalInk:number}|undefined {
  if(!o.available_action_refs.includes('ACTION6')||o.available_action_refs.length<5)return;
  const pitch=3, mask=[1,3,4,5,7], backing=backingColor(rows);
  const candidates:{shape:Shape;goalInk:number}[]=[];
  for(let vy=0;vy<pitch;vy++)for(let vx=0;vx<pitch;vx++){
    // A selected cross has a missing spoke. A uniform floor and a lone
    // destination must also explain the whole lattice before binding its role.
    const bodies:{ink:number;floor:number;x:number;y:number}[]=[];
    const ornament:number[][]=[];
    const ground=new Map<number,number>();
    const decorated:{x:number;y:number;pixels:number[]}[]=[];
    const addGround=(ink:number)=>ground.set(ink,1+(ground.get(ink)??0));
    for(let y=vy;y+pitch<=rows.length;y+=pitch)for(let x=vx;x+pitch<=rows[0]!.length;x+=pitch){
      const pixels=readTile(rows,x,y,pitch), body=motif(pixels,mask);
      if(body&&body.marker!==null&&body.marker!==4&&body.floor!==backing)bodies.push({...body,x,y});
      else if(pixels.every(value=>value===pixels[0]))addGround(pixels[0]!);
      else decorated.push({x,y,pixels});
    }
    if(bodies.length!==1)continue;
    const {ink,floor,x,y}=bodies[0]!;
    const aura=decorated.length>1?measureDottedAura(rows,[x+1,y+1],pitch,[vx,vy]):undefined;
    for(const tile of decorated){
      const pixels=projectAuraSubstrate(tile.pixels,tile.x,tile.y,pitch,aura);
      if(pixels.every(value=>value===pixels[0]))addGround(pixels[0]!);
      else ornament.push(pixels);
    }
    if(ornament.length>1)continue;
    if((ground.get(floor)??0)<2)continue;
    const fills=[...ground].filter(([color])=>color!==floor&&color!==backing);
    if(fills.length+ornament.length!==1)continue;
    const frame=ornament[0];
    if(frame&&(frame[4]!==floor||frame[0]===floor||frame.some((value,index)=>index!==4&&value!==frame[0])))continue;
    const goalInk=frame?.[0]??(fills[0]?.[1]===1?fills[0][0]:undefined);
    if(goalInk===undefined||goalInk===ink||goalInk===backing)continue;
    candidates.push({shape:{pitch,phase:[vx,vy],mask,inks:[ink],floor,backing,...(aura?{dottedAura:true}:{})},goalInk});
  }
  return candidates.length===1?candidates[0]:undefined;
}

function compatibleRoles(o:NativeObservation,previous:RoleTransfer) {
  const inputs=o.available_action_refs, known=previous.interface.split(',');
  return [...inputs].sort().join(',')===previous.interface
    ||inputs.every(ref=>known.includes(ref))&&previous.directions.some(dir=>inputs.includes(dir.action));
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

function diagonalAperture(pixels: number[], pitch: number, floor: number,
  overlay: readonly number[] = [], pressureInk?:number): Point[] | null {
  for (const side of [-1,1]) for (const reflection of [-1,1]) {
    const groups = [new Set<number>(),new Set<number>(),new Set<number>()];
    for (const [index,value] of pixels.entries()) {
      if(overlay.includes(index))continue;
      const x = index%pitch, y = Math.floor(index/pitch);
      const signed = (reflection===1?x-y:pitch-1-x-y)*side;
      groups[Math.sign(signed)+1]!.add(signed>0&&value===pressureInk?floor:value);
    }
    if (groups.some(group=>group.size!==1) || !groups[2]!.has(floor)
      || groups[0]!.has(floor) || groups[1]!.has(floor) || pressureInk!==undefined&&(groups[0]!.has(pressureInk)||groups[1]!.has(pressureInk))
      || [...groups[0]!].some(x=>groups[1]!.has(x))) continue;
    return [[reflection*side,0],[0,-side]];
  }
  return null;
}

function coveredDestinationGroup(tiles: ReadonlyMap<Cell, Tile>, actors: readonly Actor[], pitch: number, floor: number) {
  if (actors.length < 2 || pitch < 3 || pitch % 2 === 0) return;
  const accents = new Set([...tiles.values()].flatMap(tile => tile.plateAccent === null ? [] : [tile.plateAccent]));
  const occupied = new Set(actors.map(actor => actor.cell));
  const last = pitch*pitch-1, mid = Math.floor(last/2);
  const corners = [0,pitch-1,last-pitch+1,last];
  const groups = new Map<number,{cell:Cell;accent:number}[]>();
  for (const [cell,tile] of tiles) {
    if (occupied.has(cell) || tile.gate || tile.mirror || tile.preview || tile.plate || tile.uniform) continue;
    const {pixels} = tile, ornament = pixels[0]!;
    if (ornament === floor || corners.some(i=>pixels[i]!==ornament)) continue;
    const sides = [-pitch,pitch,-1,1].map(offset=>pixels[mid+offset]!);
    const body = sides.find(ink=>ink!==ornament && ink!==floor && sides.filter(v=>v===ink).length===1);
    if (body===undefined) continue;
    const restored = [...pixels];
    for (const i of corners) restored[i]=body;
    const gate = gateMark(restored,pitch,floor);
    if (!gate || gate.open || !accents.has(gate.accent) || pixels[mid]===ornament) continue;
    const group=groups.get(ornament)??[];
    group.push({cell,accent:gate.accent});
    groups.set(ornament,group);
  }
  const candidates = [...groups.values()].filter(group=>group.length===actors.length);
  return candidates.length===1 ? candidates[0] : undefined;
}

function layeredPressureMarks(tiles: ReadonlyMap<Cell,Tile>, actors: readonly Actor[], solidColors:ReadonlyMap<number,Cell[]>, pitch:number, floor:number) {
  if(pitch!==3 || actors.length<2)return;
  const corners=[0,2,6,8], sides=[1,3,5,7], candidates:LayeredPressure[]=[];
  for(const [gate,tile] of tiles){
    if(tile.uniform||tile.gate||tile.mirror||tile.preview||tile.plate||actors.some(actor=>actor.cell===gate))continue;
    const ink=tile.pixels[0]!;
    if(ink===floor||corners.some(i=>tile.pixels[i]!==ink))continue;
    const frame=sides.map(i=>tile.pixels[i]!).find(value=>value!==ink&&value!==floor&&sides.filter(i=>tile.pixels[i]===value).length===1);
    if(frame===undefined)continue;
    const reconstructed=gateMark(tile.pixels.map((value,i)=>corners.includes(i)?frame:value),pitch,floor);
    if(!reconstructed||reconstructed.open)continue;
    const accent=reconstructed.accent;
    const additional=solidColors.get(ink)??[];
    if(additional.length+2!==actors.length)continue;
    for(const [control,mark] of tiles){
      if(control===gate||mark.gate||mark.mirror||mark.preview||actors.some(actor=>actor.cell===control)
        ||mark.pixels[4]!==accent||mark.pixels.some((value,i)=>i!==4&&value!==ink))continue;
      candidates.push({control,gate,goals:[control,gate,...additional],ink,frame,accent,closed:tileKey(tile)});
    }
  }
  return candidates.length===1?candidates[0]:undefined;
}

function selectedAura(rows: NativeRows, {pitch,phase,mask,inks,floor}: Shape, active?: Actor, knownSites:readonly Cell[] = []) {
  const candidates:Point[]=[];
  const center=(pitch-1)/2;
  if(active&&active.marker!==null){
    const [x,y]=point(active.cell);
    return measureDottedAura(rows,[phase[0]+x*pitch+center,phase[1]+y*pitch+center],pitch,phase);
  }
  for(let y=phase[1];y+pitch<=rows.length;y+=pitch)for(let x=phase[0];x+pitch<=rows[0]!.length;x+=pitch){
    const body=motif(readTile(rows,x,y,pitch),mask);
    const at=key([(x-phase[0])/pitch,(y-phase[1])/pitch]);
    if(body&&body.marker!==null&&body.marker!==Math.floor(pitch*pitch/2)&&inks.includes(body.ink)
      &&(body.floor===floor||knownSites.includes(at)))candidates.push([x+center,y+center]);
  }
  return candidates.length===1?measureDottedAura(rows,candidates[0]!,pitch,phase):undefined;
}

function decode(rows: NativeRows, shape: Shape, history: History): Scene | null {
  const {pitch,phase,mask,floor,inks} = shape, actors: Actor[] = [], tiles = new Map<Cell,Tile>();
  const solidColors = new Map<number,Cell[]>();
  const overlayOwners = history.relayField?.measuredMobileSupport||shape.witnessedPeerRim ? new Set<number>() : undefined;
  const mid = Math.floor(pitch*pitch/2);
  const pressureCorners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1];
  let pigments: ReturnType<typeof gatePigments> | undefined;
  const platforms={...shape.platformSites,...history.pressurePlatforms,...inactivePressurePlatforms(rows,shape,history)};
  const platformPigments=Object.values(platforms);
  const conversionObserved=!!history.supportConversion||!!history.gateLoadTransformations?.some(proof=>proof.kind==='qualified_support');
  const aura=shape.dottedAura?selectedAura(rows,shape,undefined,conversionObserved?history.goals:[]):undefined;
  for(let y=phase[1];y+pitch<=rows.length;y+=pitch) for(let x=phase[0];x+pitch<=rows[0]!.length;x+=pitch){
    const cell = key([(x-phase[0])/pitch,(y-phase[1])/pitch]), raw=readTile(rows,x,y,pitch);
    const marked=history.plates.includes(cell)||history.supports[cell]||history.gateGlyphs?.[cell]
      ||history.platformField?.bindings[encode(cell)]||history.hydraulic?.bindings[encode(cell)]
      ||history.pixelRelays&&(history.gates[cell]||history.goals.includes(cell)||history.pixelPlatforms?.[cell]);
    const reserved=marked||aura&&history.goals.includes(cell);
    let pixels=aura&&!reserved?projectAuraSubstrate(raw,x,y,pitch,aura):raw;
    if(aura&&!reserved&&pixels===raw){
      const peer=motif(raw,mask,floor);
      if(peer&&inks.includes(peer.ink))pixels=projectAuraSubstrate(raw,x,y,pitch,aura,{mask,floor});
    }
    const ordinaryBody=motif(pixels,mask,marked?floor:undefined);
    const candidate = !ordinaryBody ? motif(pixels, mask, floor) : null;
    const layer=history.layeredPressure;
    const control = candidate && inks.includes(candidate.ink)
      ? occupiedControl(pixels, mask, pitch, floor, layer?.control===cell?[layer]:(pigments ??= [...gatePigments(rows, pitch, phase, floor),...platformPigments])) : undefined;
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
    const support=history.pixelRelays?.[cell]?.glyph;
    const visibleSupport=support?.split(',').map(Number);
    const matchingSupportReflectors=visibleSupport&&!body&&!uniform
      ?history.reflectorMasks?.filter(mask=>matchesLayeredSupport(pixels,visibleSupport,mask.opaque)):undefined;
    const supportReflector=matchingSupportReflectors?.length===1?matchingSupportReflectors[0]:undefined;
    const matchedReflector=acquiredForm?.accent===knownControl&&acquiredForm?acquiredForm.arms
      :supportReflector?.arms??(partialReflectors?.length===1?partialReflectors[0]!.arms:null);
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
    const cue=platforms[cell], platform=cue&&(!body||!inks.includes(body.ink))?platformGlyph({pixels,preview},pitch,cue.medium,cue.accent,cue.frame):undefined;
    const pressurePlatform=cue&&platform?{...cue,...platform}:undefined;
    const gateGlyph=history.gateGlyphs?.[cell], glyph=gateGlyph&&pixels.join(',');
    const gate=pressurePlatform?null:gateMark(pixels,pitch,floor)??(gateGlyph&&(glyph===gateGlyph.closed||glyph===gateGlyph.open)
      ?{accent:gateGlyph.accent,open:glyph===gateGlyph.open}:null);
    const retainedCarrier=history.loadHeldGate?.control===cell&&history.loadHeldGate?.weight===pixels.join(',');
    tiles.set(cell,{pixels,uniform,
      passable:pressurePlatform?pressurePlatform.active:gate?gate.open:onBoard>=Math.ceil(pixels.length/2)||preview||plate||!!control,
      object:!pressurePlatform&&(!!retainedCarrier||object&&!gateGlyph&&!mirror),plate,mirror,preview,gate,
      plateAccent:pressurePlatform?null:reflectorOnControl?.accent??control?.accent??(plate?pixels[mid]!:null),
      ...(pressurePlatform?{pressurePlatform}:{}),
      ...(reflectorOnControl?{reflectorOnControl}:{}),...(supportReflector&&support?{supportUnderReflector:support}:{})});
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
  const partialGroups=actors.length>1&&!grouped.length?[...solidColors.keys()].map(outlineOf)
    .filter(cells=>cells.length>0&&cells.length<actors.length):[];
  const visibleGroups=grouped.length?grouped:partialGroups.length===1?partialGroups:[];
  const goals=destinationsByInk?actors.map(actor=>destinationsByInk![actor.ink]!)
    :!previousTypedBindingLost&&history.goals.length?history.goals:candidateGoals.length===1?candidateGoals[0]!
    :visibleGroups.length===1?visibleGroups[0]!:[];
  const destinationGroups=destinationsByInk?[goals]:!previousTypedBindingLost&&history.destinationGroups?history.destinationGroups:visibleGroups;
  const gateMarks=[...[...tiles.values()].filter(tile=>tile.gate&&!tile.gate.open)
    .map(tile=>({frame:tile.pixels[0]!,accent:tile.gate!.accent})),...platformPigments];
  const corners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1];
  for(const [cell,tile] of tiles){
    if(tile.uniform||tile.plate||tile.gate||tile.pressurePlatform||tile.preview||tile.mirror||actors.some(actor=>actor.cell===cell))continue;
    const pigments=corners.map(i=>tile.pixels[i]!);
    const match=gateMarks.find(({frame,accent})=>accent!==frame&&pigments.filter(ink=>ink===frame).length===3&&pigments.includes(accent));
    if(match)tile.plateAccent=match.accent;
  }
  const plates=[...new Set([...history.plates,...[...tiles].filter(([,tile])=>tile.plateAccent!==null).map(([cell])=>cell)])];
  const layeredPressure=history.layeredPressure??layeredPressureMarks(tiles,actors,solidColors,pitch,floor);
  if(layeredPressure){
    const lock=tiles.get(layeredPressure.gate), control=tiles.get(layeredPressure.control);
    const closed=tileKey(lock)===layeredPressure.closed;
    const opened=lock?.pixels.every((value,i)=>value===(i===mid?floor:layeredPressure.ink));
    const occupied=actors.some(actor=>actor.cell===layeredPressure.control);
    if(lock&&control&&(closed||opened)&&(occupied||control.pixels.every((value,i)=>
      value===(i===mid?layeredPressure.accent:layeredPressure.ink)))){
      tiles.set(layeredPressure.gate,{...lock,object:false,passable:!closed,gate:{accent:layeredPressure.accent,open:!closed}});
      tiles.set(layeredPressure.control,{...control,object:false,passable:true,plate:true,plateAccent:layeredPressure.accent});
      return {actors,active:active[0]!,tiles,goals:layeredPressure.goals,plates:[...new Set([...plates,layeredPressure.control])],
        destinationGroups:[layeredPressure.goals],layeredPressure};
    }
  }
  if(history.cargoPattern)for(const cell of plates){
    const tile=tiles.get(cell)!;
    if(!tile.plate&&!tile.preview&&!tile.mirror&&!actors.some(actor=>actor.cell===cell)
      && inset(tile.pixels,pitch)===history.cargoPattern)tile.object=true;
  }
  if (!goals.length && !destinationGroups.length) {
    const covered=coveredDestinationGroup(tiles,actors,pitch,floor);
    if (covered) {
      const targets=covered.map(({cell,accent})=>{
        const tile=tiles.get(cell)!;
        tiles.set(cell,{...tile,object:false,passable:false,gate:{accent,open:false}});
        return cell;
      });
      return {actors,active:active[0]!,tiles,goals:targets,plates,destinationGroups:[targets],provisionalGoals:true};
    }
  }
  return {actors,active:active[0]!,tiles,goals,plates,destinationGroups,destinationsByInk};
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
      || scene.layeredPressure?.gate===dest&&tile.gate?.open===false
      || !tile.plate&&tile.plateAccent!==null
      || !(tile.passable||scene.goals.includes(dest)||supported(scene,h,dest))
      || routeLossWasObserved(scene,h,actor.ink,cell,dest,direction.action)
      || h.guarded.includes(JSON.stringify([actor.ink,cell,direction.action,tileKey(tile)]))) continue;
    paths.set(dest,{cell:dest,route:[...route,{action:command(direction.action),from:cell,to:dest,actor:actor.ink,tile:tileKey(tile)}]});
  }
  return paths;
}

function transferTarget(scene: Scene, source: Cell, mirror: Cell, [first,second]: Point[]) {
  const [x,y]=point(source), [u,v]=point(mirror);
  for(const [into,out] of [[first!,second!],[second!,first!]] as const) {
    const length = (x-u)*into[0]+(y-v)*into[1];
    if (length<1 || x!==u+into[0]*length || y!==v+into[1]*length) continue;
    let origin=mirror, destination=mirror, possible=true;
    for(let i=0;i<length;i++){
      origin=next(origin,into);
      destination=next(destination,out);
      const aperture=scene.tiles.get(origin), landing=scene.tiles.get(destination);
      if (!aperture || !landing || aperture.object || landing.object || (origin!==source && scene.actors.some(actor=>actor.cell===origin))
        || scene.actors.some(actor=>actor.cell===destination)) {possible=false;break;}
    }
    if(possible) return destination;
  }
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

type Alignment = { mirror: Cell; placement: Cell; stance: Cell; destination: Cell; cost: number };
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

function rememberMaterialBody(h:History,tile:Tile|undefined,observation:NativeObservation,evidence:string) {
  if(!h.transfer||!tile?.object||tile.mirror||tile.gate||tile.preview)return;
  const pattern=tile.pixels.map(ink=>color(observation,ink)),key=JSON.stringify(pattern);
  const bodies=h.transfer.materialBodies??=[];
  const known=bodies.find(body=>JSON.stringify(body.pattern)===key);
  if(known){if(!known.evidence.includes(evidence))known.evidence=[...known.evidence.slice(-7),evidence];}
  else bodies.push({pattern,evidence:[evidence]});
}

function acquiredMaterialBody(h:History,tile:Tile|undefined,observation:NativeObservation) {
  return tile?.object&&!tile.mirror&&!tile.gate&&h.transfer?.materialBodies?.find(body=>
    body.pattern.length===tile.pixels.length&&tile.pixels.every((ink,index)=>color(observation,ink)===body.pattern[index]));
}

function learnProbedCargo(h: History, before: Scene, after: Scene, step: Step, evidence: NativeObservation,
  initial:NativeObservation=evidence) {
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
    rememberMaterialBody(h,cargo,initial,evidence.observation_ref);
    return;
  }
  if (moved.cell !== step.contact) return;
  let count=0;
  for (let cell=step.contact; before.tiles.get(cell)?.object; cell=next(cell,direction.axis)) {
    if (!sameBody(before.tiles.get(cell)!,after.tiles.get(next(cell,direction.axis)))) return;
    count++;
  }
  if (!count) return;
  for(let cell=step.contact;before.tiles.get(cell)?.object;cell=next(cell,direction.axis))
    rememberMaterialBody(h,before.tiles.get(cell),initial,evidence.observation_ref);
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

function learnCrossingRole(h:History,before:Scene,after:Scene,action:NativeCommand,o:NativeObservation){
  if(!h.crossingContext&&!h.heldFieldCrossing&&!h.pixelRelays)return;
  const actor=before.active, end=after.active;
  if(actor.ink!==end.ink||before.actors.length!==after.actors.length
    ||h.crossingRadii?.[actor.ink]||h.roles[actor.ink]?.parallel)return;
  const direction=observedDirections(h,actor.ink).find(move=>move.action===action.action_ref);
  if(!direction)return;
  const [dx,dy]=direction.axis;
  const front=next(actor.cell,direction.axis), rear=next(actor.cell,[-dx,-dy]);
  const bodyPersists=(site:Cell)=>before.tiles.get(site)?.object&&tileKey(before.tiles.get(site))===tileKey(after.tiles.get(site));
  const dry=(site:Cell)=>{
    const tile=before.tiles.get(site);
    return !!tile?.uniform&&tile.pixels[0]===h.shape!.floor&&!h.gates[site]&&!before.plates.includes(site)
      &&!before.actors.some(body=>body.cell===site);
  };
  if(!h.gates[actor.cell]&&!before.plates.includes(actor.cell)&&actor.cell===end.cell&&bodyPersists(front)
    &&!h.gates[front]&&!before.plates.includes(front)&&dry(next(front,direction.axis))){
    const denied=(h.crossingDenied??={})[actor.ink]??={};
    denied.push??=o.observation_ref;
    denied.exchangeCargo??=o.observation_ref;
  }
  if(front!==end.cell)return;
  if(!h.gates[actor.cell]&&!before.plates.includes(actor.cell)&&!h.gates[rear]
    &&!before.plates.includes(rear)&&dry(front)&&bodyPersists(rear)){
    const denied=(h.crossingDenied??={})[actor.ink]??={};
    denied.pull??=o.observation_ref;
  }
  for(const contact of [front,rear]){
    if(before.tiles.get(contact)?.object&&!before.tiles.get(contact)?.gate
      &&!after.tiles.get(next(contact,direction.axis))?.gate){
      learnProbedCargo(h,before,after,{actor:actor.ink,from:actor.cell,action,contact},o);
    }
  }
  const role=h.roles[actor.ink]??={moved:false,contact:false,capacity:0,effects:{}};
  for(const peer of before.actors){
    if(peer.ink===actor.ink||peer.cell!==front&&peer.cell!==rear)continue;
    const target=next(peer.cell,direction.axis);
    if(h.gates[peer.cell]||h.gates[target]||before.tiles.get(peer.cell)?.gate||after.tiles.get(target)?.gate
      ||!after.actors.some(body=>body.ink===peer.ink&&body.cell===target))continue;
    if(peer.cell===rear)role.pull??=o.observation_ref;
    else {
      role.verifiedPush??=o.observation_ref;
      role.capacity=Math.max(1,role.capacity);
    }
  }
}

const background = (tile: Tile | undefined, shape: Shape) => !tile || tile.uniform&&tile.pixels[0]===shape.backing;

function rays(placement: Cell, stance: Cell, destination: Cell, axes: Point[]) {
  const length=distance(placement,stance);
  for(const [a,b] of [[axes[0]!,axes[1]!],[axes[1]!,axes[0]!]] as const){
    const projected:Cell[]=[];
    let from=placement,to=placement;
    for(let k=0;k<length;k++){
      from=next(from,a);
      to=next(to,b);
      projected.push(from,to);
    }
    if(from===stance&&to===destination&&length) return projected;
  }
  return null;
}

function controlRay(scene: Scene,h: History,source: Cell,reflector: Cell,arms: Point[]): Cell | undefined {
  for(const [incoming,outgoing] of [[arms[0]!,arms[1]!],[arms[1]!,arms[0]!]] as const){
    const span=distance(source,reflector);
    if(!span||key([point(reflector)[0]+incoming[0]*span,point(reflector)[1]+incoming[1]*span])!==source)continue;
    const destination=key([point(reflector)[0]+outgoing[0]*span,point(reflector)[1]+outgoing[1]*span]);
    const lane=rays(reflector,source,destination,arms)!;
    if(lane.some(cell=>{
      if(cell===source)return false;
      const tile=scene.tiles.get(cell);
      return background(tile,h.shape!)||portable(tile)||tile?.gate?.open===false||scene.actors.some(actor=>actor.cell===cell)
        || tile?.plateAccent!==null&&!tile?.plate;
    }))continue;
    const target=scene.tiles.get(destination);
    if(target?.passable||target?.uniform||supported(scene,h,destination)||scene.goals.includes(destination))return destination;
  }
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
  const add=(actor:Actor, steps:Step[], kind:string, score:number, test?:string,target?:Cell)=>{
    const selection=actor.ink!==active.ink;
    if(!steps.length||selection&&h.guarded.includes(JSON.stringify([active.ink,active.cell,'ACTION6',actor.ink])))return;
    const switchStep:Step={action:address(actor.cell,h.shape!),from:active.cell,actor:active.ink,select:actor.ink};
    offers.push({ink:actor.ink,steps:selection?[switchStep,...steps]:steps,kind,score:score-steps.length-(selection?4:0),
      ...(test?{test}:{}),...(target?{target}:{})});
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
            tile:tileKey(scene.tiles.get(pair.mirror))}],'prepare_transfer_by_moving_reflector',650,test,pair.mirror);
        }
      }
      continue;
    }
    if(!scene.actors.some(actor=>actor.cell===pair.stance)){
      for(const [index,actor] of scene.actors.entries()){
        if(pairs.some(other=>other!==pair&&other.stance===actor.cell))continue;
        const route=routes[index]!.get(pair.stance)?.route;
        if(route) add(actor,route,'occupy_stance_for_joint_transfer',550);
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

function actorLoadContext(h:History,o:NativeObservation,ink:number) {
  return JSON.stringify([h.shape!.pitch,h.shape!.mask,color(o,ink),[...o.available_action_refs].sort()]);
}
function cargoLoadContext(h:History,o:NativeObservation,tile:Tile) {
  return inset(tile.pixels,h.shape!.pitch).split(',').map(ink=>color(o,Number(ink))).join(',');
}

/** Acquire a local displacement or its measured absence from public returns.
 * A selection, a facing change or a remote change is not a cargo effect. */
function learnObservedLoadEffects(h:History,before:Scene,after:Scene,action:NativeCommand,b:NativeObservation,a:NativeObservation) {
  if(b.level_epoch!==a.level_epoch||b.levels_completed!==a.levels_completed||a.state==='GAME_OVER')return;
  const actor=before.active,moved=after.active;
  const motor=observedDirections(h,actor.ink).find(dir=>dir.action===action.action_ref);
  if(!motor||actor.ink!==moved.ink||before.actors.some(peer=>peer.ink!==actor.ink
    &&!after.actors.some(end=>end.ink===peer.ink&&end.cell===peer.cell)))return;
  const front=next(actor.cell,motor.axis),rear=next(actor.cell,[-motor.axis[0],-motor.axis[1]]);
  const push=before.tiles.get(front)?.object===true,contact=push?front:rear;
  if(!before.tiles.get(contact)?.object)return;
  const axis:Point=push?motor.axis:[-motor.axis[0],-motor.axis[1]],row:Cell[]=[];
  for(let cell=contact;before.tiles.get(cell)?.object;cell=next(cell,axis))row.push(cell);
  const context=cargoLoadContext(h,b,before.tiles.get(contact)!);
  if(row.some(cell=>cargoLoadContext(h,b,before.tiles.get(cell)!)!==context))return;
  const expected=loadCells(before).map(cell=>row.includes(cell)?next(cell,motor.axis):cell).sort();
  const actual=loadCells(after),unchanged=JSON.stringify(actual)===JSON.stringify(loadCells(before));
  const advances=moved.cell===front;
  const shifted=advances&&JSON.stringify(actual)===JSON.stringify(expected)
    &&row.every(cell=>after.tiles.get(next(cell,motor.axis))?.object
      &&cargoLoadContext(h,a,after.tiles.get(next(cell,motor.axis))!)===context);
  let motion:LoadEffectWitness['motion']|undefined;
  if(shifted)motion=push?'push':'pull';
  else if(unchanged&&!push&&advances)motion='no_pull';
  else if(unchanged&&push&&moved.cell===actor.cell){
    const landing=next(row.at(-1)!,motor.axis),tile=before.tiles.get(landing);
    if(tile?.passable&&!portable(tile)&&!tile.gate&&!tile.pressurePlatform
      &&!before.actors.some(peer=>peer.cell===landing))motion='no_push';
  }
  if(!motion)return;
  const effect:LoadEffectWitness={actorContext:actorLoadContext(h,b,actor.ink),loadContext:context,motion,
    capacity:row.length,evidence:[b.observation_ref,a.observation_ref]};
  const memory=h.observedLoadEffects??=[];
  const prior=memory.find(item=>item.actorContext===effect.actorContext&&item.loadContext===context
    &&item.motion===motion&&item.capacity===row.length);
  if(prior)prior.evidence=[...new Set([...prior.evidence,...effect.evidence])].slice(-8);
  else memory.push(effect);
}

/** Joint actor/load positions are projected only through measured load effects.
 * Unknown effects end the preparation at an admissible causal experiment. */
function observedLoadWorld(scene:Scene,h:History,o:NativeObservation) {
  const gateView=gateObservation(scene,h),goals=new Set(scene.goals),occupants=new Set(scene.actors.map(actor=>actor.cell));
  const start:LoadPlacement={actors:scene.actors.map(actor=>({id:String(actor.ink),cell:actor.cell,context:actorLoadContext(h,o,actor.ink)})),
    loads:loadCells(scene).map(cell=>({id:cell,cell,context:cargoLoadContext(h,o,scene.tiles.get(cell)!)}))};
  const gatesAt=(pose:LoadPlacement)=>projectGateStates(gateView,h.arrivalGateLaws,
    projectedPressure(scene,h,pose.actors,pose.loads.map(load=>load.cell)));
  const supportRetained=(pose:LoadPlacement)=>Object.values(h.weightedPlatforms??{}).every(proof=>
    proof.witness.controls.every(control=>{
      const original=start.loads.find(load=>load.cell===control.cell);
      return !!original&&pose.loads.some(load=>load.id===original.id&&load.cell===control.cell);
    })&&(!proof.witness.holders?.length||proof.witness.holders.every(holder=>
      pose.actors.some(actor=>actor.id===String(holder.ink)&&actor.cell===holder.cell))));
  const gateEvidence=Object.values(h.arrivalGateLaws?.laws??{}).flatMap(law=>law.evidence);
  const conditionGuard=(after:LoadPlacement,includeLoads:boolean)=>{
    const gates=gatesAt(after),closed=[...after.actors,...(includeLoads?after.loads:[])].some(item=>gateView.gates[item.cell]&&gates[item.cell]!==true);
    const retained=supportRetained(after);
    return {admitted:!closed&&retained,reason:closed?'occupied_gate_not_open':retained?'observed_conditions_preserved':'weighted_support_condition_changed',evidence:gateEvidence};
  };
  const world:LoadTransitionWorld={effects:h.observedLoadEffects??[],traversable:(cell,pose)=>{
    const tile=scene.tiles.get(cell);
    if(!tile||tile.mirror||tile.preview)return false;
    if(gateView.gates[cell])return gatesAt(pose)[cell]===true;
    return tile.passable||goals.has(cell)||occupants.has(cell)||supported(scene,h,cell)||tile.object;
  },guard:(_before,after)=>conditionGuard(after,true)};
  const conditionInquiry=(pose:LoadPlacement,actor:string,motor:LoadMotor):LoadConditionInquiry|undefined=>{
    // Keep actor safety as a hard condition. The load response is explicitly
    // unknown and never becomes a measured transition in the search.
    const departure=observedLoadTransition({...world,guard:(_before,after)=>conditionGuard(after,false)},pose,actor,motor);
    if(departure?.kind!=='measured')return;
    return inquireGateLoadRelease({before:pose,departure,gatesBefore:gatesAt(pose),gatesAfter:gatesAt(departure.after),
      laws:h.arrivalGateLaws?.laws??{},...(h.revisionGateTrials?{tried:h.revisionGateTrials}:{})});
  };
  return {world,start,gateView,goals,occupants,gatesAt,gateEvidence,conditionInquiry};
}

function loadConditionContext(h:History) {
  return JSON.stringify([Object.entries(h.arrivalGateLaws?.laws??{}).map(([cell,law])=>[cell,law.control,law.closedWhenPressed]).sort(),
    (h.observedLoadEffects??[]).map(effect=>[effect.actorContext,effect.loadContext,effect.motion,effect.capacity]).sort()]);
}

function composeActorLoads(scene:Scene,h:History,o:NativeObservation,remaining:number,maxStates=6400,inspect?:Parameters<typeof composeObservedLoads>[0]['inspect']):Offer|undefined {
  if(!h.observedLoadEffects?.length||!Object.keys(h.arrivalGateLaws?.laws??{}).length
    ||scene.actors.length<2||!scene.destinationGroups.length||!loadCells(scene).length)return;
  const {world,start,gateView,goals,occupants,gatesAt,gateEvidence,conditionInquiry}=observedLoadWorld(scene,h,o);
  const bound=untestedDestinationBinding(scene,h);
  const complete=(pose:LoadPlacement)=>scene.destinationGroups.some(group=>group.length>0&&group.length<=scene.actors.length
    &&(bound?pose.actors.every(actor=>actor.cell===bound[Number(actor.id)]):group.every(cell=>pose.actors.some(actor=>actor.cell===cell)))
    &&!h.arrangements?.[destinationOccupancy(pose.actors.map(actor=>({ink:Number(actor.id),cell:actor.cell})),group)]);
  const destinationDistances=new Map<Cell,Map<number,number>>();
  for(const goal of scene.goals){
    const distances=new Map([[encode(goal),0]]);
    for(const [cell,cost] of distances)for(const axis of cardinal){
      const adjacent=next(decodeCell(cell),axis),tile=scene.tiles.get(adjacent),id=encode(adjacent);
      if(!distances.has(id)&&tile&&!tile.mirror&&!tile.preview
        &&(tile.passable||tile.object||tile.gate||goals.has(adjacent)||occupants.has(adjacent)||supported(scene,h,adjacent)))distances.set(id,cost+1);
    }
    destinationDistances.set(goal,distances);
  }
  const estimate=(pose:LoadPlacement)=>bound?pose.actors.reduce((sum,actor)=>sum+
    (destinationDistances.get(bound[Number(actor.id)]!)?.get(encode(actor.cell))??Infinity),0):Math.min(...scene.destinationGroups
    .filter(group=>group.length>0&&group.length<=scene.actors.length)
    .map(group=>minimumAssignment(pose.actors.map(actor=>encode(actor.cell)),group.map(goal=>destinationDistances.get(goal)!))));
  const plan=composeObservedLoads({world,start,active:String(scene.active.ink),
    motors:id=>observedDirections(h,Number(id)).map(dir=>({command:dir.action,axis:dir.axis,evidence:[dir.evidence]})),
    complete,maxOperations:remaining,maxStates,estimate,conditionInquiry,...(inspect?{inspect}:{})});
  if(!plan)return;
  const route:Step[]=plan.steps.map(transition=>{
    const actor=transition.before.actors.find(part=>part.id===transition.actor)!,end=transition.after.actors.find(part=>part.id===transition.actor)!;
    return {action:command(transition.command),actor:Number(actor.id),from:actor.cell,to:end.cell,
      roster:transition.before.actors.map(part=>({ink:Number(part.id),cell:part.cell})),
      loads:{from:transition.before.loads.map(load=>load.cell).sort(),to:transition.after.loads.map(load=>load.cell).sort()},
      arrivalGates:gateExpectations(gateView,gatesAt(transition.before),gatesAt(transition.after))};
  });
  const question=plan.inquiry;
  if(question?.kind==='inquiry'){
    const actor=question.before.actors.find(part=>part.id===question.actor)!,load=question.before.loads.find(part=>part.id===question.contact)!;
    route.push({action:command(question.command),actor:Number(actor.id),from:actor.cell,contact:load.cell,
      loadInquiry:{actorContext:actor.context,loadContext:load.context,motion:question.motion,
        loads:question.before.loads.map(part=>part.cell).sort()}});
  }else if(question?.kind==='condition_inquiry'){
    const actor=question.before.actors.find(part=>part.id===question.actor)!,end=question.actorAfter.actors.find(part=>part.id===question.actor)!;
    route.push({action:command(question.command),actor:Number(actor.id),from:actor.cell,to:end.cell,
      gateLoadInquiry:{gate:question.gate,control:question.control,loadContext:question.loadContext,
        loads:question.before.loads.map(part=>part.cell).sort()},
      revisionGate:{gate:question.gate,control:question.control,key:JSON.stringify(['gate_load_release',question.gate,question.control,question.loadContext])}});
  }
  if(!route.length)return;
  const ink=route[0]!.actor,actor=scene.actors.find(part=>part.ink===ink)!;
  const steps:Step[]=[],positions=new Map(scene.actors.map(part=>[part.ink,part.cell]));
  let active=ink;
  for(const step of route){
    if(step.actor!==active){
      steps.push({action:address(positions.get(step.actor)!,h.shape!),actor:active,from:positions.get(active)!,select:step.actor});
      active=step.actor;
    }
    steps.push(step);
    if(step.to)positions.set(step.actor,step.to);
  }
  const target=question?.kind==='condition_inquiry'?question.gate:question?question.before.loads.find(load=>load.id===question.contact)!.cell:route.at(-1)!.to!;
  const test=JSON.stringify(['measured_load_composition',plan.kind,question?.actor??null,question?.kind==='inquiry'?question.motion:question?.kind??null,
    plan.reached.actors.map(part=>[part.id,part.cell]),plan.reached.loads.map(load=>[load.id,load.cell])]);
  const nextSelection=steps.findIndex(step=>step.select!==undefined);
  const prefix=!question&&nextSelection>=0?steps.slice(0,nextSelection):steps;
  return {...atOpportunity(scene,h,actor,prefix,question?'prepare_admissible_load_effect':'compose_measured_loads_and_conditions',955-prefix.length,test,target),
    evidence:[...new Set([...gateEvidence,...plan.steps.flatMap(step=>step.evidence),...(question?.evidence??[])])],
    ...(!question?{destinations:scene.goals}:{loadExperiment:true as const,loadConditionContext:loadConditionContext(h)})};
}

function loadInquiryAdmitted(scene:Scene,h:History,o:NativeObservation,step:Step) {
  if(step.gateLoadInquiry){
    const expected=step.gateLoadInquiry,motor=observedDirections(h,step.actor).find(dir=>dir.action===step.action.action_ref);
    if(!motor||JSON.stringify(loadCells(scene))!==JSON.stringify(expected.loads))return false;
    const model=observedLoadWorld(scene,h,o),actual=model.conditionInquiry(model.start,String(step.actor),
      {command:motor.action,axis:motor.axis,evidence:[motor.evidence]});
    return !!actual&&actual.gate===expected.gate&&actual.control===expected.control&&actual.loadContext===expected.loadContext;
  }
  const question=step.loadInquiry;
  if(!question)return true;
  if(!h.observedLoadEffects||JSON.stringify(loadCells(scene))!==JSON.stringify(question.loads)
    ||actorLoadContext(h,o,step.actor)!==question.actorContext||!step.contact)return false;
  const tile=scene.tiles.get(step.contact),motor=observedDirections(h,step.actor).find(dir=>dir.action===step.action.action_ref);
  if(!tile?.object||cargoLoadContext(h,o,tile)!==question.loadContext||!motor)return false;
  const {world,start}=observedLoadWorld(scene,h,o);
  const result=observedLoadTransition(world,start,String(step.actor),{command:motor.action,axis:motor.axis,evidence:[motor.evidence]});
  return result?.kind==='inquiry'&&result.admitted&&result.motion===question.motion;
}

function recordGateLoadTransformation(h:History,before:Scene,after:Scene,step:Step,b:NativeObservation,a:NativeObservation) {
  const question=step.gateLoadInquiry;
  if(!question||a.state!=='NOT_FINISHED'||b.level_epoch!==a.level_epoch)return;
  if(after.active.ink!==step.actor||after.active.cell!==step.to||after.tiles.get(question.gate)?.gate?.open!==false
    ||before.actors.some(actor=>actor.ink!==step.actor&&!after.actors.some(part=>part.ink===actor.ink&&part.cell===actor.cell)))return;
  const prior=before.tiles.get(question.gate);
  if(!prior?.object||cargoLoadContext(h,b,prior)!==question.loadContext)return;
  const arrivals=cardinal.map(axis=>next(question.gate,axis)).filter(cell=>{
    const tile=after.tiles.get(cell);
    return tile?.object&&!before.tiles.get(cell)?.object&&cargoLoadContext(h,a,tile)===question.loadContext;
  });
  const supports=cardinal.map(axis=>next(question.gate,axis)).filter(cell=>
    !matchesSupport(before,h,b,cell)&&matchesSupport(after,h,a,cell));
  const retained=loadCells(before).filter(cell=>cell!==question.gate).every(cell=>{
    const tile=after.tiles.get(cell);
    return !!tile?.object&&cargoLoadContext(h,a,tile)===cargoLoadContext(h,b,before.tiles.get(cell)!);
  });
  const displaced=retained&&!after.tiles.get(question.gate)?.object&&arrivals.length===1
    &&loadCells(after).length===loadCells(before).length;
  const converted=retained&&!after.tiles.get(question.gate)?.object&&supports.length===1&&!!h.transfer?.support
    &&loadCells(after).length===loadCells(before).length-1;
  (h.gateLoadTransformations??=[]).push({gate:question.gate,control:question.control,loadContext:question.loadContext,
    kind:displaced?'displacement':converted?'qualified_support':'unqualified_change',from:question.gate,
    to:displaced?arrivals[0]!:converted?supports[0]!:null,
    evidence:[b.observation_ref,a.observation_ref,...(converted?[h.transfer!.support!.evidence]:[])]});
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

function gateObservation(scene:Scene,h:History):GateObservation {
  const controls:GateObservation['controls']={}, gates:GateObservation['gates']={};
  for(const cell of scene.plates){
    const tile=scene.tiles.get(cell), accent=h.switches[cell]??tile?.plateAccent;
    if(accent===undefined||accent===null)continue;
    const held=pressureHeld(scene,cell);
    controls[cell]={accent,held:held?true:tile?.plate||tile?.plateAccent===accent?false:undefined};
  }
  for(const [cell,prior] of Object.entries(h.gates)){
    const visible=scene.tiles.get(cell)?.gate;
    gates[cell]={accent:visible?.accent??prior.accent,open:visible?.open};
  }
  for(const [cell,tile] of scene.tiles)if(tile.gate)gates[cell]={...tile.gate};
  return {controls,gates};
}

function projectedPressure(scene:Scene,h:History,positions:readonly {cell:Cell}[],loads=loadCells(scene)) {
  return new Set(scene.plates.filter(cell=>positions.some(actor=>actor.cell===cell)||loads.includes(cell)));
}

function arrivalGateRoute(scene:Scene,h:History,route:readonly Step[]):Step[]|undefined {
  const view=gateObservation(scene,h);
  if(!Object.keys(view.gates).length)return [...route];
  let positions=scene.actors.map(({ink,cell})=>({ink,cell})), loads=loadCells(scene);
  const steps:Step[]=[];
  for(const step of route){
    if(!step.to||step.select!==undefined)return;
    const before=projectGateStates(view,h.arrivalGateLaws,projectedPressure(scene,h,positions,loads));
    if(view.gates[step.to]&&before[step.to]!==true)return;
    positions=positions.map(actor=>actor.ink===step.actor?{...actor,cell:step.to!}:actor);
    if(step.loads)loads=step.loads.to;
    else if(h.roles[step.actor]?.pull){
      const motor=observedDirections(h,step.actor).find(dir=>dir.action===step.action.action_ref);
      if(motor){
        const rear=next(step.from,[-motor.axis[0],-motor.axis[1]]);
        if(loads.includes(rear))loads=loads.map(cell=>cell===rear?step.from:cell);
      }
    }
    const after=projectGateStates(view,h.arrivalGateLaws,projectedPressure(scene,h,positions,loads));
    if(positions.some(actor=>view.gates[actor.cell]&&after[actor.cell]!==true)
      ||loads.some(cell=>before[cell]===true&&after[cell]===false))return;
    steps.push({...step,arrivalGates:gateExpectations(view,before,after)});
  }
  return steps;
}

function occupiedGateRisk(scene:Scene,h:History,step:Step):'closing'|'unmeasured'|false {
  if(step.select!==undefined)return false;
  // Compound/parallel actions already have their own full transition contract.
  if(step.relay||step.expectedActors||step.platform||step.transport||step.coverage||step.crossing)return false;
  const motor=observedDirections(h,step.actor).find(dir=>dir.action===step.action.action_ref);
  const to=step.to??(motor?next(step.from,motor.axis):undefined);
  if(!to)return false;
  const positions=scene.actors.map(actor=>({cell:actor.ink===step.actor?to:actor.cell}));
  let loads=step.loads?.to??loadCells(scene);
  const reflectorHold=h.mirrorHold?.witness;
  if(!step.loads&&reflectorHold&&step.weightedCrossing?.gate===reflectorHold.gate
    &&weightedCrossingStillHeld(scene,reflectorHold,scene.active.ink)){
    // A reflector can supply pressure without being an ordinary cargo tile.
    // Include its measured role before projecting any rear pull.
    loads=[...new Set([...loads,...reflectorHold.controls.filter(control=>scene.tiles.get(control.cell)?.mirror)
      .map(control=>control.cell)])];
  }
  if(!step.loads&&h.roles[step.actor]?.pull){
    const motor=observedDirections(h,step.actor).find(dir=>dir.action===step.action.action_ref);
    if(motor){
      const rear=next(step.from,[-motor.axis[0],-motor.axis[1]]);
      if(loads.includes(rear))loads=loads.map(cell=>cell===rear?step.from:cell);
    }
  }
  const view=gateObservation(scene,h), held=projectedPressure(scene,h,positions,loads);
  const prediction=projectGateStates(view,h.arrivalGateLaws,held);
  if(positions.some(actor=>prediction[actor.cell]===false))return 'closing';
  // Defer an unmeasured single-input release while a peer occupies its only
  // visible passage. The input may be probed after that peer exits. Multiple
  // gates/controls need a composed transition model: a closing piston can be
  // the producer of the next passage, so no global keep-open rule applies.
  const conditions=occupiedGateConditions(view,h.arrivalGateLaws,new Set(scene.actors.map(actor=>actor.cell)));
  if(conditions.some(condition=>condition.status==='unmeasured'&&!held.has(condition.control)
    &&prediction[condition.gate]===undefined
    &&scene.actors.some(actor=>actor.ink!==step.actor&&actor.cell===condition.gate)))return 'unmeasured';
  return false;
}

function passageExitBound(scene:Scene,h:History,exit:PassageExit,arrived=false) {
  const {condition}=exit, view=gateObservation(scene,h), input=view.controls[condition.control],output=view.gates[condition.gate];
  return !!input&&input.accent===condition.accent&&input.held===condition.held
    &&!!output&&output.accent===condition.accent
    &&(arrived||occupiedGateConditions(view,h.arrivalGateLaws,new Set(scene.actors.map(actor=>actor.cell)))
      .some(current=>current.gate===condition.gate&&current.control===condition.control&&current.status===condition.status))
    &&scene.actors.some(actor=>actor.ink===exit.actor&&actor.cell===(arrived?exit.to:exit.from))
    &&exit.roster.every(actor=>scene.actors.some(peer=>peer.ink===actor.ink&&peer.cell===actor.cell))
    &&JSON.stringify(loadCells(scene))===JSON.stringify(exit.loads)
    &&(arrived||tileKey(scene.tiles.get(exit.to))===exit.tile&&!scene.actors.some(actor=>actor.cell===exit.to));
}

/** Finish only the next observed walk out of an occupied passage. This service
 * does not infer a destination or a gate polarity from matching paint. */
function occupiedPassageExit(scene:Scene,h:History,o:NativeObservation,remaining:number,pendingOnly=false):Offer|undefined {
  const pending=h.pendingPassageExit;
  let exits:PassageExit[]=[];
  if(pending) {
    if(pending.at===o.observation_ref&&pending.frame===o.frame_hash&&passageExitBound(scene,h,pending.exit))exits=[pending.exit];
    else delete h.pendingPassageExit;
  }
  if(!exits.length&&!pendingOnly) {
    const view=gateObservation(scene,h);
    for(const condition of occupiedGateConditions(view,h.arrivalGateLaws,new Set(scene.actors.map(actor=>actor.cell)))) {
      const actor=scene.actors.find(peer=>peer.cell===condition.gate)!;
      // A terminal placement must not be undone merely to simplify a survey.
      if(scene.goals.includes(actor.cell)||!h.roles[actor.ink]?.moved
        ||actor.ink!==scene.active.ink&&(!h.selections[actor.ink]||!h.available?.includes('ACTION6')))continue;
      const roster=scene.actors.filter(peer=>peer.ink!==actor.ink).map(({ink,cell})=>({ink,cell}));
      // Coupled actor motion needs its complete transition model. This narrow
      // service never assumes a remote holder stays fixed under an aura.
      if(h.roles[actor.ink]?.parallel||h.crossingRadii?.[actor.ink]||h.roles[actor.ink]?.exchange)continue;
      for(const path of walks(scene,h,actor).values()) {
        if(path.route.length!==1)continue;
        const step=path.route[0]!, tile=scene.tiles.get(path.cell)!;
        if(view.gates[path.cell]||view.controls[path.cell]||!tile.passable||tile.object||tile.mirror
          ||occupiedGateRisk(scene,h,step)||refutedMovement(scene,h,step))continue;
        const held=projectedPressure(scene,h,scene.actors.map(peer=>({cell:peer.ink===actor.ink?path.cell:peer.cell})));
        if(Object.entries(view.controls).some(([cell,control])=>control.held===undefined||control.held!==held.has(cell)))continue;
        exits.push({condition,actor:actor.ink,from:actor.cell,to:path.cell,tile:tileKey(tile),roster,
          loads:loadCells(scene),evidence:[o.observation_ref,...condition.evidence,
            ...observedDirections(h,actor.ink).filter(dir=>dir.action===step.action.action_ref).map(dir=>dir.evidence),
            ...(h.selections[actor.ink]?[h.selections[actor.ink]!]:[])],
          ...(h.battery?.pending?.anchor===batteryState(o)
            ?{displacedReference:{anchor:batteryState(o),observation:o.observation_ref}}:{})});
      }
    }
  }
  for(const exit of exits) {
    if(!passageExitBound(scene,h,exit))continue;
    const actor=scene.actors.find(peer=>peer.ink===exit.actor)!;
    const step=walks(scene,h,actor).get(exit.to)?.route;
    if(step?.length!==1)continue;
    const walk={...step[0]!,passageExit:exit,roster:exit.roster};
    if(occupiedGateRisk(scene,h,walk)||refutedMovement(scene,h,walk))continue;
    const steps=scene.active.ink===actor.ink?[walk]:[{...actorSwitch(scene,h,actor),passageExit:exit},walk];
    if(steps.length>remaining)continue;
    return {ink:actor.ink,steps,kind:'exit_occupied_passage_preserving_condition',score:900,
      evidence:exit.evidence,target:exit.to};
  }
}

function acquirePassageExitProgress(h:History,step:Step,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation) {
  const exit=step.passageExit;
  if(!exit||step.select!==undefined||a.state!=='NOT_FINISHED'||b.level_epoch!==a.level_epoch
    ||b.levels_completed!==a.levels_completed||before.active.ink!==exit.actor||after.active.ink!==exit.actor
    ||!passageExitBound(before,h,exit)||!passageExitBound(after,h,exit,true))return;
  const {condition}=exit;
  // Observation references are evidence, not novelty. Repeating the same exit
  // under unchanged premises must not erase future real motion cycles.
  const key=JSON.stringify([exit.actor,exit.from,exit.to,exit.tile,exit.roster,exit.loads,
    condition.gate,condition.control,condition.accent,condition.held,condition.status]);
  const completed=h.completedPassageExits??={};
  if(!completed[key]) {
    completed[key]={before:b.observation_ref,after:a.observation_ref};
    // Begin the next motion history at the witnessed satisfaction, rather than
    // treating the required preparation as another turn of its previous loop.
    h.motion={last:a.observation_ref,visits:[after.actors.map(part=>[part.ink,part.cell])
      .sort((x,y)=>Number(x[0])-Number(y[0])).join('|')]};
  }
  if(exit.displacedReference&&h.battery)
    suspendElementReference(h.battery,exit.displacedReference.anchor,a.observation_ref,
      'verified_preparation_changed_reference');
}

function selectionPreparationRisk(scene:Scene,h:History,offer:Offer) {
  const selection=offer.steps[0], following=offer.steps[1];
  if(selection?.select===undefined||!following||following.actor!==selection.select
    ||!scene.actors.some(actor=>actor.ink===selection.select&&actor.cell===following.from))return false;
  // Selection changes control, not the scene used to justify its first action.
  // A known inadmissible action is no reason to spend a click on its controller.
  return refutedMovement(scene,h,following)||occupiedGateRisk(scene,h,following)
    ||movesObservedHolder(scene,h,following);
}

function simpleExperimentEnd(offer:Offer) {
  // Object-role trials already rebind their contact after selection, including
  // a measured change of selection glyph. Keep that existing owner.
  if(offer.kind==='test_observed_object_interaction')return -1;
  const end=offer.steps.findIndex(step=>step.contact!==undefined||step.revisionGate!==undefined);
  if(end<0||!offer.test&&!offer.steps[end]!.revisionGate)return -1;
  const fields=new Set(['action','from','actor','to','tile','select','contact','revisionGate']);
  if(offer.loadExperiment)for(const field of ['loads','roster','arrivalGates','loadInquiry','gateLoadInquiry'])fields.add(field);
  return offer.steps.slice(0,end+1).every(step=>Object.keys(step).every(field=>fields.has(field)))?end:-1;
}

function experimentObjective(scene:Scene,o:NativeObservation,offer?:Offer) {
  return JSON.stringify([o.level_epoch,o.levels_completed,!!scene.provisionalGoals,
    [...scene.goals].sort().map(cell=>[cell,offer?.loadExperiment?null:scene.actors.filter(actor=>actor.cell===cell).map(actor=>actor.ink).sort((a,b)=>a-b)]),
    scene.destinationsByInk??null]);
}

function unchangedOutside(scene:Scene,after:Scene,touched:readonly Cell[]) {
  return scene.tiles.size===after.tiles.size&&[...scene.tiles].every(([cell,tile])=>
    touched.includes(cell)||tileKey(tile)===tileKey(after.tiles.get(cell)));
}

function retainPendingExperiment(h:History,previous:History['pendingExperiment'],before:Scene,after:Scene,
    b:NativeObservation,a:NativeObservation,p:Proposal,index:number) {
  const step=p.steps[index]!, end=simpleExperimentEnd(p.offer);
  if(end<0||a.state!=='NOT_FINISHED'||experimentObjective(before,b,p.offer)!==experimentObjective(after,a,p.offer)
    ||JSON.stringify([...b.available_action_refs].sort())!==JSON.stringify([...a.available_action_refs].sort()))return;
  const selected=step.select!==undefined&&step.select!==before.active.ink&&after.active.ink===step.select
    &&before.actors.length===after.actors.length
    &&before.actors.every(actor=>after.actors.some(peer=>peer.ink===actor.ink&&peer.cell===actor.cell))
    &&unchangedOutside(before,after,[before.active.cell,after.active.cell]);
  const continuing=previous?.origin===p.offer.continuingExperiment&&previous?.at===b.observation_ref;
  const startingLoadPreparation=p.offer.loadExperiment&&!p.offer.continuingExperiment;
  const changedLoadCells=step.loads?[...step.loads.from.filter(cell=>!step.loads!.to.includes(cell)),
    ...step.loads.to.filter(cell=>!step.loads!.from.includes(cell))]:[];
  const checkedChanges=p.offer.loadExperiment?[...changedLoadCells,...step.arrivalGates?.map(gate=>gate.gate)??[]]:[];
  const approaching=(continuing||startingLoadPreparation)
    &&step.select===undefined&&step.contact===undefined&&!step.revisionGate&&step.to!==undefined
    &&before.active.ink===step.actor&&before.active.cell===step.from
    &&after.active.ink===step.actor&&after.active.cell===step.to
    &&before.actors.length===after.actors.length
    &&before.actors.every(actor=>after.actors.some(peer=>peer.ink===actor.ink
      &&peer.cell===(actor.ink===step.actor?step.to:actor.cell)))
    &&(!step.loads||JSON.stringify(loadCells(before))===JSON.stringify(step.loads.from)
      &&JSON.stringify(loadCells(after))===JSON.stringify(step.loads.to))
    &&(!step.arrivalGates||verifyGateExpectations(gateObservation(after,h),step.arrivalGates,'after')!==false)
    &&unchangedOutside(before,after,[step.from,step.to,...checkedChanges]);
  if(!selected&&!approaching)return;
  const tail=p.offer.steps.slice(index+1,end+1);
  if(!tail.length||tail[0]!.actor!==after.active.ink||tail[0]!.from!==after.active.cell)return;
  const origin=previous?.origin??(selected?a.observation_ref:b.observation_ref);
  h.pendingExperiment={at:a.observation_ref,frame:a.frame_hash,objective:experimentObjective(after,a,p.offer),
    commands:JSON.stringify([...a.available_action_refs].sort()),origin,
    offer:{...p.offer,steps:tail,continuingExperiment:origin,
      evidence:[...new Set([...(p.offer.evidence??[]),b.observation_ref,a.observation_ref])]}};
}

function pendingExperimentOffer(scene:Scene,h:History,o:NativeObservation,remaining:number,execution?:NativeExecution) {
  const pending=h.pendingExperiment;
  if(!pending)return;
  const offer=pending.offer,step=offer.steps[0];
  const target=step?.contact??step?.to;
  const bound=!!step&&pending.at===o.observation_ref&&pending.frame===o.frame_hash&&o.state==='NOT_FINISHED'
    &&pending.objective===experimentObjective(scene,o,offer)&&pending.commands===JSON.stringify([...o.available_action_refs].sort())
    &&offer.steps.length<=Math.min(remaining,execution?.remainingLevelActions??remaining)
    &&!execution?.signal?.aborted
    &&(execution?.deadlineMs===undefined||(execution.now??(()=>performance.now()))()<execution.deadlineMs)
    &&offer.steps.every(part=>o.available_action_refs.includes(part.action.action_ref))
    &&scene.active.ink===step.actor&&scene.active.cell===step.from
    &&(step.tile===undefined||target!==undefined&&tileKey(scene.tiles.get(target))===step.tile)
    &&(!step.loads||JSON.stringify(loadCells(scene))===JSON.stringify(step.loads.from))
    &&(!step.roster||step.roster.every(part=>scene.actors.some(actor=>actor.ink===part.ink&&actor.cell===part.cell)))
    &&(!step.arrivalGates||verifyGateExpectations(gateObservation(scene,h),step.arrivalGates,'before')!==false)
    &&loadInquiryAdmitted(scene,h,o,step)
    &&!(offer.test&&h.guarded.includes(offer.test))&&!refutedMovement(scene,h,step)
    &&!occupiedGateRisk(scene,h,step)&&!movesObservedHolder(scene,h,step)
    &&!h.rejectedLossChoices?.includes(materialChoice(o,step.action));
  if(bound){
    if(offer.loadExperiment&&offer.loadConditionContext&&offer.loadConditionContext!==loadConditionContext(h)){
      const revised=composeActorLoads(scene,h,o,remaining);
      if(revised)return {...revised,continuingExperiment:pending.origin};
    }
    return offer;
  }
  delete h.pendingExperiment;
}

function readPressureAssignment(scene:Scene,controls:readonly Cell[]) {
  let inputs=0;
  for(const [i, cell] of controls.entries()){
    const tile=scene.tiles.get(cell);
    if(!scene.plates.includes(cell)||!tile)return;
    if(pressureHeld(scene,cell))inputs|=1<<i;
    else if(!tile.plate)return;
  }
  return inputs;
}

function compoundGate(h:History,cell:Cell,controls:readonly Cell[]) {
  const memory=h.conditionalGates?.[cell];
  if(!memory||memory.controls.join(';')!==controls.join(';')
    ||!memory.samples.some(sample=>sample.output)||!memory.samples.some(sample=>!sample.output))return;
  const laws=compatibleConditions(controls.length,memory.samples);
  const law=laws[0];
  if(laws.length!==1||!law||(law.mask&(law.mask-1))===0)return;
  return {cell:encode(cell),closedWhenPressed:!law.polarity,condition:{
    cells:controls.flatMap((control,i)=>law.mask&1<<i?[encode(control)]:[]),mode:law.mode,
    evidence:memory.samples.map(sample=>sample.reference),
  }};
}

function recordCompoundGates(h:History,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation) {
  for(const [cell,tile] of after.tiles){
    const gate=tile.gate, prior=before.tiles.get(cell)?.gate;
    if(!gate||!prior||gate.accent!==prior.accent)continue;
    const controls=h.plates.filter(mark=>h.switches[mark]===gate.accent).sort();
    if(controls.length<2||controls.length>8)continue;
    const from=readPressureAssignment(before,controls),to=readPressureAssignment(after,controls);
    if(from===undefined||to===undefined||from===to&&prior.open===gate.open)continue;
    const mem=h.conditionalGates??={};
    const key=controls.join(';');
    const previous=mem[cell]?.controls.join(';')===key?mem[cell]!.samples:[];
    const samples=[...previous];
    for(const sample of [{inputs:from,output:prior.open,reference:b.observation_ref},
      {inputs:to,output:gate.open,reference:a.observation_ref}]){
      if(!samples.some(prior=>prior.inputs===sample.inputs&&prior.output===sample.output))samples.push(sample);
    }
    mem[cell]={controls,samples};
    if(h.relayField?.gates.some(gate=>gate.cell===encode(cell)&&gate.condition)
      &&!compoundGate(h,cell,controls)){
      delete h.relayField;
      delete h.relay;
      h.relayChecked=[];
    }
  }
}

type PressureOutcome = 'actor'|'load'|'either'|'release';
const pressureStepKey=(actor:number,from:Cell,action:string,loads:Cell[],tile:Tile|undefined)=>
  JSON.stringify(['pressure_step',actor,from,action,loads,tileKey(tile)]);

function pressureRoute(scene:Scene,h:History,o:NativeObservation,actor:Actor,target:Cell,
  outcome:PressureOutcome,reserve:readonly Cell[],clear:readonly Cell[],capacityLimit=Infinity,witnessedCapacity=0):Step[] | undefined {
  const original=loadCells(scene), peers=new Set(scene.actors.filter(peer=>peer!==actor).map(peer=>peer.cell));
  const directions=observedDirections(h,actor.ink), capacity=Math.min(Math.max(h.roles[actor.ink]?.capacity??0,witnessedCapacity),capacityLimit);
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

function finishAfterHeldPassage(scene:Scene,h:History,o:NativeObservation,remaining:number):Offer|undefined {
  if(scene.provisionalGoals||scene.actors.length<2||scene.goals.length!==scene.actors.length)return;
  const assignment=scene.destinationsByInk;
  const outstanding=scene.actors.filter(actor=>assignment?assignment[actor.ink]!==actor.cell:!scene.goals.includes(actor.cell));
  if(outstanding.length!==1)return;
  const actor=outstanding[0]!, role=h.roles[actor.ink];
  const goal=assignment?.[actor.ink]??scene.goals.find(site=>!scene.actors.some(peer=>peer.cell===site));
  const weights=scene.plates.filter(site=>scene.tiles.get(site)?.object&&!scene.tiles.get(site)?.mirror);
  const accents=new Set(weights.map(site=>h.switches[site]));
  const exits=[...scene.tiles].filter(([,tile])=>tile.gate?.open&&accents.has(tile.gate.accent));
  if(!goal||!role?.capacity||!weights.length||!exits.length||walks(scene,h,actor).has(goal))return;
  const evidence=new Set<string>();
  let capacity=0;
  for(const [site] of exits){
    const witness=h.weightedPassages?.[site];
    if(!witness||witness.actor!==actor.ink||!witness.controls.every(control=>weights.includes(control)))return;
    capacity=Math.max(capacity,witness.capacity);
    evidence.add(witness.before);
    evidence.add(witness.after);
  }
  // Treat every pressure-dependent exit as unavailable after the release.
  // No remaining part of this plan can depend on its staying open.
  const tiles=new Map(scene.tiles);
  for(const [site,tile] of exits){
    if(portable(tile)||scene.actors.some(peer=>peer.cell===site))return;
    tiles.set(site,{...tile,passable:false,gate:{...tile.gate!,open:false}});
  }
  const path=pressureRoute({...scene,tiles},h,o,actor,goal,'actor',[],[],capacity);
  if(!path?.length||path.some(step=>step.loads?.support)
    ||!path.some(step=>weights.some(site=>step.loads?.from.includes(site)&&!step.loads.to.includes(site))))return;
  const steps=actor.ink===scene.active.ink?path:[actorSwitch(scene,h,actor),...path];
  if(steps.length>remaining)return;
  const roster=scene.actors.filter(peer=>peer.ink!==actor.ink).map(({ink,cell})=>({ink,cell}));
  return {ink:actor.ink,steps:steps.map(step=>({...step,roster})),kind:'finish_after_observed_peer_passage',
    target:goal,score:1000-steps.length,evidence:[...evidence]};
}

function measureHeldArrival(h:History,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation) {
  const holder=before.active;
  const control=after.active.cell;
  if(after.active.ink!==holder.ink||distance(holder.cell,control)!==1
    ||!before.goals.includes(holder.cell)||!before.plates.includes(control)
    ||pressureHeld(before,control)||!pressureHeld(after,control))return;
  const moved=before.actors.flatMap(peer=>{
    if(peer.ink===holder.ink)return [];
    const updated=after.actors.find(actor=>actor.ink===peer.ink);
    return updated&&updated.cell!==peer.cell?[{peer,updated}]:[];
  });
  if(!moved.length)return;
  const options:{ink:number;landing:Cell;exits:Cell[]}[]=[];
  for(const {peer,updated} of moved){
    if(distance(peer.cell,holder.cell)<=1||distance(peer.cell,control)<=1
      ||distance(peer.cell,updated.cell)!==1||before.tiles.get(updated.cell)?.gate?.open!==false)return;
    const assigned=before.destinationsByInk?.[peer.ink];
    const exits=before.goals.filter(goal=>goal!==holder.cell&&distance(goal,updated.cell)===1
      &&(!assigned||goal===assigned)&&!before.actors.some(actor=>actor.cell===goal)&&!before.tiles.get(goal)?.gate);
    if(!exits.length)return;
    options.push({ink:peer.ink,landing:updated.cell,exits});
  }
  const assignments:HeldPassenger[][]=[];
  const visit=(chosen:HeldPassenger[])=>{
    if(assignments.length>1)return;
    const next=options[chosen.length];
    if(!next){
      assignments.push(chosen);
      return;
    }
    for(const exit of next.exits){
      if(!chosen.some(peer=>peer.exit===exit))visit([...chosen,{ink:next.ink,landing:next.landing,exit}]);
    }
  };
  visit([]);
  if(assignments.length!==1)return;
  h.heldArrival={holder:holder.ink,control,origin:holder.cell,peers:assignments[0]!,
    evidence:[b.observation_ref,a.observation_ref],trials:[]};
}

function continueHeldArrival(scene:Scene,h:History,o:NativeObservation):Offer|undefined {
  const witness=h.heldArrival;
  if(!witness)return;
  const holder=scene.actors.find(actor=>actor.ink===witness.holder);
  const passengers=witness.peers.map(peer=>({peer,actor:scene.actors.find(actor=>actor.ink===peer.ink)}));
  if(holder?.cell!==witness.control||passengers.some(({peer,actor})=>!actor
    ||actor.cell!==peer.landing&&actor.cell!==peer.exit)){
    delete h.heldArrival;
    return;
  }
  const pending=passengers.flatMap(({peer,actor})=>actor?.cell===peer.landing?[{actor,target:peer.exit}]:[]);
  const through=pending.length>0;
  const nextActors=through?pending:[{actor:holder,target:witness.origin}];
  nextActors.sort((first,second)=>Number(second.actor.ink===scene.active.ink)-Number(first.actor.ink===scene.active.ink));
  for(const {actor,target} of nextActors){
    const terrain=scene.tiles.get(target);
    if(!terrain||!scene.goals.includes(target)||terrain.gate?.open===false||scene.actors.some(other=>other.cell===target))continue;
    const directions=observedDirections(h,actor.ink);
    const known=directions.find(dir=>next(actor.cell,dir.axis)===target);
    const available=o.available_action_refs.filter(ref=>ref!=='ACTION6'&&ref!==h.trigger
      &&!directions.some(dir=>dir.action===ref));
    const options=actor.ink===scene.active.ink
      ?[...(known?[known.action]:[]),...available]
      :o.available_action_refs.includes('ACTION6')?['ACTION6']:[];
    const reference=options.find(ref=>!witness.trials.includes(JSON.stringify([actor.ink,actor.cell,ref])));
    if(!reference)continue;
    const roster=scene.actors.filter(other=>other.ink!==scene.active.ink).map(({ink,cell})=>({ink,cell}));
    const trial=JSON.stringify([actor.ink,actor.cell,reference]);
    const step:Step=reference==='ACTION6'?{...actorSwitch(scene,h,actor),roster}
      :{action:command(reference),from:actor.cell,actor:actor.ink,roster,...(reference===known?.action?{to:target}:{})};
    return {kind:through?'consume_observed_held_arrival':'finish_after_consumed_held_arrival',ink:actor.ink,score:1100,
      target,test:trial,steps:[step],evidence:witness.evidence};
  }
}

function sharedPressOffer(scene:Scene,h:History,o:NativeObservation):Offer|undefined {
  if(scene.actors.length<3||scene.goals.length!==scene.actors.length||scene.provisionalGoals)return;
  if(!h.sharedPress){
    for(const holder of scene.actors){
      if(!scene.goals.includes(holder.cell))continue;
      const controls=scene.plates.filter(cell=>distance(cell,holder.cell)===1
        &&scene.tiles.get(cell)?.plate&&!scene.tiles.get(cell)?.gate&&!pressureHeld(scene,cell));
      if(controls.length<2)continue;
      const waiters=scene.actors.filter(actor=>actor.ink!==holder.ink);
      const landings=waiters.map(peer=>cardinal.map(axis=>next(peer.cell,axis)).filter(landing=>
        scene.tiles.get(landing)?.gate?.open===false&&scene.goals.some(goal=>goal!==holder.cell
          &&distance(goal,landing)===1&&!scene.actors.some(actor=>actor.cell===goal))));
      if(landings.some(options=>options.length!==1)||new Set(landings.map(options=>options[0])).size!==waiters.length)continue;
      h.sharedPress={holder:holder.ink,home:holder.cell,waiters,controls,checked:[],tried:[],evidence:o.observation_ref};
      break;
    }
  }
  const plan=h.sharedPress;
  if(!plan)return;
  const holder=scene.actors.find(actor=>actor.ink===plan.holder);
  if(!holder||distance(holder.cell,plan.home)>1||!plan.waiters.every(peer=>
    scene.actors.some(actor=>actor.ink===peer.ink&&actor.cell===peer.cell))){
    delete h.sharedPress;
    return;
  }
  const controls=plan.controls.filter(cell=>!plan.checked.includes(cell)&&!pressureHeld(scene,cell));
  if(!controls.length)return;
  const targets=holder.cell===plan.home?controls:[plan.home];
  const directions=observedDirections(h,holder.ink);
  const informed=directions.filter(dir=>targets.includes(next(holder.cell,dir.axis))).map(dir=>dir.action);
  const uncertain=o.available_action_refs.filter(ref=>ref!=='ACTION6'&&ref!==h.trigger&&!directions.some(dir=>dir.action===ref));
  const choices=holder.ink===scene.active.ink?[...informed,...uncertain]
    :o.available_action_refs.includes('ACTION6')?['ACTION6']:[];
  const action=choices.find(ref=>!plan.tried.includes(JSON.stringify([holder.cell,scene.active.ink,ref])));
  if(!action)return;
  const test=JSON.stringify([holder.cell,scene.active.ink,action]);
  const departure=directions.find(dir=>dir.action===action);
  const roster=scene.actors.filter(actor=>actor.ink!==scene.active.ink).map(({ink,cell})=>({ink,cell}));
  const step:Step=action==='ACTION6'?{...actorSwitch(scene,h,holder),roster}
    :{action:command(action),actor:holder.ink,from:holder.cell,roster,...(departure?{to:next(holder.cell,departure.axis)}:{})};
  return {kind:'test_control_for_waiting_passengers',ink:holder.ink,score:1080,steps:[step],test,evidence:[plan.evidence]};
}

function recordWeightedOpening(h:History,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation,action:NativeCommand) {
  if(!after.plates.length)return;
  const actor=before.active;
  const observedMotion=observedDirections(h,actor.ink).find(direction=>direction.action===action.action_ref);
  const axis=cardinal.find(axis=>next(actor.cell,axis)===after.active.cell);
  if(!axis||after.active.ink!==actor.ink||observedMotion&&key(observedMotion.axis)!==key(axis))return;
  const displaced=before.actors.filter(peer=>peer.ink!==actor.ink
    &&!after.actors.some(now=>now.ink===peer.ink&&now.cell===peer.cell));
  if(!h.cargoPattern&&h.shape){
    const source=after.active.cell, destination=next(source,axis);
    const covered=before.tiles.get(source), bare=before.tiles.get(destination), moved=after.tiles.get(destination);
    const accent=covered?.plateAccent;
    // The loaded plate may lose its decoded accent when the corresponding
    // gate opens. The exposed destination in the actual before-view binds it.
    if(covered&&bare?.plate&&moved&&accent!==null&&accent!==undefined
      &&(moved.plateAccent===null||moved.plateAccent===accent)
      &&bare.plateAccent===accent&&tileKey(covered)===tileKey(moved)&&tileKey(bare)!==tileKey(moved)
      &&!covered.uniform&&!covered.mirror&&!covered.preview&&!moved.mirror&&!moved.preview
      &&!before.actors.some(peer=>peer.cell===source)&&!after.actors.some(peer=>peer.cell===destination)){
      const visibleOpening=[...before.tiles].some(([cell,tile])=>{
        const nextTile=after.tiles.get(cell);
        if(tile.gate?.open===false&&tile.gate.accent===accent&&nextTile?.gate?.open===true)return true;
        if(tile.pressurePlatform?.active===false&&tile.pressurePlatform.accent===accent
          &&nextTile?.pressurePlatform?.active===true)return true;
        return tile.gate?.open===false&&tile.gate.accent===accent&&displaced.some(peer=>
          after.actors.some(updated=>updated.ink===peer.ink&&updated.cell===cell)
          &&after.tiles.get(peer.cell)?.gate?.open===false&&after.tiles.get(peer.cell)?.gate?.accent===accent);
      });
      if(visibleOpening){
        h.cargoPattern=inset(moved.pixels,h.shape.pitch);
        covered.object=true;
        moved.object=true;
      }
    }
  }
  const controls=after.plates.filter(site=>after.tiles.get(site)?.object
    && before.tiles.get(next(site,[-axis[0],-axis[1]]))?.object);
  const accents=new Set(controls.filter(site=>!pressureHeld(before,site)).map(site=>h.switches[site]));
  const gates=[...before.tiles].filter(([site,tile])=>tile.gate?.open===false
    &&accents.has(tile.gate.accent)&&after.tiles.get(site)?.gate?.open);
  const platforms=[...after.tiles].flatMap(([cell,tile])=>{
    const platform=tile.pressurePlatform, prior=before.tiles.get(cell)?.pressurePlatform;
    return platform?.active&&prior?.active===false&&accents.has(platform.accent)
      &&platform.accent===prior.accent&&platform.frame===prior.frame&&platform.medium===prior.medium
      ?[{cell,platform}]:[];
  });
  if(!controls.length||(!gates.length&&!displaced.length&&!platforms.length)||!h.shape)return;
  let cargo=after.active.cell;
  const arrivals=new Set<Cell>();
  while(before.tiles.get(cargo)?.object){
    const landing=next(cargo,axis), moved=after.tiles.get(landing);
    if(!moved?.object||inset(before.tiles.get(cargo)!.pixels,h.shape.pitch)!==inset(moved.pixels,h.shape.pitch))return;
    arrivals.add(landing);
    cargo=landing;
  }
  if(!controls.every(site=>arrivals.has(site)))return;
  if(displaced.length){
    if(displaced.length===1)recordWeightedArrival(h,before,after,b,a,displaced[0]!,controls,accents);
    return;
  }
  for(const {cell,platform} of platforms){
    const sites=after.plates.filter(site=>h.switches[site]===platform.accent);
    const eachHeld=sites.every(site=>pressureHeld(after,site));
    if(!eachHeld||!sites.some(site=>arrivals.has(site)))continue;
    const holders=after.actors.filter(holder=>sites.includes(holder.cell)).map(({cell,ink})=>({cell,ink}));
    const heldLoads=sites.filter(site=>!holders.some(holder=>holder.cell===site))
      .map(site=>({cell:site,imprint:tileKey(after.tiles.get(site))}));
    (h.weightedPlatforms??={})[cell]={actor:actor.ink,before:b.observation_ref,after:a.observation_ref,
      witness:{gate:cell,controls:heldLoads,platform,holders}};
  }
  for(const [gate,tile] of gates){
    const marks=controls.filter(site=>h.switches[site]===tile.gate!.accent);
    (h.weightedPassages??={})[gate]={actor:actor.ink,controls:marks,capacity:arrivals.size,before:b.observation_ref,after:a.observation_ref};
  }
}

function recordWeightedArrival(h:History,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation,
  peer:Actor,arrivals:Cell[],accents:Set<number|undefined>){
  const passenger=after.actors.find(actor=>actor.ink===peer.ink);
  if(!passenger||distance(peer.cell,passenger.cell)!==1
    ||distance(peer.cell,before.active.cell)<=1)return;
  const landingBefore=before.tiles.get(passenger.cell)?.gate;
  const closingOrigin=after.tiles.get(peer.cell)?.gate;
  if(landingBefore?.open!==false||closingOrigin?.open!==false
    ||landingBefore.accent!==closingOrigin.accent||!accents.has(landingBefore.accent)
    ||before.tiles.get(peer.cell)?.gate?.open===false
    ||after.tiles.get(passenger.cell)?.gate?.open===false)return;
  const axis=cardinal.find(axis=>next(peer.cell,axis)===passenger.cell);
  if(!axis)return;
  const exit=next(passenger.cell,axis);
  if(!weightedExitTrialAvailable(after,passenger.cell,exit))return;
  const sites=after.plates.filter(cell=>h.switches[cell]===landingBefore.accent);
  if(!sites.length||!sites.some(cell=>arrivals.includes(cell))||!sites.every(cell=>pressureHeld(after,cell)))return;
  const controls=sites.map(cell=>{
    const holder=after.actors.find(actor=>actor.cell===cell);
    return holder?{cell,holder:holder.ink}:{cell,imprint:tileKey(after.tiles.get(cell))};
  });
  h.weightedArrival={passenger:peer.ink,carrier:before.active.ink,origin:peer.cell,landing:passenger.cell,exit,accent:landingBefore.accent,
    controls,evidence:[b.observation_ref,a.observation_ref],trials:[]};
}

function weightedExitAvailable(scene:Scene,cell:Cell){
  const tile=scene.tiles.get(cell);
  return !!tile&&(tile.passable||scene.goals.includes(cell))&&!tile.gate&&!portable(tile)
    && !scene.actors.some(actor=>actor.cell===cell);
}

function weightedExitTrialAvailable(scene:Scene,landing:Cell,exit:Cell){
  if(weightedExitAvailable(scene,exit))return true;
  const obstacle=scene.tiles.get(exit);
  if(!obstacle?.object||obstacle.gate||scene.actors.some(actor=>actor.cell===exit))return false;
  const direction=cardinal.find(axis=>next(landing,axis)===exit);
  // An apparent load with room behind it makes a trial possible. It does
  // not establish that this actor can move the load, or that the exit is safe.
  return !!direction&&weightedExitAvailable(scene,next(exit,direction));
}

function weightedArrivalStillHeld(scene:Scene,arrival:WeightedArrival){
  const gate=scene.tiles.get(arrival.origin)?.gate;
  return gate?.open===false&&gate.accent===arrival.accent
    &&scene.tiles.get(arrival.landing)?.gate?.open!==false
    &&arrival.controls.every(control=>'holder' in control
      ?scene.actors.some(actor=>actor.ink===control.holder&&actor.cell===control.cell)
      :portable(scene.tiles.get(control.cell))&&tileKey(scene.tiles.get(control.cell))===control.imprint);
}

function consumeWeightedArrival(scene:Scene,h:History,o:NativeObservation):Offer|undefined{
  const witness=h.weightedArrival;
  if(!witness)return;
  const peer=scene.actors.find(actor=>actor.ink===witness.passenger);
  if(peer?.cell!==witness.landing||!weightedArrivalStillHeld(scene,witness)){
    delete h.weightedArrival;
    return;
  }
  if(!weightedExitTrialAvailable(scene,witness.landing,witness.exit))return;
  const roster=scene.actors.filter(actor=>actor.ink!==scene.active.ink).map(({ink,cell})=>({ink,cell}));
  const directions=observedDirections(h,peer.ink);
  const known=directions.find(dir=>next(peer.cell,dir.axis)===witness.exit);
  const candidates=peer.ink!==scene.active.ink?['ACTION6']:known?[known.action]:
    o.available_action_refs.filter(ref=>ref!=='ACTION6'&&ref!==h.trigger&&!directions.some(dir=>dir.action===ref));
  const reference=candidates.find(ref=>o.available_action_refs.includes(ref)&&!witness.trials.includes(ref));
  if(!reference)return;
  const step:Step=reference==='ACTION6'?actorSwitch(scene,h,peer):
    {action:command(reference),from:peer.cell,actor:peer.ink,...(known&&weightedExitAvailable(scene,witness.exit)?{to:witness.exit}:{})};
  return {kind:'consume_arrival_held_by_observed_load',ink:peer.ink,score:1110,target:witness.exit,
    test:reference,steps:[{...step,roster,weightedArrival:witness}],evidence:[...witness.evidence,o.observation_ref]};
}

function weightedCrossingStillHeld(scene:Scene,witness:WeightedCrossing,coveredBy?:number) {
  const tile=scene.tiles.get(witness.gate), gate=tile?.gate;
  const covered=gate===null&&coveredBy!==undefined
    &&scene.actors.some(actor=>actor.ink===coveredBy&&actor.cell===witness.gate);
  const cue=tile?.pressurePlatform, known=witness.platform;
  const open=known?(cue?cue.active&&cue.accent===known.accent&&cue.frame===known.frame&&cue.medium===known.medium:covered)
    :gate?.open===true||covered;
  return open&&witness.controls.every(control=>tileKey(scene.tiles.get(control.cell))===control.imprint)
    &&(!witness.holders||witness.holders.every(holder=>scene.actors.some(actor=>actor.ink===holder.ink&&actor.cell===holder.cell)));
}

function advanceLoadAfterPassage(scene:Scene,h:History,o:NativeObservation,remaining:number):Offer|undefined{
  const progress=h.passageProgress;
  if(!progress)return;
  const peer=scene.actors.find(actor=>actor.ink===progress.passenger);
  const actor=scene.actors.find(actor=>actor.ink===progress.actor);
  if(peer?.cell!==progress.safe||actor?.cell!==progress.actorCell||!portable(scene.tiles.get(progress.cargo))
    ||tileKey(scene.tiles.get(progress.cargo))!==progress.imprint){
    delete h.passageProgress;
    return;
  }
  const blockedSites=new Map<Cell,number>();
  const blockedAccent=(cell:Cell)=>{
    const tile=scene.tiles.get(cell);
    if(tile?.gate?.open===false)return tile.gate.accent;
    if(tile?.pressurePlatform?.active===false)return tile.pressurePlatform.accent;
  };
  // Follow the recipient's known stable side, excluding the conditional crossing
  // behind it. A circuit further along a bend can still be its next obligation.
  const neighbors=cardinal.map(axis=>next(peer.cell,axis)).filter(cell=>blockedAccent(cell)!==undefined);
  const visible=neighbors.length?neighbors:[...walks(scene,h,peer,new Set([progress.passage])).keys()]
    .flatMap(cell=>cardinal.map(axis=>next(cell,axis)));
  for(const cell of visible){
    const accent=blockedAccent(cell);
    if(accent!==undefined&&cell!==progress.passage)blockedSites.set(cell,accent);
  }
  if(blockedSites.size!==1)return;
  const accent=[...blockedSites.values()][0]!;
  const direction=observedDirections(h,actor.ink).find(candidate=>next(actor.cell,candidate.axis)===progress.cargo);
  const targets=scene.plates.filter(site=>h.switches[site]===accent&&!pressureHeld(scene,site));
  const empty=(cell:Cell)=>{
    const tile=scene.tiles.get(cell);
    return tile?.passable===true&&!tile.gate&&!tile.pressurePlatform&&!tile.object&&!tile.mirror
      &&!scene.actors.some(other=>other.cell===cell);
  };
  const options=targets.filter(target=>{
    const span=distance(progress.cargo,target);
    return direction&&span>0&&Array.from({length:span},(_,i)=>next(progress.cargo,[direction.axis[0]*(i+1),direction.axis[1]*(i+1)]))
      .every((cell,index)=>empty(cell)&&(index!==span-1||cell===target));
  });
  if(options.length>1)return;
  const roster=scene.actors.filter(other=>other.ink!==scene.active.ink).map(({ink,cell})=>({ink,cell}));
  const from=progress.cargo,loads=loadCells(scene),reserve=loads.filter(cell=>cell!==from);
  const [direct]=options;
  let target=direct, step:Step|undefined;
  if(direct&&direction){
    const to=next(from,direction.axis);
    step={action:command(direction.action),actor:actor.ink,from:actor.cell,to:from,tile:tileKey(scene.tiles.get(from)),
      loads:{from:loads,to:loads.map(cell=>cell===from?to:cell).sort()},advancePassageLoad:{cargo:to}};
  }else{
    const routes=targets.flatMap(site=>{
      const route=pressureRoute(scene,h,o,actor,site,'load',reserve,[],1,1);
      return route&&route.length+Number(actor.ink!==scene.active.ink)<=remaining&&route.every(part=>!part.loads?.support)
        ?[{site,route}]:[];
    });
    if(routes.length!==1)return;
    const [chosen]=routes;
    target=chosen!.site;
    const first=chosen!.route[0]!;
    const moved=first.loads?.to.find(cell=>!loads.includes(cell));
    step={...first,advancePassageLoad:{cargo:moved??from}};
  }
  if(!step||target===undefined)return;
  if(actor.ink!==scene.active.ink)step=actorSwitch(scene,h,actor);
  if(!o.available_action_refs.includes(step.action.action_ref))return;
  return {kind:'reuse_load_after_confirmed_passage',ink:actor.ink,target,score:1050,
    steps:[{...step,roster}],evidence:[progress.before,progress.after,o.observation_ref]};
}

function measureJointHeldPassage(scene:Scene,h:History,o:NativeObservation,remaining:number):Offer|undefined{
  if(scene.provisionalGoals||scene.goals.length!==scene.actors.length)return;
  const loads=loadCells(scene), attempts:Offer[]=[];
  for(const actor of scene.actors){
    // An earlier physical push established a carrier, but the response of
    // these two inputs is still a question. Keep the other loads fixed.
    if((h.roles[actor.ink]?.capacity??0)<1)continue;
    const blocked=new Set<number>();
    for(const peer of scene.actors){
      if(peer.ink===actor.ink||scene.goals.includes(peer.cell))continue;
      for(const axis of cardinal){
        const tile=scene.tiles.get(next(peer.cell,axis));
        if(tile?.gate?.open===false)blocked.add(tile.gate.accent);
        if(tile?.pressurePlatform?.active===false)blocked.add(tile.pressurePlatform.accent);
      }
    }
    const directions=observedDirections(h,actor.ink);
    for(const accent of blocked){
      const sites=scene.plates.filter(site=>h.switches[site]===accent);
      if(sites.length!==2)continue;
      const cargo=sites.find(site=>loads.includes(site)), landing=sites.find(site=>!pressureHeld(scene,site));
      if(!cargo||!landing)continue;
      const motion=directions.find(direction=>next(cargo,direction.axis)===landing);
      const land=scene.tiles.get(landing);
      if(!motion||!land?.passable||land.gate||land.mirror||land.pressurePlatform)continue;
      const behind=next(cargo,[-motion.axis[0],-motion.axis[1]]);
      const route=walks(scene,h,actor).get(behind)?.route;
      if(!route||route.some(step=>step.to!==undefined&&scene.plates.includes(step.to))
        ||route.length+1+Number(actor.ink!==scene.active.ink)>remaining
        ||h.guarded.includes(pressureStepKey(actor.ink,behind,motion.action,loads,scene.tiles.get(cargo))))continue;
      const push:Step={action:command(motion.action),actor:actor.ink,from:behind,to:cargo,
        tile:tileKey(scene.tiles.get(cargo)),loads:{from:loads,to:loads.map(cell=>cell===cargo?landing:cell).sort()}};
      const steps=actor.ink===scene.active.ink?[...route,push]:[actorSwitch(scene,h,actor)];
      const roster=scene.actors.filter(peer=>peer.ink!==scene.active.ink).map(({ink,cell})=>({ink,cell}));
      attempts.push({kind:'test_joint_pressure_with_observed_load',ink:actor.ink,target:landing,score:1035,
        steps:steps.map(step=>({...step,roster})),evidence:[motion.evidence,o.observation_ref]});
    }
  }
  return attempts.length===1?attempts[0]:undefined;
}

function consumeWeightedCrossing(scene:Scene,h:History,o:NativeObservation,remaining:number):Offer|undefined {
  if((!h.weightedPassages&&!h.weightedPlatforms)||scene.provisionalGoals||scene.goals.length<2)return;
  const passages:PlatformPassage[]=Object.entries(h.weightedPassages??{}).flatMap(([gate,proof])=>
    proof.controls.length&&proof.controls.every(cell=>scene.tiles.get(cell)?.object)
      ?[{...proof,witness:{gate,controls:proof.controls.map(cell=>({cell,imprint:tileKey(scene.tiles.get(cell))}))}}]:[]);
  passages.push(...Object.values(h.weightedPlatforms??{}));
  const held=passages.filter(({witness})=>weightedCrossingStillHeld(scene,witness));
  const prerequisites=new Set(held.map(({witness})=>witness.gate));
  for(const proof of held){
    const witness=proof.witness, gate=witness.gate;
    // Infer which side leads toward the goal if other measured conditions
    // can eventually be satisfied. The issued route still uses live terrain.
    const relaxed=new Set([...scene.tiles].flatMap(([cell,tile])=>cell!==gate&&!portable(tile)
      &&(tile.passable||tile.gate||tile.pressurePlatform||scene.goals.includes(cell)||scene.actors.some(actor=>actor.cell===cell))
      ?[encode(cell)]:[]));
    for(const peer of scene.actors){
      if(peer.ink===proof.actor||scene.goals.includes(peer.cell))continue;
      const near=floorComponent(relaxed,encode(peer.cell));
      if(!cardinal.some(axis=>near.has(encode(next(gate,axis)))))continue;
      const assigned=scene.destinationsByInk?.[peer.ink];
      const exits=cardinal.map(axis=>next(gate,axis)).filter(cell=>{
        if(!relaxed.has(encode(cell))||near.has(encode(cell)))return false;
        const far=floorComponent(relaxed,encode(cell));
        return scene.goals.some(goal=>(!assigned||assigned===goal)&&far.has(encode(goal))
          &&!scene.actors.some(actor=>actor.cell===goal));
      });
      const route=exits.flatMap(cell=>{
        const path=walks(scene,h,peer).get(cell)?.route;
        // Bind the route to the first observed conditional site it enters.
        // A distant opening may leave the view while this first crossing holds.
        const first=path?.find(step=>step.to!==undefined&&prerequisites.has(step.to));
        return path&&first?.to===gate?[{cell,path}]:[];
      }).sort((a,b)=>a.path.length-b.path.length)[0];
      if(!route)continue;
      const selected=peer.ink===scene.active.ink;
      if(!selected&&!o.available_action_refs.includes('ACTION6')||route.path.length+Number(!selected)>remaining)continue;
      const roster=scene.actors.filter(actor=>actor.ink!==scene.active.ink).map(({ink,cell})=>({ink,cell}));
      const steps=selected?route.path:[actorSwitch(scene,h,peer)];
      return {kind:witness.platform?'consume_surface_held_by_observed_load':'consume_opening_held_by_observed_load',
        ink:peer.ink,score:1040,target:route.cell,
        steps:steps.map(step=>({...step,roster,weightedCrossing:witness})),
        evidence:[proof.before,proof.after,o.observation_ref]};
    }
  }
}

/** Replace a holder with a visible movable reflector before committing
 * the group's route. The first withdrawal remains an experiment. */
function testMirrorHolding(scene:Scene,h:History,o:NativeObservation):Offer|undefined{
  if(h.mirrorHold||scene.provisionalGoals||scene.actors.length<2||scene.goals.length!==scene.actors.length
    ||scene.plates.length!==1||loadCells(scene).length)return;
  const control=scene.plates[0]!, accent=h.switches[control];
  if(accent===undefined||portable(scene.tiles.get(control))||scene.goals.includes(control))return;
  const candidates=[...scene.tiles].flatMap<{cell:Cell;platform?:PressurePlatformMark}>(([cell,tile])=>tile.pressurePlatform?.accent===accent
    ?[{cell,platform:tile.pressurePlatform}]
    :tile.gate?.accent===accent?[{cell}]:[]);
  if(candidates.length!==1)return;
  const {cell:opening,platform}=candidates[0]!;
  if(scene.actors.some(actor=>actor.cell===opening))return;
  const floor=new Set([...scene.tiles].flatMap(([cell,tile])=>cell!==opening&&!portable(tile)
    &&(tile.passable||scene.goals.includes(cell)||scene.actors.some(peer=>peer.cell===cell))?[encode(cell)]:[]));
  const near=floorComponent(floor,encode(control));
  if(!scene.goals.some(goal=>!near.has(encode(goal))&&cardinal.some(axis=>
    floorComponent(floor,encode(next(opening,axis))).has(encode(goal)))))return;
  const routes:Offer[]=[];
  for(const actor of scene.actors){
    if(scene.actors.some(peer=>peer.ink!==actor.ink&&peer.cell===control))continue;
    const path=walks(scene,h,actor,new Set([opening])).get(control)?.route;
    if(!path)continue;
    const canSelect=actor.ink===scene.active.ink||o.available_action_refs.includes('ACTION6');
    if(!canSelect)continue;
    for(const motor of observedDirections(h,actor.ink)){
      const source=next(control,[-motor.axis[0],-motor.axis[1]]),landing=next(control,motor.axis);
      const reflector=scene.tiles.get(source), target=scene.tiles.get(landing);
      if(!reflector?.mirror||!target?.passable||portable(target)||target.gate||target.pressurePlatform
        ||scene.actors.some(peer=>peer.cell===landing))continue;
      const attempt=JSON.stringify([control,source,actor.ink,motor.action,tileKey(reflector)]);
      if(h.mirrorHoldRefuted?.includes(attempt))continue;
      const test:MirrorHoldTrial={control,source,landing,opening,glyph:tileKey(reflector),arms:reflector.mirror,
        attempt,...(platform?{platform}:{})};
      if(actor.cell===control){
        const probe={gate:opening,controls:[],...(platform?{platform}:{})};
        if(!weightedCrossingStillHeld(scene,probe))continue;
      }
      const step=actor.ink!==scene.active.ink?actorSwitch(scene,h,actor)
        :path[0]??{actor:actor.ink,from:control,to:landing,action:command(motor.action),mirrorHoldTrial:test};
      routes.push({ink:actor.ink,kind:'test_reflector_takes_over_held_passage',steps:[step],
        score:960-path.length+Number(!!h.roles[actor.ink]?.pull)*4,target:control,evidence:[o.observation_ref]});
    }
  }
  if(routes.length)rememberReflectorMasks(scene,h);
  return routes.sort((a,b)=>b.score-a.score)[0];
}

function mirrorHoldingReturn(trial:MirrorHoldTrial,before:Scene,after:Scene,actor:number):WeightedCrossing|undefined{
  const plate=after.tiles.get(trial.control),b=before.tiles.get(trial.source);
  if(!plate?.mirror||tileKey(b)!==trial.glyph||after.active.ink!==actor||after.active.cell!==trial.landing
    ||JSON.stringify(plate.mirror)!==JSON.stringify(trial.arms)||after.tiles.get(trial.source)?.mirror
    ||before.actors.some(peer=>peer.ink!==actor&&!after.actors.some(end=>end.ink===peer.ink&&end.cell===peer.cell)))return;
  const witness:WeightedCrossing={gate:trial.opening,controls:[{cell:trial.control,imprint:tileKey(plate)}],
    ...(trial.platform?{platform:trial.platform}:{})};
  return weightedCrossingStillHeld(after,witness)?witness:undefined;
}

function passageMarks(scene:Scene) {
  return [...scene.tiles].flatMap<{opening:Cell;accent:number;open:boolean;platform?:PressurePlatformMark}>(([opening,tile])=>
    tile.pressurePlatform? [{opening,accent:tile.pressurePlatform.accent,open:tile.pressurePlatform.active,platform:tile.pressurePlatform}]
    :tile.gate?[{opening,accent:tile.gate.accent,open:tile.gate.open}]:[]);
}

function stagedLane(scene:Scene,control:Cell,sites:Cell[]) {
  if(sites.length<2)return;
  const choices:{pusher:number; axis:Point; cargo:Cell[]; remaining:number; cost:number}[]=[];
  for(const first of sites)for(const axis of cardinal){
    if(!sites.every((_,i)=>sites.includes(next(first,[i*axis[0],i*axis[1]]))))continue;
    const back:Point=[-axis[0],-axis[1]];
    for(let anchor=next(first,back), distance=1;scene.tiles.has(anchor);anchor=next(anchor,back),distance++){
      const cargo=Array.from({length:sites.length},(_,index)=>{
        const offset=sites.length-index-1;
        return next(anchor,[offset*back[0],offset*back[1]]);
      });
      if(cargo.some(site=>sites.includes(site)||scene.plates.includes(site)||!portable(scene.tiles.get(site))))continue;
      const stance=next(cargo[0]!,back);
      const progress=Array.from({length:distance},(_,i)=>next(anchor,[(i+1)*axis[0],(i+1)*axis[1]]));
      if(progress.some(site=>!sites.includes(site)&&(!scene.tiles.get(site)?.passable||portable(scene.tiles.get(site)))))continue;
      for(const actor of scene.actors){
        if(actor.cell===control)continue;
        const blocked=new Set([control,...sites,...scene.actors.filter(peer=>peer.ink!==actor.ink).map(peer=>peer.cell)]);
        const route=handoffRoute(scene,actor.cell,new Set([stance]),blocked);
        if(route)choices.push({pusher:actor.ink,axis,cargo,remaining:distance+sites.length-1,cost:route.length+distance+sites.length-1});
      }
    }
  }
  return choices.sort((a,b)=>a.cost-b.cost)[0];
}

function detectStagedSurfaces(h:History,b:NativeObservation,a:NativeObservation,command:NativeCommand,first:NativeRows,second:NativeRows) {
  if(h.stagedSurfaceTried||b.level_epoch!==a.level_epoch||a.state!=='NOT_FINISHED'||b.levels_completed!==a.levels_completed
    ||Object.keys(command.data).length)return;
  const shape=h.shape??spotSelectableRoster(a,second,true)??spotGateFramedRoster(a,second)??spotOccupiedControlRoster(b,first);
  if(!shape)return;
  const scoped:History={...fresh(b.level_epoch),shape};
  const after=decode(second,shape,scoped);
  if(!after||after.provisionalGoals||after.goals.length!==after.actors.length)return;
  for(const [site,tile] of after.tiles)if(tile.plateAccent!==null)scoped.switches[site]=tile.plateAccent;
  scoped.plates=after.plates;
  const before=decode(first,shape,scoped);
  if(!before)return;
  const control=before.active.cell, holder=before.active.ink, accent=scoped.switches[control];
  const motion=cardinal.find(axis=>next(control,axis)===after.active.cell);
  if(!motion||accent===undefined||holder!==after.active.ink||pressureHeld(after,control)||before.actors.some(actor=>actor.ink!==holder
    &&!after.actors.some(peer=>peer.ink===actor.ink&&peer.cell===actor.cell)))return;
  const sites=Object.entries(inactivePressurePlatforms(second,shape,scoped)).flatMap(([cell,mark])=>{
    if(mark.accent!==accent)return [];
    const old=platformGlyph(before.tiles.get(cell as Cell),shape.pitch,mark.medium,mark.accent,mark.frame);
    return old?.active&&old.frame===mark.frame?[{cell:cell as Cell,mark}]:[];
  });
  const openings=passageMarks(after).filter(now=>now.accent===accent&&now.open
    &&passageMarks(before).some(old=>old.opening===now.opening&&!old.open));
  if(sites.length<2||openings.length!==1)return;
  const lane=stagedLane(before,control,sites.map(site=>site.cell));
  if(!lane||!lane.cargo.every(cell=>tileKey(before.tiles.get(cell))===tileKey(after.tiles.get(cell))))return;
  h.stagedSurfaceTried=true;
  h.stagedSurfaces={control,holder,sites,opening:openings[0]!.opening,pusher:lane.pusher,
    cargo:lane.cargo,glyphs:lane.cargo.map(cell=>tileKey(before.tiles.get(cell))),remaining:lane.remaining,axis:lane.axis,departure:command,target:after.active.cell,evidence:[b.observation_ref,a.observation_ref]};
  h.pressurePlatforms={...h.pressurePlatforms,...Object.fromEntries(sites.map(site=>[site.cell,site.mark]))};
  const role=h.roles[holder]??={moved:true,contact:false,capacity:0,effects:{}};
  role.controls=[...(role.controls??[]).filter(dir=>dir.action!==command.action_ref&&key(dir.axis)!==key(motion)),
    {action:command.action_ref,axis:motion,evidence:a.observation_ref}];
}

function stagingPayloadStillBound(scene:Scene,plan:StagedSurfaces) {
  return plan.cargo.every((cell,i)=>tileKey(scene.tiles.get(cell))===plan.glyphs[i])
    &&passageMarks(scene).some(mark=>mark.opening===plan.opening&&!mark.open)
    &&scene.actors.some(actor=>actor.cell===plan.control&&actor.ink===plan.holder)
    &&plan.sites.every(site=>plan.cargo.includes(site.cell)||(scene.tiles.get(site.cell)?.pressurePlatform?.active===true
      &&scene.tiles.get(site.cell)?.pressurePlatform?.accent===site.mark.accent));
}

function stagedSurfaceOffer(scene:Scene,h:History,o:NativeObservation):Offer|undefined {
  const plan=h.stagedSurfaces;
  if(!plan||!plan.cargo.every(cell=>portable(scene.tiles.get(cell))))return;
  const holder=scene.actors.find(actor=>actor.ink===plan.holder),mover=scene.actors.find(actor=>actor.ink===plan.pusher);
  if(!holder||!mover)return;
  const held=holder.cell===plan.control;
  if(held&&!stagingPayloadStillBound(scene,plan))return;
  const releasing=held&&plan.remaining===0;
  const actor=held&&!releasing?mover:holder;
  const approach=held?next(plan.cargo[0]!,[-plan.axis[0],-plan.axis[1]]):plan.control;
  let step:Step|undefined, kind:string, test:string|undefined;
  if(actor.ink!==scene.active.ink){
    if(!o.available_action_refs.includes('ACTION6')||h.guarded.includes(JSON.stringify([scene.active.ink,scene.active.cell,'ACTION6',actor.ink])))return;
    step=actorSwitch(scene,h,actor);kind='select_actor_for_staging_measured_surfaces';
  }else if(releasing){
    if(!o.available_action_refs.includes(plan.departure.action_ref)||scene.actors.some(peer=>peer.cell===plan.target))return;
    step={actor:actor.ink,from:plan.control,to:plan.target,action:plan.departure,stagedSurface:'release'};
    kind='release_control_after_both_surfaces_are_loaded';
  }else {
    const route=walks(scene,h,actor).get(approach)?.route;
    const motor=held&&actor.cell===approach?observedDirections(h,actor.ink).find(dir=>key(dir.axis)===key(plan.axis)):undefined;
    if(motor){
      step={actor:actor.ink,from:actor.cell,to:plan.cargo[0],action:command(motor.action),stagedSurface:'push'};
      kind='advance_the_coupled_loads_while_supported';
    }else if(route?.length){step=route[0]!;kind=held?'approach_load_pair_without_releasing':'restore_measured_support_phase';}
    else {
      const known=observedDirections(h,actor.ink);
      const input=o.available_action_refs.find(ref=>ref!=='ACTION6'&&ref!==h.trigger&&!known.some(dir=>dir.action===ref)
        &&!h.guarded.includes(JSON.stringify([actor.ink,actor.cell,ref,'calibration'])));
      if(!input)return;
      step={actor:actor.ink,from:actor.cell,action:command(input)};
      kind='calibrate_actor_action';test=JSON.stringify([actor.ink,actor.cell,input,'calibration']);
    }
  }
  return {ink:actor.ink,kind,steps:[step],score:1030,evidence:plan.evidence,...(test?{test}:{})};
}

function stagedReturn(plan:StagedSurfaces,step:Step,before:Scene,after:Scene) {
  const stationary=before.actors.filter(actor=>actor.ink!==step.actor).every(actor=>
    after.actors.some(other=>other.ink===actor.ink&&other.cell===actor.cell));
  if(!stationary||!stagingPayloadStillBound(before,plan))return false;
  if(step.stagedSurface==='push')return after.active.ink===plan.pusher&&after.active.cell===plan.cargo[0]
    &&plan.cargo.every((cell,i)=>tileKey(after.tiles.get(next(cell,plan.axis)))===plan.glyphs[i]);
  return step.stagedSurface==='release'&&!plan.remaining&&after.active.ink===plan.holder
    &&after.active.cell===plan.target&&!pressureHeld(after,plan.control)
    &&passageMarks(after).some(mark=>mark.opening===plan.opening&&mark.open)
    &&plan.sites.every(site=>plan.cargo.includes(site.cell)&&!!after.tiles.get(site.cell)&&alternatingBody(after.tiles.get(site.cell)!));
}

function surfaceDependency(scene:Scene,shape:Shape,control:Cell,opening:Cell) {
  const gate=encode(opening), origin=encode(control);
  const floor=new Set([...scene.tiles].flatMap(([cell,tile])=>cell!==opening
    &&(tile.passable&&!portable(tile)||scene.goals.includes(cell)||cell===control)?[encode(cell)]:[]));
  const reach=(...add:number[])=>floorComponent(new Set([...floor,...add]),origin);
  const opened=reach(gate);
  const goals=scene.goals.map(encode);
  const reachesGoal=(component:Set<number>)=>goals.some(goal=>component.has(goal));
  if(reachesGoal(opened))return;
  const hypotheses:{cargo:Cell; landing:Cell; stance:Cell}[]=[];
  for(const [cargo,tile] of scene.tiles){
    if(!portable(tile)||scene.plates.includes(cargo))continue;
    for(const axis of cardinal){
      const stance=next(cargo,[-axis[0],-axis[1]]), landing=next(cargo,axis), medium=scene.tiles.get(landing);
      if(!medium?.uniform||medium.passable||background(medium,shape)||portable(medium)||!opened.has(encode(stance)))continue;
      const source=encode(cargo), surface=encode(landing);
      if(reachesGoal(reach(gate,source,surface))&&!reachesGoal(reach(source,surface))&&!reachesGoal(reach(gate,source)))
        hypotheses.push({cargo,landing,stance});
    }
  }
  return hypotheses.length===1?hypotheses[0]:undefined;
}

function testOccupiedRelease(scene:Scene,h:History,o:NativeObservation):Offer|undefined {
  if(scene.provisionalGoals||scene.goals.length!==scene.actors.length||scene.plates.length!==1)return;
  const control=scene.plates[0]!, holder=scene.actors.find(actor=>actor.cell===control);
  const accent=scene.tiles.get(control)?.plateAccent??h.switches[control];
  if(!holder||accent===undefined)return;
  const marks=passageMarks(scene).filter(mark=>mark.accent===accent);
  if(marks.length!==1||marks[0]!.open)return;
  const hasUnmeasuredOutput=[...scene.tiles.values()].some(tile=>{
    const center=Math.floor(tile.pixels.length/2);
    return tile.object&&tile.pixels[center]===accent
      &&tile.pixels.every((ink,index)=>index===center||ink===tile.pixels[0]);
  });
  if(hasUnmeasuredOutput)return;
  const opening=marks[0]!.opening;
  const floor=new Set([...scene.tiles].flatMap(([cell,tile])=>cell!==opening
    &&(tile.passable||portable(tile)||scene.goals.includes(cell)||cell===control)?[encode(cell)]:[]));
  const component=floorComponent(floor,encode(control));
  const linked=cardinal.some(axis=>{
    const side=floorComponent(floor,encode(next(opening,axis)));
    return scene.goals.some(goal=>side.has(encode(goal)));
  });
  if(scene.goals.some(goal=>component.has(encode(goal)))
    ||!linked&&(!h.shape||!surfaceDependency(scene,h.shape,control,opening)))return;
  const near=cardinal.map(axis=>next(control,axis));
  if(near.some(site=>portable(scene.tiles.get(site))||scene.actors.some(actor=>actor.cell===site))
      ||!near.some(site=>floor.has(encode(site))))return;
  const words=observedDirections(h,holder.ink);
  const departure=words.find(motor=>floor.has(encode(next(control,motor.axis)))&&!h.guarded.includes(
    JSON.stringify([holder.ink,control,motor.action,tileKey(scene.tiles.get(next(control,motor.axis)))])));
  const unknown=o.available_action_refs.find(ref=>ref!=='ACTION6'&&ref!==h.trigger&&!words.some(word=>word.action===ref)
    &&!h.guarded.includes(JSON.stringify([holder.ink,control,ref,'calibration'])));
  if(!departure&&!unknown)return;
  if(holder.ink!==scene.active.ink){
    if(!o.available_action_refs.includes('ACTION6')||h.guarded.includes(JSON.stringify([scene.active.ink,scene.active.cell,'ACTION6',holder.ink])))return;
    return {ink:holder.ink,kind:'select_holder_of_closed_passage',steps:[actorSwitch(scene,h,holder)],score:995,evidence:[o.observation_ref]};
  }
  const ref=departure?.action??unknown!;
  const to=departure&&next(control,departure.axis);
  return {ink:holder.ink,kind:'calibrate_actor_action',steps:[{actor:holder.ink,from:control,action:command(ref),
    ...(to?{to,tile:tileKey(scene.tiles.get(to))}:{})}],score:995,target:opening,
    test:JSON.stringify([holder.ink,control,ref,'calibration']),evidence:[o.observation_ref]};
}

function rememberOpenedPassage(h:History,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation) {
  const released=after.plates.filter(control=>pressureHeld(before,control)&&!pressureHeld(after,control));
  if(released.length!==1||after.actors.length!==before.actors.length)return;
  const control=released[0]!, accent=after.tiles.get(control)?.plateAccent??h.switches[control];
  if(accent===undefined||!before.actors.some(actor=>actor.cell===control&&actor.ink===before.active.ink))return;
  const options=passageMarks(after).filter(mark=>mark.accent===accent&&mark.open);
  if(options.length!==1)return;
  const {opening,platform}=options[0]!;
  if(!passageMarks(before).some(mark=>mark.opening===opening&&mark.accent===accent&&!mark.open
      &&mark.platform?.frame===platform?.frame&&mark.platform?.medium===platform?.medium))return;
  const candidate=h.shape&&surfaceDependency(after,h.shape,control,opening);
  const surface=candidate&&{...candidate,cargoGlyph:tileKey(after.tiles.get(candidate.cargo)),
    mediumGlyph:tileKey(after.tiles.get(candidate.landing))};
  h.openedPassage={holder:before.active.ink,control,opening,accent,evidence:[b.observation_ref,a.observation_ref],
    ...(platform?{platform}:{}),...(surface?{surface}:{})};
}

function prepareReleasedObstruction(scene:Scene,h:History,o:NativeObservation,remaining:number,
  proof:NonNullable<History['openedPassage']>, crossing:WeightedCrossing):Offer|undefined {
  const goals=new Set(scene.goals);
  const surface=h.shape&&surfaceDependency(scene,h.shape,proof.control,proof.opening);
  const candidates:{actor:Actor; route:Cell[]; contact:Cell; landing:Cell; test:string; score:number; createsSurface:boolean}[]=[];
  for(const actor of scene.actors){
    if(actor.ink===proof.holder||goals.has(actor.cell)||actor.ink!==scene.active.ink&&!o.available_action_refs.includes('ACTION6'))continue;
    const busy=new Set([proof.control,...scene.actors.filter(part=>part.ink!==actor.ink).map(part=>part.cell)]);
    if(handoffRoute(scene,actor.cell,goals,busy,proof.opening))continue;
    for(const [contact,material] of scene.tiles){
      if(!portable(material)||scene.plates.includes(contact)||busy.has(contact))continue;
      for(const axis of cardinal){
        const stance=next(contact,[-axis[0],-axis[1]]), landing=next(contact,axis), ground=scene.tiles.get(landing);
        const createsSurface=surface?.cargo===contact&&surface.landing===landing&&surface.stance===stance;
        if(!ground||!ground.passable&&!createsSurface||portable(ground)||ground.plateAccent!==null||ground.gate||ground.pressurePlatform
          ||busy.has(landing)||goals.has(landing)||busy.has(stance))continue;
        const route=handoffRoute(scene,actor.cell,new Set([stance]),busy,proof.opening);
        if(!route)continue;
        // Only this estimate sees the hypothesized surface. A native step still sees the original terrain.
        const suffix=createsSurface?handoffRoute(scene,contact,goals,busy,proof.opening,landing)
          :handoffRoute(scene,contact,goals,new Set([...busy,landing]),proof.opening);
        if(!suffix||route.length+1+suffix.length>remaining)continue;
        const test=JSON.stringify(['released_passage_obstruction',actor.ink,stance,tileKey(material),tileKey(ground)]);
        if(!h.guarded.includes(test))candidates.push({actor,route,contact,landing,test,score:route.length+suffix.length,createsSurface});
      }
    }
  }
  candidates.sort((a,b)=>a.score-b.score);
  for(const {actor,route,contact,landing,test,createsSurface} of candidates){
    const dest=route[0]??contact, motor=observedDirections(h,actor.ink).find(dir=>next(actor.cell,dir.axis)===dest);
    const known=observedDirections(h,actor.ink);
    const unknown=o.available_action_refs.find(ref=>ref!=='ACTION6'&&ref!==h.trigger&&!known.some(dir=>dir.action===ref)
      &&!h.guarded.includes(JSON.stringify([actor.ink,actor.cell,ref,'calibration'])));
    if(!motor&&!unknown)continue;
    const material=scene.tiles.get(contact)!;
    const physical=!!motor&&!route.length;
    const kind=actor.ink!==scene.active.ink?'select_peer_to_clear_released_access':!motor?'calibrate_actor_action'
      :physical?(createsSurface?'test_surface_after_observed_release':'test_obstruction_after_observed_release'):'approach_obstruction_after_observed_release';
    const step:Step=actor.ink!==scene.active.ink?actorSwitch(scene,h,actor):{
      actor:actor.ink,from:actor.cell,action:command(motor?.action??unknown!),
      ...(motor?{to:dest,tile:tileKey(scene.tiles.get(dest))}:{}),
      ...(physical?{contact,probeLanding:{cell:landing,glyph:tileKey(scene.tiles.get(landing))},
        ...(createsSurface?{surfaceProbe:{landing,attempt:test}}:material.mirror?{reflectorMove:{from:contact,to:landing}}:{})}:{})};
    return {ink:actor.ink,kind,steps:[{...step,weightedCrossing:crossing}],score:1000,target:contact,
      evidence:[...proof.evidence,o.observation_ref],...(!motor?{test:JSON.stringify([actor.ink,actor.cell,unknown,'calibration'])}
        :physical?{test}:{})};
  }
}

function surfaceOccupant(scene:Scene,h:History,site:Cell,glyph:string):Actor|undefined {
  if(h.supports[site]!==glyph||!h.shape)return;
  const actor=scene.actors.find(part=>part.cell===site);
  const tile=scene.tiles.get(site);
  if(!actor||!tile)return;
  const imprint=glyph.split(',').map(Number), opaque=new Set(h.shape.mask);
  if(imprint.length!==tile.pixels.length||opaque.size>=imprint.length)return;
  // The actor may leave a measured surface whose exposed portion still agrees.
  // Nobody may enter that surface while the actor covers it.
  if(tile.pixels.every((ink,index)=>opaque.has(index)||ink===imprint[index]))return actor;
}

function rendezvousBeyondClearedSite(scene:Scene,h:History,o:NativeObservation,remaining:number,
  proof:NonNullable<History['openedPassage']>, crossing:WeightedCrossing):Offer|undefined {
  const cleared=proof.cleared;
  if(!cleared||portable(scene.tiles.get(cleared.contact)))return;
  const occupant=surfaceOccupant(scene,h,cleared.landing,cleared.glyph);
  if(!occupant&&tileKey(scene.tiles.get(cleared.landing))!==cleared.glyph)return;
  const support=(occupant||supported(scene,h,cleared.landing))?cleared.landing:undefined;
  const cut=support??cleared.contact;
  const floor=new Set([...scene.tiles].flatMap(([cell,tile])=>cell!==cut&&cell!==proof.control
    &&(tile.passable||cell===support||scene.goals.includes(cell)||scene.actors.some(actor=>actor.cell===cell))&&!portable(tile)?[encode(cell)]:[]));
  const far=floorComponent(floor,encode(scene.goals[0]!));
  if(!scene.goals.every(goal=>far.has(encode(goal))))return;
  const pending=scene.actors.filter(actor=>!far.has(encode(actor.cell)));
  if(!pending.length){
    const finish=arrangeActors(scene,h,far);
    if(!finish||finish.steps.length>remaining)return;
    return {...finish,score:1030,steps:finish.steps.map(step=>({...step,weightedCrossing:crossing})),
      evidence:[...proof.evidence,cleared.evidence,...finish.evidence??[],o.observation_ref]};
  }
  if(!pending.some(actor=>actor.cell===cleared.contact||actor.cell===support)
    &&!scene.actors.some(actor=>far.has(encode(actor.cell))))return;
  const staging=new Set([...far].map(decodeCell).filter(cell=>!scene.goals.includes(cell)&&cell!==proof.opening));
  const choices:{actor:Actor; route:Step[]; site:Cell}[]=[];
  for(const actor of pending){
    if(occupant&&actor.ink!==occupant.ink||actor.ink!==scene.active.ink&&!o.available_action_refs.includes('ACTION6'))continue;
    const paths=walks(scene,h,actor,new Set([proof.control,...scene.goals]));
    for(const site of staging){
      const route=paths.get(site)?.route;
      if(!route?.length||route.length>=remaining)continue;
      const peers=pending.filter(peer=>peer.ink!==actor.ink);
      const free=new Set([...staging].filter(place=>place!==site));
      if(peers.some(peer=>{const bodies=new Set([site,proof.control,...scene.goals,...scene.actors
        .filter(part=>part.ink!==peer.ink&&part.ink!==actor.ink).map(part=>part.cell)]);
        return !handoffRoute(scene,peer.cell,free,bodies,proof.opening,support);} ))continue;
      choices.push({actor,route,site});
    }
  }
  choices.sort((a,b)=>a.route.length-b.route.length);
  const chosen=choices[0];
  if(!chosen)return;
  const step=chosen.actor.ink===scene.active.ink?chosen.route[0]!:actorSwitch(scene,h,chosen.actor);
  return {ink:chosen.actor.ink,kind:'coordinate_arrival_beyond_observed_clearance',steps:[{...step,weightedCrossing:crossing}],
    score:1020,target:chosen.site,evidence:[...proof.evidence,cleared.evidence,o.observation_ref]};
}

function composeAfterRelease(scene:Scene,h:History,o:NativeObservation,remaining:number):Offer|undefined {
  const proof=h.openedPassage;
  if(!proof||scene.provisionalGoals||scene.goals.length!==scene.actors.length||pressureHeld(scene,proof.control))return;
  const crossing:WeightedCrossing={gate:proof.opening,controls:[{cell:proof.control,imprint:tileKey(scene.tiles.get(proof.control))}],
    ...(proof.platform?{platform:proof.platform}:{})};
  const visible=scene.tiles.get(proof.opening)?.gate;
  if(visible&&visible.accent!==proof.accent||!weightedCrossingStillHeld(scene,crossing,scene.active.ink))return;
  const rendezvous=rendezvousBeyondClearedSite(scene,h,o,remaining,proof,crossing);
  if(rendezvous)return rendezvous;
  const floor=new Set([...scene.tiles].flatMap(([cell,tile])=>cell!==proof.opening&&cell!==proof.control
    &&(tile.passable||portable(tile)||scene.goals.includes(cell)||scene.actors.some(actor=>actor.cell===cell))?[encode(cell)]:[]));
  // Only consume the release for a passage separating a live actor and the destinations.
  if(!scene.actors.some(actor=>actor.cell===proof.opening||scene.goals.every(goal=>
    !floorComponent(floor,encode(actor.cell)).has(encode(goal)))))return;
  const preparation=prepareReleasedObstruction(scene,h,o,remaining,proof,crossing);
  if(preparation)return preparation;
  const forbidden=new Set([proof.control]);
  const offers:Offer[]=[];
  for(const actor of scene.actors){
    if(scene.goals.includes(actor.cell)||actor.ink!==scene.active.ink&&!o.available_action_refs.includes('ACTION6'))continue;
    const paths=walks(scene,h,actor,forbidden);
    const goalRoutes=scene.goals.flatMap(goal=>paths.get(goal)?.route.length?[paths.get(goal)!]:[])
      .sort((x,y)=>x.route.length-y.route.length);
    const goal=goalRoutes[0];
    if(goal){
      const step=actor.ink===scene.active.ink?goal.route[0]!:actorSwitch(scene,h,actor);
      offers.push({ink:actor.ink,kind:'cross_using_observed_release',steps:[{...step,weightedCrossing:crossing}],
        score:980-goal.route.length,target:goal.cell,evidence:[...proof.evidence,o.observation_ref]});
      continue;
    }
    for(const {cell,route} of paths.values())for(const motor of observedDirections(h,actor.ink)){
      const contact=next(cell,motor.axis), landing=next(contact,motor.axis);
      const material=scene.tiles.get(contact), ground=scene.tiles.get(landing);
      if(!material||!portable(material)||!ground?.passable||portable(ground)||ground.plateAccent!==null
        ||ground.gate||ground.pressurePlatform||scene.goals.includes(landing)
        ||scene.actors.some(peer=>peer.cell===landing)||scene.plates.includes(contact))continue;
      const test=JSON.stringify(['released_passage_obstruction',actor.ink,cell,motor.action,tileKey(material),tileKey(ground)]);
      if(h.guarded.includes(test))continue;
      const tiles=new Map(scene.tiles);
      tiles.set(contact,{...material,passable:true,object:false,mirror:null});
      tiles.set(landing,{...ground,object:material.object,mirror:material.mirror});
      const moved={...actor,cell:contact};
      const actors=scene.actors.map(peer=>peer.ink===actor.ink?moved:peer);
      const opened=walks({...scene,tiles,actors},h,moved,forbidden);
      const suffix=Math.min(...scene.goals.map(goal=>opened.get(goal)?.route.length??Infinity));
      if(route.length+1+suffix>remaining)continue;
      const probe:Step={actor:actor.ink,from:cell,to:contact,action:command(motor.action),contact,tile:tileKey(material),
        probeLanding:{cell:landing,glyph:tileKey(ground)},...(material.mirror?{reflectorMove:{from:contact,to:landing}}:{})};
      const step=actor.ink===scene.active.ink?route[0]??probe:actorSwitch(scene,h,actor);
      offers.push({ink:actor.ink,kind:'test_obstruction_after_observed_release',steps:[{...step,weightedCrossing:crossing}],
        score:1000-route.length-suffix,target:contact,evidence:[...proof.evidence,o.observation_ref],test});
    }
  }
  return offers.sort((x,y)=>y.score-x.score)[0];
}

function useMirrorHolding(scene:Scene,h:History,o:NativeObservation):Offer|undefined{
  const proof=h.mirrorHold;
  if(!proof||!weightedCrossingStillHeld(scene,proof.witness,scene.active.ink))return;
  const plate=proof.witness.controls[0]!.cell;
  const waiting=scene.actors.filter(actor=>!scene.goals.includes(actor.cell)).sort((a,b)=>
    Number(b.ink===proof.actor)-Number(a.ink===proof.actor));
  for(const actor of waiting){
    if(actor.ink!==scene.active.ink&&!o.available_action_refs.includes('ACTION6'))continue;
    // A move may pull the holder even when its destination is well clear.
    const exclusions=observedDirections(h,actor.ink).map(dir=>{
      const stance=next(plate,dir.axis),dest=next(stance,dir.axis);
      return JSON.stringify([actor.ink,stance,dir.action,tileKey(scene.tiles.get(dest))]);
    });
    const paths=walks(scene,{...h,guarded:[...h.guarded,...exclusions]},actor,new Set([plate]));
    const route=scene.goals.flatMap(goal=>paths.get(goal)?.route.length?[paths.get(goal)!]:[])
      .sort((a,b)=>a.route.length-b.route.length)[0]?.route;
    if(!route?.length)continue;
    const step=actor.ink===scene.active.ink?route[0]!:actorSwitch(scene,h,actor);
    return {kind:'reach_destination_while_reflector_holds_control',ink:actor.ink,
      steps:[{...step,weightedCrossing:proof.witness}],score:1055,evidence:[...proof.references,o.observation_ref]};
  }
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
      offers.push(atOpportunity(scene,h,actor,steps,kind,score-route.length,JSON.stringify([kind,actor.ink,target]),target));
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
    if(offer)return offer;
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

function arrangeActors(scene:Scene,h:History,region?:ReadonlySet<number>):Offer|undefined{
  const candidates=scene.destinationGroups.filter(group=>group.length>0&&group.length<=scene.actors.length);
  if(scene.actors.length<2||!candidates.length||scene.actors.some(actor=>!observedDirections(h,actor.ink).length))return;
  const goals=new Set(candidates.flat()), occupants=new Set(scene.actors.map(actor=>actor.cell));
  const gateView=gateObservation(scene,h), loads=loadCells(scene);
  const gatesAt=(positions:readonly {cell:Cell}[])=>projectGateStates(gateView,h.arrivalGateLaws,
    projectedPressure(scene,h,positions,loads));
  const floor=(cell:Cell,gates?:Record<Cell,boolean|undefined>)=>{
    if(region&&!region.has(encode(cell)))return false;
    const tile=scene.tiles.get(cell);
    if(gateView.gates[cell])return !!tile&&!portable(tile)&&(gates?gates[cell]===true
      :gateView.gates[cell].open===true||!!h.arrivalGateLaws?.laws[cell]);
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
        const evidence=[...new Set([...group.flatMap(goal=>accessEvidence(h,goal,route)),
          ...Object.values(h.arrivalGateLaws?.laws??{}).flatMap(law=>law.evidence)])];
        return {...atOpportunity(scene,h,actor,steps,'test_complete_destination_arrangement',960-steps.length,
          destinationOccupancy(current.roster,group),steps.at(-1)!.to!),destinations:group,...(evidence.length?{evidence}:{})};
      }
      const currentGates=gatesAt(current.roster);
      for(const [index,actor] of current.roster.entries())for(const motor of observedDirections(h,actor.ink)){
        const to=next(actor.cell,motor.axis);
        if(!floor(to,currentGates)||current.roster.some(peer=>peer.cell===to))continue;
        if(h.roles[actor.ink]?.pull){
          const rear=next(actor.cell,[-motor.axis[0],-motor.axis[1]]);
          if(portable(scene.tiles.get(rear))||current.roster.some(peer=>peer.cell===rear))continue;
        }
        const moved=current.roster.map((part,id)=>id===index?{ink:part.ink,cell:to}:part);
        const afterGates=gatesAt(moved);
        // Closing a piston on a remaining occupant is an unmodelled motion or
        // loss, not a valid arrangement transition. Releasing an empty passage
        // after its consumer has left remains available to the search.
        if(moved.some(part=>gateView.gates[part.cell]&&afterGates[part.cell]!==true)
          ||loads.some(cell=>currentGates[cell]===true&&afterGates[cell]===false))continue;
        const key=stateKey(moved,actor.ink), nextCost=current.cost+1+Number(actor.ink!==current.active);
        if((seen.get(key)??Infinity)<=nextCost)continue;
        const nextRank=nextCost+estimate(moved);
        if(!Number.isFinite(nextRank))continue;
        seen.set(key,nextCost);
        (pending[nextRank]??=[]).push({roster:moved,active:actor.ink,cost:nextCost,parent:current,
          step:{action:command(motor.action),actor:actor.ink,from:actor.cell,to,roster:current.roster,
            ...(Object.keys(gateView.gates).length?{arrivalGates:gateExpectations(gateView,currentGates,afterGates)}:{})}});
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

function inputFrontier(scene:Scene,h:History,o:NativeObservation,remaining:number,why?:readonly string[]):Offer|undefined {
  const state=batteryState(o);
  const inputs=batteryInputs(scene,h,o).map(input=>({...input,informative:input.risk==='manipulation'||input.risk==='unmeasured'}));
  const states=h.frontierObservations??={};
  rememberFrontier(states,state,{reference:o.observation_ref,inputs:inputs.map(({command,informative})=>({command,informative}))});
  if(!why)return;
  const learned=observedBattery(h);
  const plan=frontierPlan(states,learned.edges,state,inputs,remaining);
  if(!plan)return;
  const next=plan.approach[0];
  const command=next?.command??plan.trial.command;
  const step=inputs.find(input=>inputKey(input.command)===inputKey(command))?.step;
  if(!step)return;
  return {ink:scene.active.ink,steps:[step],score:0,
    kind:next?'revisit_to_test_unresolved_effect':'test_unresolved_effect_after_revisit',
    evidence:[...why,...plan.evidence],...(next?{frontierArrival:next.to}:{})};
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
    if(tileKey(before.tiles.get(cell))!==tileKey(after.tiles.get(cell)))changes.push('visible_surface@'+cell+':appearance_changed');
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
    const add=(steps:Step[], kind:string, score:number, test?:string, target?:Cell,evidence?:string[],repeatedEffect?:string[])=>{
      if(steps.some(step=>refutedMovement(scene,h,step)))return;
      offers.push({ink:actor.ink,steps:[...selection,...steps],kind,score:score-selection.length*24,
        ...(test?{test}:{}),...(target?{target}:{}),...(evidence?{evidence}:{}),...(repeatedEffect?{repeatedEffect}:{})});
    };
    for(const goal of openGoals) {
      if(bound&&bound[actor.ink]!==goal)continue;
      const route=paths.get(goal)?.route;
      if (route?.length) {
        const arrival=arrivalGateRoute(scene,h,route);
        if(arrival)add(arrival,'bring_actor_to_unoccupied_destination',1000-route.length,undefined,undefined,
          [...accessEvidence(h,goal,route),...Object.values(h.arrivalGateLaws?.laws??{}).flatMap(law=>law.evidence)]);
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
        const verifyCoveredAccess=scene.provisionalGoals && pressure && landing.plateAccent!==null
          && openGoals.some(goal=>scene.tiles.get(goal)?.gate?.accent===landing.plateAccent);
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
          200+relevance+(verifyCoveredAccess?900:pressure?160:0)+(medium?80:0)+(pressure||medium?guide*4:guide*2)
          +(count>1?70:0)+(continues?45:0)-route.length*7,test,cargo);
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
        if (route.length && !rendered) {
          const stalledStance=[actor.ink,cell].join(',');
          if(h.recoveredCycles?.some(cycle=>cycle.some(pose=>pose.split('|').includes(stalledStance))))continue;
          add(route,'approach_a_visible_transfer_alignment',540+gain*3-route.length*4,undefined,undefined,undefined,repeated || undefined);
        } else if(rendered){
          for(const action of h.trigger?[h.trigger]:inputs.filter(name=>!h.directions.some(d=>isDirectional(d,name)))) {
            const test=JSON.stringify([actor.ink,cell,action,target]);
            if (!h.guarded.includes(test)) add([{action:command(action),from:cell,actor:actor.ink,to:target}],
              'verify_visible_transport_destination',720+gain*5,test,target,undefined,repeated || undefined);
          }
        }
      }
    }
    if (selection.length && !h.selections[actor.ink]) add([],'verify_transfer_of_control',bestKnown?.contact?80:155);
    if (actor.ink===active.ink) for (const action of inputs) {
      const direction=h.directions.find(d=>isDirectional(d,action));
      const test=JSON.stringify([actor.ink,actor.cell,action,'calibration']);
      if(direction || h.guarded.includes(test)) continue;
      add([{action:command(action),from:actor.cell,actor:actor.ink}],'calibrate_actor_action', (h.directions.length<4?520:0)+(!role?.moved?30:0),test);
    }
  }
  return orderEffectOffers(offers.filter(offer => offer.steps.length),
    offer => offer.target !== undefined || offer.kind === 'bring_actor_to_unoccupied_destination'
      || offer.kind === 'approach_a_visible_transfer_alignment');
}


type RelayField = {
  floor: number[]; water: number[]; waterInks: Record<number,number>; plate: number|null; gates: RelayModel['gates']; arms: number[][]; goals: number[];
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

function relayReflectors(scene:Scene){
  return [...scene.tiles].flatMap(([cell,tile])=>tile.mirror?[{cell:encode(cell),arms:tile.mirror.map(toAxis)}]:[])
    .sort((a,b)=>a.arms[0]!-b.arms[0]!||a.arms[1]!-b.arms[1]!||a.cell-b.cell);
}

function rememberReflectorMasks(scene:Scene,h:History){
  const masks=h.reflectorMasks??=[];
  for(const [cell,tile] of scene.tiles){
    if(!tile.mirror||tile.preview||scene.plates.includes(cell))continue;
    const mask={arms:tile.mirror,opaque:tile.pixels.map(ink=>ink===h.shape!.floor?null:ink)};
    if(!masks.some(previous=>previous.arms[0]!.join()===mask.arms[0]!.join()
      &&previous.arms[1]!.join()===mask.arms[1]!.join()))masks.push(mask);
  }
}

function pixelTransportConfirmed(step:Step,before:Scene,after:Scene,pitch:number){
  const trial=step.pixelTrial!;
  const from=before.tiles.get(trial.source), left=after.tiles.get(trial.source);
  const at=before.tiles.get(trial.landing), landed=after.tiles.get(trial.landing);
  if(!from||!left||!at||!landed||tileKey(at)===tileKey(landed))return false;
  if(step.reflectorMove)return Boolean(from.mirror&&landed.mirror&&!left.mirror);
  if(!alternatingSurface(landed.pixels,pitch))return false;
  if(trial.kind==='surface')return alternatingSurface(from.pixels,pitch)&&!alternatingSurface(left.pixels,pitch)
    &&tileKey(from)===tileKey(landed)&&after.active.cell===step.to;
  return from.object&&!left.object&&!left.mirror&&after.actors.every(actor=>
    before.actors.some(previous=>previous.ink===actor.ink&&previous.cell===actor.cell));
}

function supportPhase(scene:Scene,h:History){
  return JSON.stringify([
    scene.plates.map(cell=>[cell,pressureHeld(scene,cell)]),
    [...scene.tiles].flatMap(([cell,tile])=>tile.gate?[[cell,tile.gate.open]]:[]),
    Object.keys(h.hydraulic?.bindings??{}).map(id=>{
      const cell=decodeCell(Number(id));
      return [cell,tileKey(scene.tiles.get(cell))];
    }),
    Object.entries(h.pixelPlatforms??{}).map(([cell,cue])=>[cell,
      platformGlyph(scene.tiles.get(cell),h.shape!.pitch,cue.medium,cue.accent,cue.frame)?.active
        ??(scene.actors.some(actor=>actor.cell===cell)?'covered':'unobserved')]),

  ]);
}

function refreshPixelSupports(scene:Scene,h:History,observation:NativeObservation){
  if(!h.pixelRelays)return;
  const phase=supportPhase(scene,h);
  for(const [cell,proof] of Object.entries(h.pixelRelays)){
    const current=pixelSupportAt(scene,h,cell,proof,phase,observation);
    h.pixelRelays[cell]=current;
    if(usableSupport(current))h.supports[cell]=current.glyph;
    else if(h.supports[cell]===current.glyph)delete h.supports[cell];
  }
}

function pixelSupportAt(scene:Scene,h:History,cell:Cell,proof:SupportProof,phase:string,observation:NativeObservation){
  const tile=scene.tiles.get(cell);
  if(tile?.supportUnderReflector===proof.glyph)
    return revalidateSupport(proof,proof.glyph,false,phase,observation.observation_ref);
  if(tile?.uniform&&tile.pixels[0]===h.pixelTerrain?.[cell]&&tile.pixels[0]!==h.projectionInk)
    return revalidateSupport(proof,tileKey(tile),false,phase,observation.observation_ref);
  const covered=!tile||scene.actors.some(actor=>actor.cell===cell)||tile.preview||tile.object||!!tile.mirror;
  return revalidateSupport(proof,tileKey(tile),covered,phase,observation.observation_ref);
}

function bindPixelSupport(scene:Scene,h:History,observation:NativeObservation,site:Cell){
  const glyph=tileKey(scene.tiles.get(site));
  (h.pixelRelays??={})[site]={glyph,evidence:observation.observation_ref,checked:observation.observation_ref,
    presence:'visible',phase:supportPhase(scene,h)};
  h.supports[site]=glyph;
}

function pixelPlatformCues(scene:Scene,h:History,terrain:Readonly<Record<Cell,number>>,goals:ReadonlySet<Cell>){
  const shape=h.shape!, center=Math.floor(shape.pitch**2/2);
  const media=new Set(Object.entries(terrain).flatMap(([cell,ink])=>
    !goals.has(cell)&&ink!==shape.floor&&ink!==shape.backing?[ink]:[]));
  for(const [cell,tile] of scene.tiles){
    if(goals.has(cell)||tile.uniform||tile.gate||scene.plates.includes(cell)
      ||scene.actors.some(actor=>actor.cell===cell))continue;
    const matches=[...media].flatMap(ink=>{
      const accent=tile.pixels[center]!, glyph=platformGlyph(tile,shape.pitch,ink,accent);
      return glyph&&!glyph.active?[{medium:ink,accent,frame:glyph.frame}]:[];
    });
    if(matches.length===1)(h.pixelPlatforms??={})[cell]=matches[0]!;
  }
  return Object.entries(h.pixelPlatforms??{}).flatMap(([cell,cue])=>{
    const glyph=platformGlyph(scene.tiles.get(cell),shape.pitch,cue.medium,cue.accent,cue.frame);
    if(glyph?.frame===cue.frame)return [{cell,...cue,active:glyph.active}];
    return scene.actors.some(actor=>actor.cell===cell)?[{cell,...cue,active:true}]:[];
  });
}

type PixelPlatform = ReturnType<typeof pixelPlatformCues>[number];
function observeCrossingRadius(rows:NativeRows,scene:Scene,h:History,o:NativeObservation){
  const shape=h.shape!, aura=selectedAura(rows,shape,scene.active);
  if(!aura||!aura.pixels.size)return;
  const [x,y]=point(scene.active.cell);
  const origin=[shape.phase[0]+x*shape.pitch+(shape.pitch-1)/2,shape.phase[1]+y*shape.pitch+(shape.pitch-1)/2];
  const radius=Math.floor(Math.max(...[...aura.pixels].map(pixel=>{
    const [px,py]=point(pixel);
    return Math.max(Math.abs(px-origin[0]!),Math.abs(py-origin[1]!));
  }))/shape.pitch);
  const memory=h.crossingRadii??={};
  if(radius>(memory[scene.active.ink]?.radius??0))memory[scene.active.ink]={radius,evidence:o.observation_ref};
}

function movesObservedHolder(scene:Scene,h:History,step:Step|undefined){
  if(!step?.gateHold||!step.to||!step.roster||step.actor!==scene.active.ink)return false;
  const radius=h.crossingRadii?.[step.actor]?.radius;
  if(radius===undefined)return false;
  const [x,y]=point(step.from),[u,v]=point(step.to);
  if(Math.abs(x-u)+Math.abs(y-v)!==1)return false;
  return step.roster.some(holder=>{
    if(holder.ink===step.actor||!scene.plates.includes(holder.cell))return false;
    const [px,py]=point(holder.cell);
    if(Math.max(Math.abs(px-x),Math.abs(py-y))>radius)return false;
    const to=next(holder.cell,[u-x,v-y]), tile=scene.tiles.get(to);
    return tile?.gate?.open!==false&&!portable(tile)
      &&(!!tile?.passable||scene.goals.includes(to)||supported(scene,h,to));
  });
}

function crossingMatches(scene:Scene,h:History,expected:CrossingPrediction):boolean|null{
  if(!expected.actors.every(({ink,cell})=>scene.actors.some(actor=>actor.ink===ink&&actor.cell===cell)))return false;
  const footing=(cell:Cell)=>alternatingSurface(scene.tiles.get(cell)?.pixels??[],h.shape!.pitch);
  if(expected.loads.some(cell=>!portable(scene.tiles.get(cell)))
    ||expected.reflectors.some(cell=>!scene.tiles.get(cell)?.mirror)
    ||expected.removed.some(footing))return false;
  const occupied=(cell:Cell)=>scene.actors.some(actor=>actor.cell===cell)||portable(scene.tiles.get(cell));
  let masked=false;
  for(const cell of expected.placed){
    if(footing(cell))continue;
    if(!occupied(cell))return false;
    masked=true;
  }
  for(const {cell,open} of expected.gates){
    const gate=scene.tiles.get(cell)?.gate;
    if(gate){if(gate.open!==open)return false;continue;}
    if(!open||!occupied(cell))return false;
    masked=true;
  }
  for(const cue of expected.platforms){
    const glyph=platformGlyph(scene.tiles.get(cue.cell),h.shape!.pitch,cue.medium,cue.accent,cue.frame);
    if(glyph?.frame===cue.frame){if(glyph.active!==cue.active)return false;continue;}
    if(!cue.active||!occupied(cue.cell))return false;
    masked=true;
  }
  return masked?null:true;
}

function recordCrossingControl(h:History,control:Cell,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation){
  if(pressureHeld(before,control)===pressureHeld(after,control))return;
  const accent=h.switches[control]??before.tiles.get(control)?.plateAccent;
  if(accent===undefined||accent===null)return;
  const outputs=[...after.tiles].flatMap(([cell,tile])=>{
    const prior=before.tiles.get(cell);
    if(cell===control||tile.gate?.accent!==accent)return [];
    if(prior?.gate?.open===tile.gate.open||!prior?.gate&&!portable(prior))return [];
    return [{cell,open:tile.gate.open,tile}];
  });
  if(outputs.length!==1)return;
  const {cell,open,tile}=outputs[0]!;
  const axis=pistonAxis(tile.pixels,h.shape!.pitch,accent);
  (h.revisionGateLaws??={})[cell]={control,closedWhenPressed:open!==pressureHeld(after,control),
    evidence:[b.observation_ref,a.observation_ref],...(axis!==undefined?{axis}:{})};
  if(h.transfer)h.transfer.gateReaction=a.observation_ref;
  for(const [site,surface] of after.tiles){
    if(h.pixelTerrain?.[site]===undefined||h.pixelTerrain[site]===h.shape!.floor
      ||!alternatingSurface(surface.pixels,h.shape!.pitch)
      ||alternatingSurface(before.tiles.get(site)?.pixels??[],h.shape!.pitch))continue;
    const deltas=[...after.tiles].filter(([other,t])=>other!==site&&t.object&&!before.tiles.get(other)?.object);
    if(deltas.length)continue;
    bindPixelSupport(after,h,a,site);
  }
}

async function planConditionalPixelCrossing(scene:Scene,h:History,o:NativeObservation,goals:ReadonlySet<Cell>,
    platforms:readonly PixelPlatform[],floor:ReadonlySet<number>,medium:ReadonlySet<number>,cargo:number[],
    surfaces:readonly Cell[],execution?:NativeExecution):Promise<Offer|undefined>{
  if(h.directions.length!==4||goals.size!==scene.actors.length||scene.actors.length!==2||platforms.length>1)return;
  const poseId=o.frame_hash;
  const knownRoles=scene.actors.map(a=>h.roles[a.ink]);
  const fields=scene.actors.map(a=>h.crossingRadii?.[a.ink]?.radius??h.roles[a.ink]?.parallel?.radius);
  const mirrors=relayReflectors(scene);
  const gates:RelayModel['gates']=[];
  const pistons:Record<number,number>={};
  const underDevices=new Set<number>();
  for(const [cell,tile] of scene.tiles){
    if(!tile.gate)continue;
    const law=h.revisionGateLaws?.[cell];
    const candidates=scene.plates.filter(site=>site!==cell&&(h.switches[site]??scene.tiles.get(site)?.plateAccent)===tile.gate!.accent);
    const control=law?.control??(candidates.length===1?candidates[0]:undefined);
    if(!control)return;
    const index=encode(cell), condition=law?.closedWhenPressed??(tile.gate.open!==pressureHeld(scene,control));
    gates.push({cell:index,control:encode(control),closedWhenPressed:condition});
    underDevices.add(encode(control));
    underDevices.add(index);
    const axis=law?.axis??pistonAxis(tile.pixels,h.shape!.pitch,tile.gate.accent);
    if(axis!==undefined)pistons[index]=axis;
  }
  for(const [cell,law] of Object.entries(h.revisionGateLaws??{})){
    const site=encode(cell), tile=scene.tiles.get(cell);
    if(gates.some(gate=>gate.cell===site)||!tile||!scene.plates.includes(law.control)
      ||!scene.actors.some(actor=>actor.cell===cell)&&!portable(tile))continue;
    gates.push({cell:site,control:encode(law.control),closedWhenPressed:law.closedWhenPressed});
    underDevices.add(site);
    underDevices.add(encode(law.control));
    if(law.axis!==undefined)pistons[site]=law.axis;
  }
  const [platform]=platforms;
  const visibleControls=scene.plates.filter(cell=>!scene.tiles.get(cell)?.gate);
  const unknownControl=!platform&&!gates.length&&mirrors.length===1&&visibleControls.length===1
    &&Object.values(h.pixelRelays??{}).some(usableSupport)?visibleControls[0]:undefined;
  if(!platform&&!gates.length&&!unknownControl)return;
  const platformSite=platform&&encode(platform.cell);
  const controls=platform?[...new Set([
    ...scene.plates.filter(cell=>h.switches[cell]===platform.accent),
    ...(h.platformControls?.[platform.cell]?[h.platformControls[platform.cell]!.site]:[]),
    ...[...goals].filter(cell=>distance(cell,platform.cell)===1),
  ])]:[undefined];
  const supportSites=[...new Set([...surfaces,...Object.entries(h.pixelRelays??{}).filter(([,proof])=>usableSupport(proof)).map(([cell])=>cell)])];
  if(!mirrors.length&&!supportSites.length)return;
  const supports=supportSites.map(encode).sort((a,b)=>a-b);
  const water=new Set([...medium,...supports.filter(site=>h.pixelTerrain?.[decodeCell(site)]!==h.shape!.floor)]);
  if(platformSite!==undefined)water.add(platformSite);
  const ground=new Set([...floor].filter(site=>!water.has(site)));
  for(const site of [...underDevices,...scene.plates.map(encode),...[...goals].map(encode)])ground.add(site);
  const pose:RelayState={actors:scene.actors.map(actor=>encode(actor.cell)),
    loads:cargo.filter(site=>!supports.includes(site)).sort((a,b)=>a-b),reflectors:mirrors.map(m=>m.cell),supports};
  if(pose.actors.some(site=>!ground.has(site)&&!supports.includes(site)&&site!==platformSite))return;
  const unclassified=o.available_action_refs.filter(ref=>ref!=='ACTION6'&&!h.directions.some(dir=>dir.action===ref));
  const trigger=mirrors.length?(h.trigger??(unclassified.length===1?unclassified[0]! : '')):'';
  const methods=knownRoles.map((role,index)=>{
    const measured={push:role?.verifiedPush?role.capacity:0,pull:!!role?.pull,exchange:role?.exchange};
    if(role?.verifiedPush||role?.pull||role?.exchange||fields[index]!==undefined)return [measured];
    const denied=h.crossingDenied?.[scene.actors[index]!.ink];
    return [measured,...(denied?.push?[]:[{...measured,push:1}]),...(denied?.pull?[]:[{...measured,pull:true}]),
      {...measured,exchange:{actor:'hypothesis',...(denied?.exchangeCargo?{}:{cargo:'hypothesis'}),bent:'hypothesis'}}];
  });
  const scope=JSON.stringify([poseId,pose,methods,controls,fields,gates,[...ground],[...water]]);
  if(h.crossingSearches?.includes(scope))return;
  const choices=methods[0]!.flatMap(first=>methods[1]!.map(second=>[first,second]))
    .sort((x,y)=>x.filter(role=>role.push||role.pull||role.exchange).length-y.filter(role=>role.push||role.pull||role.exchange).length);
  for(const contact of controls)for(const pair of choices){
    const abilities=pair.map(role=>[role.push,role.pull,!!role.exchange?.actor,!!role.exchange?.cargo,!!role.exchange?.bent]);
    const modelId=JSON.stringify([scene.actors.map(actor=>actor.ink),abilities,fields,gates,contact]);
    const active=scene.actors.indexOf(scene.active);
    const failedAtOrigin=o.available_action_refs.filter(ref=>h.rejectedLossChoices?.includes(materialChoice(o,command(ref))))
      .map(ref=>relayTransitionKey(pose,active,ref));
    const model:RelayModel={floor:ground,water,gates,plate:null,goals:[...goals].map(encode),
      controls:scene.actors.map(actor=>observedDirections(h,actor.ink).map(dir=>({action:dir.action,axis:toAxis(dir.axis)}))),
      capacity:pair.map(role=>role.push),pull:pair.map(role=>role.pull),exchanges:pair.map(role=>role.exchange),
      parallel:fields,mobileSupports:fields,arms:mirrors.map(m=>m.arms),trigger,activeActor:active,
      nearestReflection:true,observedPistons:pistons,allowIntermediatePeerPush:true,trialSupport:true,jointActorsRequireSupport:true,
      observedLoadSupport:true,withdrawsEquipment:true,
      refuted:new Set([...(h.crossingRefutations?.[modelId]??[]),...(h.crossingTried?.[modelId]??[]),...failedAtOrigin]),
      ...(unknownControl?{plate:encode(unknownControl),finishAtPlate:true}:{}),
      ...(platform&&contact?{platforms:[{cell:encode(platform.cell),control:encode(contact),
        activeWhenPressed:platform.active===relayControlOccupied(pose,encode(contact))}]}:{})};
    const plan=await findRelayPlan(model,pose,{maxNodes:1500,singleStep:true,
      yieldControl:()=>execution?.yieldControl()??Promise.resolve(),signal:execution?.signal});
    const first=plan?.[0];
    if(!first)continue;
    const actor=scene.actors[first.actor]!, after=first.after;
    const roleEvidence=knownRoles.flatMap((role,index)=>[role?.verifiedPush,role?.pull,role?.exchange?.actor,role?.exchange?.cargo,
      role?.exchange?.bent,...Object.values(h.crossingDenied?.[scene.actors[index]!.ink]??{})])
      .filter((ref):ref is string=>ref!==undefined);
    const gateEvidence=gates.flatMap(gate=>h.revisionGateLaws?.[decodeCell(gate.cell)]?.evidence??[]);
    const evidence=[...new Set([o.observation_ref,...Object.values(h.pixelRelays??{}).filter(usableSupport).map(proof=>proof.evidence),
      ...Object.values(h.crossingRadii??{}).map(field=>field.evidence),...roleEvidence,...gateEvidence])];
    if(actor.ink!==scene.active.ink){
      if(!o.available_action_refs.includes('ACTION6'))continue;
      return {ink:scene.active.ink,kind:'conditional_crossing_select_actor',score:193,steps:[actorSwitch(scene,h,actor)],evidence};
    }
    const crossing:CrossingPrediction={model:modelId,transition:relayTransitionKey(pose,first.actor,first.action),
      ...(unknownControl?{controlProbe:unknownControl}:{}),
      phase:supportPhase(scene,h),actors:scene.actors.map((body,i)=>({ink:body.ink,cell:decodeCell(after.actors[i]!)})),
      loads:after.loads.map(decodeCell),reflectors:after.reflectors.filter(site=>site>=0).map(decodeCell),
      placed:after.supports.filter(site=>!pose.supports.includes(site)).map(decodeCell),
      removed:pose.supports.filter(site=>!after.supports.includes(site)).map(decodeCell),
      gates:gates.map(g=>({cell:decodeCell(g.cell),open:!relayGateClosed(g,after,null)})),
      platforms:platform&&model.platforms?.length?[{...platform,active:relayPlatformAvailable(model.platforms[0]!,after)}]:[]};
    return {ink:actor.ink,kind:unknownControl?'conditional_crossing_test_control':'conditional_crossing_verify_transition',score:193,
      steps:[{action:command(first.action),from:actor.cell,actor:actor.ink,crossing}],evidence};
  }
  h.crossingSearches=[...(h.crossingSearches??[]).slice(-63),scope];
}

async function pixelTransportOffer(scene:Scene,h:History,o:NativeObservation,rows:NativeRows,execution:NativeExecution|undefined,remaining:number):Promise<Offer|undefined>{
  if(remaining<1)return;
  const controlled=new Set([...scene.plates,...[...scene.tiles].flatMap(([cell,tile])=>tile.gate?[cell]:[])]);
  const shape=h.shape!;
  const optics=relayReflectors(scene);
  const loads=loadCells(scene);
  const surfaces=[...scene.tiles].filter(([cell,tile])=>!scene.actors.some(actor=>actor.cell===cell)
    &&!tile.preview&&alternatingSurface(tile.pixels,shape.pitch)).map(([cell])=>cell);
  if(!(optics.length===1&&loads.length) && !surfaces.length && !h.pixelRelays) return;
  const terrain=h.pixelTerrain??={};
  const solid=new Map<number,Cell[]>();
  for(const [cell,tile] of scene.tiles){
    if(!tile.uniform||tile.preview)continue;
    if(tile.pixels[0]===shape.backing)continue;
    const pigment=tile.pixels[0]!;
    if(pigment===shape.floor || terrain[cell]===undefined)terrain[cell]=pigment;
    if(pigment!==shape.floor)solid.set(pigment,[...(solid.get(pigment)??[]),cell]);
  }
  const goalGroups=[...solid.values()].filter(sites=>sites.length===scene.actors.length
    &&sites.every(site=>cardinal.some(axis=>scene.tiles.get(next(site,axis))?.passable)));
  const actorCount=scene.actors.length;
  const remembered=h.goals.length?h.goals:scene.goals;
  const refinements=goalGroups.filter(group=>remembered.every(cell=>group.includes(cell)));
  const inferredGoals=remembered.length!==actorCount&&refinements.length===1?refinements[0]:remembered;
  if(inferredGoals&&inferredGoals.length===actorCount&&remembered.length<actorCount){
    // Retain the same candidate destinations while bodies partly occlude them.
    h.goals=inferredGoals;
    h.destinationGroups=[inferredGoals];
  }
  const goals=new Set(inferredGoals??[]);
  const platforms=optics.length||h.pixelPlatforms?pixelPlatformCues(scene,h,terrain,goals):[];
  const compoundGoals=new Set<Cell>();
  if(platforms.length===1&&goals.size>0){
    const [platform]=platforms, center=Math.floor(shape.pitch**2/2);
    const goalInks=[...new Set([...goals].flatMap(cell=>{
      const tile=scene.tiles.get(cell), ink=tile?.pixels[0];
      return ink!==undefined&&ink!==shape.floor&&ink!==shape.backing
        &&tile?.pixels.every((pigment,index)=>index===center||pigment===ink)?[ink]:[];
    }))];
    const goalInk=goalInks.length===1?goalInks[0]:undefined;
    const adjacent=cardinal.map(axis=>next(platform!.cell,axis)).filter(cell=>{
      const tile=scene.tiles.get(cell);
      return goalInk!==undefined&&goalInk!==platform!.accent&&tile?.pixels[center]===platform!.accent
        &&tile.pixels.every((ink,index)=>index===center||ink===goalInk);
    });
    if(adjacent.length===1){
      const goal=adjacent[0]!;
      (h.platformControls??={})[platform!.cell]={site:goal,imprint:tileKey(scene.tiles.get(goal))};
      if(goals.size===actorCount-1){
        goals.add(goal);
        h.goals=[...goals];
        h.destinationGroups=[[...goals]];
      }
    }
    const control=h.platformControls?.[platform!.cell];
    if(control&&tileKey(scene.tiles.get(control.site))===control.imprint)compoundGoals.add(control.site);
  }
  const conditional=controlled.size>0||platforms.length>0;
  if(conditional&&optics.length){
    h.crossingContext=true;
    rememberReflectorMasks(scene,h);
  }
  const inPhase=new Set(platforms.map(platform=>platform.cell));
  const actors=scene.actors.map(actor=>encode(actor.cell));
  const bodySites=new Set(scene.actors.map(actor=>actor.cell));
  const floor=new Set<number>(), medium=new Set<number>(), transparent=new Set<number>();
  const projections=new Set<Cell>();
  for(const [cell,tile] of scene.tiles){
    const id=encode(cell);
    const substrate=terrain[cell];
    const concealedMedium=conditional&&substrate!==undefined&&substrate!==shape.floor&&!goals.has(cell)
      &&!supported(scene,h,cell)&&!inPhase.has(cell);
    if(concealedMedium&&tile.object&&optics.length){
      projections.add(cell);
      medium.add(id);
      transparent.add(id);
      continue;
    }
    const covered=bodySites.has(cell)||tile.object||Boolean(tile.mirror);
    if(controlled.has(cell)||inPhase.has(cell))continue;
    if(covered||goals.has(cell)||tile.passable&&!tile.preview||terrain[cell]===shape.floor||supported(scene,h,cell))floor.add(id);
    if(!goals.has(cell)&&!supported(scene,h,cell)&&!covered
      &&(terrain[cell]!==undefined&&terrain[cell]!==shape.floor||tile.preview&&terrain[cell]===undefined))medium.add(id);
    if(floor.has(id)||medium.has(id)||surfaces.includes(cell))transparent.add(id);
  }
  const supportSites=Object.entries(h.pixelRelays??{}).filter(([,proof])=>usableSupport(proof));
  if(conditional&&(h.crossingContext||h.pixelPlatforms||h.heldFieldCrossing)&&(!platforms.length||supportSites.length)){
    observeCrossingRadius(rows,scene,h,o);
    const cargo=loads.filter(cell=>!inPhase.has(cell)&&!projections.has(cell)&&!compoundGoals.has(cell)).map(encode);
    const crossing=await planConditionalPixelCrossing(scene,h,o,goals,platforms,floor,medium,cargo,surfaces,execution);
    if(crossing)return crossing;
  }
  if(!conditional&&supportSites.length&&inferredGoals?.length===scene.actors.length){
    const last=arrangeActors({...scene,goals:inferredGoals,destinationGroups:[inferredGoals]},h);
    if(last) return {...last,kind:'pixel_support_compose_traversal',evidence:supportSites.map(([,proof])=>proof.evidence)};
  }
  const makeTrial=(kind:PixelTrial['kind'],source:Cell,landing:Cell,action:string,mirror?:Cell):PixelTrial=>{
    const sourceGlyph=tileKey(scene.tiles.get(source)),landingGlyph=tileKey(scene.tiles.get(landing));
    const optic=mirror===undefined?undefined:{cell:mirror,glyph:tileKey(scene.tiles.get(mirror))};
    const scope=JSON.stringify([kind,source,sourceGlyph,landing,landingGlyph,action,optic,
      scene.active.ink,scene.actors.map(actor=>actor.cell)]);
    return {kind,source,landing,sourceGlyph,landingGlyph,key:scope,...(optic?{optic}:{})};
  };
  const offer=(step:Step,kind:string,target?:Cell):Offer=>({kind,ink:scene.active.ink,steps:[step],score:190,
    ...(target===undefined?{}:{target}),evidence:[o.observation_ref]});
  if(surfaces.length && !supportSites.length){
    const aura=selectedAura(rows,shape,scene.active);
    const actorOrder=aura?[scene.active]:scene.actors;
    for(const actor of actorOrder)for(const source of surfaces){
      if(distance(actor.cell,source)>4)continue;
      for(const dir of observedDirections(h,actor.ink)){
        const landing=next(source,dir.axis), to=next(actor.cell,dir.axis);
        if(!medium.has(encode(landing))||!floor.has(encode(to))||bodySites.has(to)
          ||scene.tiles.get(to)?.object||scene.tiles.get(to)?.mirror
          ||!cardinal.some(axis=>goals.has(next(landing,axis))||floor.has(encode(next(landing,axis)))))continue;
        const trial=makeTrial('surface',source,landing,dir.action);
        if(h.pixelTrials?.includes(trial.key))continue;
        if(aura&&actor.ink===scene.active.ink){
          return offer({action:command(dir.action),actor:actor.ink,from:actor.cell,to,tile:tileKey(scene.tiles.get(to)),
            pixelTrial:trial},'pixel_support_test_remote_motion',landing);
        }
        if(actor.ink!==scene.active.ink && !h.selections[actor.ink] && o.available_action_refs.includes('ACTION6'))
          return offer(actorSwitch(scene,h,actor),'pixel_support_inspect_actuator',source);
      }
    }
  }
  const cargo=loads.filter(cell=>!inPhase.has(cell)&&!projections.has(cell)&&!compoundGoals.has(cell)).map(encode);
  if(optics.length!==1||!cargo.length||!medium.size||supportSites.length||h.directions.length<4)return;
  const optic=optics[0]!;
  const remainingInputs=o.available_action_refs.filter(ref=>ref!=='ACTION6'&&!h.directions.some(dir=>dir.action===ref));
  const trigger=h.trigger??(remainingInputs.length===1?remainingInputs[0]:undefined);
  if(!trigger || !o.available_action_refs.includes(trigger))return;
  const ray=(origin:number,load:number[],bodies:number[])=>uniqueCargoRay(origin,optic.arms,transparent,load,bodies,medium);
  const direct=ray(optic.cell,cargo,actors);
  const mirror=decodeCell(optic.cell);
  if(direct){
    const source=decodeCell(direct.source),landing=decodeCell(direct.landing),trial=makeTrial('cargo',source,landing,trigger,mirror);
    if(!h.pixelTrials?.includes(trial.key))return offer({action:command(trigger),actor:scene.active.ink,from:scene.active.cell,
      pixelTrial:trial},'pixel_ray_test_cargo_transformation',landing);
  }
  // A single controlled contact is admissible when translating the visible
  // reflector would make a specific payload rather than a body receivable.
  if(!direct)for(const actor of scene.actors)for(const dir of observedDirections(h,actor.ink)){
    const shifted=next(mirror,dir.axis),stance=next(mirror,[-dir.axis[0],-dir.axis[1]]);
    if(!floor.has(encode(shifted))||scene.tiles.get(shifted)?.object||scene.tiles.get(shifted)?.mirror||bodySites.has(shifted))continue;
    const predicted=actors.map((pos,index)=>index===scene.actors.indexOf(actor)?optic.cell:pos);
    const ready=ray(encode(shifted),cargo,predicted);
    if(!ready)continue;
    const route=walks(scene,h,actor).get(stance);
    if(!route||route.route.length+1>remaining)continue;
    const trial=makeTrial('cargo',mirror,shifted,dir.action,mirror);
    if(h.pixelTrials?.includes(trial.key))continue;
    if(actor.ink!==scene.active.ink && !o.available_action_refs.includes('ACTION6'))continue;
    const step=actor.ink!==scene.active.ink ? actorSwitch(scene,h,actor) : route.route[0]
      ??{action:command(dir.action),actor:actor.ink,from:actor.cell,to:mirror,contact:mirror,
        reflectorMove:{from:mirror,to:shifted},pixelTrial:trial};
    return offer(step,'pixel_ray_prepare_reflector_alignment',decodeCell(ready.landing));
  }
  const model:RelayModel={floor,water:medium,gates:[],plate:null,goals:[],arms:[optic.arms],
    controls:scene.actors.map(actor=>observedDirections(h,actor.ink).map(dir=>({action:dir.action,axis:toAxis(dir.axis)}))),
    capacity:scene.actors.map(actor=>h.roles[actor.ink]?.verifiedPush?h.roles[actor.ink]!.capacity:0),
    pull:scene.actors.map(actor=>Boolean(h.roles[actor.ink]?.pull)),trigger:'',
    activeActor:scene.actors.indexOf(scene.active)};
  const start:RelayState={actors,loads:cargo.sort((a,b)=>a-b),reflectors:[optic.cell],supports:[]};
  const candidates=[{id:'observed',model}];
  const novelty=JSON.stringify([o.frame_hash,scene.active.ink,model.pull,model.capacity]);
  const revisits=h.opticalRevisits??={};
  const prior=revisits[novelty];
  const attempts=prior?.reference===o.observation_ref?prior.count:(prior?.count??0)+1;
  revisits[novelty]={count:attempts,reference:o.observation_ref};
  if(conditional&&attempts>=2&&!model.pull?.some(Boolean))for(const [index,actor] of scene.actors.entries()){
    const role=h.roles[actor.ink];
    if(role?.pull||role?.verifiedPush||role?.exchange||h.crossingDenied?.[actor.ink]?.pull)continue;
    candidates.push({id:'withdrawal:'+actor.ink,model:{...model,pull:actors.map((_,i)=>i===index||model.pull?.[i]===true)}});
  }
  for(const candidate of candidates){
    const refuted=new Set([...(h.crossingRefutations?.[candidate.id]??[]),...(h.crossingTried?.[candidate.id]??[])]);
    const plan=await findRelayPlan({...candidate.model,refuted},start,{
      maxNodes:1400,yieldControl:() => execution?.yieldControl() ?? Promise.resolve(),signal:execution?.signal,singleStep:true,
      objective:{accept:pose=>!!ray(pose.reflectors[0]!,pose.loads,pose.actors),rank:()=>0}});
    const first=plan?.[0];
    if(!first)continue;
    const actor=scene.actors[first.actor]!, to=decodeCell(first.after.actors[first.actor]!);
    if(actor.ink!==scene.active.ink){
      if(!o.available_action_refs.includes('ACTION6'))continue;
      return offer(actorSwitch(scene,h,actor),'pixel_ray_prepare_cargo_alignment');
    }
    const crossing:CrossingPrediction|undefined=candidate.id==='observed'?undefined:{
      model:candidate.id,phase:supportPhase(scene,h),transition:relayTransitionKey(start,first.actor,first.action),
      actors:scene.actors.map((body,index)=>({ink:body.ink,cell:decodeCell(first.after.actors[index]!)})),
      loads:first.after.loads.map(decodeCell),reflectors:first.after.reflectors.map(decodeCell),
      placed:[],removed:[],gates:[],platforms:[]};
    return offer({action:command(first.action),actor:actor.ink,from:actor.cell,to,tile:tileKey(scene.tiles.get(to)),
      ...(crossing?{crossing}:{})},'pixel_ray_prepare_cargo_alignment');
  }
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

type PlatformBinding = {frame:number;accent:number;active:boolean};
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

/** A newly visible footing can open a route to the next preparation as
 * well as a route directly to a goal. Keep the witnessed local effect. */
function supportConversionReturn(h:History,before:Scene,after:Scene,command:NativeCommand,b:NativeObservation,a:NativeObservation) {
  if(!h.shape||before.actors.length<2||b.level_epoch!==a.level_epoch||b.levels_completed!==a.levels_completed
    ||a.state!=='NOT_FINISHED'||after.active.ink!==before.active.ink)return;
  const actor=before.active;
  const direction=observedDirections(h,actor.ink).find(move=>move.action===command.action_ref);
  if(!direction)return;
  const cargo=next(actor.cell,direction.axis), landing=next(cargo,direction.axis);
  const load=before.tiles.get(cargo), base=before.tiles.get(landing), surface=after.tiles.get(landing);
  if(after.active.cell!==cargo||!portable(load)||!base?.uniform||base.passable||background(base,h.shape)
    ||!surface||!alternatingBody(surface)||after.actors.some(part=>part.cell===landing))return;
  if(JSON.stringify(loadCells(before).filter(cell=>cell!==cargo))!==JSON.stringify(loadCells(after))
    ||before.actors.some(part=>part.ink!==actor.ink&&!after.actors.some(real=>real.ink===part.ink&&real.cell===part.cell)))return;
  return {site:landing,cargo,proof:{actor:actor.ink,medium:base.pixels[0]!,material:cargoLoadContext(h,b,load!),
    glyph:tileKey(surface),evidence:[b.observation_ref,a.observation_ref] as [string,string],epoch:a.level_epoch}};
}

function prepareRepeatedSupport(scene:Scene,h:History,o:NativeObservation,remaining:number):Offer|undefined{
  const witness=h.supportConversion;
  if(!witness||witness.epoch!==o.level_epoch||remaining<1||scene.provisionalGoals||!scene.goals.length)return;
  const actor=scene.actors.find(part=>part.ink===witness.actor);
  if(!actor)return;
  const paths=walks(scene,h,actor);
  const goals=new Set(scene.goals);
  const choices:{route:Step[];cargo:Cell;landing:Cell;attempt:string;test:Step;score:number}[]=[];
  for(const path of paths.values())for(const motor of observedDirections(h,actor.ink)){
    const cargo=next(path.cell,motor.axis),landing=next(cargo,motor.axis);
    const body=scene.tiles.get(cargo),medium=scene.tiles.get(landing);
    if(!portable(body)||cargoLoadContext(h,o,body!)!==witness.material||!medium?.uniform
      ||medium.pixels[0]!==witness.medium||medium.passable||paths.has(landing)
      ||scene.actors.some(part=>part.cell===cargo||part.cell===landing))continue;
    const attempt=JSON.stringify([actor.ink,path.cell,cargo,landing,tileKey(body),tileKey(medium)]);
    if(h.supportConversionTrials?.includes(attempt))continue;
    // Look for a new dry landing or a further manipulable body. This does
    // not make a predicted support traversable before its physical return.
    const beyond=cardinal.map(axis=>next(landing,axis)).filter(cell=>cell!==cargo&&!paths.has(cell)
      &&(goals.has(cell)||scene.tiles.get(cell)?.passable||portable(scene.tiles.get(cell))));
    if(!beyond.length)continue;
    const score=path.route.length+Math.min(...beyond.flatMap(cell=>scene.goals.map(goal=>distance(cell,goal))))/4;
    choices.push({route:path.route,cargo,landing,attempt,score,
      test:{actor:actor.ink,from:path.cell,to:cargo,action:command(motor.action),tile:tileKey(body)}});
  }
  choices.sort((a,b)=>a.score-b.score);
  const chosen=choices[0];
  if(!chosen||actor.ink!==scene.active.ink&&!o.available_action_refs.includes('ACTION6'))return;
  const step=actor.ink!==scene.active.ink?actorSwitch(scene,h,actor):chosen.route[0]??{
    ...chosen.test,supportConversion:{cargo:chosen.cargo,landing:chosen.landing,attempt:chosen.attempt}};
  return {ink:actor.ink,steps:[step],kind:'prepare_next_access_by_measured_material_conversion',score:920,target:chosen.landing,
    evidence:[...witness.evidence,o.observation_ref]};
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

/** A material conversion and the disappearance of its display are different
 * events. A rectangular mark is not exempt merely because it vanishes: bind it
 * to the same visible preview pigment and reflected locus, require its exact
 * substrate to return, and preserve every acquired body and independent actor.
 * This does not acquire a trigger or a transferable piston law. */
function observedLinkedMaterialConversion(h:History,step:Step,before:Scene,after:Scene,
  b:NativeObservation,a:NativeObservation) {
  const source=step.clearLinkedObstruction,control=step.from,law=source&&h.arrivalGateLaws?.laws[source];
  const body=source&&acquiredMaterialBody(h,before.tiles.get(source),b);
  if(!source||!body||!h.transfer?.support||!law||!law.evidence.length||h.arrivalGateLaws?.refuted[source]
    ||law.control!==control||law.closedWhenPressed||a.state!=='NOT_FINISHED'||b.level_epoch!==a.level_epoch
    ||after.active.ink!==step.actor||after.active.cell!==step.to
    ||!pressureHeld(before,control)||pressureHeld(after,control)
    ||before.plates.some(cell=>cell!==control&&pressureHeld(before,cell)!==pressureHeld(after,cell))
    ||before.actors.length!==after.actors.length||before.actors.some(actor=>!after.actors.some(peer=>
      peer.ink===actor.ink&&peer.cell===(actor.ink===step.actor?step.to:actor.cell)))
    ||before.actors.some(actor=>before.goals.includes(actor.cell)&&!after.actors.some(peer=>peer.ink===actor.ink&&peer.cell===actor.cell)))return;
  const gate=after.tiles.get(source)?.gate;
  if(!gate||gate.open||gate.accent!==law.accent||h.switches[control]!==law.accent
    ||h.gates[source]?.open!==true||!walks(after,h,after.active).has(control))return;
  const mirrors=[...before.tiles].filter(([,tile])=>tile.mirror);
  if(mirrors.some(([cell,tile])=>tileKey(tile)!==tileKey(after.tiles.get(cell))))return;
  const pairs=alignments(before,h);
  if(!pairs?.some(pair=>pair.mirror===pair.placement&&before.actors.some(actor=>actor.cell===pair.stance)
    &&rays(pair.mirror,pair.stance,pair.destination,before.tiles.get(pair.mirror)!.mirror!)?.includes(source)))return;
  const supports=[...after.tiles.keys()].filter(cell=>isKnownMedium(before.tiles.get(cell),h,b)
    &&!matchesSupport(before,h,b,cell)&&matchesSupport(after,h,a,cell));
  if(supports.length!==1||distance(source,supports[0]!)!==1)return;
  const previous=loadCells(before),current=loadCells(after),displayOnly:Cell[]=[];
  if(current.some(cell=>!previous.includes(cell)))return;
  // A compatible, visibly projected actor already supplies the display mark;
  // an arbitrary pigment shared by two unclassified objects does not.
  const previewInks=new Set([...before.tiles].flatMap(([cell,tile])=>{
    if(!tile.preview||tile.object||!before.goals.includes(cell)||before.actors.some(actor=>actor.cell===cell))return [];
    const ink=tile.pixels[h.shape!.mask[0]!]!;
    return h.shape!.mask.every(index=>tile.pixels[index]===ink)?[ink]:[];
  }));
  if(h.projectionInk!==undefined)previewInks.add(h.projectionInk);
  for(const cell of previous) {
    if(cell===source)continue;
    const original=before.tiles.get(cell)!,returned=after.tiles.get(cell);
    if(current.includes(cell)&&tileKey(original)===tileKey(returned))continue;
    if(acquiredMaterialBody(h,original,b)||previewInks.size!==1||!returned?.uniform||current.includes(cell))return;
    const ink=[...previewInks][0]!,pitch=h.shape!.pitch;
    const edge=original.pixels.filter((_,index)=>index%pitch===0||index%pitch===pitch-1||index<pitch||index>=pitch*(pitch-1));
    if(edge.some(value=>value!==ink)||original.pixels.every(value=>value===ink)
      ||!original.pixels.every((value,index)=>value===ink||value===returned.pixels[index]))return;
    const projected=mirrors.filter(([mirror,tile])=>{
      const [x,y]=point(source),[u,v]=point(mirror);
      return [[tile.mirror![0]!,tile.mirror![1]!],[tile.mirror![1]!,tile.mirror![0]!]].some(([into,out])=>{
        const length=(x-u)*into![0]+(y-v)*into![1];
        return length>0&&x===u+into![0]*length&&y===v+into![1]*length
          &&cell===key([u+out![0]*length,v+out![1]*length]);
      });
    });
    if(projected.length!==1)return;
    displayOnly.push(cell);
  }
  if(previous.length-current.length!==1+displayOnly.length)return;
  return {control,source,support:supports[0]!,displayOnly,
    evidence:[...body.evidence,h.transfer.support.evidence,...law.evidence,b.observation_ref,a.observation_ref]};
}

function unplannedMaterialLoss(h:History,step:Step,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation,trialSupport?:Cell){
  if(!h.transfer?.support)return false;
  const expected=step.transport&&h.transport
    ?step.transport.after.supports.map(site=>encode(transportCell(h.transport!.grid,site))):step.relay?.after.supports??[];
  const unexpected=[...after.tiles.keys()].filter(cell=>{
    const at=encode(cell);
    return cell!==trialSupport&&cell!==step.loads?.support&&cell!==step.supportAccess&&!expected.includes(at)
      &&!step.crossing?.placed.includes(cell)
      &&!(step.crossing?.controlProbe&&h.pixelRelays?.[cell]?.evidence===a.observation_ref)
      &&(isKnownMedium(before.tiles.get(cell),h,b)||!!h.hydraulic?.bindings[at])
      &&!matchesSupport(before,h,b,cell)&&matchesSupport(after,h,a,cell);
  });
  if(!unexpected.length)return false;
  const linkedConversion=observedLinkedMaterialConversion(h,step,before,after,b,a);
  if(linkedConversion&&unexpected.length===1&&unexpected[0]===linkedConversion.support)return false;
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
  return !testedControl||unexpected.some(cell=>!supportOpensObjective(after,h,unexpected,cell));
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
      kind:'test_observed_hydraulic_phase',score:300,evidence:[pending.evidence]};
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
        target:control,evidence:[h.transfer.support.evidence]});
    }
  }
  return options.sort((a,b)=>b.score-a.score)[0];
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

function opposedPassageCue(scene:Scene,h:History) {
  if(scene.actors.length<2||scene.plates.length!==1||loadCells(scene).length||relayReflectors(scene).length)return;
  const control=scene.plates[0]!, accent=h.switches[control];
  if(accent===undefined)return;
  const gates=[...scene.tiles].filter(([,tile])=>tile.gate?.accent===accent);
  const platforms=[...scene.tiles].filter(([,tile])=>tile.pressurePlatform?.accent===accent);
  if(gates.length!==1||platforms.length!==1)return;
  const [gate,gateTile]=gates[0]!,[platform,platformTile]=platforms[0]!;
  if(gateTile.gate!.open===platformTile.pressurePlatform!.active
    ||scene.actors.some(actor=>actor.cell===platform||actor.cell===gate))return;
  return {control,gate,platform,held:pressureHeld(scene,control)};
}

function testOpposedPassageCue(scene:Scene,h:History,o:NativeObservation):Offer|undefined {
  if(h.opposedPassages?.epoch===o.level_epoch)return;
  const cue=opposedPassageCue(scene,h);
  if(!cue)return;
  const blocked=new Set([cue.gate,cue.platform]);
  const routes=scene.actors.flatMap(actor=>{
    const paths=walks(scene,h,actor,blocked);
    const route=cue.held?(actor.cell===cue.control?[...paths.values()].find(p=>p.route.length===1)?.route:undefined)
      :paths.get(cue.control)?.route;
    if(!route?.length)return [];
    const contact=route.at(-1)!;
    const attempt=JSON.stringify([cue.control,cue.gate,cue.platform,cue.held,contact.actor,contact.from,contact.action.action_ref]);
    if(h.opposedTrials?.includes(attempt))return [];
    return [{actor,route,attempt}];
  }).sort((a,b)=>a.route.length-b.route.length||Number(b.actor.ink===scene.active.ink)-Number(a.actor.ink===scene.active.ink));
  const chosen=routes[0];
  if(!chosen)return;
  const {actor,route,attempt}=chosen;
  if(actor.ink!==scene.active.ink&&!o.available_action_refs.includes('ACTION6'))return;
  const step=actor.ink!==scene.active.ink?actorSwitch(scene,h,actor)
    :route.length===1?{...route[0]!,opposedTrial:{...cue,key:attempt}}:route[0]!;
  return {kind:'test_shared_control_of_visible_opposed_passages',ink:actor.ink,score:990,
    target:cue.control,steps:[step],evidence:[o.observation_ref]};
}

function learnOpposedPassages(h:History,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation) {
  if(before.actors.length<2||before.plates.length!==1||before.actors.length!==after.actors.length
    ||loadCells(before).length||loadCells(after).length)return;
  const control=before.plates[0]!, accent=h.switches[control];
  const held=pressureHeld(after,control);
  if(accent===undefined||!after.plates.includes(control)||held===pressureHeld(before,control))return;
  const gates=[...after.tiles].filter(([cell,tile])=>{
    const prior=before.tiles.get(cell)?.gate;
    return prior?.accent===accent&&tile.gate?.accent===accent&&tile.gate.open!==prior.open;
  });
  const platforms=[...after.tiles].filter(([cell,tile])=>{
    const prior=before.tiles.get(cell)?.pressurePlatform, now=tile.pressurePlatform;
    return prior?.accent===accent&&now?.accent===accent&&prior.frame===now.frame&&prior.medium===now.medium&&prior.active!==now.active;
  });
  if(gates.length!==1||platforms.length!==1)return;
  const [gate, gateTile]=gates[0]!, [platform, platformTile]=platforms[0]!;
  const mark=platformTile.pressurePlatform!;
  if(gateTile.gate!.open===mark.active)return;
  const old=h.opposedPassages;
  if(old?.control===control&&old.gate===gate&&old.platform===platform&&old.accent===accent&&old.frame===mark.frame
    &&old.medium===mark.medium&&old.platformWhenHeld===(mark.active===held)&&old.epoch===a.level_epoch)return;
  h.opposedPassages={control,gate,platform,accent,frame:mark.frame,medium:mark.medium,
    platformWhenHeld:mark.active===held,evidence:[b.observation_ref,a.observation_ref],epoch:a.level_epoch};
  delete h.opposedRoute;
  delete h.opposedRejected;
}

function opposedStateMatches(scene:Scene,proof:OpposedPassages,inks:readonly number[],pose:RelayState) {
  if(scene.actors.length!==inks.length||!inks.every((ink,i)=>
    scene.actors.some(actor=>actor.ink===ink&&encode(actor.cell)===pose.actors[i])))return false;
  const platformOpen=pressureHeld(scene,proof.control)===proof.platformWhenHeld;
  const platform=scene.tiles.get(proof.platform)?.pressurePlatform;
  const gate=scene.tiles.get(proof.gate)?.gate;
  const occupied=(cell:Cell)=>scene.actors.some(actor=>actor.cell===cell);
  return (platform?platform.accent===proof.accent&&platform.frame===proof.frame&&platform.medium===proof.medium&&platform.active===platformOpen
    :platformOpen&&occupied(proof.platform))
    &&(gate?gate.accent===proof.accent&&gate.open!==platformOpen:!platformOpen&&occupied(proof.gate));
}

async function useOpposedPassages(scene:Scene,h:History,o:NativeObservation,remaining:number,execution?:NativeExecution):Promise<Offer|undefined>{
  const proof=h.opposedPassages;
  if(!proof||proof.epoch!==o.level_epoch||scene.provisionalGoals||scene.goals.length!==scene.actors.length
    ||loadCells(scene).length||relayReflectors(scene).length||!scene.plates.includes(proof.control))return;
  const inks=scene.actors.map(actor=>actor.ink).sort((a,b)=>a-b);
  const controls=inks.map(ink=>observedDirections(h,ink).map(dir=>({action:dir.action,axis:toAxis(dir.axis)})));
  if(controls.some(directions=>directions.length<2))return;
  const start:RelayState={actors:inks.map(ink=>encode(scene.actors.find(actor=>actor.ink===ink)!.cell)),
    loads:[],reflectors:[],supports:[]};
  if(!opposedStateMatches(scene,proof,inks,start))return;
  if(h.opposedRoute?.length&&!sameRelayPose(start,h.opposedRoute[0]!.before))delete h.opposedRoute;
  if(!h.opposedRoute?.length){
    const floor=new Set<number>();
    for(const [cell,tile] of scene.tiles)if((tile.passable&&!portable(tile)&&!tile.pressurePlatform&&!tile.gate)
      ||cell===proof.gate||cell===proof.control||scene.goals.includes(cell))floor.add(encode(cell));
    start.actors.filter(cell=>cell!==encode(proof.platform)).forEach(cell=>floor.add(cell));
    const control=encode(proof.control), platform=encode(proof.platform);
    const model:RelayModel={floor,water:new Set([platform]),plate:control,goals:scene.goals.map(encode),
      gates:[{cell:encode(proof.gate),control,closedWhenPressed:proof.platformWhenHeld}],
      platforms:[{cell:platform,control,activeWhenPressed:proof.platformWhenHeld}],
      arms:[],trigger:'',controls,capacity:inks.map(()=>0),activeActor:inks.indexOf(scene.active.ink),
      linkedControls:true,
      observedTargets:[...new Set([proof.gate,proof.platform].flatMap(cell=>
        cardinal.map(axis=>encode(next(cell,axis))).filter(site=>floor.has(site))))],
      refuted:new Set(h.opposedRejected??[])};
    const route=await findRelayPlan(model,start,{maxNodes:12000,
      yieldControl:execution?.yieldControl??(async()=>{}),signal:execution?.signal});
    if(!route?.length)return;
    h.opposedRoute=route;
  }
  const motion=h.opposedRoute?.[0];
  if(!motion||remaining<1)return;
  const ink=inks[motion.actor]!, actor=scene.actors.find(member=>member.ink===ink)!;
  if(ink!==scene.active.ink&&!o.available_action_refs.includes('ACTION6'))return;
  const select=ink===scene.active.ink?undefined:ink;
  const step=select===undefined?{action:command(motion.action),actor:ink,from:actor.cell,to:decodeCell(motion.after.actors[motion.actor]!)}
    :actorSwitch(scene,h,actor);
  return {kind:'compose_opposed_passages_from_linked_return',ink,score:980,
    steps:[{...step,opposed:{proof,motion,inks,...(select===undefined?{}:{selected:select})}}], evidence:[...proof.evidence,o.observation_ref]};
}

function actorSwitch(scene:Scene,h:History,actor:Actor):Step {
  return {action:address(actor.cell,h.shape!),from:scene.active.cell,actor:scene.active.ink,select:actor.ink};
}

function testPassageActor(scene:Scene,h:History):Offer|undefined {
  const layer=scene.layeredPressure;
  if(!layer||scene.tiles.get(layer.gate)?.gate?.open!==false||scene.actors.length!==2||h.directions.length
    ||Object.keys(h.selections).length||!h.available?.includes('ACTION6')||distance(scene.active.cell,layer.control)!==1
    ||pressureHeld(scene,layer.control))return;
  const peer=scene.actors.find(actor=>actor.ink!==scene.active.ink)!;
  if(distance(peer.cell,layer.control)<=1
    ||h.guarded.includes(JSON.stringify([scene.active.ink,scene.active.cell,'ACTION6',peer.ink])))return;
  const floor=new Set([...scene.tiles].flatMap(([site,tile])=>
    site===layer.gate||tile.passable&&!tile.object&&!tile.mirror&&site!==scene.active.cell?[encode(site)]:[]));
  if(!floorComponent(floor,encode(peer.cell)).has(encode(layer.gate)))return;
  return {ink:peer.ink,steps:[actorSwitch(scene,h,peer)],kind:'select_actor_to_test_pressure_dependent_access',score:900};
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

function recordLayeredOpening(h:History,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation) {
  const layer=before.layeredPressure;
  if(!layer||after.layeredPressure?.gate!==layer.gate||pressureHeld(before,layer.control)
    ||before.tiles.get(layer.gate)?.gate?.open!==false||after.tiles.get(layer.gate)?.gate?.open!==true)return;
  const holder=after.actors.find(actor=>actor.cell===layer.control);
  if(!holder)return;
  recordAccessTrial(h,before,after,after.actors.filter(peer=>peer.ink!==holder.ink).map(peer=>
    ({actor:peer.ink,goal:layer.gate,blocker:layer.gate})),a.observation_ref,holder,[b.observation_ref]);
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

function visibleCargoRay(scene:Scene,actor:Actor,axis:Point):Cell|undefined {
  for(let at=next(actor.cell,axis);;at=next(at,axis)){
    const tile=scene.tiles.get(at);
    if(!tile||tile.gate||tile.mirror||scene.actors.some(peer=>peer.cell===at))return;
    if(tile.object)return at;
    if(!tile.passable&&!scene.goals.includes(at))return;
  }
}

function trialCargoExchange(scene:Scene,h:History):Offer|undefined {
  if(scene.actors.length<3||scene.goals.length!==scene.actors.length||scene.plates.length||!h.directions.length)return;
  const goals=scene.goals.filter(goal=>!scene.actors.some(actor=>actor.cell===goal));
  if(!goals.length)return;
  const canReachGoal=(view:Scene,actor:Actor)=>{
    const paths=walks(view,h,actor);
    return goals.some(goal=>paths.has(goal));
  };
  const stranded=scene.actors.filter(actor=>!scene.goals.includes(actor.cell)&&!canReachGoal(scene,actor));
  if(!stranded.length)return;
  for(const actor of scene.actors){
    if(scene.goals.includes(actor.cell)||actor.ink!==scene.active.ink
      &&h.guarded.includes(JSON.stringify([scene.active.ink,scene.active.cell,'ACTION6',actor.ink])))continue;
    for(const {action,axis,evidence} of observedDirections(h,actor.ink)){
      const site=visibleCargoRay(scene,actor,axis);
      if(!site||distance(actor.cell,site)<2)continue;
      const glyph=tileKey(scene.tiles.get(site));
      const test=JSON.stringify(['cargo_exchange_trial',actor.ink,actor.cell,site,action,glyph]);
      if(h.guarded.includes(test))continue;
      const projected={...actor,cell:site};
      const tiles=new Map(scene.tiles);
      tiles.set(site,{...tiles.get(site)!,object:false,passable:true});
      tiles.set(actor.cell,{...tiles.get(actor.cell)!,object:true});
      const view={...scene,tiles,actors:scene.actors.map(peer=>peer.ink===actor.ink?projected:peer)};
      if(!canReachGoal(view,projected))continue;
      const opensForPartner=h.roles[actor.ink]?.exchange?.cargo&&stranded.find(peer=>peer.ink!==actor.ink
        &&distance(peer.cell,site)===1);
      if(!stranded.includes(actor)&&!opensForPartner)continue;
      // Use the projection to select a question. Only the actual return
      // can establish that the body and the cargo exchange positions.
      const step=actor.ink===scene.active.ink
        ? {action:command(action),from:actor.cell,actor:actor.ink,cargoExchangeTrial:{site,glyph,axis,...(opensForPartner?{receiver:opensForPartner.ink}:{})}}
        : actorSwitch(scene,h,actor);
      return {ink:actor.ink,steps:[step],kind:'test_reciprocal_cargo_access',score:720,test,target:site,
        evidence:[evidence,...(opensForPartner?[h.roles[actor.ink]!.exchange!.cargo!]:[])]};
    }
  }
}

function handoffRoute(scene:Scene,start:Cell,goals:Set<Cell>,busy:Set<Cell>,observedOpening?:Cell,support?:Cell):Cell[]|undefined {
  const paths=new Map<Cell,Cell[]>([[start,[]]]);
  for(const [cell,route] of paths){
    if(goals.has(cell))return route;
    for(const axis of cardinal){
      const to=next(cell,axis), tile=scene.tiles.get(to);
      if(paths.has(to)||busy.has(to)||!tile||portable(tile)||tile.gate&&to!==observedOpening
        ||!tile.passable&&to!==support&&!scene.goals.includes(to))continue;
      paths.set(to,[...route,to]);
    }
  }
}

function consumeCargoHandoff(scene:Scene,h:History):Offer|undefined {
  const handoff=h.cargoHandoff;
  if(!handoff)return;
  const opener=scene.actors.find(actor=>actor.ink===handoff.opener);
  const receiver=scene.actors.find(actor=>actor.ink===handoff.receiver);
  if(!opener||!receiver||scene.goals.includes(receiver.cell)
    ||tileKey(scene.tiles.get(handoff.source))!==handoff.glyph||portable(scene.tiles.get(handoff.entrance))){
    delete h.cargoHandoff;
    return;
  }
  const occupied=new Set(scene.actors.filter(actor=>actor.ink!==receiver.ink).map(actor=>actor.cell));
  const goals=new Set(scene.goals.filter(goal=>!occupied.has(goal)));
  const vacating=opener.cell===handoff.entrance;
  const actor=vacating?opener:receiver;
  let target:Cell|undefined;
  if(vacating){
    const busy=new Set(scene.actors.map(peer=>peer.cell));
    busy.delete(opener.cell);
    const paths=observedDirections(h,opener.ink).flatMap(({axis})=>{
      const cell=next(opener.cell,axis);
      if(visibleCargoRay(scene,opener,axis)||handoffRoute(scene,opener.cell,new Set([cell]),busy)?.length!==1)return [];
      const after=new Set(occupied);
      after.delete(handoff.entrance);
      after.add(cell);
      const route=handoffRoute(scene,receiver.cell,new Set([...goals].filter(goal=>goal!==cell)),after);
      return route?.includes(handoff.entrance)?[{cell,cost:route.length+(scene.goals.includes(cell)?0:scene.tiles.size)}]:[];
    });
    paths.sort((a,b)=>a.cost-b.cost);
    target=paths[0]?.cell;
  }else{
    const route=handoffRoute(scene,receiver.cell,goals,occupied);
    target=route?.[0];
  }
  if(!target)return;
  const test=JSON.stringify(['complete_cargo_handoff',actor.ink,actor.cell,target,handoff.source,handoff.glyph]);
  if(actor.ink!==scene.active.ink){
    if(h.guarded.includes(JSON.stringify([scene.active.ink,scene.active.cell,'ACTION6',actor.ink])))return;
    return {ink:actor.ink,steps:[{...actorSwitch(scene,h,actor),cargoHandoff:true}],kind:'continue_cargo_handoff',
      score:750,target,evidence:[handoff.evidence]};
  }
  const directions=observedDirections(h,actor.ink);
  const known=directions.find(({axis})=>next(actor.cell,axis)===target);
  const ref=known?.action??h.available?.find(action=>action!=='ACTION6'&&action!==h.trigger
    &&!directions.some(direction=>direction.action===action)&&!h.guarded.includes(test+action));
  if(!ref||h.guarded.includes(test+ref))return;
  return {ink:actor.ink,steps:[{action:command(ref),from:actor.cell,actor:actor.ink,cargoHandoff:true,
    ...(known?{to:target}:{})}],kind:known?'continue_cargo_handoff':'calibrate_actor_action',
    score:750,test:test+ref,target,evidence:[handoff.evidence]};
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
      const peer=object.kind==='actor'?scene.actors.find(part=>part.cell===object.cell):undefined;
      const selectionGlyph=peer&&h.objectSelectionGlyphs?.[JSON.stringify([peer.ink,object.glyph])];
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
          // A measured selection marker changes control, not the identity of a
          // previously tested contact. Keep the raw glyph on the execution guard.
          const test=JSON.stringify(['object_interaction',object.cell,selectionGlyph?.glyph??object.glyph,actor.ink,stance,ref,probeLanding?.glyph??null]);
          if(h.guarded.includes(test))continue;
          const contact={action:command(ref),actor:actor.ink,from:stance,contact:object.cell,tile:object.glyph,
            ...(probeLanding?{probeLanding}:{})};
          if(refutedMovement(scene,h,contact))continue;
          const repeated=scene.goals.length>0&&h.objectTrialClasses?.[objectTrialClass(scene,contact,motion)];
          const stroke=h.detachedStroke;
          const contrastsStroke=!!(toward&&stroke?.receiverWasControl
            &&pressureHeld(scene,stroke.receiver)&&stroke.reflector?.cell===object.cell&&!!scene.tiles.get(object.cell)?.mirror);
          const opportunity=atOpportunity(scene,h,actor,[...approach.route,contact],'test_observed_object_interaction',
            45+(object.kind==='undetermined'?20:0)-approach.route.length-(repeated?24:0)+(contrastsStroke?500:0),test,object.cell);
          if(selectionGlyph||contrastsStroke)opportunity.evidence=[...(selectionGlyph?.evidence??[]),...(contrastsStroke?[stroke.before,stroke.after]:[])];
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
  const continuation=h.selectedObjectTrial;
  if(continuation?.at===o.observation_ref&&continuation.actor===scene.active.ink){
    // Recompute the intended test with the new raster and actor. A click
    // proves control, while the contact itself still needs a fresh guard.
    const active=opportunities.filter(offer=>offer.ink===continuation.actor&&offer.steps[0]?.select===undefined);
    return active.find(offer=>offer.test===continuation.test)
      ??active.find(offer=>offer.target===continuation.target)
      ??opportunities[0];
  }
  return opportunities[0];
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
      const closedWhenPressed=visible?visible.open!==pressureHeld(scene,control):prior!.closedWhenPressed;
      (h.linkedGateRules??={})[cell]={control,closedWhenPressed};
      gates.push({cell:encode(cell),control:encode(control),closedWhenPressed});
    }
  }else if(pressureTrial&&plate!==null){
    const ink=h.switches[plate];
    const occupied=pressureHeld(scene,plate);
    gates=observedGates.filter(([,gate])=>gate.accent===ink)
      .map(([cell,gate])=>({cell:encode(cell),closedWhenPressed:gate.open!==occupied}));
  }else if((released||controlConstraints)&&bridge){
    gates=observedGates.map(([cell])=>({cell:encode(cell),closedWhenPressed:true}));
  }else if(!bridge&&!phaseControls.length){
    if(plate===null||scene.plates.length!==1||!h.transfer?.gateReaction)return;
    const ink=h.switches[plate];
    const occupied=scene.actors.some(a=>a.cell===plate)||portable(scene.tiles.get(plate));
    const linked=Object.entries(h.gates).filter(([,gate])=>gate.accent===ink);
    if(!linked.some(([,gate])=>gate.open)||!linked.some(([,gate])=>!gate.open))return;
    gates=linked.map(([cell,gate])=>({cell:encode(cell),closedWhenPressed:gate.open!==occupied}));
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
      kind:'verify_distant_response_on_releasing_control',score:401,evidence:[pending.reference]};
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
  if(actor.ink!==scene.active.ink)return {ink:actor.ink,steps:[actorSwitch(scene,h,actor)],kind:'prepare_control_question',score:615,evidence:witness};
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
      const steps=[...(actor.ink===scene.active.ink?[]:[actorSwitch(scene,h,actor)]),
        {...depart,revisionGate:{control,gate,key}}];
      return {ink:actor.ink,steps,kind:'test_gate_response_after_repeated_route',score:330};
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
      offers.push({ink:actor.ink, steps, kind:'measure_effect_of_independent_control', score:400-route.length});
    }
  }
  return offers.sort((a,b)=>b.score-a.score)[0];
}

function measureCompoundControls(scene:Scene,h:History,o:NativeObservation,remaining:number):Offer|undefined {
  if(h.relayField||scene.goals.length!==scene.actors.length)return;
  let best:Offer|undefined;
  for(const memory of Object.values(h.conditionalGates??{})){
    const {controls,samples}=memory;
    if(!samples.some(row=>row.output)||!samples.some(row=>!row.output))continue;
    const laws=compatibleConditions(controls.length,samples);
    // Defer to established single-control plans until they are ruled out.
    if(laws.length<2||laws.some(law=>(law.mask&(law.mask-1))===0))continue;
    const current=readPressureAssignment(scene,controls);
    if(current===undefined)continue;
    const options:{inputs:number;actor:Actor;route:Step[]}[]=[];
    for(const actor of scene.actors){
      if(scene.plates.includes(actor.cell))continue;
      const paths=walks(scene,h,actor);
      for(const [i,control] of controls.entries()){
        const bit=1<<i;
        if(current&bit)continue;
        const route=paths.get(control)?.route;
        if(!route?.length||route.length+Number(actor.ink!==scene.active.ink)>remaining
          ||route.slice(0,-1).some(step=>step.to&&scene.plates.includes(step.to)))continue;
        options.push({inputs:current|bit,actor,route});
      }
    }
    const reachable=options.map(option=>option.inputs);
    const probe=plannedConditionProbe(laws,reachable,remaining)??discriminatingConditionProbe(laws,reachable);
    if(!probe)continue;
    const option=options.filter(option=>option.inputs===probe.inputs)
      .sort((a,b)=>a.route.length-b.route.length)[0]!;
    const {actor,route}=option;
    const offer={ink:actor.ink,steps:actor.ink===scene.active.ink?route:[actorSwitch(scene,h,actor)],
      kind:'distinguish_competing_control_conditions',score:probe.separatesAtLeast*10-route.length,
      evidence:[o.observation_ref,...samples.map(row=>row.reference)]};
    if(!best||offer.score>best.score)best=offer;
  }
  return best;
}

function controlChainSubjectPatterns(scene:Scene,h:History,o:NativeObservation){
  return [...new Set([...scene.tiles].filter(([cell,tile])=>alternatingBody(tile)
    && !h.supports[cell]&&!matchesSupport(scene,h,o,cell)).map(([,tile])=>tileKey(tile)))]
    .map(glyph=>({glyph,interior:inset(glyph.split(',').map(Number),h.shape!.pitch)}));
}

function bindIndependentControls(scene: Scene, h: History, o: NativeObservation, partialChain=false): RelayField | undefined {
  if (h.directions.length !== 4 || scene.goals.length !== scene.actors.length) return;
  const gates: RelayModel['gates'] = [];
  const independentControls: Record<number,Cell> = {};
  const unmeasured: number[] = [];
  for (const [cell, gate] of Object.entries(h.gates)) {
    const law = h.revisionGateLaws?.[cell];
    const marks = scene.plates.filter(control => h.switches[control] === gate.accent).sort();
    const compound=compoundGate(h,cell,marks);
    if(compound){gates.push(compound);continue;}
    if (marks.length !== 1) return;
    if (law) gates.push({cell:encode(cell),control:encode(law.control),closedWhenPressed:law.closedWhenPressed});
    else {
      const control = encode(marks[0]!);
      independentControls[control] = cell;
      unmeasured.push(control);
    }
  }
  const hasCompound=gates.some(gate=>gate.condition);
  if(!hasCompound&&(!h.trigger||!scene.actors.some(actor=>h.roles[actor.ink]?.parallel)))return;
  if(hasCompound&&unmeasured.length)return;
  const mirrors = relayReflectors(scene);
  if(!hasCompound&&(!mirrors.length||!partialChain&&Object.keys(h.gates).length<2))return;
  const subjectPatterns=partialChain?controlChainSubjectPatterns(scene,h,o):[];
  const floor = [...scene.tiles].filter(([cell, tile]) => {
    if (tile.gate) return tile.gate.open || !!h.revisionGateLaws?.[cell]
      ||gates.some(gate=>gate.cell===encode(cell)&&gate.condition);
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
    ...(hasCompound&&!mirrors.length ? {measuredGround:true} : {}),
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

function relayPose(scene: Scene,h:History):RelayState|undefined {
  if(!h.relayField)return;
  const field=h.relayField;
  const mirrors=field.measuredGround?[]:relayReflectors(scene);
  if(mirrors.length!==field.arms.length||mirrors.some((mirror,i)=>mirror.arms.join(',')!==field.arms[i]!.join(',')))return;
  const reflectors=mirrors.map(mirror=>mirror.cell);
  const actors=h.shape!.inks.map(ink=>encode(scene.actors.find(a=>a.ink===ink)!.cell));
  const subjects=field.subjectPatterns?sorted([...scene.tiles].flatMap(([cell,tile])=>
    isRelaySubject(scene,field,cell,tile,h.shape!.pitch)?[encode(cell)]:[])):undefined;
  const loads=sorted([...scene.tiles].filter(([cell,tile])=>{
    const id=encode(cell),binding=h.hydraulic?.bindings[id];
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
    const knownUnderlay=h.supports[id]===field.mobileSupportImprint
      && (occupied||supported(scene,h,id));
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

function rememberGroundMaterialEntry(scene:Scene,h:History,o:NativeObservation){
  if(h.groundMaterialEntry||h.groundMaterialRestarted||h.motion?.last||!h.shape||scene.provisionalGoals
    ||scene.actors.length<2||scene.actors.length!==h.shape.inks.length||scene.goals.length!==scene.actors.length
    ||scene.plates.length||[...scene.tiles.values()].some(tile=>tile.gate||tile.mirror||tile.pressurePlatform))return;
  const loads=loadCells(scene).map(encode);
  if(loads.length<2)return;
  const actors=h.shape.inks.map(ink=>scene.actors.find(a=>a.ink===ink));
  if(actors.some(a=>!a))return;
  h.groundMaterialEntry={frame:o.frame_hash,reference:o.observation_ref,
    pose:{actors:actors.map(a=>encode(a!.cell)),loads:sorted(loads),reflectors:[],supports:[]},
    floor:measuredGroundFloor(scene,h),goals:scene.goals.map(encode),active:h.shape.inks.indexOf(scene.active.ink),
    inks:[...h.shape.inks]};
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

function relayAgreement(scene:Scene,h:History,expected:RelayState,policy:Readonly<PhaseResumePolicy>,stage:'before'|'after',step?:RelayStep){
  if(!sameRelayPose(relayPose(scene,h),expected))return false;
  const field=h.relayField!;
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
    return !field.linkedControls&&!field.subjectPatterns||!relayGateClosed(gate,expected,field.plate)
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
      const key=relayTransitionKey(next.before,next.actor,next.action);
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
            h.mobileSupportRestart={at:o.observation_ref,route:fromEntry};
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
          route=await findRelayPlan({...model,cancelAdjacentSubjects},pose,{...search,
            maxNodes:cancelAdjacentSubjects||!field.subjectPatterns?.length?maxNodes:3500,
            objective:{accept:state=>model.goals.every(goal=>state.actors.includes(goal)),
              rank:state=>7*distanceToGoals(state)+12*(state.subjects?.length??0)}});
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
    if(!route?.length&&field.measuredGround&&!field.testedActorPlacement&&pose.loads.length>=2
      &&remaining>=4&&field.goals.length===pose.actors.length){
      // A one-load return certifies a lower bound, not a limit. Seek a useful
      // preparation for a two-load experiment and stop at its first return.
      for(const [actor,capacity] of model.capacity.entries()){
        const role=h.roles[h.shape!.inks[actor]!];
        if(capacity!==1||!role?.verifiedPush||role.pull)continue;
        const hypothetical=model.capacity.map((n,index)=>index===actor?2:n);
        const expanded={...model,capacity:hypothetical};
        const extended=await findRelayPlan(expanded,pose,{...search,maxNodes:6500});
        if(execution?.signal?.aborted)return;
        const findTrial=(line:RelayStep[]|undefined)=>line?.findIndex(step=>{
          if(step.actor!==actor||step.before.loads.length!==step.after.loads.length)return false;
          const motion=model.controls[actor]!.find(move=>move.action===step.action);
          if(!motion)return false;
          const from=step.before.actors[actor]!;
          return step.before.loads.includes(from+motion.axis)&&step.before.loads.includes(from+2*motion.axis)
            &&step.after.actors[actor]===from+motion.axis&&step.after.loads.includes(from+3*motion.axis);
        })??-1;
        const trial=findTrial(extended);
        if(extended&&trial>=0){
          route=extended.slice(0,trial+1);
          h.relayPurpose='test_two_load_capacity_for_group_access';
          break;
        }
        const entry=h.groundMaterialEntry;
        const rearEvidence=h.shape!.inks.flatMap((ink,index)=>index!==actor&&h.roles[ink]?.pull?[h.roles[ink]!.pull!]:[]);
        if(extended||!rearEvidence.length||!entry||h.groundMaterialRestarted||sameRelayPose(pose,entry.pose)
          ||entry.inks.join(',')!==h.shape!.inks.join(',')||entry.floor.join(',')!==field.floor.join(',')
          ||entry.goals.join(',')!==field.goals.join(',')||remaining<8)continue;
        const entryModel={...expanded,activeActor:entry.active,refuted:undefined};
        const options={...search,maxNodes:6500};
        const short=entry.floor.length<=48&&entry.inks.length<=3
          ?await findRelayPlan(entryModel,entry.pose,{...options,
            objective:{accept:state=>entry.goals.every(goal=>state.actors.includes(goal)),rank:()=>0}})
          :undefined;
        const fromEntry=short??await findRelayPlan(entryModel,entry.pose,options);
        if(execution?.signal?.aborted)return;
        const entryTrial=findTrial(fromEntry);
        if(!fromEntry||entryTrial<0)continue;
        let cost=fromEntry.length+1, active=entry.active;
        for(const step of fromEntry){
          if(step.actor!==active)cost++;
          active=step.actor;
        }
        if(cost>remaining)continue;
        h.groundMaterialRestart={at:o.observation_ref,steps:fromEntry.slice(0,entryTrial+1),
          continuation:fromEntry.slice(entryTrial+1),evidence:[entry.reference,role.verifiedPush,...rearEvidence]};
        return;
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
    const capacityTrial=h.relayPurpose==='test_two_load_capacity_for_group_access'&&predicted===line.at(-1);
    steps.push({action:command(predicted.action),from,actor:actor.ink,to,relay:predicted,...(pressure?{pressureTrial:to}:{}),
      ...(capacityTrial?{capacityTrial:to}:{}),
      ...(created!==undefined?{supportTrial:decodeCell(created)}:{}),
      ...(subjectsMeet?{subjectTrial:true as const}:{}),
      ...(circuitTrial!==undefined&&field.phaseControls?.includes(circuitTrial)?{hydraulicTrial:decodeCell(circuitTrial)}:{}),
      ...(circuitTrial!==undefined&&!measured?{circuitTrial}:{}),...(measured?{revisionGate:measured}:{})});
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
    ...(compatible&&previous.verifiedRoster?{verifiedRoster:previous.verifiedRoster}:{}),
    ...(compatible&&previous.loadControlContour?{loadControlContour:previous.loadControlContour}:{}),
    ...(compatible&&previous.materialBodies?{materialBodies:previous.materialBodies}:{}),
    ...(rememberedTrigger?{trigger:rememberedTrigger,...(previous?.triggerEvidence?{triggerEvidence:previous.triggerEvidence}:{})}:{}),
    ...(previous?.gateReaction?{gateReaction:previous.gateReaction}:{}),...(previous?.support?{support:previous.support}:{}),
    ...(compatible&&previous.goalColor?{goalColor:previous.goalColor}:{}),
    ...(h.projectionInk!==undefined?{projectionColor:color(o,h.projectionInk)}:{})};
}
function proposed(o: NativeObservation, offer: Offer, steps: (Step & { point_binding?: unknown })[], evidence:string[]) {
  const strategy=offer.testsAccessTo?'test_effect_to_open_observed_access':offer.kind;
  const actions=steps.map(step=>step.action), reason=offer.phaseContrast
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
  return {status:'proposed',kind:observedActorCompositionId,actions,steps:steps.map(step=>({...step,expected_after:step.to?point(step.to):null})),offer,
    binding:{observation_ref:o.observation_ref,level_epoch:o.level_epoch},
    question:{reason,hypothesis_refs:evidence},route_refs:evidence,
    compositions:[{id,observed:false,open_question:reason,relations:['contributes_to:G_official_completion']}],
    sicSituationCard:{mode:offer.kind.startsWith('bring_')?'solving':'exploration',strategy,need:reason,situation:reason,evidence},
    sicLocalDecision:{strategy,objective:{id,label:reason,parent:'G_official_completion'},need:{...goal,id:needId,status:'assigned',evidence}},
    bundle_template:{operation_key:'OP18',composition_ref:id,objective_ref:'G_official_completion',purpose:reason,
      preconditions:{},preserve_refs:[],evidence,actions,outcome_guard:{path:['value'],contains:id}}};
}

export function createObservedActorComposition(policy:Readonly<PhaseResumePolicy>=measuredPhasePolicy,handoff=false): NativeFamily<Proposal> {
  let h=fresh(-1);
  return {
    id:observedActorCompositionId,
    async propose(o,rows,_,remaining,execution) {
      if (h.epoch!==o.level_epoch) h={...fresh(o.level_epoch),...(h.transfer?{transfer:h.transfer}:{})};
      if(h.battery?.awaitingUndo)observeBatteryRecovery(h.battery,'undo',batteryState(o),o.observation_ref);
      h.available=[...o.available_action_refs];
      if(h.trigger&&!h.available.includes(h.trigger))delete h.trigger;
      if(!h.trigger&&h.shape&&h.transfer?.trigger&&compatibleRoles(o,h.transfer)
        && h.available.includes(h.transfer.trigger))h.trigger=h.transfer.trigger;
      // Re-enter a measured actor interface before extending it from geometry alone.
      let shape=h.shape??(h.transfer
        ? spotSelectableRoster(o,rows,false)??rebindKnownActors(o,rows,h.transfer)??spotSelectableRoster(o,rows,true)
        : spotSelectableRoster(o,rows,true)??spotSelectableRoster(o,rows,false));
      if(!h.shape&&shape)shape=rebindGateFramedRoster(o,rows,shape,h.transfer)??shape;
      if(!h.shape&&!h.transfer){
        const framed=spotGateFramedRoster(o,rows);
        if(!shape)shape=framed;
        else if(framed&&framed.pitch===shape.pitch&&framed.floor===shape.floor
          &&framed.phase.join(',')===shape.phase.join(',')&&framed.mask.join(',')===shape.mask.join(',')
          &&framed.inks.some(ink=>shape!.inks.includes(ink))){
          // Each detector can see a different kind of occupied substrate.
          // Both proposals are bound to the same selected body and lattice.
          const inks=[...new Set([...shape.inks,...framed.inks])].sort((a,b)=>a-b);
          if(inks.length<=4)shape={...shape,inks};
        }
      }
      shape??=spotGateFramedRoster(o,rows);
      if(!h.shape){
        const framed=spotOccupiedControlRoster(o,rows);
        const expands=framed&&(!shape||framed.inks.length>shape.inks.length&&framed.pitch===shape.pitch
          &&framed.floor===shape.floor&&framed.phase.join(',')===shape.phase.join(',')&&framed.mask.join(',')===shape.mask.join(',')
          &&shape.inks.every(ink=>framed.inks.includes(ink)));
        const measured=expands&&decode(rows,framed,h);
        // Keep the cold binding only for an experiment justified by the actual occupied glyph.
        if(framed&&measured&&testOccupiedRelease(measured,{...h,shape:framed},o))shape=framed;
      }
      if(!shape&&!h.transfer){
        const solo=spotSoloDestination(o,rows);
        if(solo){shape=solo.shape;h.goalInk=solo.goalInk;}
      }
      if (!shape) return null;
      if(shape.inks.length===1&&h.transfer?.goalColor!==undefined){
        const ink=o.palette?o.palette.indexOf(h.transfer.goalColor):Number(h.transfer.goalColor);
        if(Number.isInteger(ink)&&ink>=0)h.goalInk=ink;
      }
      let scene=decode(rows,shape,h);
      if(shape.pitch===3&&shape.inks.length>1&&!shape.dottedAura&&selectedAura(rows,shape,scene?.active,h.goals)){
        const layered:Shape={...shape,dottedAura:true};
        const layeredScene=decode(rows,layered,h);
        if(layeredScene){
          shape=layered;
          scene=layeredScene;
          if(h.shape)h.shape=layered;
        }
      }
      if(h.shape&&o.state==='NOT_FINISHED'&&(!scene||Object.keys(h.transfer?.roles??{}).length>shape.inks.length)){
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
      if(scene.layeredPressure)h.layeredPressure=scene.layeredPressure;
      refreshPixelSupports(scene,h,o);
      rememberGroundMaterialEntry(scene,h,o);
      if (!scene.provisionalGoals) h.goals=scene.goals;
      if(scene.destinationGroups.length&&!scene.provisionalGoals)h.destinationGroups=scene.destinationGroups;
      else if(h.destinationsByInk)delete h.destinationGroups;
      if(scene.destinationsByInk)h.destinationsByInk=scene.destinationsByInk;
      else delete h.destinationsByInk;
      if(h.transfer&&scene.goals.length===scene.actors.length&&!h.transfer.goalColor){
        const shades=new Set(scene.goals.map(cell=>scene.tiles.get(cell)!.pixels[0]!));
        if(shades.size===1)h.transfer.goalColor=color(o,[...shades][0]!);
      }
      for(const [cell,tile] of scene.tiles)if(tile.pressurePlatform&&!tile.pressurePlatform.active)
        (h.pressurePlatforms??={})[cell]=tile.pressurePlatform;
      h.plates=scene.plates;
      const holdProof=verifyIndependentHolder(scene,h)??proposeLoadHeldGate(scene,h,o);
      if(holdProof&&remaining>0)return proposed(o,holdProof,holdProof.steps,[o.observation_ref,...holdProof.evidence??[]]);
      const cargo=[...scene.tiles.values()].find(tile=>tile.object&&!tile.gate);
      if(scene.actors.length>1&&!h.cargoPattern&&cargo)h.cargoPattern=inset(cargo.pixels,shape.pitch);
      for(const [cell,tile] of scene.tiles){
        if(tile.gate)h.gates[cell]=tile.gate;
        if(tile.plateAccent!==null)h.switches[cell]=tile.plateAccent;
      }
      traceSimilarPressureMarks(scene,h,o);
      for(const [cell,tile] of scene.tiles)if(tile.pressurePlatform&&!tile.pressurePlatform.active)
        (h.pressurePlatforms??={})[cell]=tile.pressurePlatform;
      h.plates=scene.plates;
      const releaseTrial=stagedSurfaceOffer(scene,h,o)??testOccupiedRelease(scene,h,o);
      if(releaseTrial&&remaining>0){
        const first=releaseTrial.steps[0]!, evidence=[o.observation_ref];
        if(first.select===undefined)return proposed(o,releaseTrial,[first],evidence);
        const locus:Point=[first.action.data.x!,first.action.data.y!];
        const point_binding=await ObservedInputDomain.makeLocusWitness(o,rows,locus,
          {reason:'Test which visible actor the click selects',evidence});
        return proposed(o,releaseTrial,[{...first,point_binding}],evidence);
      }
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
      if(h.relayField?.independentControls)rememberReflectorMasks(scene,h);
      h.revisionStartMirrors??=revisionMirrorKey(scene);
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
      const relay=!temporal&&!h.pendingHydraulic&&(h.relayField?.linkedControls||h.relayField?.platforms)
        ?await relayOffer(scene,h,o,remaining,execution,handoff):undefined;
      if(h.mobileSupportRestart?.at===o.observation_ref)return null;
      const measuredContact=verifyIndependentHolder(scene,h)??proposeLoadHeldGate(scene,h,o);
      const finish=finishAfterHeldPassage(scene,h,o,remaining);
      const heldArrival=continueHeldArrival(scene,h,o);
      const sharedPress=!heldArrival?sharedPressOffer(scene,h,o):undefined;
      const weightedArrival=consumeWeightedArrival(scene,h,o);
      const mirrorHold=useMirrorHolding(scene,h,o)??testMirrorHolding(scene,h,o);
      const passageProgress=advanceLoadAfterPassage(scene,h,o,remaining);
      const jointPressure=measureJointHeldPassage(scene,h,o,remaining);
      const weightedCrossing=!heldArrival&&!sharedPress?consumeWeightedCrossing(scene,h,o,remaining):undefined;
      const accessTrial=testPassageActor(scene,h);
      let pixelPlan=!measuredContact&&!finish&&!accessTrial&&!early&&!temporal&&!cargoPlan
        ?await pixelTransportOffer(scene,h,o,rows,execution,remaining):undefined;
      let optionalLoadInquiry:Offer|undefined;
      // With a fixed, fully visible floor and a blocked destination, evaluate
      // material coordination before spending more probes on unrelated cells.
      let groundRelay:Offer|undefined;
      if(!measuredContact&&!finish&&!accessTrial&&!early&&!temporal&&!cargoPlan&&!pixelPlan
        &&scene.goals.length===scene.actors.length&&!scene.provisionalGoals
        &&scene.actors.length===h.shape!.inks.length&&scene.actors.length>=2
        &&scene.plates.length===0&&loadCells(scene).length>=2
        &&scene.actors.some(actor=>!!h.roles[actor.ink]?.verifiedPush)
        &&scene.actors.every(actor=>observedDirections(h,actor.ink).length>=4)
        &&![...scene.tiles.values()].some(tile=>tile.gate||tile.mirror||tile.pressurePlatform)
        &&scene.goals.some(goal=>!scene.actors.some(actor=>actor.cell===goal||walks(scene,h,actor).has(goal)))){
        bindMeasuredGroundRelay(scene,h);
        if(h.relayField?.measuredGround)groundRelay=await relayOffer(scene,h,o,remaining,execution,handoff);
      }
      if(h.groundMaterialRestart?.at===o.observation_ref)return null;
      let planned=measuredContact??finish??accessTrial??early??temporal??cargoPlan??pixelPlan??groundRelay??prepareRepeatedSupport(scene,h,o,remaining)??await useOpposedPassages(scene,h,o,remaining,execution)??testOpposedPassageCue(scene,h,o)??await platformOffer(scene,h,o,remaining,execution)??relay??testPlatformPhase(scene,h,o,remaining)
        ??releaseBlockedControl(scene,h)??prepareRelayControls(scene,h,o)
        ??(paired?.kind==='prepare_transfer_by_moving_reflector'?paired:undefined)
        ??(handoff?measureCompoundControls(scene,h,o,remaining):undefined)??measureIndependentControls(scene,h,o,remaining)
        ??chain??press??linkedTransport(scene,h,o)??paired??witnessedTransport(scene,h,o,rows,remaining)
        ??arrangeActors(scene,h)??cooperativeCoverageOffer(scene,h,o,rows,remaining)??measureTransportExchange(scene,h,o,remaining)
        ??(h.relayField?.measuredGround&&!h.relay?.length?undefined:await relayOffer(scene,h,o,remaining,execution,handoff))
        ??continueMeasuredGateAccess(scene,h,remaining);
      if(!planned){
        const loadPlan=composeActorLoads(scene,h,o,remaining);
        // A cargo question does not outrank an already reachable public trial.
        // Retain priority when its measured prefix actually prepares a control,
        // or when the cargo is ready for a bounded gate-release experiment.
        const preparesCondition=loadPlan?.steps.some(step=>!!step.gateLoadInquiry
          ||step.loads?.to.some(cell=>scene.plates.includes(cell)&&!step.loads!.from.includes(cell)));
        if(loadPlan?.loadExperiment&&!preparesCondition)optionalLoadInquiry=loadPlan;
        else planned=loadPlan;
      }
      if(h.pixelRelays&&planned?.steps[0]?.gateHold){
        observeCrossingRadius(rows,scene,h,o);
        if(movesObservedHolder(scene,h,planned.steps[0])){
          h.heldFieldCrossing=true;
          pixelPlan=await pixelTransportOffer(scene,h,o,rows,execution,remaining);
          planned=pixelPlan;
        }
      }
      const directOffers=!planned||revision?draft(scene,h,o):[];
      const direct=planned?undefined:directOffers[0];
      const directed=scene.goals.length&&direct&&direct.score>155&&!direct.repeatedEffect?direct:undefined;
      const searchAccess=!planned&&directed?.kind!=='bring_actor_to_unoccupied_destination';
      const generic=searchAccess&&h.directions.length>=4?testObservedObjects(scene,h,o,objects,remaining):undefined;
      const pressure=searchAccess?pressureAccessTrial(scene,h,frontier,remaining):undefined;
      const experiment=pressure&&pressure.score>(generic?.testsAccessTo?generic.score:0)?pressure:generic?.testsAccessTo?generic:undefined;
      if(searchAccess&&!experiment)bindMeasuredGroundRelay(scene,h);
      const composed=searchAccess&&!experiment&&h.relayField?.measuredGround?await relayOffer(scene,h,o,remaining,execution,handoff):undefined;
      if(h.groundMaterialRestart?.at===o.observation_ref)return null;
      const interaction=generic&&(!frontier[0]||generic.score>frontier[0].score)?generic:frontier[0];
      const gateTrial=revision?revisionGateTrial(scene,h):undefined;
      const phaseTrial=!planned?.steps[0]?.relay?proposeUnmeasuredPhase(scene,h,o,frontier,remaining):undefined;
      const continuing=h.detachedControlOutput?.continuation?.at===o.observation_ref||!!h.detachedControlOutput?.finished?.confirmed;
      const question=!gateTrial&&!phaseTrial&&(!planned||continuing)?(await finishDetachedAccess(scene,h,o,remaining,execution)??await prepareDetachedPayload(scene,h,o,remaining,execution)??await proposeDetachedControlQuestion(scene,h,o,remaining,execution)):undefined;
      const cargoExchangeTrial=!planned&&!experiment?trialCargoExchange(scene,h):undefined;
      const cargoHandoff=consumeCargoHandoff(scene,h);
      const pendingExperiment=pendingExperimentOffer(scene,h,o,remaining,execution);
      const passageExit=occupiedPassageExit(scene,h,o,remaining,true);
      const releasedPassage=composeAfterRelease(scene,h,o,remaining);
      const choices=[passageExit,mirrorHold,releasedPassage,weightedArrival,heldArrival,sharedPress,passageProgress,weightedCrossing,jointPressure,cargoHandoff,pendingExperiment,gateTrial,phaseTrial,continuing?question:undefined,planned,continuing?undefined:question,experiment,composed,cargoExchangeTrial,directed,interaction,...frontier,optionalLoadInquiry,direct,...(revision?directOffers:[])];
      const admissible=choices.filter((candidate):candidate is Offer=>!!candidate
        &&!refutedMovement(scene,h,candidate.steps[0]!)
        &&!occupiedGateRisk(scene,h,candidate.steps[0]!)
        &&!selectionPreparationRisk(scene,h,candidate)
        &&!h.rejectedLossChoices?.includes(materialChoice(o,candidate.steps[0]!.action)));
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
      const acquiredPlan=!!(releasedPassage&&decision.choice===releasedPassage||mirrorHold&&decision.choice===mirrorHold||passageExit&&decision.choice===passageExit||jointPressure||passageProgress||weightedArrival||heldArrival||sharedPress||weightedCrossing||measuredContact||finish||accessTrial||gateTrial||phaseTrial||question||pendingExperiment&&decision.choice===pendingExperiment||pixelPlan&&decision.choice===pixelPlan||usual?.steps[0]?.relay||usual?.steps[0]?.controlTransfer||usual?.kind==='select_actor_for_relay_plan'||usual?.kind==='test_reciprocal_cargo_access'||usual?.kind==='prepare_admissible_load_effect'||usual?.kind==='compose_measured_loads_and_conditions'||usual?.steps[0]?.cargoHandoff||h.revisionResetProof||revision&&usual);
      const survey=resumeContact || acquiredPlan ? undefined : batteryOffer(scene,h,o,remaining,openExperiment||!!repeated||!!revision||plannedContact,
        repeated??revision?.evidence??[o.observation_ref]);
      // Before an optional contact, do an outstanding comparison first when its
      // observed return route preserves the opportunity to make that contact.
      const preflight=!!survey && plannedContact && !surveyDue && survey.battery.returnCommands!==undefined;
      if(preflight)survey.battery.resumeInput=inputKey(usual!.steps[0]!.action);
      const frontierReason=!acquiredPlan&&!pendingSurvey
        ? (repeated??(h.frontierContinuation===o.observation_ref?[o.observation_ref]:undefined)):undefined;
      const broader=handoff?inputFrontier(scene,h,o,remaining,frontierReason):undefined;
      const preferred=broader??(survey && (surveyDue || preflight) ? survey : usual);
      const guardedOffer=preferred&&(occupiedGateRisk(scene,h,preferred.steps[0]!)||selectionPreparationRisk(scene,h,preferred))?usual:preferred;
      // Existing admissible plans and experiments keep their order. Only a
      // retained service, or an otherwise empty frontier, asks this actor to
      // leave a still-occupied passage before the holder is explored again.
      const offer:Offer|undefined=guardedOffer??occupiedPassageExit(scene,h,o,remaining);
      if(!offer || remaining<1) return null;
      const roleEvidence=Object.values(h.roles[offer.ink]?.effects??{});
      const conditionEvidence=offer.steps[0]?.relay?h.relayField?.gates.flatMap(gate=>gate.condition?.evidence??[])??[]:[];
      const supportEvidence:string[]=[];
      const selectionBoundary=offer.loadExperiment?offer.steps.findIndex((step,index)=>index>0&&step.select!==undefined):-1;
      const steps=offer.steps.slice(0,Math.min(remaining,16,selectionBoundary>0?selectionBoundary:Infinity)).map(step=>{
        const site=step.supportAccess??step.to;
        const proof=!site?undefined:h.pixelRelays?.[site];
        if(!site||!proof||!usableSupport(proof))return step;
        supportEvidence.push(proof.evidence,proof.checked);
        return {...step,pixelSupport:{site,glyph:proof.glyph}};
      });
      const evidence=[...new Set([o.observation_ref,...supportEvidence,...(offer.evidence??[]),...conditionEvidence,...(h.relayField?.revisionRelay?h.revisionCause?.evidence??[]:[]),...observedDirections(h,offer.ink).map(d=>d.evidence),...Object.values(h.selections),...roleEvidence,
        ...Object.values(h.roles).flatMap(role=>Object.values(role.exchange??{})),
        ...Object.values(h.roles).flatMap(role=>role.pull?[role.pull]:[]),
        ...Object.values(h.releasedControls??{}),...Object.values(h.circuitTrials??{}),...Object.values(h.controlTrials??{}).map(trial=>trial.evidence),...(h.transfer?.triggerEvidence?[h.transfer.triggerEvidence]:[]),
        ...(h.transfer?.gateReaction?[h.transfer.gateReaction]:[]),...(h.transfer?.support?[h.transfer.support.evidence]:[]),
        ...(h.hydraulic?.evidence?[h.hydraulic.evidence]:[]),...(h.nearestReflectionProof?[h.nearestReflectionProof]:[])])];
      const first=steps[0]!;
      if(first.select!==undefined){
        const locus:Point=[first.action.data.x!,first.action.data.y!];
        return proposed(o,offer,[{...first,point_binding:await ObservedInputDomain.makeLocusWitness(o,rows,locus,{reason:'Test which visible actor the click selects',evidence})}],evidence);
      }
      return proposed(o,offer,steps,evidence);
    },
    publicCommandCondition(action,o,rows) {
      if(h.epoch!==o.level_epoch||!h.shape||o.state!=='NOT_FINISHED'||Object.keys(action.data).length)return null;
      const scene=decode(rows,h.shape,h);
      if(!scene)return null;
      const motor=observedDirections(h,scene.active.ink).find(dir=>dir.action===action.action_ref);
      if(!motor)return null;
      const step:Step={action,actor:scene.active.ink,from:scene.active.cell,to:next(scene.active.cell,motor.axis)};
      const risk=occupiedGateRisk(scene,h,step);
      if(!risk)return null;
      const conditions=occupiedGateConditions(gateObservation(scene,h),h.arrivalGateLaws,
        new Set(scene.actors.map(actor=>actor.cell)));
      return {admitted:false,reason:risk==='closing'?'observed_gate_would_close_on_occupant':'unmeasured_gate_control_with_occupant',
        observation_ref:o.observation_ref,command:action,
        evidence_refs:[o.observation_ref,motor.evidence,...conditions.flatMap(condition=>condition.evidence)],
        condition:{kind:'occupied_passage_condition',status:risk==='closing'?'measured':'unmeasured',
          conditions,controlled_actor:scene.active.ink,controlled_cell:scene.active.cell,predicted_cell:step.to!}};
    },
    before(p,index,packet,o) {
      const step=p.steps[index]!, scene=h.shape&&decode(packet.frame_rows,h.shape,h);
      if(step.passageExit&&(!scene||!passageExitBound(scene,h,step.passageExit)))
        return {admitted:false,reason:'occupied_passage_exit_premise_changed'};
      if((step.loadInquiry||step.gateLoadInquiry)&&(!scene||!loadInquiryAdmitted(scene,h,o,step)))
        return {admitted:false,reason:'load_inquiry_conditions_changed'};
      if(step.cargoExchangeTrial){
        const trial=step.cargoExchangeTrial;
        if(!scene||scene.active.ink!==step.actor||scene.active.cell!==step.from
          ||visibleCargoRay(scene,scene.active,trial.axis)!==trial.site||tileKey(scene.tiles.get(trial.site))!==trial.glyph)
          return {admitted:false,reason:'cargo_exchange_trial_changed'};
      }
      if(step.weightedArrival&&(!scene||!weightedArrivalStillHeld(scene,step.weightedArrival)
        ||!weightedExitTrialAvailable(scene,step.weightedArrival.landing,step.weightedArrival.exit)
        ||!scene.actors.some(actor=>actor.ink===step.weightedArrival!.passenger&&actor.cell===step.weightedArrival!.landing)))
        return {admitted:false,reason:'load_holding_arrival_changed'};
      if(step.weightedCrossing&&(!scene||!weightedCrossingStillHeld(scene,step.weightedCrossing,
        step.from===step.weightedCrossing.gate?step.actor:undefined)))
        return {admitted:false,reason:'load_holding_passage_changed'};
      if(scene&&movesObservedHolder(scene,h,step))
        return {admitted:false,reason:'conditional_crossing_would_displace_holder'};
      const gateRisk=scene&&occupiedGateRisk(scene,h,step);
      if(gateRisk)return {admitted:false,reason:gateRisk==='closing'?'observed_gate_would_close_on_occupant'
        :'unmeasured_gate_control_with_occupant'};
      if(step.arrivalGates&&(!scene||verifyGateExpectations(gateObservation(scene,h),step.arrivalGates,'before')===false))
        return {admitted:false,reason:'arrival_gate_premise_changed'};
      if(scene&&step.crossing&&supportPhase(scene,h)!==step.crossing.phase)
        return {admitted:false,reason:'conditional_crossing_phase_changed'};
      if(scene&&step.pixelSupport){
        const previous=h.pixelRelays?.[step.pixelSupport.site];
        const proof=previous&&pixelSupportAt(scene,h,step.pixelSupport.site,previous,supportPhase(scene,h),o);
        if(!proof||!usableSupport(proof)||proof.glyph!==step.pixelSupport.glyph)
          return {admitted:false,reason:'pixel_support_phase_changed'};
      }
      const destination=step.contact??step.to??(step.tile&&observedDirections(h,step.actor).find(d=>d.action===step.action.action_ref)
        ?next(step.from,observedDirections(h,step.actor).find(d=>d.action===step.action.action_ref)!.axis):undefined);
      if(step.mirrorHoldTrial){
        const trial=step.mirrorHoldTrial;
        if(!scene||scene.active.cell!==trial.control||tileKey(scene.tiles.get(trial.source))!==trial.glyph
          ||!weightedCrossingStillHeld(scene,{gate:trial.opening,controls:[],...(trial.platform?{platform:trial.platform}:{})})
          ||scene.actors.some(a=>a.cell===trial.landing)||portable(scene.tiles.get(trial.landing)))
          return {admitted:false,reason:'mirror_holder_premise_changed'};
      }
      if(step.stagedSurface){
        const plan=h.stagedSurfaces;
        if(!plan||!scene||!stagingPayloadStillBound(scene,plan))return {admitted:false,reason:'staging_premise_changed'};
      }
      if(step.surfaceProbe){
        const proof=h.openedPassage;
        const need=scene&&h.shape&&proof&&surfaceDependency(scene,h.shape,proof.control,proof.opening);
        if(!need||need.cargo!==step.contact||need.landing!==step.surfaceProbe.landing||need.stance!==step.from)
          return {admitted:false,reason:'surface_dependency_premise_changed'};
      }
      if(step.supportConversion){
        const transfer=step.supportConversion, witness=h.supportConversion;
        const cargo=scene?.tiles.get(transfer.cargo), medium=scene?.tiles.get(transfer.landing);
        if(!scene||!witness||witness.epoch!==o.level_epoch||witness.actor!==step.actor||!portable(cargo)
          ||cargoLoadContext(h,o,cargo!)!==witness.material||!medium?.uniform||medium.pixels[0]!==witness.medium
          ||scene.actors.some(part=>part.cell===transfer.landing))
          return {admitted:false,reason:'material_conversion_premise_changed'};
      }
      if(step.opposedTrial){
        const expected=step.opposedTrial, cue=scene&&opposedPassageCue(scene,h);
        if(!cue||cue.control!==expected.control||cue.gate!==expected.gate||cue.platform!==expected.platform||cue.held!==expected.held)
          return {admitted:false,reason:'opposed_passage_question_changed'};
      }
      if(step.opposed&&(!scene||loadCells(scene).length
        ||h.opposedPassages?.evidence[1]!==step.opposed.proof.evidence[1]
        ||step.opposed.proof.epoch!==o.level_epoch
        ||!opposedStateMatches(scene,step.opposed.proof,step.opposed.inks,step.opposed.motion.before)))
        return {admitted:false,reason:'opposed_passage_premise_changed'};
      const admitted=!!scene && (!p.offer.battery || p.offer.battery.from===batteryState(o))
        && !h.rejectedLossChoices?.includes(materialChoice(o,step.action)) && !refutedMovement(scene,h,step)
        && scene.active.ink===step.actor&&scene.active.cell===step.from
        && (step.tile===undefined||!!destination&&tileKey(scene.tiles.get(destination))===step.tile)
        && (!step.probeLanding||tileKey(scene.tiles.get(step.probeLanding.cell))===step.probeLanding.glyph
          &&!scene.actors.some(actor=>actor.cell===step.probeLanding!.cell))
        && (!step.loads||scene.tiles.get(step.to!)?.gate?.open!==false
          && JSON.stringify(loadCells(scene))===JSON.stringify(step.loads.from));
      const modelBound=!step.relay||!!scene&&relayAgreement(scene,h,step.relay.before,policy,'before',step.relay)
        &&(!step.phaseEvidence||step.phaseEvidence===h.hydraulic?.evidence)
        &&!h.relayRefutations?.[relayTransitionKey(step.relay.before,step.relay.actor,step.relay.action)]
        && step.relay.projected.every(cell=>scene.tiles.get(decodeCell(cell))?.preview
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
      const pixel=step.pixelTrial;
      const pixelBound=!pixel||!!scene&&tileKey(scene.tiles.get(pixel.source))===pixel.sourceGlyph
        &&tileKey(scene.tiles.get(pixel.landing))===pixel.landingGlyph
        &&(!pixel.optic||tileKey(scene.tiles.get(pixel.optic.cell))===pixel.optic.glyph)
        &&!scene.actors.some(actor=>actor.cell===pixel.landing);
      const valid=admitted&&pixelBound&&setupBound&&coverageBound&&controlBound&&joint&&modelBound&&contactBound&&projectionBound&&platformBound&&rosterBound&&linkedEffectBound&&transportBound&&accessBound&&gateTrialBound&&gateHoldBound&&measurementBound;
      return {admitted:valid,reason:valid?(step.pixelSupport?'pixel_support_revalidated':'observed_actor_and_local_contact_preserved'):'actor_or_contact_changed'};
    },
    after(p,index,b,a,first,second) {
      const step=p.steps[index]!;
      const boundary=b.level_epoch!==a.level_epoch||b.levels_completed!==a.levels_completed;
      const scene=h.shape&&decode(second,h.shape,h);
      const prior=!boundary&&scene&&h.shape&&decode(first,h.shape,h);
      if(step.opposed){
        const phase=step.opposed;
        const matched=boundary||a.state==='WIN'||a.state==='NOT_FINISHED'&&!!scene
          &&scene.active.ink===(phase.selected??step.actor)
          &&opposedStateMatches(scene,phase.proof,phase.inks,phase.selected===undefined?phase.motion.after:phase.motion.before);
        return {matched,seal_prefix:true,reason:matched?'opposed_passage_step_confirmed':'opposed_passage_step_refuted'};
      }
      if(step.passageExit&&!boundary) {
        const exit=step.passageExit,arrived=step.select===undefined;
        const matched=a.state==='NOT_FINISHED'&&!!scene&&passageExitBound(scene,h,exit,arrived)
          &&scene.active.ink===exit.actor;
        return {matched,seal_prefix:true,reason:matched?(arrived?'occupied_passage_exit_verified':'passage_exit_controller_verified')
          :'occupied_passage_exit_refuted'};
      }
      if(step.weightedArrival&&!boundary&&(!scene||!weightedArrivalStillHeld(scene,step.weightedArrival)))
        return {matched:false,seal_prefix:true,reason:'load_no_longer_holds_arrival'};
      if(step.weightedCrossing&&!boundary&&(!scene||!weightedCrossingStillHeld(scene,step.weightedCrossing,
        step.to===step.weightedCrossing.gate?step.actor:undefined)))
        return {matched:false,seal_prefix:true,reason:'load_no_longer_holds_passage'};
      if(step.crossing){
        const matched=boundary?true:a.state==='GAME_OVER'?false:scene?crossingMatches(scene,h,step.crossing):null;
        return {matched,seal_prefix:true,reason:boundary?'official_boundary':matched===null?'conditional_crossing_occluded'
          :matched?'conditional_crossing_verified':'conditional_crossing_refuted'};
      }
      if(step.pixelTrial){
        const matched=boundary||!!prior&&!!scene&&pixelTransportConfirmed(step,prior,scene,h.shape!.pitch);
        return {matched,seal_prefix:true,reason:boundary?'official_boundary':matched?'pixel_mechanism_confirmed':'pixel_mechanism_refuted'};
      }
      if(step.transport){
        const actual=scene&&h.transport&&transportOutcome(h.transport,scene,first,second,step.transport,a.observation_ref);
        const matched=boundary||!!actual&&poseId(actual)===poseId(step.transport.after);
        return {matched,seal_prefix:boundary||!matched||index===p.steps.length-1,
          reason:boundary?'official_boundary':matched?'transport_pose_confirmed':'transport_pose_contradicted'};
      }
      if(step.mirrorHoldTrial&&!boundary){
        const matched=!!(prior&&scene&&mirrorHoldingReturn(step.mirrorHoldTrial,prior,scene,step.actor));
        return {matched,seal_prefix:true,reason:matched?'mirror_replaced_passage_holder':'mirror_holder_transfer_refuted'};
      }
      if(step.stagedSurface&&!boundary){
        const matched=!!(prior&&scene&&h.stagedSurfaces&&stagedReturn(h.stagedSurfaces,step,prior,scene));
        return {matched,seal_prefix:true,reason:matched?'staged_surface_effect_confirmed':'staged_surface_effect_refuted'};
      }
      const prepared=prior&&scene?supportConversionReturn(h,prior,scene,step.action,b,a):undefined;
      if(step.surfaceProbe&&!boundary){
        const matched=prepared?.site===step.surfaceProbe.landing;
        return {matched,seal_prefix:true,reason:matched?'surface_dependency_confirmed':'surface_dependency_refuted'};
      }
      if(step.supportConversion&&!boundary){
        const matched=prepared?.site===step.supportConversion.landing;
        return {matched,seal_prefix:true,reason:matched?'material_conversion_confirmed':'material_conversion_refuted'};
      }
      if(prior&&scene&&unplannedMaterialLoss(h,step,prior,scene,b,a,prepared?.site??observedTrialSupport(h,step,prior,scene)))
        return {matched:false,seal_prefix:true,reason:sicObservedUnplannedMaterialLoss};
      if(prior&&scene&&observedLinkedMaterialConversion(h,step,prior,scene,b,a))
        return {matched:true,seal_prefix:true,reason:'linked_obstruction_conversion_verified'};
      if(step.arrivalGates&&!boundary){
        const agreement=scene&&verifyGateExpectations(gateObservation(scene,h),step.arrivalGates,'after');
        if(agreement!==true)return {matched:agreement===false?false:null,seal_prefix:true,
          reason:agreement===false?'arrival_gate_outcome_contradicted':'arrival_gate_outcome_unobserved'};
      }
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
        && (!step.reflectorMove||!!scene.tiles.get(step.reflectorMove.to)?.mirror&&!scene.tiles.get(step.reflectorMove.from)?.mirror);
      const selected=scene?.active.ink===step.select && scene?.active.cell!==undefined;
      const joint=step.expectedActors?.every(actor=>scene?.actors.some(part=>part.ink===actor.ink&&part.cell===actor.to));
      const question=step.detachedQuestion;
      const forecast=question&&scene?pressureHeld(scene,question.required)
        &&(question.arrives?pressureHeld(scene,question.target):sameRelayPose(detachedControlPose(scene,h),question.after))
        :step.relay&&scene?relayAgreement(scene,h,step.relay.after,policy,'after',step.relay):undefined;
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
        return {matched,seal_prefix:true,reason:!scene?'element_observation_incomplete':trial.phase==='measure'
          ?'element_responses_measured':matched?'return_step_verified':'return_prediction_refuted'};
      }
      const matched=boundary|| (step.circuitTrial!==undefined?!!circuitPressed:step.pressureTrial?!!moved
        :platform?!!scene&&!!h.platformField&&platformAgreement(scene,h,a,h.platformField,platform.after)
        :control?!!scene&&releasedPressure(scene,control)
        :forecast!==undefined?forecast:joint!==undefined?joint:step.select!==undefined?selected:step.to!==undefined?moved&&othersStayed:b.frame_hash!==a.frame_hash);
      const sealed=boundary||!matched||!!step.pressureTrial||step.circuitTrial!==undefined||step.select!==undefined||step.to===undefined||index===p.steps.length-1;
      return {matched,seal_prefix:sealed,reason:boundary?'official_boundary':matched?'actor_outcome_observed':'actor_outcome_contradicted'};
    },
    record(b,a,action,first,second,p,index,frames=[]) {
      const selectedObjectTrial=h.selectedObjectTrial;
      delete h.selectedObjectTrial;
      const pendingExperiment=h.pendingExperiment;
      delete h.pendingExperiment;
      delete h.pendingPassageExit;
      const pendingGate=h.pendingGate?.reference===b.observation_ref?h.pendingGate:undefined;
      if(pendingGate)delete h.pendingGate;
      if(h.shape&&h.transfer&&a.levels_completed>b.levels_completed){
        const roster=decode(first,h.shape,h)?.actors ?? [];
        const colors=roster.map(actor=>color(b,actor.ink)).filter(ink=>h.transfer!.roles[ink]?.moved);
        if(colors.length>1)h.transfer.verifiedRoster={colors,observation:b.observation_ref,boundary:a.observation_ref};
      }
      if(!h.shape||b.level_epoch!==a.level_epoch)return {events:[]};
      const before=decode(first,h.shape,h), after=decode(second,h.shape,h), step=p.steps[index]!;
      if(!before) return {events:[]};
      if(step.passageExit&&step.select!==undefined&&after&&a.state==='NOT_FINISHED'
        &&after.active.ink===step.passageExit.actor&&passageExitBound(after,h,step.passageExit))
        h.pendingPassageExit={at:a.observation_ref,frame:a.frame_hash,exit:step.passageExit};
      const crossed=step.weightedCrossing, arrival=step.weightedArrival;
      if(after&&crossed&&step.from===crossed.gate&&step.to&&step.to!==crossed.gate
        &&after.actors.some(actor=>actor.ink===step.actor&&actor.cell===step.to)
        &&weightedCrossingStillHeld(after,crossed)&&crossed.controls.length===1){
        const passage=crossed.platform?h.weightedPlatforms?.[crossed.gate]:h.weightedPassages?.[crossed.gate];
        const carrier=after.actors.find(actor=>actor.ink===passage?.actor);
        if(carrier&&passage)h.passageProgress={passenger:step.actor,safe:step.to,passage:crossed.gate,actor:carrier.ink,
          actorCell:carrier.cell,cargo:crossed.controls[0]!.cell,imprint:crossed.controls[0]!.imprint,
          before:passage.after,after:a.observation_ref};
      }
      if(after&&arrival&&step.actor===arrival.passenger&&step.from===arrival.landing
        &&after.actors.some(actor=>actor.ink===arrival.passenger&&actor.cell===arrival.exit)
        &&weightedArrivalStillHeld(after,arrival)){
        const carrier=after.actors.find(actor=>actor.ink===arrival.carrier);
        const loads=arrival.controls.flatMap(control=>'imprint' in control?[control]:[]);
        if(carrier&&loads.length===1)h.passageProgress={passenger:arrival.passenger,safe:arrival.exit,
          passage:arrival.landing,actor:carrier.ink,actorCell:carrier.cell,cargo:loads[0]!.cell,
          imprint:loads[0]!.imprint,before:arrival.evidence[1]!,after:a.observation_ref};
      }
      if(step.advancePassageLoad&&h.passageProgress){
        const progress=h.passageProgress;
        const {cargo}=step.advancePassageLoad;
        if(after&&step.to&&after.active.ink===progress.actor&&after.active.cell===step.to
          &&portable(after.tiles.get(cargo))&&JSON.stringify(loadCells(after))===JSON.stringify(step.loads?.to)
          &&after.actors.some(actor=>actor.ink===progress.passenger&&actor.cell===progress.safe)){
          progress.actorCell=step.to;
          progress.cargo=cargo;
          progress.imprint=tileKey(after.tiles.get(cargo));
          progress.after=a.observation_ref;
        }else delete h.passageProgress;
      }
      if(h.weightedArrival&&p.offer.kind==='consume_arrival_held_by_observed_load'&&p.offer.test)
        h.weightedArrival.trials.push(p.offer.test);
      if(h.heldArrival&&p.offer.test&&(p.offer.kind==='consume_observed_held_arrival'||p.offer.kind==='finish_after_consumed_held_arrival'))
        h.heldArrival.trials.push(p.offer.test);
      const shared=h.sharedPress;
      if(shared&&p.offer.kind==='test_control_for_waiting_passengers'&&p.offer.test){
        shared.tried.push(p.offer.test);
        if(after&&after.active.ink===shared.holder&&after.active.cell!==before.active.cell&&shared.controls.includes(after.active.cell)
          &&shared.waiters.every(peer=>after.actors.some(actor=>actor.ink===peer.ink&&actor.cell===peer.cell)))
          shared.checked.push(after.active.cell);
      }
      if(after&&a.state==='NOT_FINISHED'&&b.levels_completed===a.levels_completed)measureHeldArrival(h,before,after,b,a);
      if (p.offer.battery && (a.state==='GAME_OVER' || !after && a.state==='NOT_FINISHED' && b.levels_completed===a.levels_completed))
        recordInterruptedTest(h.battery??=observedBattery(h),p.offer.battery,a.observation_ref,
          a.state==='GAME_OVER'?'game_over':'element_observation_incomplete',
          [...batteryElements(before,h,b).keys()],batteryInputs(before,h,b));
      else if(after && a.state==='NOT_FINISHED' && b.levels_completed===a.levels_completed)
        recordBatteryOutcome(h,before,after,b,a,action,p.offer.battery);
      if(step.crossing&&b.levels_completed===a.levels_completed){
        const tried=h.crossingTried??={};
        const visited=tried[step.crossing.model]??[];
        tried[step.crossing.model]=[...new Set([...visited.slice(-95),step.crossing.transition])];
        if(a.state==='GAME_OVER'||after&&crossingMatches(after,h,step.crossing)===false){
          const refusals=h.crossingRefutations??={};
          const known=refusals[step.crossing.model]??[];
          refusals[step.crossing.model]=[...new Set([...known.slice(-95),step.crossing.transition])];
        }
        if(after&&a.state==='NOT_FINISHED')for(const cell of step.crossing.placed){
          if(alternatingSurface(after.tiles.get(cell)?.pixels??[],h.shape.pitch))bindPixelSupport(after,h,a,cell);
        }
        if(after&&a.state==='NOT_FINISHED'&&step.crossing.controlProbe)
          recordCrossingControl(h,step.crossing.controlProbe,before,after,b,a);
      }
      if(step.pixelTrial){
        const trial=step.pixelTrial;
        const confirmed=after&&a.state!=='GAME_OVER'&&pixelTransportConfirmed(step,before,after,h.shape.pitch);
        if(after&&confirmed&&!step.reflectorMove){
          bindPixelSupport(after,h,a,trial.landing);
          if(trial.kind==='surface'){
            const [x,y]=point(before.active.cell),[u,v]=point(trial.source);
            const radius=Math.max(Math.abs(x-u),Math.abs(y-v));
            const fields=h.crossingRadii??={};
            if(radius>(fields[before.active.ink]?.radius??0))
              fields[before.active.ink]={radius,evidence:a.observation_ref};
          }
          if(trial.kind==='cargo'){
            h.trigger=action.action_ref;
            const substrate=h.pixelTerrain?.[trial.landing], surface=after.tiles.get(trial.landing);
            if(h.crossingContext&&h.transfer&&surface&&substrate!==undefined
              &&substrate!==h.shape.floor&&substrate!==h.shape.backing){
              h.transfer.trigger=h.trigger;
              h.transfer.triggerEvidence=a.observation_ref;
              h.transfer.support??={medium:color(b,substrate),pattern:surface.pixels.map(ink=>color(a,ink)),evidence:a.observation_ref};
            }
          }
        }else if(!confirmed&&(after||a.state==='GAME_OVER')){
          (h.pixelTrials??=[]).push(trial.key);
        }
      }
      if(a.state==='GAME_OVER' && b.state!=='GAME_OVER'){
        const failedRoute = movementLossRoute(before,step,action);
        if(failedRoute||handoff)h.terminalMovement={evidence:a.observation_ref,
          ...(failedRoute?{route:failedRoute}:{}),...(handoff?{choice:materialChoice(b,action)}:{})};
        return {events:[]};
      }
      if(!after) return {events:[]};
      rememberOpenedPassage(h,before,after,b,a);
      if(h.openedPassage&&p.offer.kind==='test_obstruction_after_observed_release'&&step.contact&&step.probeLanding){
        const source=before.tiles.get(step.contact), moved=after.tiles.get(step.probeLanding.cell);
        if(after.active.ink===step.actor&&after.active.cell===step.contact&&!portable(after.tiles.get(step.contact))
          &&portable(source)&&portable(moved)&&tileKey(source)===tileKey(moved)){
          h.openedPassage.cleared={contact:step.contact,landing:step.probeLanding.cell,glyph:tileKey(moved),evidence:a.observation_ref};
        }
      }
      learnObservedLoadEffects(h,before,after,action,b,a);
      if(step.gateLoadInquiry){
        recordGateLoadTransformation(h,before,after,step,b,a);
        if(p.offer.test)h.guarded.push(p.offer.test);
      }
      observeGateLaws(h.arrivalGateLaws??=emptyGateLaws(),gateObservation(before,h),gateObservation(after,h),
        b.observation_ref,a.observation_ref);
      refreshPixelSupports(after,h,a);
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
        else (h.relayRefutations??={})[relayTransitionKey(step.relay.before,step.relay.actor,step.relay.action)]=a.observation_ref;
      }
      const trialSupport=observedTrialSupport(h,step,before,after);
      if (step.supportTrial || step.subjectTrial) {
        if (trialSupport) {
          const substrate=before.tiles.get(trialSupport)!,surface=after.tiles.get(trialSupport)!;
          h.supports[trialSupport]=tileKey(surface);
          if (h.transfer) h.transfer.support={medium:color(b,substrate.pixels[0]!),pattern:surface.pixels.map(ink=>color(a,ink)),evidence:a.observation_ref};
        } else if (step.supportTrial && step.relay) {
          (h.relayRefutations??={})[relayTransitionKey(step.relay.before,step.relay.actor,step.relay.action)]=a.observation_ref;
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
        if (parallel?.refs.includes(a.observation_ref)) {
          const role = h.roles[before.active.ink] ??= {moved:false,contact:false,capacity:0,effects:{}};
          role.parallel = {radius:parallel.radius,evidence:a.observation_ref};
        }
        const axis: Point = [motor.dx, motor.dy];
        for (const contact of [next(before.active.cell, axis), next(before.active.cell, [-axis[0], -axis[1]])]) {
          learnProbedCargo(h, before, after, {...step, contact}, a);
        }
      }
      // A confirmed control transfer preserves the intended contact for every
      // observed actor interface. Selection and approach still prove no contact.
      const selectedContact=step.select!==undefined&&step.select!==before.active.ink&&after.active.ink===step.select;
      const approachingContact=selectedObjectTrial?.at===b.observation_ref&&selectedObjectTrial.actor===before.active.ink
        &&selectedObjectTrial.target===p.offer.target&&step.to!==undefined&&after.active.ink===before.active.ink
        &&after.active.cell===step.to;
      if(p.offer.kind==='test_observed_object_interaction'&&p.offer.test&&!step.contact&&(selectedContact||approachingContact)){
        h.selectedObjectTrial={at:a.observation_ref,actor:after.active.ink,test:p.offer.test,target:p.offer.target};
      }
      if (step.select !== undefined && p.offer.test && (p.offer.kind === 'compare_controller_for_cooperative_coverage'
        || p.offer.kind === 'verify_controller_for_cooperative_coverage')) h.guarded.push(p.offer.test);
      learnParallelMotion(h,before,after,action,a);
      learnCrossingRole(h,before,after,action,a);
      learnDirectionalExchange(h,before,after,action.action_ref,a);
      if(step.cargoExchangeTrial&&p.offer.test){
        h.guarded.push(p.offer.test);
        const trial=step.cargoExchangeTrial;
        if(trial.receiver!==undefined&&after.active.ink===before.active.ink
          &&after.active.cell===trial.site&&tileKey(after.tiles.get(before.active.cell))===trial.glyph
          &&after.actors.some(actor=>actor.ink===trial.receiver
            &&actor.cell===before.actors.find(peer=>peer.ink===trial.receiver)?.cell)){
          h.cargoHandoff={opener:before.active.ink,receiver:trial.receiver,entrance:trial.site,
            source:before.active.cell,glyph:trial.glyph,evidence:a.observation_ref};
        }
      }
      if(step.cargoHandoff&&step.to&&after.active.cell!==step.to&&p.offer.test)h.guarded.push(p.offer.test);
      if(step.hydraulicTrial&&(after.active.cell===step.hydraulicTrial||step.hydraulicRelease))
        learnPlatformPhase(before,after,h,b,a,step.hydraulicTrial);
      learnMobileSupportMotion(h,before,after,action,b,a);
      if(!step.hydraulicTrial)bindObservedPlatformPhase(before,after,h,b,a);
      if(step.mirrorHoldTrial){
        const witness=mirrorHoldingReturn(step.mirrorHoldTrial,before,after,step.actor);
        if(witness)h.mirrorHold={actor:step.actor,witness,references:[b.observation_ref,a.observation_ref]};
        else h.mirrorHoldRefuted=[...new Set([...(h.mirrorHoldRefuted??[]).slice(-23),step.mirrorHoldTrial.attempt])];
      }
      const staging=h.stagedSurfaces;
      const calibratedPush=staging&&!step.stagedSurface&&p.offer.kind==='calibrate_actor_action'&&before.active.ink===staging.pusher
        &&stagedReturn(staging,{...step,stagedSurface:'push'},before,after);
      if(staging&&(step.stagedSurface||calibratedPush)){
        if(!calibratedPush&&!stagedReturn(staging,step,before,after))delete h.stagedSurfaces;
        else if(step.stagedSurface==='push'||calibratedPush){
          staging.remaining--;
          staging.cargo=staging.cargo.map(cell=>next(cell,staging.axis));
          staging.evidence.push(a.observation_ref);
        }else {
          for(const site of staging.sites)bindPixelSupport(after,h,a,site.cell);
          delete h.stagedSurfaces;
          return {events:[]};
        }
      }
      const prepared=supportConversionReturn(h,before,after,action,b,a);
      if(step.surfaceProbe&&prepared?.site!==step.surfaceProbe.landing)h.guarded.push(step.surfaceProbe.attempt);
      const opened=h.openedPassage, question=opened?.surface;
      if(opened&&question&&prepared?.site===question.landing&&prepared.cargo===question.cargo
        &&before.active.cell===question.stance&&tileKey(before.tiles.get(question.cargo))===question.cargoGlyph
        &&tileKey(before.tiles.get(question.landing))===question.mediumGlyph
        &&!pressureHeld(before,opened.control)&&!pressureHeld(after,opened.control)
        &&weightedCrossingStillHeld(after,{gate:opened.opening,controls:[],...(opened.platform?{platform:opened.platform}:{})},after.active.ink)){
        opened.cleared={contact:prepared.cargo,landing:prepared.site,glyph:prepared.proof.glyph,evidence:a.observation_ref};
      }
      if(prepared){
        h.supportConversion=prepared.proof;
        bindPixelSupport(after,h,a,prepared.site);
      }else if(step.supportConversion){
        const used=h.supportConversionTrials??=[];
        h.supportConversionTrials=[...new Set([...used.slice(-31),step.supportConversion.attempt])];
      }
      if(unplannedMaterialLoss(h,step,before,after,b,a,prepared?.site??trialSupport)){
        const failedRoute = movementLossRoute(before,step,action);
        h.materialLoss={evidence:a.observation_ref,choice:materialChoice(b,action),...(p.offer.test?{test:p.offer.test}:{}),
          ...(failedRoute?{route:failedRoute}:{})};
        return {events:[]};
      }
      const linkedConversion=observedLinkedMaterialConversion(h,step,before,after,b,a);
      if(linkedConversion){
        h.linkedConversion=linkedConversion;
        h.supports[linkedConversion.support]=tileKey(after.tiles.get(linkedConversion.support));
      }
      retainPendingExperiment(h,pendingExperiment,before,after,b,a,p,index);
      if(handoff){
        recordRepeatedTransition(h,b,a,action);
        recordCompoundGates(h,before,after,b,a);
        if(p.offer.frontierArrival===batteryState(a))h.frontierContinuation=a.observation_ref;
        else delete h.frontierContinuation;
      }
      if(p.offer.kind==='test_observed_object_interaction'&&!p.offer.testsAccessTo?.length&&step.to!==undefined
        &&!step.relay&&h.transfer?.verifiedRoster&&before.actors.length<h.transfer.verifiedRoster.colors.length){
        const prior=h.incompleteRosterReturns;
        const visits=prior?.at(-1)?.reference===b.observation_ref ? prior.slice(-18) : [{state:batteryState(b),reference:b.observation_ref}];
        visits.push({state:batteryState(a),reference:a.observation_ref});
        h.incompleteRosterReturns=visits;
        if(repeatedShortMotion(visits.map(visit=>visit.state)))h.rosterReviewAt=a.observation_ref;
      }
      recordRevisionGate(h,step,before,after,b,a);
      recordPhasedComparison(h,step,before,after,b,a);
      learnControlStroke(h,step,before,after,b,a);
      learnOpposedPassages(h,before,after,b,a);
      if(step.opposedTrial&&!h.opposedPassages){
        const attempted=h.opposedTrials??=[];
        h.opposedTrials=[...new Set([...attempted.slice(-23),step.opposedTrial.key])];
      }
      if(step.opposed){
        const phase=step.opposed;
        if(!opposedStateMatches(after,phase.proof,phase.inks,phase.selected===undefined?phase.motion.after:phase.motion.before)){
          if(phase.selected===undefined){
            const rejected=h.opposedRejected??=[];
            h.opposedRejected=[...new Set([...rejected.slice(-95),relayTransitionKey(phase.motion.before,phase.motion.actor,phase.motion.action)])];
          }
          delete h.opposedRoute;
        }else if(phase.selected===undefined)h.opposedRoute?.shift();
      }
      if(h.relayField?.revisionRelay&&!h.relay?.length&&!h.revisionRestarted&&h.relayChecked.length>=2
        &&h.revisionStartMirrors!==revisionMirrorKey(after)&&h.revisionGateLaws&&Object.keys(h.revisionGateLaws).length)
        h.revisionRestartAt=a.observation_ref;
      if(p.offer.kind==='test_gate_response_after_repeated_route'&&step.select===after.active.ink&&h.revisionCause)
        h.revisionCause={...h.revisionCause,signature:a.frame_hash};
      keepMotionEvidence(h,b,a,before,after);
      acquirePassageExitProgress(h,step,before,after,b,a);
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
      if(foundation&&matchesSupport(after,h,a,foundation))h.supports[foundation]=tileKey(after.tiles.get(foundation));
      if(step.loads&&(observed.cell!==step.to||JSON.stringify(loadCells(after))!==JSON.stringify(step.loads.to)
        || foundation&&!matchesSupport(after,h,a,foundation)))
        h.guarded.push(pressureStepKey(actor.ink,actor.cell,action.action_ref,step.loads.from,before.tiles.get(step.to!)));
      if(step.select!==undefined){
        if(observed.ink===step.select && before.actors.every(part=>after.actors.some(end=>part.ink===end.ink&&part.cell===end.cell))){
          h.selections[observed.ink]=a.observation_ref;
          const peer=after.actors.find(part=>part.ink===actor.ink), first=before.tiles.get(actor.cell)!, second=after.tiles.get(actor.cell)!;
          if(actor.ink!==observed.ink&&actor.marker!==null&&peer?.marker===null){
            const key=JSON.stringify([actor.ink,tileKey(first)]);
            if(first.pixels.every((ink,index)=>second.pixels[index]===(index===actor.marker?actor.ink:ink)))
              (h.objectSelectionGlyphs??={})[key]={glyph:tileKey(second),evidence:[b.observation_ref,a.observation_ref]};
            else if(h.objectSelectionGlyphs)delete h.objectSelectionGlyphs[key];
          }
        }else h.guarded.push(JSON.stringify([actor.ink,actor.cell,'ACTION6',step.select]));
      }else if(p.offer.kind==='calibrate_actor_action'){
        const axis=markerAxis(observed.marker,h.shape.pitch), prior=markerAxis(actor.marker,h.shape.pitch);
        const moved=observed.cell!==actor.cell;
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
      recordLayeredOpening(h,before,after,b,a);
      recordWeightedOpening(h,before,after,b,a,action);
      if(observed.ink===actor.ink&&observed.cell!==actor.cell) role.moved=true;
      if(step.to&&step.to!==observed.cell){
        h.guarded.push(JSON.stringify([actor.ink,actor.cell,action.action_ref,step.tile??step.to]));
      }
      if (p.offer.kind === 'verify_visible_transport_destination' && step.to === observed.cell && observed.ink === actor.ink) {
        recordEffectUsefulness(h.transportUsefulness ??= {}, {
          before: transportUtilityContext(before, b, actor.ink), after: transportUtilityContext(after, a, actor.ink),
          outcome: observed.cell, reference: a.observation_ref, confirmed: true,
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
        if(relayAgreement(after,h,step.relay.after,policy,'after',step.relay)){
          if(h.relayField?.mobileSupportImprint){
            for(const site of step.relay.before.supports){
              if(!step.relay.after.supports.includes(site))delete h.supports[decodeCell(site)];
            }
          }
          for(const support of step.relay.after.supports.filter(cell=>!step.relay!.before.supports.includes(cell))){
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
          if(step.capacityTrial){
            const continuing=h.groundMaterialContinuation, field=h.relayField;
            const proved=learnProbedCargo(h,before,after,{...step,contact:step.capacityTrial},a,b);
            delete h.groundMaterialContinuation;
            if(proved!==undefined&&proved>=2&&field?.measuredGround&&continuing?.length
              &&sameRelayPose(step.relay.after,continuing[0]!.before)){
              h.relayField=field;
              h.relay=continuing;
              h.relayPurpose='complete_measured_material_handoff';
            }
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
          const key=relayTransitionKey(before,actor,action);
          if((h.relayField?.measuredGround||h.relayField?.measuredMobileSupport||hasObservedTransportRoles(h))&&!h.relayRefutations?.[key]){
            (h.relayRefutations??={})[key]=a.observation_ref;
            h.relayChecked=[];
          }
          delete h.relay;
          if(step.capacityTrial)delete h.groundMaterialContinuation;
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
      if(p.offer.kind==='test_observed_object_interaction'&&step.contact&&p.offer.test){
        h.guarded.push(p.offer.test);
        const motion=observedDirections(h,actor.ink).find(dir=>dir.action===step.action.action_ref)?.axis;
        (h.objectTrialClasses??={})[objectTrialClass(before,step,motion)]=a.observation_ref;
        const pushed=learnProbedCargo(h,before,after,step,a,b);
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
          if(canPlanOnFixedGround(before,h))learnProbedCargo(h,before,after,{...step,contact:cargo},a,b);
          const trail=next(cargo,dir.axis);
          if(after.tiles.get(trail)?.object)h.lastPush={ink:actor.ink,direction:action.action_ref,object:trail};
          const prior=before.tiles.get(cursor), outcome=after.tiles.get(cursor);
          if(prior&&!prior.passable&&outcome&&!outcome.object&&!outcome.uniform){
            h.supports[cursor]=tileKey(outcome);
            rememberMaterialBody(h,before.tiles.get(next(cursor,[-dir.axis[0],-dir.axis[1]])),b,a.observation_ref);
            if(prior.uniform&&!prior.gate&&!outcome.preview&&h.transfer&&!h.transfer.support)
              h.transfer.support={medium:color(b,prior.pixels[0]!),pattern:outcome.pixels.map(ink=>color(a,ink)),evidence:a.observation_ref};
          }
        }else {
          h.guarded.push(p.offer.test);
          h.obstruction={ink:actor.ink,stance:actor.cell,object:cargo};
        }
      }
      observeMirrorTraction(h,before,after,a,action.action_ref);
      return {events:[]};
    },
    observePublicOutcome(b,a,command,first,second) {
      if(h.epoch!==b.level_epoch||b.level_epoch!==a.level_epoch)return;
      detectStagedSurfaces(h,b,a,command,first,second);
      if(!h.shape)return;
      const before=decode(first,h.shape,h),after=decode(second,h.shape,h);
      const trial=h.pendingGate;
      if(trial?.reference===b.observation_ref){
        delete h.pendingGate;
        if(before&&after&&a.state==='NOT_FINISHED'&&b.levels_completed===a.levels_completed){
          observeHeldGateResponse(h,trial,before,after,a.observation_ref);
        }
      }
      if(before&&after){
        if(a.state==='NOT_FINISHED'&&b.levels_completed===a.levels_completed)
          observeGateLaws(h.arrivalGateLaws??=emptyGateLaws(),gateObservation(before,h),gateObservation(after,h),
            b.observation_ref,a.observation_ref);
        learnObservedLoadEffects(h,before,after,command,b,a);
        refreshPixelSupports(after,h,a);
        if(h.battery && a.state==='NOT_FINISHED' && b.levels_completed===a.levels_completed)
          recordBatteryEdge(h.battery,batteryState(b),command,batteryState(a),a.observation_ref);
        if(a.state==='NOT_FINISHED'&&b.levels_completed===a.levels_completed){
          learnMobileSupportMotion(h,before,after,command,b,a);
          bindObservedPlatformPhase(before,after,h,b,a);
        }
        keepMotionEvidence(h,b,a,before,after);
        learnTransport(h,before,after,first,second,command,b,a);
        learnCrossingRole(h,before,after,command,a);
        learnDirectionalExchange(h,before,after,command.action_ref,a);
      }
    },
    currentProposalRefusal(o) {
      const material=h.groundMaterialRestart;
      if(material?.at===o.observation_ref)return {
        status:'unknown',reason:sicObservedRecoverableMaterialRoute,observation_ref:o.observation_ref,
        level_epoch:o.level_epoch,frame_hash:o.frame_hash,release_authority:false,block_unrelated_probe:true,
        recovery_evidence:{observations:material.evidence,planned_steps:material.steps.length},
      };
      const restart=h.mobileSupportRestart, entry=h.mobileSupportEntry;
      if(!restart||!entry||restart.at!==o.observation_ref)return null;
      return {status:'unknown',reason:sicObservedRecoverableSupportRoute,observation_ref:o.observation_ref,
        level_epoch:o.level_epoch,frame_hash:o.frame_hash,release_authority:false,block_unrelated_probe:true,
        recovery_evidence:{entry:entry.reference,planned_steps:restart.route.length,phase:h.hydraulic?.evidence,
          motion:Object.values(h.mobileSupportMotion??{}).map(role=>role.reference)}};
    },
    requestedStopReason(o) {
      if(h.groundMaterialRestart?.at===o.observation_ref)return sicObservedRecoverableMaterialRoute;
      if(h.mobileSupportRestart?.at===o.observation_ref)return sicObservedRecoverableSupportRoute;
      if(h.revisionRestartAt===o.observation_ref)return sicObservedMotionCycle;
      if(h.terminalMovement?.evidence===o.observation_ref)return sicObservedGameOver;
      if(h.materialLoss?.evidence===o.observation_ref)return sicObservedUnplannedMaterialLoss;
      const cycle=h.motion?.cycle;
      if(h.epoch===o.level_epoch&&h.motion?.last===o.observation_ref&&cycle
        && (h.recoveredCycles?.length??0)<2&&!h.recoveredCycles?.some(prior=>JSON.stringify(prior)===JSON.stringify(cycle)))return sicObservedMotionCycle;
      return null;
    },
    stateAfterLevelReset(o,_rows,_entry,cause) {
      if(h.battery?.pending)observeBatteryRecovery(h.battery,'level_reset',batteryState(o),o.observation_ref);
      const rejectedCrossings={...(h.crossingRefutations?{crossingRefutations:h.crossingRefutations}:{}),
        ...(h.crossingDenied?{crossingDenied:h.crossingDenied}:{})};
      if(cause===sicObservedRecoverableMaterialRoute&&h.groundMaterialRestart){
        const base={...fresh(o.level_epoch),groundMaterialRestarted:true as const,
          ...(h.transfer?{transfer:h.transfer}:{}),...(h.battery?{battery:h.battery}:{})};
        const entry=h.groundMaterialEntry;
        if(!entry||!h.shape||o.frame_hash!==entry.frame)return base;
        const field:RelayField={floor:entry.floor,goals:entry.goals,water:[],waterInks:{},arms:[],plate:null,gates:[],
          measuredGround:true,learnedMobility:true};
        const resumed={...base,shape:h.shape,roles:h.roles,directions:h.directions,selections:h.selections,
          relayField:field,relay:h.groundMaterialRestart.steps,relayPurpose:'test_two_load_capacity_for_group_access',
          groundMaterialContinuation:h.groundMaterialRestart.continuation};
        const scene=decode(_rows,h.shape,resumed);
        return scene&&sameRelayPose(relayPose(scene,resumed),entry.pose)&&matchingMeasuredGround(scene,resumed,field)?resumed:base;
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
          ...rejectedCrossings,
          ...(h.relayRefutations?{relayRefutations:h.relayRefutations}:{}),
          rejectedLossRoutes:{...h.rejectedLossRoutes,...(h.terminalMovement.route?{[h.terminalMovement.route]:h.terminalMovement.evidence}:{})},
          rejectedLossChoices:[...new Set([...(h.rejectedLossChoices??[]),...(h.terminalMovement.choice?[h.terminalMovement.choice]:[])])]};
      }
      if(cause===sicObservedUnplannedMaterialLoss&&h.materialLoss){
        return {...fresh(o.level_epoch),...(h.battery?{battery:h.battery}:{}),...(h.transfer?{transfer:h.transfer}:{}),
          ...rejectedCrossings,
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
        ...rejectedCrossings,
        ...(h.relayRefutations?{relayRefutations:h.relayRefutations}:{}),
        ...(h.rejectedLossRoutes?{rejectedLossRoutes:h.rejectedLossRoutes}:{}),
        recoveredCycles:[...(h.recoveredCycles??[]),h.motion.cycle]};
    },
    stateAfterActionUndo(entry){
      const prior=entry as unknown as History;
      if(!h.materialLoss&&!prior.pixelRelays&&!h.crossingRefutations&&!h.crossingDenied)return;
      const recovered=structuredClone(prior);
      if(recovered.pixelRelays)for(const proof of Object.values(recovered.pixelRelays))proof.checked='';
      if(h.crossingRefutations)recovered.crossingRefutations=structuredClone(h.crossingRefutations);
      if(h.crossingDenied)recovered.crossingDenied=structuredClone(h.crossingDenied);
      if(!h.materialLoss)return recovered as unknown as NativeRecord;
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
}
