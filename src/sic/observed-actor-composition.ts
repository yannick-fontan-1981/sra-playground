import { colorName } from './contact-discoveries.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativeRecord, NativeReturnAnimation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCommandLabel } from './public-command-label.ts';
import { sicObservedGameOver, sicObservedMotionCycle, sicObservedUnplannedMaterialLoss } from '../logos-engine/v6-native-types.ts';
import { findRelayPlan, forecastRelayReflection, relayTransitionKey, relayControlOccupied, relayControlWeighted, relayGateClosed, relayPlatformAvailable, type RelayDestinationDeficit, type RelayModel, type RelayState, type RelayStep, type RelayPlatform } from './observed-relay-plan.ts';
import { planHydraulicRelay, planReflectedControlAccess, planSpanApproachFoothold, reflectedControlAccess,
  releaseForSharedDestinations, reserveSpanApproach } from './observed-hydraulic-relay.ts';
import { planPlatformRelay, platformAvailable, type PlatformPose, type PlatformRelayModel, type PlatformStep } from './observed-platform-relay.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumResolutionExplanationLength } from './plan-step.ts';
import { mechanismDisposition, type ObservedMechanism } from './mechanism-evidence.ts';
import { accessBridges, boardOf, firstCargoMove, type CargoState } from './alignment-exploration.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { diagonalAperture } from './visible-reflection.ts';
import { inferFrameRoleGrid, lightness, proposeFrameRoles } from './frame-role-hypotheses.ts';
import { coverageGateChanged, coverageOpeningObserved, observeCoverage, readCoverage, registerCoverage, type Coverage } from './controlled-coverage.ts';
import { inferPieceLaw, proposeCoverage } from './plan-controlled-coverage.ts';
import { chooseTransport } from './compose-transport.ts';
import { poseId, sitePoint, readTransport, transportState, observeTransport, type TransportMemory, type TransportStep, type TransportForecast, type TransportState } from './transport-observations.ts';

export const observedActorCompositionId = 'sic_observed_actor_composition';

type Point = readonly [number, number];
type Cell = string;
type Actor = { ink: number; cell: Cell; marker: number | null };
type Shape = { pitch: number; phase: Point; mask: number[]; inks: number[]; floor: number; backing: number; supportAccent?: number;
  retainedSupports?: { ink: number; accent: number }[] };
type Direction = { action: string; axis: Point; evidence: string };
// Capacity is the length of a witnessed displacement, a lower bound.
type Role = { moved: boolean; contact: boolean; capacity: number; effects: Record<string, string>; controls?: Direction[]; pull?:string; exchanges?: RemoteExchange[];
  jointMotion?: { reach: number; evidence: string; pieceReach?: number }; exchange?: {actor?:string;cargo?:string;bent?:string} };
type ExchangePair = readonly [Cell, Cell];
type RemoteExchange = { action: string; offsets: readonly [Point, Point]; patterns: readonly [string, string]; evidence: string };
type ExchangeTrial = { cells: ExchangePair; glyphs: readonly [string, string]; sample: RemoteExchange };
type SupportLaw = { medium: string; pattern: readonly string[]; evidence: string; subject?: readonly string[] };
type ControlContrast = { control: Cell; gate: Cell };
type FatalLandingContact = { actor: number; landing: Cell; neighbor: Cell; appearance: readonly [string, string]; evidence?: string };
type ControlSurvey = { control: Cell; accent: number; ref: string;
  press?: { support: Cell; passage: Cell; closed: string; evidence: string };
  opening?: { glyph: string; evidence: string }; crossing?: string };
type RoleTransfer = { interface: string; motif: string; roles: Record<string, Role>; directions: Direction[]; trigger?: string; triggerEvidence?: string; gateReaction?: string; projectionColor?: string; support?: SupportLaw; goalColor?: string };
type History = {
  epoch: number; shape?: Shape; directions: Direction[]; roles: Record<number, Role>; selections: Record<number, string>; transfer?: RoleTransfer;
  guarded: string[]; goals: Cell[]; plates: Cell[]; supports: Record<Cell,string>; trigger?: string; gates: Record<Cell,{accent:number;open:boolean}>; switches: Record<Cell,number>;
  reflectedRoster?: string;
  cooperativeCoverage?: Coverage;
  transport?: TransportMemory;
  lastPush?: { ink: number; direction: string; object: Cell };
  obstruction?: { ink: number; stance: Cell; object: Cell };
  projectionInk?: number; relayField?: RelayField; relay?: RelayStep[]; relayChecked: string[]; relayLoads?: number[]; seenChain?: boolean; seenPlate?: boolean;
  relayDestinationDeficit?: RelayDestinationDeficit & { observation: string };
  motion?: { last: string; visits: string[]; cycle?: string[] };
  recoveredCycles?: string[][];
  pendingAlignmentProbe?: { binding: string; actor: number; last: string; sources: string[]; continueTrial?: true; selected?: true };
  completedAlignmentProbes?: Record<string, AlignmentProbeWitness>;
  sameRegionTransfers?: Record<string, AlignmentProbeWitness>;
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
  accessAnchor?: Cell;
  pendingCrossing?: AccessPlan;
  selectedObjectTrial?: { readonly observation: string; readonly offer: Offer };
  interruptedCalibration?: { readonly observation: string; readonly actor: number };
  retainedDestinationTest?: { readonly cell: Cell; readonly selected: number; readonly parked: number; readonly evidence: string;
    readonly motion?: string; readonly boundary?: string };
  regionalExchangeTest?: string;
  spanApproach?: Omit<AccessControlTrial,'control'> & { support:Cell; evidence?:string };
  destinationGroups?:Cell[][];
  mirrorPull?:{ink:number;reflector:Cell;stance:Cell;axis:Point};
  circuitTrials?:Record<number,string>;
  circuitTarget?:number;
  linkedGateRules?:Record<Cell,{control:Cell;closedWhenPressed:boolean}>;
  controlContrasts?: Record<Cell, { control: Cell; closedWhenPressed: boolean; evidence: string; provisional?: true }>;
  controlSurvey?: ControlSurvey;
  hydraulic?:{bindings:Record<number,PlatformBinding>;platforms:RelayPlatform[];evidence?:Record<Cell,string>;medium?:number;
    responsiveRims?:Record<Cell,{released:string;held:string}>};
  relayPurpose?:string;
  relayRefutations?: Record<string, string>;
  nearestRelayReflection?: string;
  relayPreviewRevision?: string;
  materialLoss?:{evidence:string;choice:string;test?:string};
  gameOverChoice?:string;
  gameOverObservation?:string;
  fatalLandingContacts?: FatalLandingContact[];
  rejectedGameOverChoices?:string[];
  rejectedLossChoices?:string[];
  exchangeTrial?: ExchangeTrial;
  contradictedExchanges?: string[];
  interruptedApproach?: InterruptedApproach;
  failedApproaches?: Record<string, FailedApproach[]>;
};
type Tile = { pixels: number[]; uniform: boolean; passable: boolean; object: boolean; plate: boolean;
  mirror: Point[] | null; preview: boolean; gate: {accent:number;open:boolean}|null; plateAccent: number|null };
type Scene = { actors: Actor[]; active: Actor; tiles: Map<Cell, Tile>; goals: Cell[]; plates: Cell[]; destinationGroups:Cell[][] };
type ObservedObject = { cell:Cell; glyph:string; kind:'actor'|'load'|'reflector'|'undetermined' };
type ControlTransfer = { source: Cell; destination: Cell; reflector: Cell; mark: number; subject: string; gates: Cell[] };
type AccessPlan = { readonly source: NativeBox; readonly footing: NativeBox; readonly landing: NativeBox; readonly evidence: string;
  readonly region: string; readonly remaining: number; readonly committing: boolean; readonly crossing?: true; readonly completes: boolean };
type AccessControlTrial = { control: Cell; accent: number; medium: number; panels: readonly { cell: Cell; frame: number }[] };
type Step = { action: NativeCommand; from: Cell; actor: number; to?: Cell; tile?: string; select?: number; contact?: Cell; relay?: RelayStep; expectedActors?: {ink:number;from:Cell;to:Cell}[];
  cargoReceipt?: { from: Cell; to: Cell; glyph: string };
  loads?: { from: Cell[]; to: Cell[]; support?: Cell }; reflectorMove?: { from: Cell; to: Cell }; controlTransfer?: ControlTransfer; platform?: PlatformStep; pressureTrial?:Cell;
  controlContrast?: ControlContrast;
  surveyStep?: 'release' | 'cross';
  coverage?: TransportForecast; transport?: TransportStep;
  roster?: {ink:number;cell:Cell}[]; probeLanding?:{cell:Cell;glyph:string}; circuitTrial?:number; supportAccess?:Cell; clearLinkedObstruction?:Cell;
  exchangeTrial?: ExchangeTrial; accessControlTrial?: AccessControlTrial; };
type Approach = { kind: 'contact' | 'alignment'; binding: string };
type TransferAlignment = { mirror: Cell; stance: Cell; destination: Cell; placement?: Cell; gain?: number;
  distanceToMarks?: number; clear?: readonly Cell[] };
type InterruptedApproach = { approach: Approach; ink: number; remaining: number; landing: Cell; evidence: string };
type FailedApproach = { prefix: string[]; interruption: InterruptedApproach };
type Offer = { ink: number; steps: Step[]; kind: string; score: number; test?: string; target?: Cell; destinations?:Cell[]; access?: AccessPlan;
  avoidsFatalLanding?: FatalLandingContact;
  alignment?: TransferAlignment;
  selectionTargets?: readonly Cell[];
  preserveDestination?: Cell;
  supportRoute?: { purpose: string; remaining: number; evidence: readonly string[] };
  continuesSelection?: true;
  unsupportedProjection?: { cell: Cell; medium: number; command: string };
  contactContrast?: string; exchangeScope?: string; approach?: Approach; resumedApproach?: InterruptedApproach; alternativeTo?: InterruptedApproach;
  earlierAlignmentProbe?: AlignmentProbeWitness };
type AlignmentProbeWitness = { stance: Cell; destination: Cell; evidence: string; sameRegion?: true };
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
function readTile(rows: NativeRows, x: number, y: number, pitch: number) {
  return Array.from({length:pitch*pitch}, (_,i) => rows[y+Math.floor(i/pitch)]![x+i%pitch]!);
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

function markedSupport(pixels: number[], mask: number[]) {
  const outside = pixels.filter((_, index) => !mask.includes(index));
  if (outside.length < 4) return;
  const [a, b, c] = outside;
  const floor = a === b || a === c ? a : b === c ? b : undefined;
  if (floor === undefined) return;
  const accents = outside.filter(ink => ink !== floor);
  return accents.length === 1 ? { floor, accent: accents[0]! } : undefined;
}

function spotPair(o: NativeObservation, rows: NativeRows): Shape | undefined {
  if (!o.available_action_refs.includes('ACTION6') || o.available_action_refs.length<5) return;
  const proposals = new Map<string, Shape>(), markedProposals = new Map<string, Shape>();
  const backing = backingColor(rows);
  for (const part of o.entities) {
    const [x,y,right,bottom] = part.bbox, pitch = right-x+1;
    if (part.rectangular || pitch<3 || pitch>7 || pitch%2===0 || pitch!==bottom-y+1 || part.area<pitch+1) continue;
    const pixels = readTile(rows,x,y,pitch);
    const mask = pixels.flatMap((ink,i) => ink===part.palette_value?[i]:[]);
    if (mask.length!==part.area || mask.length>=pixels.length-2
      || mask.some(index => !mask.includes(pixels.length-1-index))) continue;
    const support = markedSupport(pixels,mask);
    const anchor = motif(pixels,mask,support?.floor);
    if (!anchor || anchor.marker!==null) continue;
    const phase: Point = [x%pitch,y%pitch], peers: { ink: number; floor: number }[] = [];
    let anchors = 0;
    for(let v=phase[1];v+pitch<=rows.length;v+=pitch) for(let u=phase[0];u+pitch<=rows[0]!.length;u+=pitch) {
      const tile = readTile(rows,u,v,pitch);
      const other = motif(tile,mask);
      const apparentAnchor = other ?? (support ? motif(tile,mask,markedSupport(tile,mask)?.floor) : null);
      if (apparentAnchor?.ink === anchor.ink && apparentAnchor.floor === anchor.floor && apparentAnchor.marker === null) anchors++;
      if (other && other.ink !== anchor.ink && other.marker !== null && markerAxis(other.marker,pitch)) {
        const compatible = support ? tile[other.marker] === support.accent : other.floor === anchor.floor;
        if (compatible) peers.push({ ink: other.ink, floor: other.floor });
      }
    }
    const peer = peers[0];
    if (anchors!==1 || peers.length!==1 || !peer) continue;
    const inks = [anchor.ink,peer.ink].sort((a,b)=>a-b);
    const results = support ? markedProposals : proposals;
    results.set(JSON.stringify([pitch,phase,mask,inks]),{pitch,phase,mask,inks,floor:peer.floor,backing,
      ...(support ? { supportAccent: support.accent } : {}) });
  }
  const candidates = markedProposals.size ? markedProposals : proposals;
  return candidates.size===1 ? candidates.values().next().value : undefined;
}

function compatibleRoles(o:NativeObservation,previous:RoleTransfer) {
  const inputs=o.available_action_refs, known=previous.interface.split(',');
  return [...inputs].sort().join(',')===previous.interface
    ||inputs.every(ref=>known.includes(ref))&&previous.directions.some(dir=>inputs.includes(dir.action));
}

function rebindKnownActors(o:NativeObservation,rows:NativeRows,previous:RoleTransfer|undefined,current?:Shape):Shape|undefined{
  if(!previous||!compatibleRoles(o,previous))return;
  const [pitch,mask]=JSON.parse(previous.motif) as [number,number[]];
  const backing=current?.backing??backingColor(rows);
  const lattices=new Map<string,{shape:Shape;marked:number;known:number}>();
  const supported = new Map<string, { ink: number; accent: number }[]>();
  const stride=current?pitch:1;
  for(let y=current?.phase[1]??0;y+pitch<=rows.length;y+=stride)for(let x=current?.phase[0]??0;x+pitch<=rows[0]!.length;x+=stride){
    const pixels = readTile(rows,x,y,pitch), phase: Point = [x%pitch,y%pitch];
    const body=motif(pixels,mask);
    if (!body) {
      const support = markedSupport(pixels,mask);
      const peer = support && support.floor !== backing && motif(pixels,mask,support.floor);
      if (peer && peer.marker === null && previous.roles[color(o,peer.ink)]) {
        const lattice = key(phase), candidates = supported.get(lattice) ?? [];
        candidates.push({ ink: peer.ink, accent: support!.accent });
        supported.set(lattice,candidates);
      }
    }
    if(!body||body.floor===backing||body.marker!==null&&!markerAxis(body.marker,pitch))continue;
    const known=!!previous.roles[color(o,body.ink)];
    if(!known&&body.marker===null)continue;
    const id=JSON.stringify([phase,body.floor]);
    const lattice=lattices.get(id)??{shape:{pitch,phase,mask,inks:[],floor:body.floor,backing},marked:0,known:0};
    lattice.shape.inks.push(body.ink);
    if(body.marker!==null)lattice.marked++;
    if(known)lattice.known++;
    lattices.set(id,lattice);
  }
  const distinct=[...lattices.values()].filter(({shape,known})=>known>0&&new Set(shape.inks).size===shape.inks.length);
  const selected=distinct.filter(({marked})=>marked===1);
  const matches=selected.length?selected:distinct.filter(({shape,marked})=>marked===0&&shape.inks.length===1);
  if(matches.length===1){
    const shape=matches[0]!.shape;
    const onSupports = supported.get(key(shape.phase)) ?? [];
    const plain = [...lattices.values()].filter(lattice => key(lattice.shape.phase) === key(shape.phase)).flatMap(lattice => lattice.shape.inks);
    const unique = onSupports.filter(peer => !plain.includes(peer.ink)
      && onSupports.filter(candidate => candidate.ink === peer.ink).length === 1);
    if (unique.length) {
      shape.inks.push(...unique.map(peer => peer.ink));
      shape.retainedSupports = unique;
    }
    shape.inks.sort((a,b)=>a-b);
    return shape;
  }
}

function decode(rows: NativeRows, shape: Shape, history: History): Scene | null {
  const {pitch,phase,mask,floor,inks} = shape, actors: Actor[] = [], tiles = new Map<Cell,Tile>();
  const solidColors = new Map<number,Cell[]>();
  const mid = Math.floor(pitch*pitch/2);
  const pressureCorners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1];
  for(let y=phase[1];y+pitch<=rows.length;y+=pitch) for(let x=phase[0];x+pitch<=rows[0]!.length;x+=pitch){
    const cell = key([(x-phase[0])/pitch,(y-phase[1])/pitch]), pixels=readTile(rows,x,y,pitch);
    const marked=history.plates.includes(cell)||history.supports[cell]||history.platformField?.bindings[encode(cell)]||history.hydraulic?.bindings[encode(cell)];
    let body=motif(pixels,mask,marked?floor:undefined);
    if (!body && shape.supportAccent !== undefined && inks.includes(pixels[mid]!)) {
      const support = markedSupport(pixels,mask);
      if (support?.accent === shape.supportAccent) body = motif(pixels,mask,support.floor);
    }
    if (!body && shape.retainedSupports?.length) {
      const support = markedSupport(pixels,mask);
      const peer = support && support.floor !== shape.backing && motif(pixels,mask,support.floor);
      if (peer && shape.retainedSupports.some(binding => binding.ink === peer.ink && binding.accent === support!.accent)) body = peer;
    }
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
    const mirror=!body&&!object&&!uniform
      ?diagonalAperture(pixels,pitch,floor)??(pressureOverlay?diagonalAperture(pixels,pitch,floor,pressureCorners,rim):null):null;
    const onBoard=pixels.filter(value=>value===floor).length;
    const plate=!mirror&&!object && (!body||body.marker===mid) && onBoard>=pixels.length-mask.length
      && mask.every(index=>pixels[index]!==floor)
      && pixels.filter((_,i)=>!mask.includes(i)).every(value=>value===floor);
    const gateProjection=!!history.gates[cell]&&history.projectionInk!==undefined&&mask.every(index=>pixels[index]===history.projectionInk);
    const preview=overlay||gateProjection||!!(body && !inks.includes(body.ink) && body.marker===null && (body.floor===floor||history.goals.includes(cell)));
    const survey=history.controlSurvey;
    const observedPassage=survey?.press?.passage===cell?survey.press:undefined;
    const opening=observedPassage&&survey?.opening;
    const glyph=opening&&pixels.join(',');
    const gate=opening&&survey&&observedPassage&&(glyph===opening.glyph||glyph===observedPassage.closed)
      ? {accent:survey.accent,open:glyph===opening.glyph}:gateMark(pixels,pitch,floor);
    tiles.set(cell,{pixels,uniform,
      passable:gate?gate.open:onBoard>=Math.ceil(pixels.length/2)||preview||plate,object,plate,mirror,preview,gate,plateAccent:plate?pixels[mid]!:null});
    const outline = edge.every(value => value===edge[0]) && edge[0]!==floor && pixels[mid]===floor;
    if ((uniform||outline) && pixels[0]!==floor && pixels[0]!==shape.backing) {
      const list = solidColors.get(pixels[0]!) ?? [];
      list.push(cell);
      solidColors.set(pixels[0]!,list);
    }
  }
  const active=actors.filter(actor=>actor.marker!==null);
  if(!active.length&&actors.length===1&&inks.length===1)active.push(actors[0]!);
  if(actors.length!==inks.length || active.length!==1 || new Set(actors.map(a=>a.ink)).size!==inks.length) return null;
  const repeated=[...solidColors.values()].filter(cells=>cells.length===actors.length);
  const outlines=repeated.filter(cells=>cells.some(cell=>!tiles.get(cell)?.uniform));
  const soloGoal=history.goalInk===undefined?undefined:solidColors.get(history.goalInk);
  const candidateGoals=actors.length===1?(soloGoal?.length===1?[soloGoal]:[])
    :outlines.length?outlines:repeated.filter(cells=>distance(cells[0]!,cells[1]!)>1);
  const goals=history.goals.length ? history.goals : candidateGoals.length===1 ? candidateGoals[0]! : [];
  const grouped=actors.length===1?candidateGoals:repeated.filter(group=>group.some(cell=>!tiles.get(cell)?.uniform)
    ||distance(group[0]!,group[1]!)>1);
  const destinationGroups=history.destinationGroups??grouped;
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
  return {actors,active:active[0]!,tiles,goals,plates,destinationGroups};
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

function projectedExchangePeer(scene: Scene, h: History, actor: Actor, from: Cell, axis: Point,
  bodies?: ReadonlySet<Cell>): Actor | undefined {
  const exchange = h.roles[actor.ink]?.exchange;
  if (!h.shape || !exchange?.actor) return;
  const peers = scene.actors.filter(peer => peer.ink !== actor.ink);
  if (!peers.length) return;
  const [x, y] = point(from);
  if (!exchange.bent && !peers.some(peer => {
    const [u, v] = point(peer.cell), dx = u - x, dy = v - y;
    return axis[0] ? dy === 0 && Math.sign(dx) === axis[0] : dx === 0 && Math.sign(dy) === axis[1];
  })) return;
  let ray = axis;
  const visitedTurns = new Set<string>();
  for (let at = next(from, ray); at !== from; at = next(at, ray)) {
    const tile = scene.tiles.get(at);
    if (!tile || background(tile, h.shape) || tile.gate?.open === false || tile.object || bodies?.has(at)) return;
    const peer = peers.find(part => part.cell === at);
    if (peer) return peer;
    if (!tile.mirror) continue;
    const turn = JSON.stringify([at, ray]);
    const incoming = tile.mirror.findIndex(([x, y]) => x === -ray[0] && y === -ray[1]);
    if (!exchange.bent || incoming < 0 || visitedTurns.has(turn)) return;
    visitedTurns.add(turn);
    ray = tile.mirror[1 - incoming]!;
  }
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
      || h.guarded.includes(JSON.stringify([actor.ink,cell,direction.action,tileKey(tile)]))
      || projectedExchangePeer(scene,h,actor,cell,direction.axis,bodies)) continue;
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
    trials.push({ ...offer, alignment: { ...result, mirror, placement: to } });
  }
  return trials.sort((a, b) => b.score - a.score)[0];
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

function releaseBlockedControl(scene: Scene,h: History,o: NativeObservation, blockedLanding: FatalLandingContact | undefined): Offer | undefined {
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
  const ranked = offers.sort((a,b)=>b.score-a.score||a.steps.length-b.steps.length);
  const selected = ranked.find(offer=>!rejectActorChoice(h,o,offer.steps[0]!.action,blockedLanding));
  if (selected && blockedLanding && ranked[0]?.steps[0]?.action.action_ref === h.trigger) {
    return { ...selected, avoidsFatalLanding: blockedLanding };
  }
  return selected;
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
  const add=(actor:Actor, steps:Step[], kind:string, score:number, test?:string,target?:Cell,alignment?:TransferAlignment)=>{
    const selection=actor.ink!==active.ink;
    if(!steps.length||selection&&h.guarded.includes(JSON.stringify([active.ink,active.cell,'ACTION6',actor.ink])))return;
    const switchStep:Step={action:address(actor.cell,h.shape!),from:active.cell,actor:active.ink,select:actor.ink};
    offers.push({ink:actor.ink,steps:selection?[switchStep,...steps]:steps,kind,score:score-steps.length-(selection?4:0),
      ...(test?{test}:{}),...(target?{target}:{}),...(alignment?{alignment}:{})});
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

function independentControlPairs(scene: Scene, h: History): ControlContrast[] {
  if (!h.trigger || !h.transfer?.support || scene.plates.length < 2) return [];
  const pairs: ControlContrast[] = [];
  for (const control of scene.plates) {
    const accent = h.switches[control];
    const gates = Object.entries(h.gates).filter(([, gate]) => gate.accent === accent);
    if (accent === undefined || gates.length !== 1) return [];
    pairs.push({ control, gate: gates[0]![0] });
  }
  return new Set(pairs.map(pair => pair.gate)).size === pairs.length ? pairs : [];
}

function controlContrastReturn(before: Scene, after: Scene, pair: ControlContrast) {
  const { control, gate } = pair;
  if (pressureHeld(before, control) === pressureHeld(after, control)) return 'control_unchanged';
  if (before.plates.some(other => other !== control && pressureHeld(before, other) !== pressureHeld(after, other))) {
    return 'other_control_changed';
  }
  const prior = before.tiles.get(gate)?.gate;
  const returned = after.tiles.get(gate)?.gate;
  if (!prior || !returned || prior.accent !== returned.accent) return 'passage_obscured';
  return prior.open === returned.open ? 'passage_unchanged' : returned.open ? 'passage_opened' : 'passage_closed';
}

function observedGateContrast(before: Scene, after: Scene, pair: ControlContrast) {
  const effect = controlContrastReturn(before, after, pair);
  if (effect === 'passage_opened' || effect === 'passage_closed') {
    const held = pressureHeld(after, pair.control);
    return { closedWhenPressed: (effect === 'passage_closed') === held };
  }
}

function possibleGateContrast(before: Scene, after: Scene, pair: ControlContrast, h: History) {
  if (controlContrastReturn(before, after, pair) !== 'passage_obscured') return;
  const previous = h.gates[pair.gate], visible = after.tiles.get(pair.gate)?.gate;
  if (!previous?.open || !portable(before.tiles.get(pair.gate)) || visible?.open !== false
    || previous.accent !== visible.accent) return;
  return { closedWhenPressed: pressureHeld(after, pair.control), provisional: true as const };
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

function arrangeActors(scene:Scene,h:History):Offer|undefined{
  const candidates=scene.destinationGroups.filter(group=>group.length===scene.actors.length);
  if(scene.actors.length<2||!candidates.length||scene.actors.some(actor=>!observedDirections(h,actor.ink).length))return;
  const goals=new Set(candidates.flat()), occupants=new Set(scene.actors.map(actor=>actor.cell));
  const floor=(cell:Cell)=>{
    const tile=scene.tiles.get(cell);
    return !!tile&&!portable(tile)&&tile.gate?.open!==false
      &&(tile.passable||goals.has(cell)||occupants.has(cell)||supported(scene,h,cell));
  };
  const roster=scene.actors.map(({ink,cell})=>({ink,cell}));
  type Placement={roster:typeof roster;active:number;steps:Step[]};
  const pending:Placement[][]=[[{roster,active:scene.active.ink,steps:[]}]];
  const stateKey=(positions:typeof roster,active:number)=>JSON.stringify([arrangementKey(positions),active]);
  const seen=new Map([[stateKey(roster,scene.active.ink),0]]);
  let inspected=0;
  for(let cost=0;cost<pending.length&&inspected<6400;cost++)for(const current of pending[cost]??[]){
    if(seen.get(stateKey(current.roster,current.active))!==cost)continue;
    if(++inspected>6400)return;
    const group=candidates.find(cells=>current.roster.every(actor=>cells.includes(actor.cell)));
    if(current.steps.length&&group&&!h.arrangements?.[arrangementKey(current.roster)]){
      const ink=current.steps[0]!.actor;
      const actor=scene.actors.find(part=>part.ink===ink)!;
      const boundary=current.steps.findIndex(step=>step.actor!==ink);
      const steps=boundary<0?current.steps:current.steps.slice(0,boundary);
      return {...atOpportunity(scene,h,actor,steps,'test_complete_destination_arrangement',960-steps.length,
        arrangementKey(current.roster),steps.at(-1)!.to!),destinations:group};
    }
    for(const [index,actor] of current.roster.entries())for(const motor of observedDirections(h,actor.ink)){
      const to=next(actor.cell,motor.axis);
      if(!floor(to)||current.roster.some(peer=>peer.cell===to))continue;
      if(h.roles[actor.ink]?.pull){
        const rear=next(actor.cell,[-motor.axis[0],-motor.axis[1]]);
        if(portable(scene.tiles.get(rear))||current.roster.some(peer=>peer.cell===rear))continue;
      }
      const moved=current.roster.map((part,id)=>id===index?{ink:part.ink,cell:to}:part);
      const key=stateKey(moved,actor.ink), nextCost=cost+1+Number(actor.ink!==current.active);
      if((seen.get(key)??Infinity)<=nextCost)continue;
      seen.set(key,nextCost);
      (pending[nextCost]??=[]).push({roster:moved,active:actor.ink,steps:[...current.steps,
        {action:command(motor.action),actor:actor.ink,from:actor.cell,to,roster:current.roster}]});
    }
  }
}

function approachStep(step: Step) {
  return JSON.stringify([step.actor, step.action.action_ref, step.select, step.from, step.to, step.tile]);
}

function alignmentProbeKey(observation: NativeObservation, actor: number, binding: string) {
  return JSON.stringify([observation.frame_hash, [...observation.available_action_refs].sort(), actor, binding]);
}

function transferAccessContext(scene: Scene, actor: number) {
  const peers = scene.actors.filter(piece => piece.ink !== actor).map(piece => [piece.ink, piece.cell]);
  const mechanisms = [...scene.tiles].flatMap(([cell, tile]) => tile.object || tile.mirror || tile.gate || tile.plateAccent !== null
    ? [[cell, tile.object ? tileKey(tile) : '', tile.mirror, tile.gate, tile.plate, tile.plateAccent]] : []);
  return JSON.stringify([peers, scene.goals, scene.plates, mechanisms]);
}

function sameRegionTransferKey(context: string, observation: NativeObservation, actor: number, binding: string, action: string) {
  return JSON.stringify([context, [...observation.available_action_refs].sort(), actor, binding, action]);
}

function recordAlignmentProbe(h: History, offer: Offer, step: Step, before: NativeObservation, after: NativeObservation,
  prior: Scene, scene: Scene) {
  const pending = h.pendingAlignmentProbe;
  delete h.pendingAlignmentProbe;
  const { approach, alignment, kind, ink } = offer;
  if (approach?.kind !== 'alignment' || !alignment || after.state !== 'NOT_FINISHED') return;
  const continued = pending?.last === before.observation_ref && pending.binding === approach.binding && pending.actor === ink
    ? pending : undefined;
  const sources = continued?.sources ?? [];
  const source = alignmentProbeKey(before, ink, approach.binding);
  if (kind === 'verify_visible_transport_destination' && step.select === undefined && step.to === alignment.destination
    && scene.active.ink === ink && scene.active.cell === alignment.destination) {
    const witness = { stance: alignment.stance, destination: alignment.destination, evidence: after.observation_ref };
    const confirmed = h.completedAlignmentProbes ??= {};
    for (const key of [...sources, source]) confirmed[key] ??= witness;
    const context = transferAccessContext(prior, ink);
    const regionalKey = sameRegionTransferKey(context, before, ink, approach.binding, step.action.action_ref);
    const beforeWalk = walks(prior, h, prior.active);
    const remainedInRegion = !prior.goals.includes(alignment.destination) && beforeWalk.has(alignment.destination)
      && context === transferAccessContext(scene, ink) && [...walks(scene, h, scene.active).keys()].every(cell => beforeWalk.has(cell));
    if (remainedInRegion) (h.sameRegionTransfers ??= {})[regionalKey] ??= { ...witness, sameRegion: true };
    else if (h.sameRegionTransfers) delete h.sameRegionTransfers[regionalKey];
  } else if ((kind === 'approach_a_visible_transfer_alignment' || kind === 'verify_visible_transport_destination')
    && (step.select !== undefined ? scene.active.ink === step.select : scene.active.ink === ink && scene.active.cell === step.to)) {
    h.pendingAlignmentProbe = { binding: approach.binding, actor: ink, last: after.observation_ref,
      sources: [...new Set([...sources, source])],
      ...(offer.earlierAlignmentProbe || continued?.continueTrial ? { continueTrial: true } : {}),
      ...(step.select === ink ? { selected: true } : {}),
    };
  }
}

function draft(scene: Scene, h: History, o: NativeObservation): Offer | undefined {
  const {active}=scene;
  const role = h.roles[active.ink];
  const parked=new Set(scene.actors.filter(a=>scene.goals.includes(a.cell)).map(a=>a.ink));
  const openGoals=scene.goals.filter(cell=>!scene.actors.some(a=>a.cell===cell));
  const aim = (cell:Cell) => Math.min(40,...openGoals.map(goal=>distance(cell,goal)));
  const offers: Offer[]=[];
  const localTransfers = new Map<string, AlignmentProbeWitness>();
  const inputs = o.available_action_refs.filter(x=>x!=='ACTION6');
  const matchingDestinations = h.shape?.supportAccent !== undefined && o.available_action_refs.includes('ACTION6') && h.roles[scene.active.ink]?.moved
    && scene.actors.length > 1 && scene.goals.length === scene.actors.length ? scene.goals : undefined;
  for(const actor of scene.actors) {
    if (parked.has(actor.ink)) continue;
    const selection = actor.ink===active.ink?[]:[{action:address(actor.cell,h.shape!),from:active.cell,actor:active.ink,select:actor.ink}];
    const blockedSelection = h.guarded.includes(JSON.stringify([active.ink,active.cell,'ACTION6',actor.ink]));
    if(selection.length&&blockedSelection) continue;
    const bestKnown = h.roles[actor.ink];
    const paths = walks(scene,h,actor);
    const context = h.trigger && h.sameRegionTransfers ? transferAccessContext(scene, actor.ink) : undefined;
    const add=(steps:Step[], kind:string, score:number, test?:string, target?:Cell, approach?:Approach, alignment?:TransferAlignment)=>offers.push({
      ink:actor.ink,steps:[...selection,...steps],kind,score:score-selection.length*24,...(test?{test}:{}),...(target?{target}:{}),
      ...(approach?{approach}:{}),...(alignment?{alignment}:{}),
    });
    for(const goal of openGoals) {
      const route=paths.get(goal)?.route;
      if (route?.length) add(route,'bring_actor_to_unoccupied_destination',1000-route.length);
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
        if (knownMedium && !supportAccess) {
          const law = h.transfer?.support;
          if (!law?.subject || mechanismDisposition({ evidence: law.evidence, consumptionRisk: true, objectiveGain: false }) === 'reserve') continue;
        }
        const continues=h.lastPush?.ink===actor.ink&&h.lastPush.direction===direction.action&&h.lastPush.object===cargo;
        const probe=!bestKnown?.contact;
        const guide=aim(cargo)-aim(end);
        if(!probe && !pressure && !medium && !continues && guide<=0) continue;
        const relevance=probe?90:0;
        const kind = pressure?'compose_object_with_stationary_mark':count>1?'contrast_capacity_at_a_row_of_objects':'test_reachable_object_contact';
        const approach: Approach | undefined = kind === 'test_reachable_object_contact' && !supportAccess
          ? { kind: 'contact', binding: JSON.stringify([cell, cargo, direction.action, tileKey(tile)]) } : undefined;
        add([...route,{action:command(direction.action),from:cell,actor:actor.ink,tile:tileKey(tile),
          ...(supportAccess?{supportAccess,to:cargo,probeLanding:{cell:end,glyph:tileKey(landing)}}:{})}],
          kind,
          200+relevance+(pressure?160:0)+(medium?80:0)+(pressure||medium?guide*4:guide*2)
          +(count>1?70:0)+(continues?45:0)-route.length*7,test,cargo,approach);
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
        const approach: Approach = { kind: 'alignment', binding: JSON.stringify([cell, mirror, aperture.mirror, target]) };
        if (context && h.trigger && paths.has(target)) {
          const known = h.sameRegionTransfers?.[sameRegionTransferKey(context, o, actor.ink, approach.binding, h.trigger)];
          if (known) localTransfers.set(alignmentProbeKey(o, actor.ink, approach.binding), known);
        }
        if (route.length && !rendered) {
          const stalledStance=[actor.ink,cell].join(',');
          if(h.recoveredCycles?.some(cycle=>cycle.some(pose=>pose.split('|').includes(stalledStance))))continue;
          add(route,'approach_a_visible_transfer_alignment',540+gain*3-route.length*4,undefined,target,approach,
            {mirror,stance:cell,destination:target,gain});
        } else if(rendered){
          for(const action of h.trigger?[h.trigger]:inputs.filter(name=>!h.directions.some(d=>isDirectional(d,name)))) {
            const test=JSON.stringify([actor.ink,cell,action,target]);
            if (!h.guarded.includes(test)) add([{action:command(action),from:cell,actor:actor.ink,to:target}],
              'verify_visible_transport_destination',720+gain*5,test,target,approach,
              {mirror,stance:cell,destination:target,gain});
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
    if (actor.ink===active.ink) for (const action of inputs) {
      const direction=h.directions.find(d=>isDirectional(d,action));
      const test=JSON.stringify([actor.ink,actor.cell,action,'calibration']);
      if(direction || h.guarded.includes(test)) continue;
      add([{action:command(action),from:actor.cell,actor:actor.ink}],'calibrate_actor_action', (h.directions.length<4?520:0)+(!role?.moved?30:0),test);
    }
  }
  const ranked = offers.filter(offer => offer.steps.length).sort((a,b) => b.score-a.score || a.steps.length-b.steps.length);
  const failedHere = h.failedApproaches?.[o.frame_hash];
  const failed = (offer: Offer) => offer.approach && failedHere?.find(attempt => attempt.prefix.length <= offer.steps.length
    && attempt.prefix.every((key, i) => key === approachStep(offer.steps[i]!)))?.interruption;
  const available = ranked.filter(offer => !failed(offer));
  const confirmedProbe = (offer: Offer) => {
    if (offer.approach?.kind !== 'alignment') return undefined;
    const key = alignmentProbeKey(o, offer.ink, offer.approach.binding);
    return localTransfers.get(key) ?? h.completedAlignmentProbes?.[key];
  };
  const unchecked = available.filter(offer => !confirmedProbe(offer));
  const viable = unchecked.length ? unchecked : available;
  const best = viable[0];
  const earlierAlignmentProbe = best !== available[0] && available[0] ? confirmedProbe(available[0]) : undefined;
  const pending = h.pendingAlignmentProbe;
  if (pending?.continueTrial && pending.last === o.observation_ref && pending.actor === active.ink
    && best?.kind !== 'bring_actor_to_unoccupied_destination') {
    const continuation = unchecked.find(offer => offer.ink === active.ink && offer.approach?.kind === 'alignment'
      && offer.approach.binding === pending.binding && offer.steps[0]?.select === undefined);
    if (continuation) return { ...continuation, ...(pending.selected ? { continuesSelection: true } : {}) };
  }
  const interrupted = h.interruptedApproach;
  if (interrupted?.evidence === o.observation_ref && best?.kind !== 'bring_actor_to_unoccupied_destination') {
    const updated = viable.find(offer => offer.ink === interrupted.ink && offer.approach?.kind === interrupted.approach.kind
      && offer.approach.binding === interrupted.approach.binding && offer.steps.length <= interrupted.remaining);
    if (updated) return { ...updated, resumedApproach: interrupted, ...(earlierAlignmentProbe ? { earlierAlignmentProbe } : {}) };
  }
  const repeated = ranked[0] && failed(ranked[0]);
  return best ? { ...best, ...(repeated ? { alternativeTo: repeated } : {}),
    ...(earlierAlignmentProbe ? { earlierAlignmentProbe } : {}) } : undefined;
}


type RelayField = {
  floor: number[]; water: number[]; waterInks: Record<number,number>; plate: number|null; gates: RelayModel['gates']; arms: number[][]; goals: number[];
  unoccupiedControls?: number[];
  heldLoadControls?: number[];
  finishAtPlate?:boolean;
  learnedMobility?:boolean;
  linkedControls?:boolean;
  subjectPatterns?:{glyph:string;interior:string}[];
  settleSubjectOnControl?:boolean;
  keepSubjectOnControl?:boolean;
  experimentControls?:number[];
  platforms?:RelayPlatform[];
  independentControls?: ControlContrast[];
};
const encode=(cell:Cell)=>{const [x,y]=point(cell);return x+y*64;};
const decodeCell=(cell:number)=>key([cell%64,Math.floor(cell/64)]);
const toAxis=([x,y]:Point)=>x+y*64;
const sorted=(cells:number[])=>cells.sort((a,b)=>a-b);

function relayReflectors(scene:Scene){
  return [...scene.tiles].flatMap(([cell,tile])=>tile.mirror?[{cell:encode(cell),arms:tile.mirror.map(toAxis)}]:[])
    .sort((a,b)=>a.arms[0]!-b.arms[0]!||a.arms[1]!-b.arms[1]!||a.cell-b.cell);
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

function isRelaySubject(scene:Scene,field:Pick<RelayField,'subjectPatterns'>,cell:Cell,tile:Tile,pitch:number){
  if(tile.preview||tile.gate||tile.plate||tile.mirror||scene.actors.some(actor=>actor.cell===cell))return false;
  return field.subjectPatterns?.some(pattern=>pattern.glyph===tileKey(tile)
    ||scene.plates.includes(cell)&&pattern.interior===inset(tile.pixels,pitch))??false;
}

type PlatformBinding = {frame:number;accent:number;active:boolean};
type PlatformField = Omit<PlatformRelayModel,'floor'|'water'> & {
  floor:number[]; water:number[]; bindings:Record<number,PlatformBinding>;
};

function platformGlyph(tile:Tile|undefined,pitch:number,medium:number,accent:number,allowSharedAccent=false):PlatformBinding|undefined{
  if(!tile||tile.preview&&!allowSharedAccent||tile.pixels[Math.floor(tile.pixels.length/2)]!==accent)return;
  const corners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1],frame=tile.pixels[0]!;
  if((frame===accent&&!allowSharedAccent)||frame===medium||corners.some(index=>tile.pixels[index]!==frame))return;
  const mid=Math.floor(tile.pixels.length/2);
  const sides=tile.pixels.filter((_,index)=>index!==mid&&!corners.includes(index));
  if(sides.every(color=>color===medium))return {frame,accent,active:false};
  if(sides.every(color=>color===frame))return {frame,accent,active:true};
}

function knownResponsiveRim(h:History,cell:Cell,tile:Tile|undefined){
  const rim=h.hydraulic?.responsiveRims?.[cell];
  if(!rim)return false;
  const glyph=tileKey(tile);
  return rim.held===glyph||rim.released===glyph;
}

function mediumInk(h:History,o:NativeObservation):number|undefined{
  const stored=h.transfer?.support?.medium;
  if(stored===undefined)return;
  const ink=o.palette?o.palette.indexOf(stored):Number(stored);
  return Number.isInteger(ink)&&ink>=0?ink:undefined;
}

function isKnownMedium(tile:Tile|undefined,h:History,o:NativeObservation){
  return !!tile?.uniform&&tile.pixels[0]===mediumInk(h,o);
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

function actorInkAt(rows: NativeRows, [left, top, right, bottom]: NativeBox, ink: number) {
  return rows.slice(top, bottom + 1).reduce((sum, row) =>
    sum + row.slice(left, right + 1).filter(value => value === ink).length, 0);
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
    fatalContact: { actor: actor.ink, landing: cell, neighbor: adjacent,
      appearance: [tileKey(scene.tiles.get(cell)), tileKey(scene.tiles.get(adjacent))],
    } as FatalLandingContact,
  };
}

function witnessedFatalContact(scene: Scene, h: History, observation: NativeObservation) {
  const { shape, projectionInk } = h;
  if (!shape || projectionInk === undefined || !h.fatalLandingContacts?.length) return undefined;
  const outlined = [...scene.tiles].filter(([, tile]) => {
    const glyph = motif(tile.pixels, shape.mask);
    return glyph?.ink === projectionInk && glyph.marker === null && glyph.floor === shape.floor;
  });
  if (outlined.length !== 1) return undefined;
  const movers = observedMoverOrigins(scene, h, shape, observation);
  return h.fatalLandingContacts.find(contact => outlined[0]![0] === contact.landing && [contact.landing, contact.neighbor]
    .every((cell, index) => tileKey(scene.tiles.get(cell)) === contact.appearance[index])
    && movers.some(mover => mover.ink === contact.actor));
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

const materialChoice=(o:NativeObservation,action:NativeCommand)=>JSON.stringify([o.frame_hash,action.action_ref,action.data]);

function rejectActorChoice(h: History, o: NativeObservation, action: NativeCommand, contact?: FatalLandingContact) {
  if (contact && action.action_ref === h.trigger) return true;
  if (!h.rejectedLossChoices?.length && !h.rejectedGameOverChoices?.length) return false;
  const choice = materialChoice(o, action);
  return h.rejectedLossChoices?.includes(choice) || h.rejectedGameOverChoices?.includes(choice);
}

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

function unplannedMaterialLoss(h:History,step:Step,before:Scene,after:Scene,b:NativeObservation,a:NativeObservation,
  verifiedTransportSupports: readonly Cell[] = []){
  if(!h.transfer?.support)return false;
  const expected=step.relay?.after.supports??[];
  const unexpected=[...after.tiles.keys()].filter(cell=>{
    const at=encode(cell);
    return cell!==step.loads?.support&&cell!==step.supportAccess&&!expected.includes(at)&&!verifiedTransportSupports.includes(cell)
      &&(isKnownMedium(before.tiles.get(cell),h,b)||!!h.hydraulic?.bindings[at])
      &&!matchesSupport(before,h,b,cell)&&matchesSupport(after,h,a,cell);
  });
  if(!unexpected.length)return false;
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
  return mechanismDisposition({ evidence: a.observation_ref,
    unplannedConsumption: !testedControl||unexpected.some(cell=>!supportOpensObjective(after,h,unexpected,cell)) }) === 'recover';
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

function verifyMovementAfterPreservedSelection(scene: Scene, h: History, observation: NativeObservation, direct?: Offer): Offer | undefined {
  const selected = h.retainedDestinationTest, actor = scene.active;
  if (!selected || selected.selected !== actor.ink || scene.goals.includes(actor.cell)
    || !scene.actors.some(peer => peer.ink === selected.parked && peer.cell === selected.cell)) return;
  const open = scene.goals.filter(cell => !scene.actors.some(peer => peer.cell === cell));
  if (!open.length) return;
  const distanceToGoal = (cell: Cell) => Math.min(...open.map(goal => distance(cell, goal)));
  if (selected.motion === observation.observation_ref) {
    const frontier = [...walks(scene, h, actor).values()].sort((a, b) => distanceToGoal(a.cell) - distanceToGoal(b.cell)
      || a.route.length - b.route.length)[0];
    if (frontier?.route.length) return { ink: actor.ink, kind: 'approach_frontier_of_preserved_destination', score: 900,
      steps: frontier.route, target: frontier.cell, preserveDestination: selected.cell };
    if (direct?.kind === 'calibrate_actor_action' && direct.ink === actor.ink) return { ...direct, preserveDestination: selected.cell };
    return;
  }
  if (selected.evidence !== observation.observation_ref) return;
  const ranked = observedDirections(h, actor.ink).flatMap(direction => {
    const cell = next(actor.cell, direction.axis), tile = scene.tiles.get(cell);
    if (!tile || background(tile, h.shape!) || tile.object || tile.mirror || tile.gate?.open === false
      || scene.actors.some(peer => peer.cell === cell) || isKnownMedium(tile, h, observation)) return [];
    const supportedHere = tile.passable || supported(scene, h, cell);
    return [{ direction, cell, supportedHere, distanceToOpenGoal: distanceToGoal(cell) }];
  }).sort((a, b) => Number(b.supportedHere) - Number(a.supportedHere) || a.distanceToOpenGoal - b.distanceToOpenGoal);
  const choice = ranked[0];
  if (!choice) return;
  return { ink: actor.ink, kind: 'test_movement_after_preserving_destination', score: 900,
    steps: [{ action: command(choice.direction.action), actor: actor.ink, from: actor.cell }],
    preserveDestination: selected.cell, target: choice.cell };
}

function testControlAfterPreservedFrontier(scene: Scene, h: History, observation: NativeObservation): Offer | undefined {
  const sample = h.retainedDestinationTest;
  if (!sample || sample.boundary !== observation.observation_ref || sample.selected !== scene.active.ink
    || !observation.available_action_refs.includes('ACTION6')) return;
  const holder = scene.actors.find(actor => actor.ink === sample.parked && actor.cell === sample.cell);
  if (!holder || h.guarded.includes(JSON.stringify([scene.active.ink, scene.active.cell, 'ACTION6', holder.ink]))) return;
  const paths = walks(scene, h, holder), pitch = h.shape!.pitch, center = Math.floor(pitch * pitch / 2);
  const trials: { route: Step[]; candidate: AccessControlTrial }[] = [];
  for (const { cell: control, route } of paths.values()) {
    const tile = scene.tiles.get(control);
    if (!route.length || !(tile?.plate || tile?.preview) || tile.object || scene.goals.includes(control)) continue;
    const accent = tile.pixels[center]!;
    const panelsByMedium = new Map<number, { cell: Cell; frame: number }[]>();
    for (const [cell, panel] of scene.tiles) {
      if (cell === control || distance(cell, control) > 2 || panel.passable) continue;
      const medium = panel.pixels[center - 1]!;
      const glyph = platformGlyph(panel, pitch, medium, accent, true);
      if (!glyph || glyph.active) continue;
      const panels = panelsByMedium.get(medium) ?? [];
      panels.push({ cell, frame: glyph.frame });
      panelsByMedium.set(medium, panels);
    }
    for (const [medium, panels] of panelsByMedium) {
      if (!panels.some(panel => distance(panel.cell, control) === 1)) continue;
      trials.push({ route, candidate: { control, accent, medium, panels } });
    }
  }
  const selected = trials.sort((a, b) => b.candidate.panels.length - a.candidate.panels.length || a.route.length - b.route.length)[0];
  if (!selected) return;
  const last = selected.route.at(-1)!;
  return { ink: holder.ink, kind: 'test_matching_control_for_remaining_access', score: 900,
    steps: [actorSwitch(scene, h, holder), ...selected.route.slice(0, -1), {
      ...last, pressureTrial: selected.candidate.control, accessControlTrial: selected.candidate,
    }], target: selected.candidate.control };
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

function testExchangeFromIsolatedRegion(scene: Scene, h: History, o: NativeObservation, remaining: number): Offer | undefined {
  const deficit = h.relayDestinationDeficit;
  if (scene.actors.length !== 2 || remaining < 2 || !o.available_action_refs.includes('ACTION6')
    || !deficit || deficit.observation !== o.observation_ref || h.regionalExchangeTest
    || scene.goals.includes(scene.active.cell)) return;
  const actor = scene.actors.find(peer => peer.ink !== scene.active.ink && h.roles[peer.ink]?.exchange?.cargo);
  if (!actor || scene.goals.includes(actor.cell)
    || h.guarded.includes(JSON.stringify([scene.active.ink, scene.active.cell, 'ACTION6', actor.ink]))) return;
  const currentRegion = walks(scene, h, scene.active), otherRegion = walks(scene, h, actor);
  if (otherRegion.size >= currentRegion.size || [...otherRegion.keys()].some(cell => currentRegion.has(cell))) return;
  for (const direction of observedDirections(h, actor.ink)) {
    for (let at = next(actor.cell, direction.axis); ; at = next(at, direction.axis)) {
      const tile = scene.tiles.get(at);
      if (!tile || background(tile, h.shape!) || tile.mirror || tile.gate?.open === false
        || scene.actors.some(peer => peer.cell === at)) break;
      if (!tile.object) continue;
      if (distance(actor.cell, at) < 2 || scene.plates.includes(at) || knownResponsiveRim(h, at, tile)
        || !cardinal.some(axis => currentRegion.has(next(at, axis)))) break;
      const glyph = tileKey(tile);
      return { ink: actor.ink, kind: 'test_exchange_from_isolated_region', score: 800, target: at,
        steps: [actorSwitch(scene,h,actor), { action: command(direction.action), from: actor.cell, actor: actor.ink,
          to: at, contact: at, tile: glyph, cargoReceipt: { from: at, to: actor.cell, glyph } }] };
    }
  }
}

function hasUnassignedCenteredShape(tile: Tile, shape: Shape): boolean {
  if (tile.uniform || tile.passable || tile.plate || tile.preview || tile.plateAccent !== null) return false;
  const pixels = tile.pixels;
  const ink = pixels[Math.floor(pixels.length / 2)]!;
  if (shape.inks.includes(ink) || ink === shape.backing || ink === shape.floor) return false;
  if (new Set(pixels).size !== 2) return false;
  const foreground = pixels.flatMap((pigment, i) => pigment === ink ? [i] : []);
  return foreground.length >= 3 && foreground.every(i => pixels[pixels.length - 1 - i] === ink);
}

function testExchangeFromMarkedSurface(scene: Scene, h: History, o: NativeObservation, remaining: number): Offer | undefined {
  const shape = h.shape;
  if (!shape?.retainedSupports?.length || !scene.goals.length) return;
  const offers: Offer[] = [];
  const distanceToGoal = (at: Cell) => Math.min(...scene.goals.map(goal => distance(at, goal)));
  for (const actor of scene.actors) {
    const bound = shape.retainedSupports.find(item => item.ink === actor.ink);
    if (!bound || !h.roles[actor.ink]?.exchange?.cargo) continue;
    const origin = scene.tiles.get(actor.cell)!;
    if (markedSupport(origin.pixels, shape.mask)?.accent !== bound.accent) continue;
    const selection = actor.ink !== scene.active.ink;
    if (selection && (remaining < 2 || !o.available_action_refs.includes('ACTION6')
      || h.guarded.includes(JSON.stringify([scene.active.ink, scene.active.cell, 'ACTION6', actor.ink])))) continue;
    const walked = walks(scene, h, actor);
    for (const direction of observedDirections(h, actor.ink)) {
      for (let at = next(actor.cell, direction.axis); ; at = next(at, direction.axis)) {
        const tile = scene.tiles.get(at);
        if (!tile || background(tile, shape) || tile.gate?.open === false || tile.mirror
          || scene.actors.some(piece => piece.cell === at)) break;
        const unassigned = !scene.goals.includes(at) && hasUnassignedCenteredShape(tile, shape);
        if (!tile.object && !unassigned) continue;
        const gain = distanceToGoal(actor.cell) - distanceToGoal(at);
        const glyph = tileKey(tile);
        const test = JSON.stringify(['directional_exchange_from_mark', actor.ink, actor.cell, direction.action, at, glyph]);
        if (gain > 0 && distance(actor.cell, at) > 1 && !walked.has(at) && !h.guarded.includes(test)) {
          offers.push(atOpportunity(scene, h, actor, [{ action: command(direction.action), actor: actor.ink,
            from: actor.cell, to: at, contact: at, tile: glyph }], 'test_exchange_from_marked_surface', gain, test, at));
        }
        break;
      }
    }
  }
  return offers.sort((a, b) => b.score - a.score)[0];
}

// The same board can return after another click under a new observation reference.
const selectionSetupKey = (observation: NativeObservation, test: string) => JSON.stringify(['object_selection', observation.frame_hash, test]);

function atOpportunity(scene:Scene,h:History,actor:Actor,steps:Step[],kind:string,score:number,test:string,target:Cell):Offer {
  return {ink:actor.ink,steps:actor.ink===scene.active.ink?steps:[actorSwitch(scene,h,actor),...steps],kind,score,test,target};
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

const patternColors = (o: NativeObservation, tile: Tile | undefined) => JSON.stringify(tile?.pixels.map(ink => color(o, ink)) ?? []);
const exchangeTrialKey = (actor: number, sample: RemoteExchange) =>
  JSON.stringify(['remote_exchange', actor, sample.action, sample.offsets, [...sample.patterns].sort()]);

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

function visibleRemoteExchanges(scene: Scene, h: History, o: NativeObservation, actor: Actor) {
  const exchanges = new Map<string, string>();
  const samples = h.roles[actor.ink]?.exchanges;
  if (!samples?.length) return exchanges;
  const patterns = new Set(samples.flatMap(sample => sample.patterns));
  const locations = new Map<string, Cell[]>();
  for (const [cell, tile] of scene.tiles) {
    if (tile.uniform || scene.actors.some(peer => peer.cell === cell)) continue;
    const glyph = patternColors(o, tile);
    if (!patterns.has(glyph)) continue;
    const cells = locations.get(glyph) ?? [];
    cells.push(cell);
    locations.set(glyph, cells);
  }
  for (const sample of samples) {
    if (h.contradictedExchanges?.includes(exchangeTrialKey(actor.ink, sample))) continue;
    const [a, b] = sample.patterns.map(pattern => locations.get(pattern));
    if (a?.length !== 1 || b?.length !== 1) continue;
    const [[x, y], [u, v]] = sample.offsets;
    if (next(a[0]!, [u - x, v - y]) === b[0] || next(b[0]!, [u - x, v - y]) === a[0]) {
      exchanges.set(sample.action, sample.evidence);
    }
  }
  return exchanges;
}

function boundExchange(scene: Scene, trial: ExchangeTrial) {
  return trial.cells.every((cell, index) => tileKey(scene.tiles.get(cell)) === trial.glyphs[index]);
}

function reversedExchange(before: Scene, after: Scene, trial: ExchangeTrial) {
  return boundExchange(before, trial) && !!remoteSwap(before, after)?.every((cell, index) => cell === trial.cells[index]);
}

function actorCellFocus(shape: Shape, cell: Cell, label: string) {
  const { phase, pitch } = shape;
  const [column, row] = point(cell), left = phase[0] + column * pitch, top = phase[1] + row * pitch;
  return { label, box: [left, top, left + pitch - 1, top + pitch - 1] as NativeBox };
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

function reverseExchangeOffer(scene: Scene, h: History, o: NativeObservation): Offer | undefined {
  const trial = h.exchangeTrial;
  if (!trial || trial.sample.evidence !== o.observation_ref || !o.available_action_refs.includes(trial.sample.action)
    || !boundExchange(scene, trial)) return;
  const { ink, cell } = scene.active;
  return { ink, kind: 'verify_remote_exchange_reversal', score: 150,
    steps: [{ action: command(trial.sample.action), actor: ink, from: cell, exchangeTrial: trial }] };
}

function testObservedObjects(scene:Scene,h:History,o:NativeObservation,objects:readonly ObservedObject[]):Offer|undefined{
  const opportunities:Offer[]=[];
  let contrast: { score: number; evidence: string } | undefined;
  const unsupported = unsupportedActorProjection(scene, h, o);
  let deferredProjectedTest = false;
  const occupied=new Set(objects.map(object=>object.cell));
  const commands=h.available?.filter(ref=>ref!=='ACTION6')??[];
  for(const actor of scene.actors){
    if(actor.ink!==scene.active.ink&&h.guarded.includes(JSON.stringify([scene.active.ink,scene.active.cell,'ACTION6',actor.ink])))continue;
    const reachable=walks(scene,h,actor,occupied);
    const directions=observedDirections(h,actor.ink);
    const knownExchanges = visibleRemoteExchanges(scene, h, o, actor);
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
          if(h.guarded.includes(test)||actor.ink!==scene.active.ink&&h.guarded.includes(selectionSetupKey(o,test)))continue;
          if (unsupported && ref === unsupported.command && actor.ink === scene.active.ink && stance === scene.active.cell) {
            deferredProjectedTest = true;
            continue;
          }
          const score = 45 + (object.kind === 'undetermined' ? 20 : 0) - approach.route.length;
          const remote = !motion && matchingRemoteExchange(scene, h, o, actor, stance, ref);
          if (remote) {
            if (!contrast || score > contrast.score) contrast = { score, evidence: remote.evidence };
            continue;
          }
          const exchangeScope = !motion ? knownExchanges.get(ref) : undefined;
          if (exchangeScope && (!contrast || score > contrast.score)) contrast = { score, evidence: exchangeScope };
          const contact={action:command(ref),actor:actor.ink,from:stance,contact:object.cell,tile:object.glyph,
            ...(probeLanding?{probeLanding}:{})};
          const offer = atOpportunity(scene,h,actor,[...approach.route,contact],'test_observed_object_interaction',
            exchangeScope ? score - 24 : score,test,object.cell);
          if (exchangeScope) offer.exchangeScope = exchangeScope;
          opportunities.push(offer);
        }
      }
    }
  }
  opportunities.sort((a,b)=>b.score-a.score||a.steps.length-b.steps.length);
  const continuation = h.selectedObjectTrial?.observation === o.observation_ref ? h.selectedObjectTrial.offer : undefined;
  const retained = continuation ? opportunities.filter(offer => offer.ink === continuation.ink && offer.steps[0]?.select === undefined) : [];
  const chosen = retained.find(offer => offer.test === continuation?.test)
    ?? retained.find(offer => offer.target === continuation?.target) ?? retained[0] ?? opportunities[0];
  if (chosen && !chosen.exchangeScope && contrast && contrast.score >= chosen.score) chosen.contactContrast = contrast.evidence;
  if (chosen && deferredProjectedTest && unsupported) chosen.unsupportedProjection = unsupported;
  return chosen;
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
        if(h.guarded.includes(test)||actor.ink!==scene.active.ink&&h.guarded.includes(selectionSetupKey(o,test)))continue;
        const proved=h.roles[actor.ink]?.capacity??0;
        const extending=n>1&&n>proved;
        if(extending&&(proved<2||!(landing?.passable||supported(scene,h,last))))continue;
        const kind=extending?'test_extended_chain_capacity':n>1?'test_reachable_chain_composition':'test_reachable_object_composition';
        pending.push(atOpportunity(scene,h,actor,[...route,{action:command(dir.action),from:cell,actor:actor.ink,tile:tileKey(contact)}],
          kind,(n>1?85:35)-route.length,test,cargo));
      }
    }
  }
  return pending.sort((a,b)=>b.score-a.score||a.steps.length-b.steps.length);
}

function hasComplementaryTransport(scene: Scene,h: History) {
  return scene.actors.some(actor=>h.roles[actor.ink]?.exchange?.cargo
    &&scene.actors.some(other=>other.ink!==actor.ink&&h.roles[other.ink]?.effects.push_object));
}

function relayField(scene:Scene,h:History,o:NativeObservation,objects:readonly ObservedObject[]):RelayField|undefined {
  const traction=scene.actors.some(actor=>h.roles[actor.ink]?.pull);
  const pressureTrial=traction&&scene.plates.length===1;
  if(scene.goals.length!==2||!h.trigger&&!pressureTrial)return;
  const mirrors=relayReflectors(scene);
  if(!mirrors.length)return;
  const law=h.transfer?.support;
  const hydraulic=h.hydraulic;
  const observedGates=Object.entries(h.gates);
  const linkedControls=mirrors.length>1;
  if(linkedControls&&(!traction&&!hasComplementaryTransport(scene,h)||!h.trigger||!h.transfer?.gateReaction||!law||!observedGates.length))return;
  const controlConstraints=openRelayControls(scene,h);
  const released=scene.plates.length>0&&observedGates.length>0&&scene.plates.every(cell=>h.releasedControls?.[cell])
    && observedGates.every(([cell,gate])=>scene.tiles.get(cell)?.gate?.open&&scene.plates.some(plate=>h.switches[plate]===gate.accent));
  const bridge=law&&(released||controlConstraints||scene.plates.length===0&&observedGates.length===0)
    && [...scene.tiles.values()].some(tile=>tile.uniform&&color(o,tile.pixels[0]!)===law.medium);
  const plate=hydraulic?decodeCell(hydraulic.platforms[0]!.control):bridge||linkedControls?null:scene.plates[0]??null;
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
  }else if(!bridge){
    if(plate===null||scene.plates.length!==1||!h.transfer?.gateReaction)return;
    const ink=h.switches[plate];
    const occupied=scene.actors.some(a=>a.cell===plate)||portable(scene.tiles.get(plate));
    const linked=Object.entries(h.gates).filter(([,gate])=>gate.accent===ink);
    if(!linked.some(([,gate])=>gate.open)||!linked.some(([,gate])=>!gate.open))return;
    gates=linked.map(([cell,gate])=>({cell:encode(cell),closedWhenPressed:gate.open!==occupied}));
  }
  const floor:number[]=[],water:number[]=[];
  const waterInks:Record<number,number>={};
  const subjectPatterns=!hydraulic&&(linkedControls||plate!==null&&gates.some(gate=>!gate.closedWhenPressed))&&traction&&h.trigger
    ?[...new Map(objects.filter(object=>object.kind==='undetermined'&&!scene.goals.includes(object.cell)&&!scene.plates.includes(object.cell))
      .map(object=>[object.glyph,{glyph:object.glyph,interior:inset(scene.tiles.get(object.cell)!.pixels,h.shape!.pitch)}])).values()]:[];
  const experimentControls=linkedControls&&(subjectPatterns.length||h.circuitTrials)
    ?[...new Set(gates.flatMap(gate=>gate.control===undefined?[]:[gate.control]))]:[];
  const mapObservedMedium=bridge||traction||hydraulic;
  for(const [cell,tile] of scene.tiles){
    const id=encode(cell);
    if(hydraulic?.bindings[id]){
      water.push(id);waterInks[id]=hydraulic.medium??mediumInk(h,o)!;
      continue;
    }
    if(background(tile,h.shape!)||knownResponsiveRim(h,cell,tile))continue;
    const observedMedium=mapObservedMedium&&law&&(tile.uniform||tile.preview)
      ?tile.pixels.find(ink=>color(o,ink)===law.medium):undefined;
    const knownSupport=mapObservedMedium&&law&&law.pattern.length===tile.pixels.length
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
    ...(linkedControls?{linkedControls:true}:{}),
    ...(traction?{learnedMobility:true,...(!linkedControls&&pressureTrial&&!h.seenPlate&&!subjectPatterns.length?{finishAtPlate:true}:{})}:{}),
    ...(subjectPatterns.length?{subjectPatterns,...(plate!==null?{settleSubjectOnControl:true}:{})}:{}),
    ...(experimentControls.length?{experimentControls}:{}),
    ...(bridge&&controlConstraints?controlConstraints:released&&bridge?{unoccupiedControls:scene.plates.map(encode)}:{})};
}

function independentControlField(scene: Scene, h: History, o: NativeObservation): RelayField | undefined {
  if (scene.goals.length !== scene.actors.length || !scene.actors.some(actor => h.roles[actor.ink]?.jointMotion)) return;
  const pairs = independentControlPairs(scene, h);
  const reflectors = relayReflectors(scene);
  if (!pairs.length || !reflectors.length) return;
  const gates: RelayModel['gates'] = [];
  const unmeasured: ControlContrast[] = [];
  for (const pair of pairs) {
    const law = h.controlContrasts?.[pair.gate];
    if (law?.control === pair.control) {
      gates.push({ cell: encode(pair.gate), control: encode(pair.control), closedWhenPressed: law.closedWhenPressed });
    } else unmeasured.push(pair);
  }
  const floor: number[] = [], water: number[] = [];
  const waterInks: Record<number, number> = {};
  for (const [cell, tile] of scene.tiles) {
    const site = encode(cell);
    if (isKnownMedium(tile, h, o) || matchesSupport(scene, h, o, cell)) {
      water.push(site);
      const medium = mediumInk(h, o);
      if (medium !== undefined) waterInks[site] = medium;
      if (matchesSupport(scene, h, o, cell)) h.supports[cell] = tileKey(tile);
    } else if (tile.gate ? tile.gate.open || gates.some(gate => gate.cell === site)
      : tile.passable || !!tile.mirror || portable(tile) || scene.plates.includes(cell) || scene.goals.includes(cell)
        || scene.actors.some(actor => actor.cell === cell)) floor.push(site);
  }
  return { floor, water, waterInks, plate: null, gates, arms: reflectors.map(part => part.arms), goals: scene.goals.map(encode),
    linkedControls: true, learnedMobility: true, independentControls: pairs,
    ...(unmeasured.length ? { experimentControls: unmeasured.map(pair => encode(pair.control)) } : {}) };
}

function relayPose(scene: Scene,h:History):RelayState|undefined {
  if(!h.relayField)return;
  const field=h.relayField;
  const mirrors=relayReflectors(scene);
  if(mirrors.length!==field.arms.length||mirrors.some((mirror,i)=>mirror.arms.join(',')!==field.arms[i]!.join(',')))return;
  const reflectors=mirrors.map(mirror=>mirror.cell);
  const actors=h.shape!.inks.map(ink=>encode(scene.actors.find(a=>a.ink===ink)!.cell));
  const subjects=field.subjectPatterns?sorted([...scene.tiles].flatMap(([cell,tile])=>
    isRelaySubject(scene,field,cell,tile,h.shape!.pitch)?[encode(cell)]:[])):undefined;
  const loads=sorted([...scene.tiles].filter(([cell,tile])=>{
    const id=encode(cell),binding=h.hydraulic?.bindings[id];
    return tile.object&&!subjects?.includes(id)&&!knownResponsiveRim(h,cell,tile)
      &&(!binding||!platformGlyph(tile,h.shape!.pitch,field.waterInks[id]!,binding.accent,binding.frame===binding.accent));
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
  const supports=field.water.filter(cell=>{
    const id=decodeCell(cell), tile=scene.tiles.get(id);
    const binding=h.hydraulic?.bindings[cell];
    if(binding&&platformGlyph(tile,h.shape!.pitch,field.waterInks[cell]!,binding.accent,binding.frame===binding.accent))return false;
    return !!tile&&!tile.uniform&&!tile.object&&!tile.preview&&!tile.mirror&&!actors.includes(cell)&&!subjects?.includes(cell)&&tile.pixels.every(ink=>ink!==field.waterInks[cell])
      ||!!h.supports[id]&&(actors.includes(cell)||loads.includes(cell)||reflectors.includes(cell)||supported(scene,h,id));
  });
  return {actors,loads:sorted(loads),reflectors,supports:sorted(supports),...(subjects?{subjects}:{})};
}

const relayPoseKey=(pose:RelayState)=>JSON.stringify([pose.actors,pose.loads,pose.reflectors,pose.supports,pose.subjects??[]]);
const sameRelayPose=(a:RelayState|undefined,b:RelayState)=>!!a&&relayPoseKey(a)===relayPoseKey(b);

function relayAgreement(scene:Scene,h:History,expected:RelayState){
  if(!sameRelayPose(relayPose(scene,h),expected))return false;
  const field=h.relayField!;
  const platformsAgree=field.platforms?.every(mark=>{
    if(relayControlOccupied(expected,mark.cell)||expected.supports.includes(mark.cell))return true;
    const cell=decodeCell(mark.cell),tile=scene.tiles.get(cell),binding=h.hydraulic!.bindings[mark.cell]!;
    const glyph=platformGlyph(tile,h.shape!.pitch,field.waterInks[mark.cell]!,binding.accent,binding.frame===binding.accent);
    return glyph?.frame===binding.frame&&glyph.active===relayPlatformAvailable(mark,expected)||observedProjection(scene,h,cell);
  });
  return platformsAgree!==false&&field.gates.every(gate=>{
    const seen=scene.tiles.get(decodeCell(gate.cell))?.gate;
    if(seen)return seen.open!==relayGateClosed(gate,expected,field.plate);
    return !field.linkedControls&&!field.subjectPatterns||!relayGateClosed(gate,expected,field.plate)
      && (expected.actors.includes(gate.cell)||expected.reflectors.includes(gate.cell)||expected.loads.includes(gate.cell)
        ||scene.tiles.get(decodeCell(gate.cell))?.preview);
  });
}

function relayModel(scene: Scene,h: History,field: RelayField): RelayModel {
  const inks=h.shape!.inks;
  const spare=h.available?.filter(ref=>ref!=='ACTION6'&&!h.directions.some(direction=>direction.action===ref))??[];
  const complementary=field.linkedControls&&hasComplementaryTransport(scene,h);
  return {...field,floor:new Set(field.floor),water:new Set(field.water),trigger:h.trigger??(spare.length===1?spare[0]!:'') ,
    controls:inks.map(ink=>observedDirections(h,ink).map(d=>({action:d.action,axis:toAxis(d.axis)}))),
    ...(h.relayRefutations?{refutedTransitions:new Set(Object.keys(h.relayRefutations))}:{}),
    exchanges:inks.map(ink=>h.roles[ink]?.exchange),
    capacity:inks.map(ink=>{
      const role=h.roles[ink];
      if(complementary&&role?.exchange&&!role.effects.push_object)return 0;
      return role?.capacity||(field.learnedMobility&&!field.independentControls&&!role?.pull?1:0);
    }),
    ...(h.nearestRelayReflection||field.learnedMobility?{nearestReflection:true}:{}),
    ...(field.learnedMobility?{pull:inks.map(ink=>!!h.roles[ink]?.pull),
      ...(field.plate===null||field.subjectPatterns||field.platforms?{activeActor:inks.indexOf(scene.active.ink)}:{})}:{}),
    ...(field.independentControls?{jointMotion:inks.map(ink=>{
      const motion=h.roles[ink]?.jointMotion;
      return motion&&{peerReach:motion.reach,pieceReach:motion.pieceReach??0};
    })}:{})};
}

function relayProjectionMatches(scene: Scene,step: RelayStep) {
  return step.projected.every(cell=>scene.tiles.get(decodeCell(cell))?.preview
    ||step.before.actors.includes(cell)||step.before.loads.includes(cell));
}

function narrowRelayReflection(scene: Scene,h: History,pose: RelayState,model: RelayModel,ref: string) {
  const occupied=new Set([...pose.actors,...pose.loads,...pose.reflectors,...(pose.subjects??[])]);
  const visible=[...scene.tiles.keys()].filter(cell=>observedProjection(scene,h,cell)).map(encode);
  const outlines=(sites: number[])=>sorted(sites.filter(site=>!occupied.has(site))).join(',');
  const shown=outlines(visible);
  if(!shown)return;
  const nearest=outlines(forecastRelayReflection({...model,nearestReflection:true},pose));
  const all=outlines(forecastRelayReflection({...model,nearestReflection:false},pose));
  if(shown===nearest&&shown!==all)h.nearestRelayReflection=ref;
}

function possibleSpanMarkers(scene: Scene, shape: Shape, field: RelayField) {
  const medium = [...new Set(Object.values(field.waterInks))];
  const markers = new Set<number>();
  if (medium.length !== 1) return markers;
  for (const [cell, tile] of scene.tiles) {
    const accent = tile.pixels[Math.floor(tile.pixels.length/2)]!;
    const glyph = platformGlyph(tile,shape.pitch,medium[0]!,accent,true);
    if (!tile.passable && glyph?.frame === accent && !glyph.active) markers.add(encode(cell));
  }
  return markers;
}

function spanBesideSupport(scene: Scene, shape: Shape, field: RelayField, markers: ReadonlySet<number>, support: Cell) {
  const seed = cardinal.map(axis => next(support,axis)).find(cell => markers.has(encode(cell)));
  if (!seed) return undefined;
  const medium = Object.values(field.waterInks)[0]!;
  const center = Math.floor(shape.pitch * shape.pitch / 2);
  const accent = scene.tiles.get(seed)!.pixels[center]!;
  const region = new Set([seed]);
  for (const cell of region) for (const axis of cardinal) {
    const adjacent = next(cell,axis);
    if (markers.has(encode(adjacent)) && scene.tiles.get(adjacent)?.pixels[center] === accent) region.add(adjacent);
  }
  if (region.size < 2 || region.size > 8) return undefined;
  return { support, accent, medium, panels: [...region].map(cell => ({ cell, frame: accent })) };
}

async function relayOffer(scene:Scene,h:History,remaining:number,execution?:NativeExecution,observationRef?:string):Promise<Offer|undefined> {
  const field=h.relayField;
  if(!field||!h.trigger&&!field.learnedMobility)return;
  const pose=relayPose(scene,h);
  if(!pose)return;
  const first=h.relay?.[0];
  if(first&&!sameRelayPose(pose,first.before))delete h.relay;
  else if(first&&(field.platforms||h.relayPurpose===reserveSpanApproach)&&observationRef
    &&h.shape?.inks[first.actor]===scene.active.ink&&!relayProjectionMatches(scene,first)){
    narrowRelayReflection(scene,h,pose,relayModel(scene,h,field),observationRef);
    const ruledOut=h.relayRefutations??={};
    const key=relayTransitionKey(first.before,first.actor,first.action,first.after);
    if(!ruledOut[key])h.relayChecked=[];
    ruledOut[key]=observationRef;
    h.relayPreviewRevision=observationRef;
    delete h.relay;
  }
  if(!h.relay?.length){
    const fingerprint=JSON.stringify([relayPoseKey(pose),scene.active.ink]);
    if(h.relayChecked.includes(fingerprint)||h.relayChecked.length>=4)return;
    const model=relayModel(scene,h,field);
    const search={yieldControl:execution?.yieldControl??(async()=>{}),signal:execution?.signal};
    let route:RelayStep[]|undefined;
    delete h.circuitTarget;
    delete h.relayPurpose;
    const afterRegionalExchange = h.regionalExchangeTest && h.regionalExchangeTest === observationRef;
    const markers = afterRegionalExchange ? possibleSpanMarkers(scene,h.shape!,field) : undefined;
    const opening = markers
      ? await planSpanApproachFoothold(model,pose,markers,h.shape!.inks.indexOf(scene.active.ink),remaining,search)
      : undefined;
    if(opening&&markers){
      route=opening.steps;
      h.relayPurpose=opening.purpose;
      const support=route.at(-1)?.after.supports.find(cell=>!pose.supports.includes(cell));
      if(support!==undefined)h.spanApproach=spanBesideSupport(scene,h.shape!,field,markers,decodeCell(support));
    }
    else if(field.platforms){
      const untested=scene.plates.map(encode).filter(cell=>cell!==field.plate&&!h.circuitTrials?.[cell]);
      const hydraulic=await planHydraulicRelay(model,pose,untested,search);
      const plan=hydraulic??(h.hydraulic?.medium!==undefined&&h.hydraulic.evidence?.[scene.active.cell]
        ? await planReflectedControlAccess(model,pose,h.shape!.inks.indexOf(scene.active.ink),
          new Set([...scene.tiles.keys()].filter(cell=>observedProjection(scene,h,cell)).map(encode)),remaining,search) : undefined);
      if(plan){
        route=plan.steps;
        h.relayPurpose=plan.purpose;
        if(plan.trial!==undefined)h.circuitTarget=plan.trial;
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
    if(!route?.length&&!field.platforms){
      const maxNodes=field.experimentControls?9000:field.settleSubjectOnControl?15000:field.plate===null?150000:75000;
      route=await findRelayPlan(field.experimentControls?{...model,guidingControls:field.experimentControls}:model,pose,{
        ...search,maxNodes,onUnreachableDestinations:deficit=>{
          if(observationRef)h.relayDestinationDeficit={...deficit,observation:observationRef};
        },
      });
    }
    if(execution?.signal?.aborted)return;
    h.relayChecked.push(fingerprint);
    if(!route?.length)return;
    h.relay=route;
  }
  const line=h.relay;
  const initial=line[0]!, actor=scene.actors.find(a=>a.ink===h.shape!.inks[initial.actor])!;
  if(scene.active.ink!==actor.ink)return {ink:actor.ink,steps:[actorSwitch(scene,h,actor)],
    kind:h.relayPurpose===reflectedControlAccess||h.relayPurpose===reserveSpanApproach?h.relayPurpose:'select_actor_for_relay_plan',score:650,
    ...(field.learnedMobility?{destinations:scene.goals}:{})};
  const steps:Step[]=[];
  for(const predicted of line){
    if(predicted.actor!==initial.actor||steps.length>=remaining)break;
    const from=decodeCell(predicted.before.actors[predicted.actor]!),to=decodeCell(predicted.after.actors[predicted.actor]!);
    const pressure=field.finishAtPlate&&predicted.after.actors.includes(field.plate!);
    const circuitTrial=h.circuitTarget!==undefined&&relayControlOccupied(predicted.after,h.circuitTarget)
      &&(!relayControlOccupied(predicted.before,h.circuitTarget)||predicted===line.at(-1))?h.circuitTarget:undefined;
    const contrast = circuitTrial === undefined ? undefined : field.independentControls?.find(pair => encode(pair.control) === circuitTrial);
    steps.push({action:command(predicted.action),from,actor:actor.ink,to,relay:predicted,...(pressure?{pressureTrial:to}:{}),
      ...(contrast ? { controlContrast: contrast } : circuitTrial !== undefined ? { circuitTrial } : {})});
    if(predicted.projected.length||pressure||circuitTrial!==undefined)break;
  }
  return {ink:actor.ink,steps,kind:h.relayPurpose??(h.circuitTarget!==undefined?'test_linked_control_effect':field.settleSubjectOnControl?'compose_subject_with_linked_control':field.finishAtPlate?'prepare_access_to_test_linked_control'
    :field.learnedMobility?'compose_group_destination_after_access'
    :field.plate===null?'compose_reflection_and_support_access':'compose_reflection_and_linked_gate_access'),score:800,
    ...(field.learnedMobility?{destinations:scene.goals}:{})};
}

async function offerControlSurvey(scene: Scene,h: History,o: NativeObservation,objects: readonly ObservedObject[],
  remaining: number,execution?: NativeExecution): Promise<Offer|undefined> {
  const shape=h.shape;
  if(!shape||!h.trigger||!h.transfer?.support)return;
  const survey=h.controlSurvey;
  if(survey?.press){
    if(survey.crossing)return;
    const paths=walks(scene,h,scene.active);
    if(survey.opening){
      const route=paths.get(survey.press.passage)?.route;
      if(!route?.length||route.length>remaining||scene.tiles.get(survey.press.passage)?.gate?.open!==true)return;
      const last=route.at(-1)!;
      return {ink:scene.active.ink,steps:[...route.slice(0,-1),{...last,surveyStep:'cross'}],
        kind:'test_traversal_of_the_released_passage',target:survey.press.passage,score:800};
    }
    if(scene.active.cell!==survey.control)return;
    const departure=[...paths.values()].filter(path=>path.route.length===1)
      .sort((a,b)=>distance(a.cell,survey.press!.support)-distance(b.cell,survey.press!.support))[0]?.route[0];
    if(departure)return {ink:scene.active.ink,steps:[{...departure,surveyStep:'release'}],
      kind:'compare_release_of_the_tested_control',target:survey.press.passage,score:800};
    return;
  }
  const first=h.relay?.[0];
  if(survey&&first&&sameRelayPose(relayPose(scene,h),first.before))return relayOffer(scene,h,remaining,execution,o.observation_ref);
  if(survey){
    delete h.controlSurvey;
    delete h.relay;
    delete h.relayField;
    delete h.relayPurpose;
    delete h.circuitTarget;
  }
  if(h.relayField||h.hydraulic||h.transfer.gateReaction
    ||!scene.actors.some(actor=>h.roles[actor.ink]?.exchange?.cargo))return;
  const observed=observedPlatforms(scene,h,o);
  if(!observed)return;
  const middle=Math.floor(shape.pitch**2/2);
  const marks=scene.plates.flatMap(cell=>{
    const tile=scene.tiles.get(cell);
    return tile?.plate?[tile.pixels]:[];
  });
  const candidates=[...scene.tiles].filter(([cell,tile])=>tile.passable&&!tile.object&&!tile.gate&&!tile.mirror
    &&!scene.plates.includes(cell)&&!scene.goals.includes(cell)&&!scene.actors.some(actor=>actor.cell===cell)
    &&!h.circuitTrials?.[encode(cell)]&&marks.some(mark=>mark[middle]!==tile.pixels[middle]&&mark[middle-1]===tile.pixels[middle]
      &&mark.every((value,index)=>index===middle||value===tile.pixels[index])));
  if(candidates.length!==1)return;
  const [control,tile]=candidates[0]!;
  const attempted=JSON.stringify(['control survey',o.frame_hash,control]);
  if(h.guarded.includes(attempted))return;
  const trial=structuredClone(h);
  trial.hydraulic={bindings:observed.bindings,platforms:observed.platforms};
  const terrain=relayField(scene,trial,o,objects);
  if(!terrain)return;
  trial.relayField=terrain;
  const pose=relayPose(scene,trial);
  if(!pose)return;
  const {platforms: _unmeasuredPlatforms,...ground}=terrain;
  const field: RelayField={...ground,plate:null};
  const model: RelayModel={...field,floor:new Set(field.floor),water:new Set(field.water),trigger:h.trigger,
    activeActor:shape.inks.indexOf(scene.active.ink),nearestReflection:true,trialControl:encode(control),
    controls:shape.inks.map(ink=>observedDirections(h,ink).map(direction=>({action:direction.action,axis:toAxis(direction.axis)}))),
    exchanges:shape.inks.map(ink=>h.roles[ink]?.exchange),capacity:shape.inks.map(ink=>h.roles[ink]?.capacity??0),
    pull:shape.inks.map(ink=>!!h.roles[ink]?.pull)};
  const route=await findRelayPlan(model,pose,{yieldControl:execution?.yieldControl??(async()=>{}),signal:execution?.signal,maxNodes:16000});
  if(execution?.signal?.aborted)return;
  h.guarded.push(attempted);
  if(!route?.length)return;
  h.controlSurvey={control,accent:tile.pixels[middle]!,ref:o.observation_ref};
  h.relayField=field;
  h.relay=route;
  h.circuitTarget=encode(control);
  h.relayPurpose='prepare_access_to_test_linked_control';
  return relayOffer(scene,h,remaining,execution,o.observation_ref);
}

function recordControlSurvey(before: Scene,after: Scene,h: History,b: NativeObservation,a: NativeObservation,
  step: Step,settled: NativeRows,frames: readonly NativeRows[]) {
  const survey=h.controlSurvey,shape=h.shape;
  if(!survey||!shape)return;
  const control=survey.control;
  let reviewEvidence:string;
  let focus:ReadonlyArray<readonly [Cell,string]>;
  const pressed=step.circuitTrial===encode(control)&&after.active.cell===control;
  if(pressed){
    const middle=Math.floor(shape.pitch**2/2);
    const supports=[...after.tiles.keys()].filter(cell=>isKnownMedium(before.tiles.get(cell),h,b)&&matchesSupport(after,h,a,cell));
    const changed=[...after.tiles].filter(([cell,tile])=>{
      const old=before.tiles.get(cell);
      return old?.object&&tile.object&&old.pixels[middle]===tile.pixels[middle]
        &&old.pixels[0]!==survey.accent&&tile.pixels.every((ink,index)=>index===middle||ink===survey.accent);
    });
    if(supports.length!==1||changed.length!==1||distance(supports[0]!,changed[0]![0])!==1)return;
    const support=supports[0]!,[passage,closed]=changed[0]!;
    survey.press={support,passage,closed:tileKey(closed),evidence:a.observation_ref};
    h.supports[support]=tileKey(after.tiles.get(support));
    reviewEvidence=`Occupying the mark at ${boardSquare(control)} produced a foothold at ${boardSquare(support)} and changed the object at ${boardSquare(passage)}. Release the mark to check which effects persist.`;
    focus=[[control,'Tested mark'],[support,'New foothold'],[passage,'Object that changed']];
  }else if(step.surveyStep==='release'&&survey.press){
    const {support,passage,closed}=survey.press;
    const tile=after.tiles.get(passage);
    if(!pressureHeld(before,control)||pressureHeld(after,control)||!matchesSupport(after,h,a,support)
      ||!tile||tile.object||!tile.pixels.includes(shape.floor)||tileKey(before.tiles.get(passage))!==closed||tileKey(tile)===closed)return;
    survey.opening={glyph:tileKey(tile),evidence:a.observation_ref};
    h.gates[passage]={accent:survey.accent,open:true};
    h.switches[control]=survey.accent;
    if(!h.plates.includes(control))h.plates.push(control);
    (h.releasedControls??={})[control]=a.observation_ref;
    (h.linkedGateRules??={})[passage]={control,closedWhenPressed:true};
    if(h.transfer)h.transfer.gateReaction=a.observation_ref;
    delete h.relay;
    delete h.relayField;
    h.relayChecked=[];
    reviewEvidence=`The piece left the mark at ${boardSquare(control)}. The foothold at ${boardSquare(support)} stayed in place and the marking at ${boardSquare(passage)} took on its open appearance. The next test checks whether a piece can enter it.`;
    focus=[[control,'Released control'],[support,'Foothold still present'],[passage,'Open appearance']];
  }else if(step.surveyStep==='cross'&&survey.press&&survey.opening&&after.active.cell===survey.press.passage
    &&!pressureHeld(after,control)){
    const {support,passage}=survey.press;
    survey.crossing=a.observation_ref;
    const approach=step.from===support?` from the observed foothold at ${boardSquare(support)}`:'';
    reviewEvidence=`The piece entered ${boardSquare(passage)}${approach}. This verifies access while the control is released.`;
    focus=step.from===support?[[support,'Foothold used'],[passage,'Piece on the passage']]:[[passage,'Piece on the passage']];
  }else{
    if(step.surveyStep&&before.active.cell===after.active.cell)
      h.guarded.push(JSON.stringify([step.actor,step.from,step.action.action_ref,step.tile]));
    return;
  }
  const witness=observedTrackedRegions(frames,settled,focus.map(([cell,label])=>actorCellFocus(shape,cell,label)));
  return {reviewEvidence,resolutionFinding:{verdict:'supported' as const,observed:reviewEvidence},
    ...(witness?{resolutionAnimation:witness}:{})};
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

function coverageSite(site: number, coverage: Coverage, shape: Shape): Cell {
  const [x, y] = sitePoint(coverage.grid, site) as [number, number];
  return key([Math.floor((x - shape.phase[0]) / shape.pitch), Math.floor((y - shape.phase[1]) / shape.pitch)]);
}

function describeCoverageReturn(o: NativeObservation, field: Coverage, shape: Shape, prior: TransportState, current: TransportState, rows: NativeRows, opening: boolean) {
  const square = (site: number) => boardSquare(coverageSite(site, field, shape));
  const movements = current.subjects.flatMap((site, side) => site === prior.subjects[side] ? []
    : [`The ${appearance(o, field.inks[side]!)} moved from ${square(prior.subjects[side]!)} to ${square(site)}.`]);
  if (prior.active !== current.active) movements.push(`The selection mark moved to the ${appearance(o, field.inks[current.active])}.`);
  const left = prior.pieces.filter(site => !current.pieces.includes(site));
  const reached = current.pieces.filter(site => !prior.pieces.includes(site));
  const cargo = left.length === 1 && reached.length === 1
    ? `A movable piece left ${square(left[0]!)} and reached ${square(reached[0]!)}.`
    : reached.length ? `The movable pieces are now at ${current.pieces.map(square).join(' and ')}.` : 'The movable pieces stayed in place.';
  const held = field.controls.filter(site => current.pieces.includes(site)).length;
  const gate = coverageGateChanged(field, rows, current);
  const passage = opening ? 'The passage changed appearance when the last control was covered.'
    : gate === false ? 'The passage shows its closed pattern.'
    : gate ? 'The visible passage differs from its closed pattern.' : 'The passage is partly obscured in this return.';
  return [...movements, cargo,
    `${held} of ${field.controls.length} matching controls are occupied.`, passage].join(' ');
}

const exploratoryCoverage = (step: TransportForecast) => step.purpose === 'measure_direction_for_coverage';

function coverageOffer(h: History, o: NativeObservation, rows: NativeRows, remaining: number): Offer | undefined {
  const c = h.cooperativeCoverage, shape = h.shape;
  if (!c || !shape) return;
  const forecast = proposeCoverage(c, rows, o.available_action_refs, remaining, 1500);
  if (!forecast) return;
  const [action_ref, target] = forecast.command.split(':');
  if (!action_ref || !o.available_action_refs.includes(action_ref)) return;
  const [x, y] = target?.split(',').map(Number) ?? [];
  const select = action_ref === 'ACTION6' ? c.inks[forecast.expected.active] : undefined;
  if (action_ref === 'ACTION6' && (x === undefined || y === undefined || select === c.inks[forecast.from.active])) return;
  const actor = c.inks[forecast.from.active], from = coverageSite(forecast.from.subjects[forecast.from.active], c, shape);
  const step: Step = { from, actor, action: { action_ref, data: x === undefined || y === undefined ? {} : { x, y } },
    ...(select === undefined ? {} : { select }), coverage: forecast };
  return { ink: actor, steps: [step], kind: forecast.purpose, score: 1000,
    destinations: c.goals.map(site => coverageSite(site, c, shape)) };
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


function learnDirectionalExchange(h:History,before:Scene,after:Scene,action:string,o:NativeObservation) {
  const actor=before.active, moved=after.active;
  if(actor.ink!==moved.ink||actor.cell===moved.cell)return;
  const peer=before.actors.find(part=>part.ink!==actor.ink&&part.cell===moved.cell);
  const actorSwap=peer&&after.actors.some(part=>part.ink===peer.ink&&part.cell===actor.cell);
  if(before.actors.length<3&&!h.transport&&!h.roles[actor.ink]?.exchange&&!actorSwap)return;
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
  const load=before.tiles.get(moved.cell);
  const cargoSwap=portable(load)&&tileKey(load)===tileKey(after.tiles.get(actor.cell));
  if(!actorSwap&&!cargoSwap)return;
  const role=h.roles[actor.ink]??={moved:false,contact:false,capacity:0,effects:{}};
  const exchange=role.exchange??={};
  const roleKey=actorSwap?'actor':'cargo';
  const newRole=!exchange[roleKey];
  if(newRole||(bent&&!exchange.bent)){
    exchange[roleKey]??=o.observation_ref;
    if(bent)exchange.bent??=o.observation_ref;
    if(h.transfer)h.transfer.roles[color(o,actor.ink)]=role;
    if(h.relayField&&(newRole||h.relayField.platforms)){
      delete h.relay;
      h.relayChecked=[];
    }
  }
  if (actorSwap && peer) return { actor, peer, newRole };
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
    role.effects[op]=ref;
    role.effects.push_object??=ref;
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


function witnessedTransport(scene: Scene, h: History, o: NativeObservation, rows: NativeRows, remaining: number): Offer | undefined {
  const model = h.transport;
  if (!model?.swap || scene.goals.length !== 2 || scene.actors.length !== 2) return;
  const forecast = chooseTransport(model, rows, remaining, 5000);
  const plan = model.plan, transport = plan?.[0];
  if (!forecast || !plan || !transport) return;
  const [action_ref, locus] = transport.command.split(':');
  if (!action_ref || !o.available_action_refs.includes(action_ref)) return;
  const actor = model.inks[transport.state.active];
  const from = transportCell(model.grid, transport.state.subjects[transport.state.active]);
  const [x, y] = locus?.split(',').map(Number) ?? [];
  if (locus && (x === undefined || y === undefined)) return;
  const step: Step = { actor, from, transport, action: { action_ref, data: x === undefined || y === undefined ? {} : { x, y } },
    ...(locus ? { select: model.inks[transport.after.active] }
      : { to: transportCell(model.grid, transport.after.subjects[transport.after.active]) }) };
  return { ink: scene.active.ink, steps: [step], score: 220, kind: 'bring_subjects_across_observed_support', destinations: scene.goals,
    supportRoute: { purpose: forecast.purpose, remaining: plan.length, evidence: forecast.evidence } };
}

function measureTransportExchange(scene:Scene,h:History,o:NativeObservation,remaining:number):Offer|undefined {
  const m=h.transport;
  if(!m||m.swap||scene.actors.length!==2||!m.verified.every(Boolean)||Object.keys(m.motors).length!==4)return;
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
      const select = actorSwitch(scene, h, actor);
      options.push({ink:actor.ink,steps:selected?[...path.route,interaction]:[select],kind:'test_observed_object_interaction',
        test,target:contact,score:100-path.route.length-Number(!selected),
        supportRoute: { purpose: 'measure_exchange_across_gap', remaining: path.route.length + 1,
          evidence: [m.selection, dir.evidence, o.observation_ref] } });
    }
  }
  return options.sort((a,b)=>b.score-a.score).find(offer=>offer.steps.length<=remaining);
}

function coverageBounds(coverage: Coverage, locations: readonly number[]): NativeBox {
  const sites = locations.map(site => sitePoint(coverage.grid, site));
  const columns = sites.map(point => point[0]!), rows = sites.map(point => point[1]!);
  const margin = Math.floor(coverage.grid.pitch / 2);
  return [Math.min(...columns) - margin, Math.min(...rows) - margin,
    Math.max(...columns) + margin, Math.max(...rows) + margin];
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

function coverageOpeningFrame(coverage: Coverage, first: NativeRows, frames: readonly NativeRows[]) {
  const prior = readCoverage(coverage, first);
  if (!prior) return;
  const bounds = coverageBounds(coverage, [...coverage.controls, coverage.gate]);
  return observedCompletionFrame(frames, bounds, frame => {
    const state = readCoverage(coverage, frame);
    return !!state && coverageOpeningObserved(coverage, prior, state, first, frame);
  });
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
    ...(rememberedTrigger?{trigger:rememberedTrigger,...(previous?.triggerEvidence?{triggerEvidence:previous.triggerEvidence}:{})}:{}),
    ...(previous?.gateReaction?{gateReaction:previous.gateReaction}:{}),...(previous?.support?{support:previous.support}:{}),
    ...(compatible&&previous.goalColor?{goalColor:previous.goalColor}:{}),
    ...(h.projectionInk!==undefined?{projectionColor:color(o,h.projectionInk)}:{})};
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
    h.transfer.support = { medium: witness.context[0]!, pattern: witness.result, subject: witness.subject, evidence: witness.evidence };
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
function appearance(observation: NativeObservation, ink: number): string {
  const name = observation.palette && colorName(ink, observation.palette);
  return name && !name.startsWith('color ') ? name + ' piece' : 'selected piece';
}

function boardSquare(cell: Cell) {
  const [x, y] = point(cell);
  return `row ${y + 1}, column ${x + 1}`;
}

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

const relaySquare = (cell: number) => boardSquare(decodeCell(cell));
const cellsNamed = (cells: readonly number[]) => cells.map(relaySquare).join(' and ');

const controlPlanTitles: Readonly<Record<string, string>> = {
  [reflectedControlAccess]: 'Use the visible reflection to give the other piece access',
  [reserveSpanApproach]: 'Build a foothold beside the possible crossing',
  [releaseForSharedDestinations]: 'Release the control to complete both placements',
  test_movement_after_preserving_destination: 'Test movement while the other piece stays on its marked destination',
  approach_frontier_of_preserved_destination: 'Approach the nearest reachable edge with the selected piece',
  test_matching_control_for_remaining_access: 'Test the mark that may open access to the other destination',
  test_exchange_from_isolated_region: 'Bring the isolated piece into the shared region by exchange',
  test_exchange_from_marked_surface: 'Test the measured exchange to reach the other side',
  test_reflector_move_for_access: 'Test moving the diagonal piece to reach the far side',
  verify_gate_release_on_blocking_object: 'Test whether releasing the marked control clears an obstruction',
  place_weight_for_shared_gate: 'Keep the linked passage available with an object on the control',
  hold_relay_gate_with_observed_load: 'Hold the marked control with a movable object',
  compare_release_of_the_tested_control: 'Measure what changes when the tested mark is released',
  test_traversal_of_the_released_passage: 'Test whether the opened passage can be entered',
};

function actorSelectionReason(offer: Offer, index: number, actor: string) {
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
  if (offer.target !== undefined && (offer.kind === 'place_weight_for_shared_gate' || offer.kind === 'hold_relay_gate_with_observed_load')) {
    return `The route uses the ${actor} to place a movable object on the control at ${boardSquare(offer.target)}. Holding it with an object can leave the passage available while the pieces move elsewhere.`;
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
  const destinations = offer.destinations ?? h.relayField?.goals.map(decodeCell)
    ?? (h.platformField ? [decodeCell(h.platformField.goal)] : []);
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
  else if (step.to && destinations.includes(step.to)) why = `The measured move reaches the marked destination at ${boardSquare(step.to)}.`;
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
  if (detailed.length <= maximumResolutionExplanationLength) return { purpose, why, expected: detailed };
  const groups = groupLinkedFieldChanges(changes);
  const compact = [...expected, ...groups.map(group =>
    `Check the ${linkedFieldCount(group)} predicted to ${group.effect} at ${linkedFieldSites(group.cells)}.`)].join(' ');
  return { purpose, why, expected: compact.length <= maximumResolutionExplanationLength ? compact
    : [...expected, ...groups.map(group => `Check the ${linkedFieldCount(group)} predicted to ${group.effect}.`)].join(' ') };
}

function describeActorStep(o: NativeObservation, offer: Offer, step: Step, index: number, h: History) {
  if (offer.kind === 'test_exchange_from_marked_surface' && offer.target) {
    const target = boardSquare(offer.target), actor = appearance(o, offer.ink);
    return { mode: 'measurement',
      why: `The ${actor} has a measured exchange and lines up with the visible shape at ${target}. The modeled walking routes do not reach that square, and it is closer to a marked destination. ${step.select !== undefined
        ? 'Select the piece to test the exchange from its current position.' : 'Test the direction that points toward that shape.'}`,
      expected: step.select !== undefined ? 'Check that the selection mark transfers while the pieces stay in place.'
        : `Check whether the ${actor} appears at ${target}, then inspect what occupies its former square.` };
  }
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
  const landing = step.to === undefined ? undefined : boardSquare(step.to);
  const target = offer.target === undefined ? undefined : boardSquare(offer.target);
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
    return {
      why: changedPieces.length ? `The measured interaction can move a piece toward the controls at ${targets}. This step places it at ${changedPieces.map(square).join(' and ')}.`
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
  if (step.exchangeTrial) return {
    mode: 'measurement',
    why: 'The previous command made two distant patterns trade places while the selected piece and the nearby object stayed in place. Repeat the command once from the same square to check whether it reverses that exchange.',
    expected: 'Both patterns should return to their original squares. The selected piece should stay where it is.',
  };
  if (step.select !== undefined) return {
    why: offer.kind === reflectedControlAccess
      ? `The reflection put the first piece across the gap. Select the ${actor}, whose exchange can use that position to reach the other side.`
      : offer.kind === reserveSpanApproach
        ? `Both pieces can now reach the same region. Select the ${actor}, whose push can prepare a weight for a foothold beside the possible crossing.`
      : actorSelectionReason(offer, index, actor),
    expected: 'Look for the selection mark on the ' + actor + ' while the pieces stay where they are.',
  };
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
    if (offer.preserveDestination) return { mode: 'measurement',
      why: `The selected piece has reached the closest reachable square to the remaining destination. Test ${input} from here before moving the piece already on ${boardSquare(offer.preserveDestination)}.`,
      expected: 'Check whether the selected piece, a visible object or the passage changes, and whether the other destination stays occupied.' };
    return { mode: 'measurement',
      why: verifyMovement
        ? `An earlier click put the selection mark on the ${actor}. SIC uses ${input} to test an unmeasured direction and check whether this piece moves.`
        : `The board identifies the ${actor} as active. SIC uses ${input} to measure an unknown direction from this arrangement.`,
      expected: `Watch where the ${actor} goes, or whether its selection mark changes while it stays put.`,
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
  if (step.loads || step.cargoReceipt || step.reflectorMove) return {
    why: 'The selected piece is in position to try moving an object the next part of the plan depends on.',
    expected: 'Compare where the selected piece and the object end up. Check that the object leaves its original position.',
  };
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
    const mirror = offer.alignment?.mirror;
    return {
      why: mirror && step.to
        ? `The visible outline at ${boardSquare(step.to)} matches the transfer projected from ${boardSquare(step.from)} around the diagonal piece at ${boardSquare(mirror)}.${reflectionSpan(mirror, step.from, step.to)} Test whether the piece reaches that square.`
        : 'A visible pattern marks a possible landing square. SIC can try the transfer from this position and check whether the piece actually arrives there.',
      expected: `Compare the ${actor}’s actual position with the indicated landing square.`,
    };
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
  if (landing && target && (offer.kind === 'test_displacement_on_withdrawal' || offer.kind === 'test_reachable_object_contact'
    || offer.kind === 'test_unmeasured_command_near_object')) {
    const stance = boardSquare(offer.steps.at(-1)!.from);
    const test = offer.kind === 'test_displacement_on_withdrawal' ? 'check whether the object follows a step away'
      : offer.kind === 'test_unmeasured_command_near_object' ? 'test what the unmeasured command does next to it'
        : 'check whether the piece can enter its square or move the object';
    return { why: `At ${stance}, the piece will be beside the object at ${target}. Follow this route to ${test}. It has ${commandsLeft} remaining.`,
      expected: `Check that the ${actor} reaches ${landing} and the object stays at ${target} during the approach.` };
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

function changedApproach(p: Proposal, index: number, scene: Scene, observation: NativeObservation): InterruptedApproach | undefined {
  const step = p.steps[index], upcoming = p.steps[index + 1];
  const approach = p.offer.approach;
  if (!approach || observation.state !== 'NOT_FINISHED' || !step?.to || !upcoming?.to || upcoming.tile === undefined
    || scene.active.cell !== step.to || scene.active.cell !== upcoming.from || scene.active.ink !== upcoming.actor
    || !scene.tiles.has(upcoming.to) || tileKey(scene.tiles.get(upcoming.to)) === upcoming.tile) return;
  return { approach, ink: upcoming.actor, remaining: p.offer.steps.length - index - 1,
    landing: upcoming.to, evidence: observation.observation_ref };
}

const changedApproachResult = 'The next square on the route changed appearance. SIC must check it on the updated board before proceeding.';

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

function describeLinkedReturn(o: NativeObservation, h: History, step: Step, prior: Scene, scene: Scene, matched: boolean, relayVerified: boolean) {
  const movement = describeActorReturn(o, step, prior, scene, matched);
  const preparation = [movement];
  const controls = new Set([...prior.plates, ...scene.plates]);
  for (const control of controls) {
    const pressed = pressureHeld(scene, control);
    if (pressed !== pressureHeld(prior, control)) preparation.push(`The control at ${boardSquare(control)} ${pressed ? 'is now held' : 'was released'}.`);
  }
  const changes: LinkedFieldChange[] = [];
  for (const [cell, { gate }] of scene.tiles) {
    const before = prior.tiles.get(cell)?.gate;
    if (before && gate && before.accent === gate.accent && before.open !== gate.open) {
      changes.push({ cell: encode(cell), subject: 'passage', effect: gate.open ? 'open' : 'close' });
    }
  }
  const platforms = h.platformField?.platforms ?? h.relayField?.platforms ?? [];
  for (const mark of platforms) {
    const cell = decodeCell(mark.cell);
    const binding = h.platformField?.bindings[mark.cell] ?? h.hydraulic?.bindings[mark.cell];
    const medium = h.relayField?.waterInks[mark.cell] ?? mediumInk(h, o);
    if (!binding || medium === undefined || !h.shape) continue;
    const sharedAccent = binding.frame === binding.accent;
    const before = platformGlyph(prior.tiles.get(cell), h.shape.pitch, medium, binding.accent, sharedAccent);
    const after = platformGlyph(scene.tiles.get(cell), h.shape.pitch, medium, binding.accent, sharedAccent);
    if (before?.frame === binding.frame && after?.frame === binding.frame && before.active !== after.active) {
      changes.push({ cell: mark.cell, subject: 'platform', effect: after.active ? 'become available' : 'retract' });
    }
  }
  const effects: string[] = [];
  if (step.relay && relayVerified) {
    const supports = step.relay.after.supports.filter(cell => !step.relay!.before.supports.includes(cell));
    if (supports.length) effects.push(`${supports.length === 1 ? 'A new foothold' : 'New footholds'} appeared at ${cellsNamed(supports)}.`);
  }
  const verified = step.relay ? relayVerified : matched;
  if (verified) {
    const projected = step.relay?.projected ?? step.platform?.projected ?? [];
    const oldLoads = step.relay?.before.loads ?? step.platform?.before.loads ?? [];
    const changedLoads = (step.relay?.after.loads ?? step.platform?.after.loads ?? []).filter(cell => !oldLoads.includes(cell));
    if (changedLoads.length) effects.push(`The ${changedLoads.length === 1 ? 'weight' : 'weights'} reached ${cellsNamed(changedLoads)}.`);
    else if (projected.length && preparation.length === 1 && !changes.length && !effects.length) {
      effects.push(`The reflected arrangement matched the projected squares at ${cellsNamed(projected)}.`);
    }
  }
  if (!matched) {
    const actual = step.relay && relayPose(scene, h);
    if (actual && step.relay) {
      const predicted = step.relay.after;
      const unpredicted = actual.loads.find(cell => !predicted.loads.includes(cell));
      const unobserved = predicted.loads.find(cell => !actual.loads.includes(cell));
      const otherActor = actual.actors.findIndex((cell, index) => index !== step.relay!.actor && predicted.actors[index] !== cell);
      const foothold = actual.supports.find(cell => !predicted.supports.includes(cell));
      if (unpredicted !== undefined) effects.push(`The return shows a weight-like outline at ${relaySquare(unpredicted)} outside the projected weight positions.`);
      else if (unobserved !== undefined) effects.push(`The weight forecast at ${relaySquare(unobserved)} could not be tracked in that square.`);
      else if (otherActor !== -1) effects.push(`The other piece appeared at ${relaySquare(actual.actors[otherActor]!)}, where the plan expected ${relaySquare(predicted.actors[otherActor]!)}.`);
      else if (foothold !== undefined) effects.push(`The return shows an additional foothold at ${relaySquare(foothold)}.`);
    }
    if (step.relay && h.relayField) for (const gate of h.relayField.gates) {
      const cell = decodeCell(gate.cell), observed = scene.tiles.get(cell)?.gate;
      const closed = relayGateClosed(gate, step.relay.after, h.relayField.plate);
      if (observed?.open === closed) effects.push(`The model expected the passage at ${boardSquare(cell)} to be ${closed ? 'closed' : 'open'}. The return shows it ${observed.open ? 'open' : 'closed'}.`);
    }
    effects.push(step.relay ? 'The return contradicts this projected step. SIC searches again from the observed arrangement.'
      : 'The observed arrangement differs from the route forecast. SIC stops this plan.');
  }
  const past = { open: 'opened', close: 'closed', 'become available': 'became available', retract: 'retracted' };
  const groups = groupLinkedFieldChanges(changes);
  const compact = [...preparation, ...groups.map(group =>
    group.cells.length === 1 ? `The ${group.subject} at ${relaySquare(group.cells[0]!)} ${past[group.effect]}.`
      : `${linkedFieldCount(group)} ${past[group.effect]} at ${linkedFieldSites(group.cells)}.`), ...effects].join(' ');
  return compact.length <= maximumResolutionExplanationLength || !groups.length ? compact
    : [...preparation, ...groups.map(group => `${linkedFieldCount(group)} ${past[group.effect]}.`), ...effects].join(' ');
}

function witnessedAccessControl(trial: AccessControlTrial, before: Scene, after: Scene, shape: Shape,
  settled: NativeRows, frames: readonly NativeRows[]) {
  if (after.active.cell !== trial.control) return;
  const { control, accent, medium, panels } = trial;
  const opened = panels.filter(panel => {
    const initial = platformGlyph(before.tiles.get(panel.cell), shape.pitch, medium, accent, true);
    const returned = platformGlyph(after.tiles.get(panel.cell), shape.pitch, medium, accent, true);
    return initial?.frame === panel.frame && !initial.active && returned?.frame === panel.frame && returned.active;
  });
  const center = Math.floor(shape.pitch * shape.pitch / 2);
  const rims = [...before.tiles].flatMap(([cell, initial]) => {
    const returned = after.tiles.get(cell);
    if (!initial.object || !returned?.object || initial.pixels[center] !== returned.pixels[center]
      || initial.pixels[0] === returned.pixels[0]
      || after.actors.some(actor => actor.cell === cell) || before.actors.some(actor => actor.cell === cell)
      || !initial.pixels.every((value, index) => index === center || value === initial.pixels[0])
      || !returned.pixels.every((value, index) => index === center || value === returned.pixels[0])) return [];
    return [{ cell, released: tileKey(initial), held: tileKey(returned) }];
  });
  const rimResponse = rims.length === 1 ? ` The mark at ${boardSquare(rims[0]!.cell)} changed its border in place. Its role remains open.` : '';
  const observed = opened.length ? `Occupying the mark at ${boardSquare(control)} changed ${opened.length} matching ${opened.length === 1 ? 'surface' : 'surfaces'} from outlined to filled. Traversal remains to be tested.${rimResponse}`
    : `The piece reached the mark at ${boardSquare(control)}. The return leaves the proposed change to the nearby surfaces unverified.`;
  const focus = [actorCellFocus(shape, control, 'Tested mark'), ...panels.map(panel => actorCellFocus(shape, panel.cell, 'Matching surface')),
    ...(rims.length === 1 ? [actorCellFocus(shape, rims[0]!.cell, 'Mark that changed its border')] : [])];
  const witness = observedTrackedRegions(frames, settled, focus);
  return { opened, rims, reviewEvidence: observed, resolutionFinding: { verdict: opened.length ? 'supported' as const : 'undecided' as const, observed },
    ...(witness ? { resolutionAnimation: witness } : {}) };
}

function witnessedPlatformResponse(before: Scene,after: Scene,h: History,o: NativeObservation,
  settled: NativeRows,frames: readonly NativeRows[]) {
  const hydraulic=h.hydraulic,shape=h.shape,medium=hydraulic?.medium??mediumInk(h,o);
  if(!hydraulic||!shape||medium===undefined)return;
  const changed=[...new Set(hydraulic.platforms.map(platform=>decodeCell(platform.control)))].filter(cell=>
    pressureHeld(before,cell)!==pressureHeld(after,cell));
  if(changed.length!==1)return;
  const control=changed[0]!,occupied=pressureHeld(after,control);
  const linked=hydraulic.platforms.filter(mark=>decodeCell(mark.control)===control);
  if(!linked.every(mark=>{
    const cell=decodeCell(mark.cell),binding=hydraulic.bindings[mark.cell];
    if(!binding)return false;
    const prior=platformGlyph(before.tiles.get(cell),shape.pitch,medium,binding.accent,binding.frame===binding.accent);
    const returned=platformGlyph(after.tiles.get(cell),shape.pitch,medium,binding.accent,binding.frame===binding.accent);
    return prior?.frame===binding.frame&&returned?.frame===binding.frame
      &&prior.active!==returned.active&&returned.active===(occupied===mark.activeWhenPressed);
  }))return;
  (hydraulic.evidence??={})[control]=o.observation_ref;
  const effects=groupLinkedFieldChanges(linked.map(mark=>({cell:mark.cell,subject:'platform',
    effect:occupied===mark.activeWhenPressed?'become available':'retract'})));
  const observed=`The control at ${boardSquare(control)} ${occupied?'is now held':'was released'}. `
    +effects.map(group=>`${linkedFieldCount(group)} ${group.effect==='become available'?'took on an available appearance':'retracted'} at ${linkedFieldSites(group.cells)}.`).join(' ');
  const focus=[actorCellFocus(shape,control,occupied?'Held control':'Released control'),
    ...linked.map(mark=>actorCellFocus(shape,decodeCell(mark.cell),'Platform that changed'))];
  const witness=observedTrackedRegions(frames,settled,focus);
  return {reviewEvidence:observed,resolutionFinding:{verdict:'supported' as const,observed},
    ...(witness?{resolutionAnimation:witness}:{})};
}

function linkedAnimation(h: History, step: Step, before: Scene, after: Scene, frames: readonly NativeRows[]) {
  if (!h.shape || !frames.length) return;
  if (step.controlContrast && observedGateContrast(before, after, step.controlContrast)) {
    const { control, gate } = step.controlContrast;
    return showObservedCells(h.shape, after, [control, gate], frames);
  }
  if (!step.relay && !step.platform) return;
  const links = h.relayField?.platforms ?? h.platformField?.platforms ?? [];
  const relevant = new Set([
    ...(step.relay?.projected ?? step.platform?.projected ?? []),
    ...(step.relay?.after.supports ?? []).filter(cell => !step.relay!.before.supports.includes(cell)),
    ...links.flatMap(mark => [mark.cell, mark.control]),
    ...(h.relayField?.gates ?? []).map(gate => gate.cell),
    ...(step.circuitTrial === undefined ? [] : [step.circuitTrial]),
  ].map(decodeCell));
  const changed = [...relevant].filter(cell => !before.actors.some(actor => actor.cell === cell)
    && after.tiles.has(cell) && tileKey(before.tiles.get(cell)) !== tileKey(after.tiles.get(cell)));
  if (!changed.length) return undefined;
  return showObservedCells(h.shape, after, [...new Set([before.active.cell, after.active.cell, ...changed])], frames);
}

function witnessedNarrowReflection(h: History,step: Step,before: Scene,after: Scene,reference: string,
  settled: NativeRows,frames: readonly NativeRows[]) {
  const first=before.active,last=after.active;
  if(!h.shape||h.nearestRelayReflection!==reference||first.ink!==last.ink||first.cell===last.cell
    ||step.to!==last.cell||!step.relay?.projected.includes(encode(last.cell)))return;
  const tracked=[actorCellFocus(h.shape,first.cell,'Departure'),actorCellFocus(h.shape,last.cell,'Outlined arrival')];
  const animation=observedTrackedRegions(frames,settled,tracked);
  const observed=`The piece reached the nearer outlined landing at ${boardSquare(last.cell)}. The return confirms the revised transfer for this arrangement.`;
  return {reviewEvidence:observed,resolutionFinding:{verdict:'supported' as const,observed},
    ...(animation?{resolutionAnimation:animation}:{})};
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
  return proof ? { resolutionCompletion: proof, reviewEvidence: goals.length === 1
    ? 'The winning animation shows the controlled piece on the marked destination.'
    : 'The winning animation shows all of the marked destinations occupied together in one frame.' } : undefined;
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

function proposed(o: NativeObservation, offer: Offer, steps: (Step & { point_binding?: unknown })[], evidence:string[], h: History) {
  const actions=steps.map(step=>step.action), reason=offer.access
    ? offer.access.crossing ? `Cross to the ${offer.access.region} platform`
      : offer.access.committing ? `Build the crossing to the ${offer.access.region} platform` : `Reserve a movable object for the ${offer.access.region} platform`
    : offer.kind === 'calibrate_actor_action' ? 'Learn what this control does to the selected piece'
      : offer.kind === 'bring_actor_to_unoccupied_destination' ? 'Move a piece toward an empty marked destination'
        : offer.kind === 'verify_transfer_of_control' ? 'Test whether another piece receives control'
        : offer.kind === 'resume_movement_measurement_after_control_test' ? 'Resume measuring movement after confirming the second control'
        : offer.kind === 'bring_subjects_across_observed_support' ? 'Bring both pieces toward the marked destinations across observed footholds'
        : steps[0]?.exchangeTrial ? 'Check whether the same command reverses the distant exchange'
          : offer.kind === 'test_observed_object_interaction' ? 'Test how a nearby object responds to a command'
            : offer.approach?.kind === 'contact' ? 'Test how the object responds to contact'
              : offer.kind === 'approach_a_visible_transfer_alignment' ? 'Reach a position that could line up a transfer'
                : offer.kind === 'verify_visible_transport_destination' ? 'Test whether the indicated landing works'
                  : controlPlanTitles[offer.kind] ?? offer.kind.replaceAll('_',' ');
  const objectTest=offer.kind==='test_observed_object_interaction'&&offer.target!==undefined;
  const goal={kind:offer.kind,scope:o.observation_ref.split(':revision:',1)[0]!,
    subjects:offer.destinations?.map(cell=>'destination@'+cell)??(objectTest?[String(offer.ink),'object@'+offer.target]:[String(offer.ink)]),
    parentObjective:'G_official_completion',satisfactionContract:offer.destinations
      ?'observe_all_matching_destinations_occupied_together_and_check_official_outcome'
      :objectTest?'execute_contact_with_the_observed_instance_and_measure_its_return':'observe_the_predicted_actor_or_interaction'};
  const needId=sicNeedId(goal);
  const id='actor-composition:'+needId;
  const explainedSteps = steps.map((step, index) => {
    const survey=h.controlSurvey;
    const surveyedPassage=survey?.press?.passage;
    const explanation = step.surveyStep==='release'&&survey&&surveyedPassage ? {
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
    const continued = index === 0 && offer.continuesSelection && explanation?.why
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
    const avoided = index === 0 ? offer.avoidsFatalLanding : undefined;
    const observedLoss = avoided
      ? `A transfer to ${boardSquare(avoided.landing)} ended the level as the sprite at ${boardSquare(avoided.neighbor)} moved onto the landing. SIC changes the reflector alignment before testing another transfer.`
      : '';
    const verified = index === 0 ? offer.earlierAlignmentProbe : undefined;
    const earlierTest = verified?.sameRegion
      ? `The earlier transfer reached ${boardSquare(verified.destination)} and added no reachable cells. The measured movements still give a walking route to that landing, so SIC gives another option priority.`
      : verified
        ? `From this same board, SIC already tested the alignment at ${boardSquare(verified.stance)} and reached ${boardSquare(verified.destination)}. SIC gives another option priority.`
        : '';
    const why = [topology, deferredWhy, observedLoss, earlierTest, revised].filter(Boolean).join(' ');
    const priorEvidence = avoided?.evidence ?? verified?.evidence;
    return { ...step, expected_after: step.to ? point(step.to) : null,
      resolutionExplanation: explanation || plannedTest || why ? { ...explanation, ...(priorEvidence ? { primaryEvidence: priorEvidence } : {}),
        ...(why ? { why } : {}), ...(plannedTest ? { plannedTest } : {}) } : null };
  });
  return {status:'proposed',kind:observedActorCompositionId,actions,steps:explainedSteps,offer,
    binding:{observation_ref:o.observation_ref,level_epoch:o.level_epoch}, routeStartFrame:o.frame_hash,
    question:{reason,hypothesis_refs:evidence},route_refs:evidence,
    compositions:[{id,observed:false,open_question:reason,relations:['contributes_to:G_official_completion']}],
    sicSituationCard:{mode:offer.kind.startsWith('bring_')?'solving':'exploration',strategy:offer.kind,need:reason,situation:reason,evidence},
    sicLocalDecision:{strategy:offer.kind,objective:{id,label:reason,parent:'G_official_completion'},need:{...goal,id:needId,status:'assigned',evidence}},
    bundle_template:{operation_key:'OP18',composition_ref:id,objective_ref:'G_official_completion',purpose:reason,
      preconditions:{},preserve_refs:[],evidence,actions,outcome_guard:{path:['value'],contains:id}}};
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

export function createObservedActorComposition(): NativeFamily<Proposal> {
  let h=fresh(-1);
  return {
    id:observedActorCompositionId,
    async propose(o,rows,_,remaining,execution) {
      if (h.epoch!==o.level_epoch) h={...fresh(o.level_epoch),...(h.transfer?{transfer:h.transfer}:{})};
      h.available=[...o.available_action_refs];
      const coverage = coverageOffer(h, o, rows, remaining);
      if (coverage) {
        const step = coverage.steps[0]!;
        const evidence = [...new Set([o.observation_ref, ...step.coverage!.evidence])];
        const witness = step.action.action_ref === 'ACTION6'
          ? await ObservedInputDomain.makeLocusWitness(o, rows, [step.action.data.x!, step.action.data.y!],
            { reason: 'Select the measured controller for the linked placements', evidence }) : undefined;
        return proposed(o, coverage, witness ? [{ ...step, point_binding: witness }] : coverage.steps, evidence, h);
      }
      const mechanisms = execution?.readObservedMechanisms?.() ?? [];
      const roster = mechanisms.find(witness => witness.effect === 'selectable_reflection_roster' && witness.epoch === o.level_epoch);
      if (roster) applyReflectedRoster(h, o, rows, roster);
      if(h.trigger&&!h.available.includes(h.trigger))delete h.trigger;
      if(!h.trigger&&h.shape&&h.transfer?.trigger&&compatibleRoles(o,h.transfer)
        && h.available.includes(h.transfer.trigger))h.trigger=h.transfer.trigger;
      let shape=h.shape??spotPair(o,rows)??rebindKnownActors(o,rows,h.transfer);
      if (!shape) return null;
      if(shape.inks.length===1&&h.transfer?.goalColor!==undefined){
        const ink=o.palette?o.palette.indexOf(h.transfer.goalColor):Number(h.transfer.goalColor);
        if(Number.isInteger(ink)&&ink>=0)h.goalInk=ink;
      }
      let scene=decode(rows,shape,h);
      if(h.shape&&!h.reflectedRoster&&o.state==='NOT_FINISHED'&&(!scene||Object.keys(h.transfer?.roles??{}).length>shape.inks.length)){
        const rebound=rebindKnownActors(o,rows,h.transfer,h.shape);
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
      if(scene.destinationGroups.length)h.destinationGroups=scene.destinationGroups;
      if(h.transfer&&scene.goals.length>0&&!h.transfer.goalColor){
        const shades=new Set(scene.goals.map(cell=>scene.tiles.get(cell)!.pixels[0]!));
        if(shades.size===1)h.transfer.goalColor=color(o,[...shades][0]!);
      }
      h.plates=scene.plates;
      const cargo=[...scene.tiles.values()].find(tile=>tile.object&&!tile.gate);
      if(scene.actors.length>1&&!h.cargoPattern&&cargo)h.cargoPattern=inset(cargo.pixels,shape.pitch);
      for(const [cell,tile] of scene.tiles){
        if(tile.gate)h.gates[cell]=tile.gate;
        if(tile.plateAccent!==null)h.switches[cell]=tile.plateAccent;
      }
      if(!h.hydraulic&&scene.actors.length>1&&h.trigger&&h.transfer?.support&&h.transfer.gateReaction){
        const observed=observedPlatforms(scene,h,o);
        if(observed)h.hydraulic={bindings:observed.bindings,platforms:observed.platforms};
      }
      const objects=observedObjects(scene,h,o);
      const selectedTest = h.selectedObjectTrial?.observation === o.observation_ref ? h.selectedObjectTrial.offer : undefined;
      const following = selectedTest?.steps[0];
      if(!h.relayField){
        const field=relayField(scene,h,o,objects)??independentControlField(scene,h,o);
        if(field){
          h.relayField=field;
          const marked=Math.floor(shape.pitch*shape.pitch/2);
          h.relayLoads=[...new Set([...scene.tiles.values()].filter(tile=>tile.object).map(tile=>tile.pixels[marked]!))];
        }
      }
      const survey=await offerControlSurvey(scene,h,o,objects,remaining,execution);
      const frontier=reachableCompositions(scene,h,o);
      const learningRelay=h.relayField&&!h.relayField.unoccupiedControls&&!h.relayField.learnedMobility;
      const chain=learningRelay&&!h.seenChain?frontier.find(offer=>(offer.kind==='test_reachable_chain_composition'||offer.kind==='test_extended_chain_capacity')):undefined;
      const press=learningRelay&&!h.seenPlate?frontier.find(offer=>offer.kind==='test_reachable_pressure_composition'):undefined;
      const paired=scene.goals.length?pairedTransfer(scene,h,o):undefined;
      const relay=!survey&&(h.relayField?.linkedControls||h.relayField?.platforms||h.regionalExchangeTest===o.observation_ref
        ||h.relayPurpose===reserveSpanApproach)?await relayOffer(scene,h,remaining,execution,o.observation_ref):undefined;
      const blockedLanding = witnessedFatalContact(scene, h, o);
      const planned=survey??await platformOffer(scene,h,o,remaining,execution)??relay??reflectionAccessOffer(scene,h)??sharedAccessOffer(scene,h,o,rows)??releaseBlockedControl(scene,h,o,blockedLanding)??prepareRelayControls(scene,h,o)
        ??chain??press??linkedTransport(scene,h,o)??paired??witnessedTransport(scene,h,o,rows,remaining)??measureTransportExchange(scene,h,o,remaining)
        ??await relayOffer(scene,h,remaining,execution,o.observation_ref)??arrangeActors(scene,h);
      const direct=planned?undefined:draft(scene,h,o);
      const directed=direct&&(direct.resumedApproach||scene.goals.length&&direct.score>155)?direct:undefined;
      const generic=!planned&&!directed&&h.directions.length>=4?testObservedObjects(scene,h,o,objects):undefined;
      const interaction=generic&&(!frontier[0]||generic.score>frontier[0].score)?generic:frontier[0];
      const continued = following && o.available_action_refs.includes(following.action.action_ref) && actorStepIsBound(scene,h,o,following)
        ? selectedTest : undefined;
      const interrupted = h.interruptedCalibration;
      const priorController = interrupted?.observation === o.observation_ref && direct?.kind === 'calibrate_actor_action'
        && h.directions.length < cardinal.length && o.available_action_refs.includes('ACTION6')
        ? scene.actors.find(actor => actor.ink === interrupted.actor && !scene.goals.includes(actor.cell)) : undefined;
      const resumeCalibration: Offer | undefined = direct && priorController && !h.guarded.includes(JSON.stringify([scene.active.ink, scene.active.cell, 'ACTION6', priorController.ink]))
        ? { ink: priorController.ink, kind: 'resume_movement_measurement_after_control_test', score: direct.score,
          steps: [actorSwitch(scene, h, priorController)] } : undefined;
      const mobility = !planned && !directed ? verifyMovementAfterPreservedSelection(scene, h, o, direct) : undefined;
      const access = !planned && !directed ? testControlAfterPreservedFrontier(scene, h, o) : undefined;
      const exchange = !planned ? testExchangeFromIsolatedRegion(scene,h,o,remaining)
        ?? testExchangeFromMarkedSurface(scene,h,o,remaining) : undefined;
      const offer=[continued,planned,exchange,resumeCalibration,directed,mobility,access,reverseExchangeOffer(scene,h,o),interaction,...frontier,direct]
        .find(candidate=>candidate&&!rejectActorChoice(h,o,candidate.steps[0]!.action,blockedLanding));
      if(!offer || remaining<1) return null;
      const roleEvidence=Object.values(h.roles[offer.ink]?.effects??{});
      const preserved = offer.preserveDestination || offer.kind === 'test_matching_control_for_remaining_access' ? h.retainedDestinationTest : undefined;
      const evidence=[...new Set([o.observation_ref,...observedDirections(h,offer.ink).map(d=>d.evidence),...Object.values(h.selections),...roleEvidence,
        ...(offer.kind===reserveSpanApproach&&h.regionalExchangeTest?[h.regionalExchangeTest]:[]),
        ...(h.spanApproach?.evidence?[h.spanApproach.evidence]:[]),
        ...(preserved ? [preserved.evidence] : []), ...(preserved?.motion ? [preserved.motion] : []), ...(preserved?.boundary ? [preserved.boundary] : []),
        ...(h.nearestRelayReflection?[h.nearestRelayReflection]:[]),
        ...(h.relayField?.platforms?Object.values(h.hydraulic?.evidence??{}):[]),
        ...(offer===survey&&h.controlSurvey?[h.controlSurvey.ref,...(h.controlSurvey.press?[h.controlSurvey.press.evidence]:[]),
          ...(h.controlSurvey.opening?[h.controlSurvey.opening.evidence]:[])]:[]),
        ...(h.reflectedRoster ? [h.reflectedRoster] : []), ...(offer.supportRoute?.evidence ?? []),
        ...Object.values(h.relayRefutations ?? {}).slice(-3),
        ...Object.values(h.roles).flatMap(role => Object.values(role.exchange ?? {})),
        ...(offer.resumedApproach ? [offer.resumedApproach.evidence] : []),
        ...(offer.alternativeTo ? [offer.alternativeTo.evidence] : []),
        ...(offer.earlierAlignmentProbe ? [offer.earlierAlignmentProbe.evidence] : []),
        ...(offer.contactContrast ? [offer.contactContrast] : []),...(offer.exchangeScope ? [offer.exchangeScope] : []),
        ...Object.values(h.roles).flatMap(role=>role.pull?[role.pull]:[]),
        ...Object.values(h.releasedControls??{}),...Object.values(h.circuitTrials??{}),...Object.values(h.controlTrials??{}).map(trial=>trial.evidence),...(h.transfer?.triggerEvidence?[h.transfer.triggerEvidence]:[]),
        ...Object.values(h.controlContrasts??{}).map(trial=>trial.evidence), ...(h.roles[offer.ink]?.jointMotion ? [h.roles[offer.ink]!.jointMotion!.evidence] : []),
        ...(h.transfer?.gateReaction?[h.transfer.gateReaction]:[]),...(h.transfer?.support?[h.transfer.support.evidence]:[])])];
      const steps=offer.steps.slice(0,Math.min(remaining,16));
      const first=steps[0]!;
      if(first.select!==undefined){
        const locus:Point=[first.action.data.x!,first.action.data.y!];
        return proposed(o,offer,[{...first,point_binding:await ObservedInputDomain.makeLocusWitness(o,rows,locus,{reason:'Test which visible actor the click selects',evidence})}],evidence,h);
      }
      return proposed(o,offer,steps,evidence,h);
    },
    before(p,index,packet,o) {
      if (h.rejectedGameOverChoices?.includes(materialChoice(o,p.steps[index]!.action))) {
        return { admitted:false, reason:'observed_loss_on_this_board' };
      }
      const forecast = p.steps[index]?.coverage;
      if (forecast && h.cooperativeCoverage) {
        const state = readCoverage(h.cooperativeCoverage, packet.frame_rows);
        const admitted = p.binding.observation_ref === o.observation_ref && !!state && poseId(state) === poseId(forecast.from);
        return { admitted, reason: admitted ? 'joint_piece_pose_preserved' : 'joint_piece_pose_changed' };
      }
      const step=p.steps[index]!, scene=h.shape&&decode(packet.frame_rows,h.shape,h);
      if (step.action.action_ref === h.trigger && scene && witnessedFatalContact(scene,h,o)) {
        return { admitted: false, reason: 'projected_landing_repeats_an_observed_loss' };
      }
      if (p.offer.kind === 'test_observed_object_interaction' && step.action.action_ref === h.trigger && scene
        && unsupportedActorProjection(scene, h, o)) {
        return { admitted: false, reason: 'projected_actor_landing_needs_support' };
      }
      if (step.transport) {
        const pose = h.transport && scene && transportPose(h.transport, scene, packet.frame_rows);
        const admitted = p.binding.observation_ref === o.observation_ref && !!pose && poseId(pose) === poseId(step.transport.state);
        return { admitted, reason: admitted ? 'transport_pose_bound' : 'transport_pose_changed' };
      }
      const admitted=!!scene && actorStepIsBound(scene,h,o,step);
      const modelBound=!step.relay||!!scene&&relayAgreement(scene,h,step.relay.before)
        && relayProjectionMatches(scene,step.relay);
      const joint = !step.expectedActors || step.expectedActors.every(actor=>scene?.actors.some(part=>part.ink===actor.ink&&part.cell===actor.from)&&scene.tiles.get(actor.to)?.preview);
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
      const platformBound=!platform||!!scene&&!!h.platformField&&platformAgreement(scene,h,o,h.platformField,platform.before)
        && (!platform.projected.length||[...scene.tiles.keys()].filter(cell=>observedProjection(scene,h,cell)).map(encode).sort((a,b)=>a-b).join(',')===platform.projected.join(','));
      const exchangeBound=!step.exchangeTrial||!!scene&&boundExchange(scene,step.exchangeTrial);
      const trial=step.accessControlTrial;
      const trialBound=!trial||!!scene&&trial.panels.every(panel=>{
        const glyph=platformGlyph(scene.tiles.get(panel.cell),h.shape!.pitch,trial.medium,trial.accent,true);
        return glyph?.frame===panel.frame&&!glyph.active;
      });
      const valid=admitted&&joint&&modelBound&&contactBound&&projectionBound&&platformBound&&rosterBound&&linkedEffectBound&&exchangeBound&&trialBound;
      return {admitted:valid,reason:valid?'observed_actor_and_local_contact_preserved':'actor_or_contact_changed'};
    },
    after(p,index,b,a,first,second) {
      if (a.state === 'GAME_OVER' && b.state !== a.state) {
        return { matched:false, seal_prefix:true, reason:'observed_game_over_contradicts_the_planned_step',
          observed:'The game reported game over after this action.' };
      }
      const step=p.steps[index]!;
      const boundary=b.level_epoch!==a.level_epoch||b.levels_completed!==a.levels_completed;
      if (step.coverage && h.cooperativeCoverage && h.shape) {
        const field = h.cooperativeCoverage, observed = readCoverage(field, second);
        if (boundary) return { matched: true, seal_prefix: true, reason: 'official_boundary' };
        const measuring = exploratoryCoverage(step.coverage);
        const matched = observed && !measuring ? poseId(observed) === poseId(step.coverage.expected) : null;
        const opening = !!observed && coverageOpeningObserved(field, step.coverage.from, observed, first, second);
        return { matched, seal_prefix: true, reason: opening ? 'linked_passage_changed_under_complete_coverage'
          : measuring && observed ? 'joint_piece_motion_measured'
          : matched ? 'joint_piece_placement_verified' : 'joint_piece_placement_to_recheck',
          observed: observed ? describeCoverageReturn(a, field, h.shape, step.coverage.from, observed, second, opening)
            : 'The positions are partly obscured in this return.' };
      }
      const scene=h.shape&&decode(second,h.shape,h);
      if (step.transport) {
        if (boundary) return { matched: true, seal_prefix: true, reason: 'official_boundary' };
        const model = h.transport, transport = step.transport;
        const actual = scene && model && transportOutcome(model, scene, first, second, transport, a.observation_ref);
        if (!model || !actual) return { matched: false, seal_prefix: true, reason: 'transport_pose_unreadable',
          observed: 'The returned board did not establish where all the tracked pieces ended.' };
        const matched = poseId(actual) === poseId(transport.after);
        const observed = !matched ? 'The returned piece or support positions differ from the forecast. SIC checks the new board before continuing.'
          : `The tracked positions match the forecast. The active piece is at ${boardSquare(transportCell(model.grid, actual.subjects[actual.active]))}.`;
        return { matched, seal_prefix: true, reason: 'compare_transport_pose', observed };
      }
      const prior=!boundary&&scene&&h.shape&&decode(first,h.shape,h);
      if (!boundary && (!prior || !scene) && h.cooperativeCoverage && h.shape) {
        const field = h.cooperativeCoverage, earlier = readCoverage(field, first), returned = readCoverage(field, second);
        if (earlier && returned && poseId(earlier) !== poseId(returned)) return { matched: false, seal_prefix: true,
          reason: 'approach_changed_joint_piece_positions', observed: describeCoverageReturn(a, field, h.shape, earlier, returned, second,
            coverageOpeningObserved(field, earlier, returned, first, second))
            + ' SIC stops the approach and replans with the new positions.' };
      }
      if(prior&&scene&&unplannedMaterialLoss(h,step,prior,scene,b,a))return {matched:false,seal_prefix:true,reason:sicObservedUnplannedMaterialLoss};
      if (prior && scene && step.controlContrast) {
        const pair = step.controlContrast;
        const effect = controlContrastReturn(prior, scene, pair);
        const gate = boardSquare(pair.gate), control = boardSquare(pair.control);
        const possible = possibleGateContrast(prior, scene, pair, h);
        const observed = {
          control_unchanged: `The control at ${control} did not become occupied. Its link with the passage remains untested.`,
          other_control_changed: `More than one control changed state. The animation cannot attribute the passage's response to ${control} alone.`,
          passage_obscured: possible
            ? `The passage at ${gate} is visibly closed after the control at ${control} changed state. A piece covered the earlier view, so the link still needs a second check.`
            : `The passage at ${gate} was partly covered during the comparison. The link remains a hypothesis.`,
          passage_unchanged: `The control at ${control} became occupied. The visible passage at ${gate} stayed in the same state.`,
          passage_opened: `Only the control at ${control} changed state. Its matching passage at ${gate} opened.`,
          passage_closed: `Only the control at ${control} changed state. Its matching passage at ${gate} closed.`,
        }[effect];
        return { matched: null, seal_prefix: true, reason: effect, observed };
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
      const forecast=step.relay&&scene?relayAgreement(scene,h,step.relay.after):undefined;
      const control=step.controlTransfer;
      const platform=step.platform;
      const othersStayed=!step.roster||step.roster.every(actor=>actor.ink===step.actor
        ||scene?.actors.some(part=>part.ink===actor.ink&&part.cell===actor.cell));
      const circuitPressed=step.circuitTrial!==undefined&&scene&&step.relay
        &&step.relay.after.actors.every((cell,index)=>scene.actors.some(actor=>actor.ink===h.shape!.inks[index]&&encode(actor.cell)===cell))
        &&(pressureHeld(scene,decodeCell(step.circuitTrial))||!!relayPose(scene,h)?.subjects?.includes(step.circuitTrial));
      const reversed = !!step.exchangeTrial && !!prior && !!scene && reversedExchange(prior, scene, step.exchangeTrial);
      const matched=boundary|| (step.exchangeTrial?reversed:step.circuitTrial!==undefined?!!circuitPressed:step.pressureTrial?!!moved
        :platform?!!scene&&!!h.platformField&&platformAgreement(scene,h,a,h.platformField,platform.after)
        :control?!!scene&&releasedPressure(scene,control)
        :forecast!==undefined?forecast:joint!==undefined?joint:step.select!==undefined?selected:step.to!==undefined?moved&&othersStayed:b.frame_hash!==a.frame_hash);
      const sealed=boundary||!matched||!!step.pressureTrial||step.circuitTrial!==undefined||step.select!==undefined||step.to===undefined||index===p.steps.length-1;
      const interruption = matched && prior && scene ? changedApproach(p, index, scene, a) : undefined;
      const observed = step.exchangeTrial ? (reversed ? 'The same two patterns returned to their starting squares. The selected piece stayed in place.'
          : 'The two patterns did not visibly return to their starting squares under the same command.')
        : prior && scene && (step.relay || step.platform) ? describeLinkedReturn(a,h,step,prior,scene,matched,forecast===true)
        : !boundary && (!prior || !scene) && (step.relay || step.platform || step.contact || step.to)
          ? 'The returned view leaves the tracking of the pieces unresolved. SIC stops this route and checks the new board.'
        : !boundary && matched && p.offer.kind === 'verify_visible_transport_destination' && step.to
          ? `The ${appearance(a, step.actor)} reached the outlined landing at ${boardSquare(step.to)}.`
        : !boundary && matched && step.reflectorMove && p.offer.kind === 'test_reflector_move_for_access'
          ? `The diagonal piece moved to ${boardSquare(step.reflectorMove.to)}. SIC can now check the approach to the projected departure square.`
        : prior && scene && !step.relay && !step.platform && !step.supportAccess && !p.offer.access
        ? describeActorReturn(a,step,prior,scene,matched) + (interruption ? ' ' + changedApproachResult : '') : undefined;
      return {matched,seal_prefix:sealed,...(observed ? { observed } : {}),reason:boundary?'official_boundary':matched && step.supportAccess && p.offer.access
        ? 'reserved_support_formed' : matched && p.offer.access?.crossing && step.to === p.offer.target
          ? 'reserved_access_reached' : matched?'actor_outcome_observed':'actor_outcome_contradicted'};
    },
    record(b,a,action,first,second,p,index,frames) {
      if (a.state === 'GAME_OVER' && b.state !== a.state) {
        h.gameOverChoice=materialChoice(b,action);
        h.gameOverObservation=a.observation_ref;
        const landing = reportLostLanding(b, first, second, frames ?? [], h, p.steps[index]!);
        const fatalContact = landing?.fatalContact;
        if (fatalContact && !h.fatalLandingContacts?.some(item => item.actor === fatalContact.actor
          && item.landing === fatalContact.landing && item.neighbor === fatalContact.neighbor
          && item.appearance.every((value, index) => value === fatalContact.appearance[index]))) {
          h.fatalLandingContacts = [...(h.fatalLandingContacts ?? []).slice(-15), { ...fatalContact, evidence: a.observation_ref }];
        }
        return { events: [], reviewEvidence:[landing?.observed, 'SIC will avoid this command if the same arrangement returns.'].filter(Boolean).join(' '),
          ...(landing?.resolutionAnimation ? { resolutionAnimation: landing.resolutionAnimation } : {}),
          resolutionFinding:{verdict:'refuted',observed:'The game reported game over after this action.'} };
      }
      const proof = a.levels_completed > b.levels_completed ? (p.steps[index]?.coverage && h.cooperativeCoverage
        ? occupiedCoverageFrame(h.cooperativeCoverage, frames ?? []) : undefined)
        ?? observeActorCompletion(first, frames ?? [], p, index, h, b.level_epoch !== a.level_epoch ? second : undefined) : undefined;
      if(!h.shape||b.level_epoch!==a.level_epoch)return {events:[],...proof};
      const before=decode(first,h.shape,h), after=decode(second,h.shape,h), step=p.steps[index]!;
      let coverageOpening: ReturnType<typeof coverageOpeningFrame>;
      if (!h.cooperativeCoverage && step.select !== undefined && before && after?.active.ink === step.select) {
        const { pitch, phase } = h.shape;
        const box = (cell: Cell): NativeBox => {
          const [x, y] = point(cell), left = phase[0] + x * pitch, top = phase[1] + y * pitch;
          return [left, top, left + pitch - 1, top + pitch - 1];
        };
        const memory = registerCoverage(first, second, box(before.active.cell), box(after.active.cell), a.observation_ref);
        if (memory) { memory.testContacts = true; h.cooperativeCoverage = memory; }
      }
      if (h.cooperativeCoverage) {
        const input = action.action_ref === 'ACTION6' ? `ACTION6:${action.data.x},${action.data.y}` : action.action_ref;
        const field = h.cooperativeCoverage;
        observeCoverage(field, first, second, input, a.observation_ref, step.coverage);
        for (const side of [0, 1] as const) {
          const motion = field.jointMotion?.[side];
          if (motion?.evidence !== a.observation_ref) continue;
          const ink = field.inks[side];
          const role = h.roles[ink] ??= { moved: true, contact: false, capacity: 0, effects: {} };
          const range = inferPieceLaw(field.observations[side]);
          role.jointMotion = { ...motion, ...(range.kind === 'range' ? { pieceReach: range.radius } : {}) };
          if (h.transfer) h.transfer.roles[color(a, ink)] = role;
        }
        if (!proof && field.opening === a.observation_ref && frames?.length) {
          coverageOpening = coverageOpeningFrame(field, first, frames);
        }
      }
      const openingWitness = coverageOpening ? { resolutionAnimation: coverageOpening,
        reviewEvidence: 'The animation shows the changed passage with all matching controls occupied.' } : undefined;
      if(!before||!after) return {events:[],...proof,...openingWitness};
      learnTransport(h,before,after,first,second,action,b,a,step.transport);
      const directionalExchange = learnDirectionalExchange(h,before,after,action.action_ref,a);
      const transport = step.transport, model = h.transport;
      const footprint = transport && model && transportPose(model, after, second);
      const createdSupports = transport && model && footprint && poseId(footprint) === poseId(transport.after)
        ? transport.after.supports.filter(site => !transport.state.supports.includes(site)).map(site => transportCell(model.grid, site))
        : [];
      if(unplannedMaterialLoss(h,step,before,after,b,a,createdSupports)){
        h.materialLoss={evidence:a.observation_ref,choice:materialChoice(b,action),...(p.offer.test?{test:p.offer.test}:{})};
        return {events:[]};
      }
      const controlPairs = before.actors.some(actor => h.roles[actor.ink]?.jointMotion) ? independentControlPairs(before, h) : [];
      for (const pair of controlPairs) {
        const current = h.controlContrasts?.[pair.gate];
        const change = observedGateContrast(before, after, pair)
          ?? (!current ? possibleGateContrast(before, after, pair, h) : undefined);
        const cancelled = current?.provisional && controlContrastReturn(before, after, pair) === 'passage_unchanged';
        if (change || cancelled) {
          if (change) (h.controlContrasts ??= {})[pair.gate] = { control: pair.control, ...change, evidence: a.observation_ref };
          else delete h.controlContrasts?.[pair.gate];
          if (h.relayField?.independentControls) {
            delete h.relayField;
            delete h.relay;
            h.relayChecked = [];
          }
        }
      }
      const animation = proof ? undefined : linkedAnimation(h, step, before, after, frames ?? []);
      const interruption = changedApproach(p, index, after, a);
      if (interruption) {
        delete h.pendingAlignmentProbe;
        h.interruptedApproach = interruption;
        const attempts = ((h.failedApproaches ??= {})[p.routeStartFrame] ??= []);
        const prefix = p.steps.slice(0, index + 2).map(approachStep);
        if (!attempts.some(attempt => attempt.prefix.length === prefix.length && attempt.prefix.every((key, i) => key === prefix[i]))) {
          attempts.push({ prefix, interruption });
        }
      } else {
        delete h.interruptedApproach;
        recordAlignmentProbe(h, p.offer, step, b, a, before, after);
      }
      keepMotionEvidence(h,b,a,before,after);
      checkLearnedExchange(before, after, h, b, action.action_ref);
      const actor=before.active, observed=after.active;
      const role=h.roles[actor.ink]??={moved:false,contact:false,capacity:0,effects:{}};
      if(p.offer.destinations&&p.offer.destinations.every(cell=>after.actors.some(part=>part.cell===cell)))
        (h.arrangements??={})[arrangementKey(after.actors)]=a.observation_ref;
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
          if (p.offer.kind === 'verify_transfer_of_control' && p.offer.preserveDestination) {
            const holder = after.actors.find(peer => peer.cell === p.offer.preserveDestination);
            if (holder) h.retainedDestinationTest = { cell: holder.cell, selected: observed.ink, parked: holder.ink, evidence: a.observation_ref };
          }
          if (p.offer.selectionTargets && h.roles[actor.ink]?.moved && !h.roles[observed.ink]?.moved) {
            h.interruptedCalibration = { observation: a.observation_ref, actor: actor.ink };
          }
          const following = p.offer.steps[1];
          const retain = p.offer.kind === 'test_observed_object_interaction' && (h.shape.supportAccent !== undefined || h.reflectedRoster);
          const composition = p.offer.kind === 'test_reachable_object_composition';
          if ((p.offer.kind === 'test_matching_control_for_remaining_access' || p.offer.kind === 'test_exchange_from_isolated_region'
            || p.offer.kind === 'test_exchange_from_marked_surface' || composition)
            && following?.actor === observed.ink && following.select === undefined) {
            if (actorStepIsBound(after,h,a,following)) {
              h.selectedObjectTrial = { observation: a.observation_ref, offer: { ...p.offer, steps: p.offer.steps.slice(1) } };
            } else if (composition && p.offer.test) h.guarded.push(selectionSetupKey(b,p.offer.test));
          } else if (retain && p.offer.test
            && following?.actor === observed.ink && following.select === undefined) {
            if (!actorStepIsBound(after,h,a,following)) h.guarded.push(selectionSetupKey(b,p.offer.test));
            h.selectedObjectTrial = { observation: a.observation_ref, offer: { ...p.offer, steps: [following], continuesSelection: true } };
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
      const retained = h.retainedDestinationTest;
      if (step.select === undefined && p.offer.kind === 'test_matching_control_for_remaining_access'
        && observed.ink === step.actor && observed.cell === step.to
        && before.actors.every(peer=>peer.ink===step.actor||after.actors.some(part=>part.ink===peer.ink&&part.cell===peer.cell))) {
        const rest = p.offer.steps.slice(index + 1), following = rest[0];
        if (following && actorStepIsBound(after,h,a,following)) {
          h.selectedObjectTrial = { observation: a.observation_ref, offer: { ...p.offer, steps: rest } };
        }
      }
      if (retained && (p.offer.kind === 'test_movement_after_preserving_destination' || p.offer.kind === 'approach_frontier_of_preserved_destination')
        && observed.ink === retained.selected && actor.cell !== observed.cell && (!step.to || step.to === observed.cell)
        && after.actors.some(peer => peer.ink === retained.parked && peer.cell === retained.cell)) {
        h.retainedDestinationTest = { ...retained, motion: a.observation_ref };
      }
      if (retained && p.offer.kind === 'calibrate_actor_action' && p.offer.preserveDestination === retained.cell
        && observed.ink === retained.selected && actor.cell === observed.cell
        && after.actors.some(peer => peer.ink === retained.parked && peer.cell === retained.cell)) {
        h.retainedDestinationTest = { ...retained, boundary: a.observation_ref };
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
        if(relayAgreement(after,h,step.relay.after)){
          for(const support of step.relay.after.supports.filter(cell=>!step.relay!.before.supports.includes(cell))){
            const cell=decodeCell(support);
            h.supports[cell]=tileKey(after.tiles.get(cell));
            if(h.spanApproach?.support===cell)h.spanApproach.evidence=a.observation_ref;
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
          delete h.relay;
          const key = relayTransitionKey(step.relay.before, step.relay.actor, step.relay.action, step.relay.after);
          const ruledOut = h.relayRefutations ??= {};
          if (!Object.hasOwn(ruledOut, key)) {
            ruledOut[key] = a.observation_ref;
            const unchangedPose = sameRelayPose(relayPose(after,h),step.relay.before);
            const learnedTransport = h.shape.inks.some(ink => h.roles[ink]?.exchange?.cargo);
            // Reopen an unchanged position when observed transport can support a different route.
            if (unchangedPose && learnedTransport) h.relayChecked = [];
          }
        }
      }
      if(p.offer.kind==='test_reachable_pressure_composition'&&p.offer.target===step.to&&p.offer.test){
        h.guarded.push(p.offer.test);
        h.seenPlate=observed.cell===step.to;
        if(h.seenPlate&&h.transfer&&!h.transfer.gateReaction
          && [...before.tiles].some(([cell,tile])=>tile.gate&&after.tiles.get(cell)?.gate
            && tile.gate.open!==after.tiles.get(cell)!.gate!.open))
          h.transfer.gateReaction=a.observation_ref;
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
        if (p.offer.contactContrast && !after.actors.some(part => part.cell === step.contact)
          && tileKey(before.tiles.get(step.contact)) === tileKey(after.tiles.get(step.contact))) {
          const observed = describeActorReturn(a, step, before, after, false) + ' The nearby object kept its position and appearance.';
          observeMirrorTraction(h,before,after,a,action.action_ref);
          return { events: [], resolutionFinding: { verdict: 'undecided', observed } };
        }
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
      observeMirrorTraction(h,before,after,a,action.action_ref);
      if (!proof && p.offer.kind === 'test_exchange_from_marked_surface' && step.contact && p.offer.test) {
        const target = step.contact;
        h.guarded.push(p.offer.test);
        const matched = observed.ink === actor.ink && observed.cell === target;
        const center = Math.floor(h.shape.pitch * h.shape.pitch / 2);
        const priorCenter = before.tiles.get(target)?.pixels[center];
        const origin = after.tiles.get(step.from);
        const transferredMark = priorCenter === origin?.pixels[center]
          && priorCenter !== before.tiles.get(step.from)?.pixels[center];
        const observedText = matched ? `The ${appearance(a, actor.ink)} reached ${boardSquare(target)}. ${transferredMark
          ? `The former square at ${boardSquare(step.from)} shows the center color that was visible at the arrival square before the command.`
          : 'The appearance of the former square leaves the other shape’s destination uncertain.'}`
          : `The ${appearance(a, actor.ink)} did not reach ${boardSquare(target)}. SIC can reconsider the route from the returned positions.`;
        const witness = showObservedCells(h.shape, after, [...new Set([step.from, target, observed.cell])], frames ?? []);
        const verdict = !matched ? 'refuted' : transferredMark ? 'supported' : 'undecided';
        return { events: [], reviewEvidence: observedText, resolutionFinding: { verdict, observed: observedText },
          ...(witness ? { resolutionAnimation: witness } : {}) };
      }
      if (!proof && p.offer.kind === 'test_exchange_from_isolated_region' && step.cargoReceipt) {
        const { from, to, glyph } = step.cargoReceipt;
        h.regionalExchangeTest = a.observation_ref;
        const matched = after.active.cell === from && tileKey(after.tiles.get(to)) === glyph;
        const observed = matched ? `The piece and the object exchanged squares at ${boardSquare(from)} and ${boardSquare(to)}. The selected piece reached the shared region and the object stayed on the board.`
          : 'The return did not confirm that the piece and the object exchanged squares. SIC checks which contacts remain available.';
        const witness = showObservedCells(h.shape,after,[from,to],frames);
        return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: matched ? 'supported' : 'refuted', observed },
          ...(witness ? { resolutionAnimation: witness } : {}) };
      }
      const pending = h.spanApproach;
      const occupiedPossibleControl = pending?.evidence && actor.cell !== observed.cell
        && !pending.panels.some(panel => panel.cell === observed.cell) ? { ...pending, control: observed.cell } : undefined;
      const controlTrial = step.accessControlTrial ?? occupiedPossibleControl;
      const accessWitness = !proof && controlTrial
        ? witnessedAccessControl(controlTrial, before, after, h.shape, second, frames ?? []) : undefined;
      if (accessWitness && controlTrial && (step.accessControlTrial || accessWitness.opened.length)) {
        const { opened, rims, ...receipt } = accessWitness;
        if (opened.length) {
          const { control, accent, medium } = controlTrial;
          const field = h.hydraulic ??= { bindings: {}, platforms: [], medium };
          if ((field.medium ?? mediumInk(h,a) ?? medium) === medium) {
            if (!h.plates.includes(control)) h.plates.push(control);
            h.switches[control] = accent;
            for (const panel of opened) {
              const cell = encode(panel.cell);
              if (field.bindings[cell]) continue;
              field.bindings[cell] = { frame: panel.frame, accent, active: true };
              field.platforms.push({ cell, control: encode(control), activeWhenPressed: true });
            }
            if(rims.length===1){
              const {cell,...glyphs}=rims[0]!;
              (field.responsiveRims??={})[cell]=glyphs;
            }
            (field.evidence ??= {})[control] = a.observation_ref;
            if(occupiedPossibleControl){
              delete h.spanApproach;
              delete h.relayField;
              delete h.relay;
              h.relayChecked=[];
            }
          }
        }
        return { events: [], ...receipt };
      }
      const surveyWitness=proof?undefined:recordControlSurvey(before,after,h,b,a,step,second,frames??[]);
      if(surveyWitness)return {events:[],...surveyWitness};
      if (directionalExchange && !proof && b.state === a.state && (directionalExchange.newRole || (step.to && step.to !== after.active.cell))) {
        const { actor, peer, newRole } = directionalExchange;
        const input = observedCommandLabel(action.action_ref) ?? 'The input';
        const missed = step.to !== undefined && step.to !== peer.cell;
        const observed = `${input} exchanged the two pieces. The ${appearance(a, actor.ink)} reached ${boardSquare(peer.cell)} and the ${appearance(a, peer.ink)} took its starting square at ${boardSquare(actor.cell)}. ${missed
          ? `The exchange bypassed the planned walking square at ${boardSquare(step.to!)}.`
          : newRole ? 'This is the first observed exchange for this piece.' : 'This matches a previously observed exchange.'}`;
        const animation = observedTrackedRegions(frames ?? [], second, [
          actorCellFocus(h.shape, peer.cell, 'Arrival of the controlled piece'),
          actorCellFocus(h.shape, actor.cell, 'Arrival of the other piece'),
        ]);
        return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: missed ? 'refuted' : 'supported', observed },
          ...(animation ? { resolutionAnimation: animation } : {}) };
      }
      const phaseWitness=proof?undefined:witnessedPlatformResponse(before,after,h,a,second,frames??[]);
      if(phaseWitness)return {events:[],...phaseWitness};
      const reflectedWitness=proof?undefined:witnessedNarrowReflection(h,step,before,after,b.observation_ref,second,frames??[]);
      if(reflectedWitness)return {events:[],...reflectedWitness};
      if (interruption) {
        const reviewEvidence = describeActorReturn(a, step, before, after, true) + ' ' + changedApproachResult;
        const witness = showObservedCells(h.shape, after, [step.from, after.active.cell, interruption.landing], frames);
        return { events: [], reviewEvidence, ...(witness ? { resolutionAnimation: witness } : {}) };
      }
      if (!proof && a.levels_completed === b.levels_completed && step.clearLinkedObstruction
        && pressureHeld(before, step.from) && !pressureHeld(after, step.from)) {
        const cell = step.clearLinkedObstruction, place = boardSquare(cell);
        const tile = after.tiles.get(cell);
        if (tile) {
          const movement = `The piece left the control at ${boardSquare(step.from)}.`;
          const reviewEvidence = tile.object
            ? `${movement} An object still occupies ${place}. This release did not clear that square.`
            : tile.gate ? `${movement} The object no longer covers ${place}. The marking beneath it now shows a ${tile.gate.open ? 'passable' : 'blocked'} square.`
              : `${movement} The object no longer occupies ${place}. The return leaves access through that square to be tested.`;
          const witness = showObservedCells(h.shape, after, [step.from, after.active.cell, cell], frames);
          return { events: [], reviewEvidence, ...(witness ? { resolutionAnimation: witness } : {}) };
        }
      }
      if (!proof && createdSupports.length) {
        const sites = createdSupports.map(boardSquare).join(' and ');
        const reviewEvidence = `A new foothold appeared at ${sites} where the route placed the object, so SIC keeps this board for the crossing.`;
        const tracked = [...new Set([...createdSupports, step.from, after.active.cell])].map(cell =>
          actorCellFocus(h.shape!, cell, createdSupports.includes(cell) ? 'New foothold'
            : cell === after.active.cell ? 'Active piece' : 'Previous position'));
        const witness = observedTrackedRegions(frames, second, tracked);
        return { events: [], reviewEvidence, ...(witness ? { resolutionAnimation: witness } : {}) };
      }
      const relay = step.relay;
      const refuted = relay && h.relayRefutations?.[relayTransitionKey(relay.before, relay.actor, relay.action, relay.after)];
      if (!proof && relay && refuted === a.observation_ref) {
        const reviewEvidence = describeLinkedReturn(a, h, step, before, after, false, false);
        const projected = relay.after.actors[relay.actor];
        const predictedCell = projected === undefined ? step.from : decodeCell(projected);
        const actualCell = after.actors.find(actor => actor.ink === step.actor)?.cell ?? after.active.cell;
        const changedSites = [...new Set([...relay.after.loads, ...relay.after.supports])]
          .filter(site => !relay.before.loads.includes(site) && !relay.before.supports.includes(site)).map(decodeCell);
        const tracked = [...new Set([actualCell, predictedCell, ...changedSites])].map(cell =>
          actorCellFocus(h.shape!, cell, cell === actualCell ? 'Observed position' : 'Projected change'));
        const comparison = observedTrackedRegions(frames, second, tracked);
        return { events: [], reviewEvidence, resolutionFinding: { verdict: 'refuted', observed: reviewEvidence },
          ...(comparison ? { resolutionAnimation: comparison } : {}) };
      }
      return {events:[],...proof,...(animation ? { resolutionAnimation: animation } : {}),...openingWitness};
    },
    observePublicOutcome(b,a,action,first,second) {
      if(h.epoch!==b.level_epoch||!h.shape||b.level_epoch!==a.level_epoch)return;
      const before=decode(first,h.shape,h),after=decode(second,h.shape,h);
      if(before&&after){
        keepMotionEvidence(h,b,a,before,after);
        checkLearnedExchange(before, after, h, b, action.action_ref);
      }
    },
    requestedStopReason(o) {
      if (h.gameOverObservation === o.observation_ref) return sicObservedGameOver;
      if(h.materialLoss?.evidence===o.observation_ref)return sicObservedUnplannedMaterialLoss;
      const cycle=h.motion?.cycle;
      if(h.epoch===o.level_epoch&&h.motion?.last===o.observation_ref&&cycle
        && (h.recoveredCycles?.length??0)<2&&!h.recoveredCycles?.some(prior=>JSON.stringify(prior)===JSON.stringify(cycle)))return sicObservedMotionCycle;
      return null;
    },
    stateAfterLevelReset(o,_rows,_entry,cause) {
      const retainedLosses = {
        ...(h.fatalLandingContacts ? { fatalLandingContacts: h.fatalLandingContacts } : {}),
        ...(h.rejectedGameOverChoices ? { rejectedGameOverChoices: h.rejectedGameOverChoices } : {}),
        ...(h.rejectedLossChoices ? { rejectedLossChoices: h.rejectedLossChoices } : {}),
      };
      if(cause===sicObservedGameOver&&h.gameOverChoice){
        return {...fresh(o.level_epoch),...(h.transfer?{transfer:h.transfer}:{}),...retainedLosses,
          rejectedGameOverChoices:[...new Set([...(h.rejectedGameOverChoices??[]),h.gameOverChoice])]};
      }
      if(cause===sicObservedUnplannedMaterialLoss&&h.materialLoss){
        return {...fresh(o.level_epoch),...(h.transfer?{transfer:h.transfer}:{}),...retainedLosses,
          rejectedLossChoices:[...new Set([...(h.rejectedLossChoices??[]),h.materialLoss.choice])]};
      }
      if(cause!==sicObservedMotionCycle||!h.motion?.cycle)return;
      return {...fresh(o.level_epoch),...(h.transfer?{transfer:h.transfer}:{}),...retainedLosses,
        recoveredCycles:[...(h.recoveredCycles??[]),h.motion.cycle]};
    },
    stateAfterActionUndo(entry){
      if(!h.materialLoss)return;
      const recovered=structuredClone(entry as unknown as History);
      recovered.rejectedLossChoices=[...new Set([...(h.rejectedLossChoices??[]),h.materialLoss.choice])];
      if(h.fatalLandingContacts)recovered.fatalLandingContacts=structuredClone(h.fatalLandingContacts);
      if(h.rejectedGameOverChoices)recovered.rejectedGameOverChoices=[...h.rejectedGameOverChoices];
      if(h.materialLoss.test)recovered.guarded.push(h.materialLoss.test);
      delete recovered.relay;
      recovered.relayChecked=[];
      return recovered as unknown as NativeRecord;
    },
    state:()=>h,
    restore(value){ h={...fresh(-1),...structuredClone(value as History)}; },
  };
}
