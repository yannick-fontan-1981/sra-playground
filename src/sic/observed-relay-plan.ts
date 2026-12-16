import {pairedMovement} from './inner-voice-paired-movement.ts';
import { closeParallelTranslation } from './parallel-translation.ts';
import { minimumAssignment } from './minimum-assignment.ts';

export const relayAxes: readonly number[] = [-64, 64, -1, 1];

/** Bounded counterfactual search for a movable relay and opposing gates.
 * This module receives a visible scene and control hypotheses. Only the caller
 * can release a command, after binding it to a fresh observation. */
export type RelayMotion = { action: string; axis: number };
export type RelayState = { actors: number[]; loads: number[]; reflectors: number[]; supports: number[]; seated?: number; subjects?: number[] };
export type RelayStep = { actor: number; action: string; before: RelayState; after: RelayState; projected: number[] };
export type RelayPlatform = { cell:number; control:number; activeWhenPressed:boolean };
type Gate = { cell: number; closedWhenPressed: boolean; control?: number; opensWhen?:(s:RelayState)=>boolean };
export type RelayModel = {
  floor: Set<number>; water: Set<number>; gates: Gate[]; plate: number | null;
  goals: number[]; orderedGoals?:number[]; cargoGoal?:boolean; arms: readonly (readonly number[])[]; controls: RelayMotion[][]; capacity: number[]; trigger: string;
  exchanges?: ({actor?:string; cargo?:string; bent?:string}|undefined)[];
  refuted?: ReadonlySet<string>;
  refutedTransitions?: ReadonlySet<string>;
  unoccupiedControls?: number[];
  heldLoadControls?: number[];
  pull?: boolean[];
  parallel?: (number | undefined)[];
  jointMotion?: readonly ({ peerReach: number; pieceReach: number } | undefined)[];
  fixedSupports?: ReadonlySet<number>;
  mobileSupports?: (number | undefined)[];
  jointActorsRequireSupport?: boolean;
  rayTransparent?: ReadonlySet<number>;
  trialSupport?: boolean;
  trialSubjectMotion?: boolean;
  allowIntermediatePeerPush?: boolean;
  nearestReflection?: boolean;
  requireExposedProjection?: boolean;
  finishAtPlate?: boolean;
  settleSubjectOnControl?: boolean;
  keepSubjectOnControl?: boolean;
  activeActor?: number;
  linkedControls?: boolean;
  actorPiston?:boolean;
  transmitToReflector?:boolean;
  observedPistons?: Readonly<Record<number,number>>;
  sinkingSubjects?:boolean;
  observedLoadSupport?:boolean;
  cancelAdjacentSubjects?:boolean;
  trialControl?: number;
  trialWeightOnly?: boolean;
  guidingControls?: number[];
  platforms?: RelayPlatform[];
  heldBy?: {actor:number; cell:number};
  observedTargets?: readonly number[];
};
type Branch = { state: RelayState; steps: RelayStep[] };
type Node = { branch: Branch; parent: Node | null; cost: number; priority: number };

const occupied = (s: RelayState, cell:number) => s.reflectors.includes(cell)||s.loads.includes(cell)||s.actors.includes(cell)||!!s.subjects?.includes(cell);
export { occupied as relayControlOccupied };
export const relayControlWeighted = (s:RelayState,cell:number) => s.reflectors.includes(cell)||s.loads.includes(cell)||!!s.subjects?.includes(cell);
const pressed = (s:RelayState,plate:number|null) => plate!==null&&occupied(s,plate);
export const relayGateClosed = (gate:Gate,s:RelayState,plate:number|null) => gate.opensWhen ? !gate.opensWhen(s) : gate.closedWhenPressed===pressed(s,gate.control??plate);

/** The gate can remain unmeasured only for a witnessed local translation that leaves it untouched. */
export function relayTranslationIndependentOfGate(step:RelayStep,gate:Gate,plate:number|null,witnessedAxis:number|undefined):boolean {
  const from=step.before.actors[step.actor], to=step.after.actors[step.actor];
  if (witnessedAxis===undefined||![1,64].includes(Math.abs(witnessedAxis))||step.projected.length) return false;
  if (from===undefined||to===undefined||to-from!==witnessedAxis) return false;
  if (relayGateClosed(gate,step.before,plate)!==relayGateClosed(gate,step.after,plate)) return false;
  return [step.before,step.after].every(pose=>!occupied(pose,gate.cell)&&!pose.supports.includes(gate.cell));
}

const closedGate = (m:RelayModel,s:RelayState,p:number) => m.gates.some(gate=>gate.cell===p&&relayGateClosed(gate,s,m.plate));
const blocked = (m:RelayModel,s:RelayState,p:number) => !m.floor.has(p)&&!m.water.has(p) || closedGate(m,s,p);
const blocksRay = (m:RelayModel,s:RelayState,p:number) =>
  !m.floor.has(p) && !m.water.has(p) && !m.rayTransparent?.has(p) || closedGate(m,s,p);
export const relayPlatformAvailable=(mark:RelayPlatform,s:RelayState)=>occupied(s,mark.control)===mark.activeWhenPressed;
const stands = (m:RelayModel,s:RelayState,p:number) => m.floor.has(p)||s.supports.includes(p)
  ||!!m.platforms?.some(mark=>mark.cell===p&&relayPlatformAvailable(mark,s));
const sorted=(xs:number[])=>xs.sort((a,b)=>a-b);
const signature=(s:RelayState)=>[...s.actors,-1,...s.reflectors,-1,...s.loads,-1,...s.supports,-1,...(s.subjects??[]),...(s.seated===undefined?[]:[-1,s.seated])].join(',');
export function relayTransitionKey(state: RelayState, actor: number, action: string, after?: RelayState) {
  return JSON.stringify(after ? [signature(state), actor, action, signature(after)] : [signature(state), actor, action]);
}
const solved=(m:RelayModel,s:RelayState)=>m.trialControl!==undefined?(m.trialWeightOnly?relayControlWeighted(s,m.trialControl):occupied(s,m.trialControl))
  :m.settleSubjectOnControl&&m.plate!==null?!!s.subjects?.includes(m.plate)
  :m.finishAtPlate&&m.plate!==null?s.actors.includes(m.plate)
  :m.cargoGoal?m.goals.every(goal=>s.loads.includes(goal))
  :m.orderedGoals?m.orderedGoals.every((goal,index)=>s.actors[index]===goal):m.goals.every(goal=>s.actors.includes(goal));

function shift(m:RelayModel,before:RelayState,moves:ReadonlyMap<number,number>,supportMoves?:ReadonlyMap<number,number>) {
  const position=(cell:number)=>moves.get(cell)??cell;
  const reflectors=before.reflectors.map(position);
  // Indistinguishable reflectors share a slot ordering even after displacement.
  for(let first=0;first<m.arms.length;){
    let end=first+1;
    while(end<m.arms.length&&m.arms[end]!.join(',')===m.arms[first]!.join(','))end++;
    if(end-first>1)reflectors.splice(first,end-first,...sorted(reflectors.slice(first,end)));
    first=end;
  }
  const after:RelayState={actors:before.actors.map(position),loads:before.loads.map(position),reflectors,
    ...(before.seated!==undefined&&reflectors.includes(before.seated)?{seated:before.seated}:{}),
    supports:before.supports.map(cell=>supportMoves?.get(cell)??cell),
    ...(before.subjects?{subjects:sorted(before.subjects.map(position))}:{})};
  if(m.heldBy&&after.actors[m.heldBy.actor]!==m.heldBy.cell)return;
  if(m.keepSubjectOnControl&&m.plate!==null&&!after.subjects?.includes(m.plate))return;
  if(m.sinkingSubjects&&after.subjects)after.subjects=after.subjects.filter(p=>stands(m,after,p));
  // Keep both actors clear of unclassified mobile bodies.
  if(after.subjects?.some(p=>!stands(m,after,p)||after.actors.some(actor=>p===actor||[1,-1,64,-64].includes(p-actor))))return;
  if(m.cancelAdjacentSubjects&&after.subjects)
    after.subjects=after.subjects.filter(p=>!after.subjects!.some(q=>[1,-1,64,-64].includes(p-q)));
  if(m.unoccupiedControls?.some(cell=>occupied(after,cell)))return;
  if(m.heldLoadControls?.some(cell=>!after.loads.includes(cell)))return;
  if(!after.actors.every(p=>stands(m,after,p))||!after.reflectors.every(p=>stands(m,after,p)))return;
  if(m.platforms&&!m.observedLoadSupport&&after.loads.some(p=>!stands(m,after,p)&&!m.platforms!.some(mark=>mark.cell===p&&relayPlatformAvailable(mark,before))))return;
  after.loads=after.loads.filter(p=>{
    if(stands(m,after,p))return true;
    if(m.water.has(p))after.supports.push(p);
    return false;
  });
  const closing=m.gates.filter(g=>occupied(after,g.cell)&&relayGateClosed(g,after,m.plate)&&!relayGateClosed(g,before,m.plate));
  for(const gate of closing){
    const axis=m.observedPistons?.[gate.cell];
    if(axis===undefined)return;
    // An actor can relay the same impulse to an adjacent chain only in a
    // field which explicitly hypothesizes that coupling. Check its return.
    if(!after.loads.includes(gate.cell)){
      const index=after.actors.indexOf(gate.cell);
      if(!m.actorPiston||index<0)return;
      const next=gate.cell+axis;
      let end=next;
      while(after.loads.includes(end)||(m.transmitToReflector&&after.reflectors.includes(end)))end+=axis;
      if(blocked(m,after,end)||occupied(after,end)||!stands(m,after,end))return;
      for(let cell=end-axis;cell!==gate.cell;cell-=axis){
        const pieces=after.loads.includes(cell)?after.loads:after.reflectors;
        pieces[pieces.indexOf(cell)]=cell+axis;
      }
      after.actors[index]=next;
      continue;
    }
    let destination=gate.cell+axis;
    while(after.loads.includes(destination))destination+=axis;
    if(blocked(m,after,destination)||occupied(after,destination))return;
    after.loads=after.loads.filter(cell=>cell!==gate.cell);
    if(stands(m,after,destination))after.loads.push(destination);
    else if(m.water.has(destination))after.supports.push(destination);
  }
  after.loads=sorted(after.loads);
  after.supports=sorted(after.supports);
  return after;
}

export const forecastRelayReflection = (model:RelayModel,state:RelayState):number[] => reflection(model,state)?.keys??[];

export function projectRelayReflection(model: RelayModel, before: RelayState, actor: number): RelayStep | undefined {
  if (!model.trigger) return undefined;
  const result = reflection(model, before);
  if (!result || model.refutedTransitions?.has(relayTransitionKey(before, actor, model.trigger, result.state))) return undefined;
  return { actor, action: model.trigger, before, after: result.state, projected: result.keys };
}

function reflection(m:RelayModel,s:RelayState):{state:RelayState;keys:number[]}|undefined {
  const transfers=new Map<number,number>(), ray=new Set<number>();
  for(const [index,reflector] of s.reflectors.entries()){
    const [a,b]=m.arms[index]!;
    if(a===undefined||b===undefined)return;
    const candidates:{origin:number;destination:number;span:number;outgoing:number}[]=[];
    for(const [from,to] of [[a,b],[b,a]] as const){
      let origin=reflector, destination=reflector;
      for(let i=0;i<25;i++){
        origin+=from; destination+=to;
        if(blocksRay(m,s,origin)||s.reflectors.includes(origin))break;
        if(!occupied(s,origin))continue;
        candidates.push({origin,destination,span:i+1,outgoing:to});
        break;
      }
    }
    const nearest=Math.min(...candidates.map(candidate=>candidate.span));
    for(const {origin,destination,span,outgoing} of candidates){
      if(m.nearestReflection&&span!==nearest)continue;
      if(!stands(m,s,destination)&&s.actors.includes(origin))return;
      for(let p=reflector+outgoing;;p+=outgoing){
        if(blocksRay(m,s,p)||s.reflectors.includes(p))return;
        ray.add(p);
        if(p===destination)break;
      }
      const previous=transfers.get(origin);
      if(previous!==undefined&&previous!==destination)return;
      transfers.set(origin,destination);
    }
  }
  if(!transfers.size||new Set(transfers.values()).size!==transfers.size
    ||[...ray].some(p=>occupied(s,p)&&!transfers.has(p)))return;
  // A visible outline cannot be verified under an opaque body.
  if(m.requireExposedProjection&&[...transfers.values()].some(p=>occupied(s,p)))return;
  const state=shift(m,s,transfers);
  if(state)return {state,keys:[...transfers.values()]};
}

export const relayReflectionTargets=(model:RelayModel,state:RelayState)=>reflection(model,state)?.keys??[];

function translateUnoccupiedSupports(model:RelayModel,pose:RelayState,at:number,axis:number,radius:number) {
  const moves=new Map<number,number>();
  for(const source of pose.supports){
    const landing=source+axis;
    const distance=Math.max(Math.abs(source%64-at%64),Math.abs((source>>6)-(at>>6)));
    if(!model.fixedSupports?.has(source)&&distance<=radius&&source!==at+axis&&!occupied(pose,source)
      &&model.water.has(landing)&&!closedGate(model,pose,landing)) moves.set(source,landing);
  }
  return closeParallelTranslation(new Set(pose.supports),moves);
}

function branches(model:RelayModel,origin:RelayState, keepPrepared=false, single=false):Branch[] {
  const out:Branch[]=[];
  for(const [actor,start] of origin.actors.entries()){
    const paths=new Map<number,RelayStep[]>([[start,[]]]);
    const controls=model.controls[actor]!;
    for(const [at,path] of paths) {
      const s=path.at(-1)?.after??origin;
      // All candidates here share the same pose and actor. Build that part
      // of the persisted refutation key once, independently of the command.
      const refutedPrefix=model.refuted?.size?JSON.stringify([signature(s),actor]).slice(0,-1)+',':undefined;
      const refuted=(action:string)=>refutedPrefix!==undefined&&model.refuted!.has(refutedPrefix+JSON.stringify(action)+']');
      const allowsPrediction = (action: string, after: RelayState) => {
        if (!model.refuted?.size && !model.refutedTransitions?.size) return true;
        const key = relayTransitionKey(s, actor, action, after);
        return !model.refuted?.has(key) && !model.refutedTransitions?.has(key);
      };
      const emit=(action:string,after:RelayState,projected:number[]=[])=>{
        if (!allowsPrediction(action, after)) return;
        out.push({state:after,steps:[...path,{actor,action,before:s,after,projected}]});
      };
      const pressureChanged=pressed(origin,model.plate)!==pressed(s,model.plate)||model.gates.some(gate=>
        gate.control!==undefined&&pressed(origin,gate.control)!==pressed(s,gate.control))
        ||!!model.platforms?.some(platform=>pressed(origin,platform.control)!==pressed(s,platform.control));
      if(path.length&&(pressureChanged||model.trialControl===at||model.goals.includes(at)||model.observedTargets?.includes(at))){
        out.push({state:s,steps:path});
        if(pressureChanged||solved(model,s))continue;
      }
      const reflected=model.trigger&&!refuted(model.trigger)?reflection(model,s):undefined;
      if(reflected)emit(model.trigger,reflected.state,reflected.keys);
      for(const {action,axis} of controls){
        if(refuted(action))continue;
        const dest=at+axis;
        if(blocked(model,s,dest))continue;
        const supportRadius=model.mobileSupports?.[actor];
        const supportMoves=supportRadius===undefined?undefined:translateUnoccupiedSupports(model,s,at,axis,supportRadius);
        const radius = model.parallel?.[actor];
        const ranges = model.jointMotion?.[actor];
        if (radius !== undefined || ranges) {
          const moves = new Map([[at,dest]]);
          for (const body of [...s.actors, ...s.loads, ...(model.trialSubjectMotion ? s.subjects??[] : [])]) {
            if (body === at) continue;
            const dx = Math.abs(body % 64 - at % 64);
            const dy = Math.abs(Math.floor(body / 64) - Math.floor(at / 64));
            const landing = body+axis;
            const supportExperiment = model.trialSupport && s.loads.includes(body) && model.water.has(landing);
            const coupledLanding = model.jointActorsRequireSupport && s.actors.includes(body) && model.water.has(landing);
            // A coupled body can enter the motion closure before its landing
            // is checked. It may invalidate the whole transition.
            const reach = ranges ? (s.loads.includes(body) ? ranges.pieceReach : ranges.peerReach) : radius!;
            if (Math.max(dx,dy) <= reach && !blocked(model,s,landing)
              && (stands(model,s,landing) || supportExperiment || coupledLanding)) {
              moves.set(body,landing);
            }
          }
          const moving = closeParallelTranslation(new Set([...s.actors,...s.loads,...s.reflectors,...(s.subjects??[])]), moves);
          if (!moving.has(at)) continue;
          if (moving.size > 1 || supportMoves?.size) {
            const jointly = shift(model,s,moving,supportMoves);
            if (jointly) emit(action,jointly);
            continue;
          }
        }
        const exchange=model.exchanges?.[actor];
        if(exchange){
          let target:number|undefined, ray=axis;
          const visited=exchange.bent?new Set<string>():undefined;
          for(let cell=dest;!blocked(model,s,cell);cell+=ray){
            const mirror=s.reflectors.indexOf(cell);
            if(mirror>=0){
              if(!exchange.bent)break;
              const mark=cell+':'+ray, arms=model.arms[mirror]!;
              if(visited!.has(mark)||!arms.includes(-ray))break;
              visited!.add(mark);
              ray=arms.find(arm=>arm!==-ray)!;
              continue;
            }
            if(occupied(s,cell)){target=cell;break;}
          }
          if(target!==undefined){
            if(s.actors.includes(target)?exchange.actor:(s.loads.includes(target)||!!model.sinkingSubjects&&s.subjects?.includes(target))&&exchange.cargo){
              const moves=pairedMovement(at,target,[],[]);
              const exchanged=moves&&shift(model,s,moves);
              if(exchanged)emit(action,exchanged);
            }
            continue;
          }
        }
        if(occupied(s,dest)){
          const moves=new Map([[at,dest]]);
          let p=dest, count=0;
          for(;occupied(s,p)&&count<model.capacity[actor]!;p+=axis){
            if(s.actors.includes(p)?!model.allowIntermediatePeerPush&&!model.goals.includes(p+axis):keepPrepared)break;
            if(blocked(model,s,p+axis))break;
            moves.set(p,p+axis);
            count++;
          }
          if(!count||occupied(s,p))continue;
          const pushed=shift(model,s,moves,supportMoves);
          if(pushed)emit(action,pushed);
          continue;
        }
        if(!stands(model,s,dest))continue;
        const rear=at-axis;
        if(model.pull?.[actor]&&occupied(s,rear)){
          const pulled=shift(model,s,new Map([[at,dest],[rear,at]]));
          if(pulled)emit(action,pulled);
          continue;
        }
        if(paths.has(dest)&&!supportMoves?.size)continue;
        const after=shift(model,s,new Map([[at,dest]]),supportMoves);
        if(after){
          if(single||supportMoves?.size)emit(action,after);
          else if (allowsPrediction(action,after)) paths.set(dest,[...path,{actor,action,before:s,after,projected:[]}]);
        }
      }
    }
  }
  return out;
}

/** Single public commands of the same transition model used by the macro planner. */
export function relaySingleSteps(model:RelayModel, state:RelayState) {
  return branches(model,state,false,true).map(branch=>branch.steps[0]!);
}

function distanceMap(model: RelayModel, start:number) {
  const dist=new Map([[start,0]]);
  for(const [p,d] of dist) for(const axis of [1,-1,64,-64]){
    const q=p+axis;
    if(model.floor.has(q)&&!dist.has(q))dist.set(q,d+1);
  }
  return dist;
}


function relayStances(model:RelayModel){
  if(model.plate===null)return [];
  const templates:{mirror:number;load:number}[]=[];
  const [a,b]=model.arms[0]!;
  for(const [from,to] of [[a!,b!],[b!,a!]] as const) {
    let center:number=model.plate;
    for(let span=1;span<25;span++){
      center-=from;
      if(!model.floor.has(center)&&!model.water.has(center))break;
      if(!model.floor.has(center))continue;
      const other=center+to*span;
      if(!model.floor.has(other)||other===model.plate)continue;
      let lane=true;
      for(let i=1;i<span;i++){
        const at=center+to*i;
        if(!model.floor.has(at)&&!model.water.has(at)){lane=false;break;}
      }
      if(lane)templates.push({mirror:center,load:other});
    }
  }
  return templates;
}

function bridgeOrdering(model:RelayModel){
  const field=model.goals.map(goal=>distanceMap({...model,floor:new Set([...model.floor,...model.water])},goal));
  return (s:RelayState)=>{
    const total=minimumAssignment(model.cargoGoal?s.loads:s.actors,field,50);
    // A new footing changes traversability. Cargo arriving on existing
    // footing remains a load and can subsequently be pushed farther.
    return total*2.6-Math.min(6,s.supports.length)*4;
  };
}

/** Rank a route by the footing it still needs, with the currently attested phase held in the layout. */
function mobileSupportOrdering(model:RelayModel){
  const terrain=new Set([...model.floor,...model.water]);
  const distancesByLayout=new Map<string,Map<number,number>[]>();
  return (pose:RelayState)=>{
    const active=model.platforms?.filter(platform=>relayPlatformAvailable(platform,pose)).map(platform=>platform.cell)??[];
    const key=JSON.stringify([pose.supports,active]);
    let distances=distancesByLayout.get(key);
    if(!distances){
      const dry=new Set([...model.floor,...pose.supports,...active]);
      distances=model.goals.map(goal=>{
        const distance=new Map([[goal,0]]);
        const queue:[number,number][]=[[goal,0]];
        for(let i=0;i<queue.length;i++){
          const [cell,cost]=queue[i]!;
          if(distance.get(cell)!==cost)continue;
          const nextCost=cost+(dry.has(cell)?1:6);
          for(const axis of [1,-1,64,-64]){
            const neighbour=cell+axis;
            if(!terrain.has(neighbour)||nextCost>=(distance.get(neighbour)??Infinity))continue;
            distance.set(neighbour,nextCost);
            queue.push([neighbour,nextCost]);
          }
        }
        return distance;
      });
      if(distancesByLayout.size>=768)distancesByLayout.delete(distancesByLayout.keys().next().value!);
      distancesByLayout.set(key,distances);
    }
    return minimumAssignment(pose.actors,distances,50)*2.6;
  };
}


function ordering(model: RelayModel, emphasis:number) {
  if(model.trialControl!==undefined)return controlOrdering(model,model.trialControl);
  if(model.guidingControls){
    const goal=bridgeOrdering(model);
    return (pose:RelayState)=>goal(pose)+model.guidingControls!.filter(control=>!occupied(pose,control)).length*12;
  }
  if(model.mobileSupports?.some(radius=>radius!==undefined))return mobileSupportOrdering(model);
  // With independent gates, geometric progress can point through a closed
  // circuit. Use observed action costs, including selection, across relays.
  if(model.linkedControls||model.settleSubjectOnControl){
    if(model.goals.length<=2||model.settleSubjectOnControl)return ()=>0;
    const distances=model.goals.map(goal=>distanceMap({...model,floor:new Set([...model.floor,...model.water])},goal));
    return (pose:RelayState)=>minimumAssignment(pose.actors,distances,50);
  }
  if(model.keepSubjectOnControl){
    const goal=bridgeOrdering(model);
    // Once the infrastructure is held, favor command cost. A weak distance
    // term breaks ties without encouraging unnecessary reflector moves.
    return (pose:RelayState)=>goal(pose)*0.35;
  }
  if(model.finishAtPlate&&model.plate!==null){
    const floor=new Set([...model.floor,...model.water]);
    const distances=distanceMap({...model,floor},model.plate);
    return (pose:RelayState)=>Math.min(...pose.actors.map(actor=>distances.get(actor)??40))*5;
  }
  if(model.pull?.some(Boolean))return bridgeOrdering(model);
  if(model.plate===null)return bridgeOrdering(model);
  const goals=model.goals.map(goal=>distanceMap(model,goal));
  const dist=(map:Map<number,number>,p:number)=>map.get(p)??50;
  const templates=relayStances(model).map(t=>({...t,mirrorDistance:distanceMap(model,t.mirror),loadDistance:distanceMap(model,t.load)}));
  return (s:RelayState)=>{
    const total=minimumAssignment(s.actors,goals,50);
    const logistics=Math.min(25,...templates.map(t=>dist(t.mirrorDistance,s.reflectors[0]!)*1.6+
      Math.min(...s.loads.map(load=>dist(t.loadDistance,load)),model.plate!==null&&s.loads.includes(model.plate)?1:25)));
    return total*0.45+logistics*emphasis;
  };
}

function controlOrdering(model:RelayModel,target:number){
  const distance=(a:number,b:number)=>Math.abs(a%64-b%64)+Math.abs((a>>6)-(b>>6));
  const approaches=distanceMap(model,target);
  const transfers=model.arms.map(arms=>relayStances({...model,plate:target,arms:[arms]}));
  return (pose:RelayState)=>{
    const near=(cell:number)=>Math.min(...pose.actors.map(actor=>distance(actor,cell)));
    const candidates=[...pose.loads,...(model.trialWeightOnly?[]:pose.actors),...(pose.subjects??[])];
    const adjacent=approaches.size>1?Math.min(...[...pose.reflectors,...candidates].map(cell=>
      (approaches.get(cell)??distance(cell,target)+8)*3+near(cell)*0.35)):Infinity;
    const reflect=Math.min(80,...transfers.flatMap((options,index)=>options.map(option=>
      distance(pose.reflectors[index]!,option.mirror)*3+Math.min(...candidates.map(cell=>
        distance(cell,option.load)*3+near(cell)*0.35)))));
    return solved(model,pose)?0:Math.min(adjacent,reflect);
  };
}

function directControlSetup(model:RelayModel,start:RelayState){
  const target=model.trialControl!;
  const distance=(s:RelayState)=>Math.min(...[...s.loads,...s.reflectors,...(s.subjects??[])].map(cell=>
    Math.abs(cell%64-target%64)+Math.abs((cell>>6)-(target>>6))));
  const initialDistance=distance(start);
  const first=branches(model,start).filter(candidate=>distance(candidate.state)<initialDistance)
    .sort((a,b)=>distance(a.state)-distance(b.state)||a.steps.length-b.steps.length);
  for(const branch of first.slice(0,8)){
    if(solved(model,branch.state))return branch.steps;
    const next=branches(model,branch.state).filter(candidate=>solved(model,candidate.state))
      .sort((a,b)=>a.steps.length-b.steps.length)[0];
    if(next)return [...branch.steps,...next.steps];
  }
}

function replayPath(node:Node) {
  const route:RelayStep[][]=[];
  for(let current:Node|null=node;current;current=current.parent)route.push(current.branch.steps);
  return route.reverse().flat();
}

function exploitPrepared(model:RelayModel,start:RelayState) {
  const root:Node={branch:{state:start,steps:[]},parent:null,cost:0,priority:0};
  const queue=[root], seen=new Set([signature(start)]);
  for(let index=0;index<queue.length&&index<1600;index++){
    const node=queue[index]!;
    if(solved(model,node.branch.state))return replayPath(node);
    for(const branch of branches(model,node.branch.state,true)){
      const id=signature(branch.state);
      if(seen.has(id))continue;
      seen.add(id);
      queue.push({branch,parent:node,cost:0,priority:0});
    }
  }
}

function enqueue(queue:Node[],n:Node) {
  let i=queue.push(n)-1;
  while(i>0){
    const p=(i-1)>>1;
    if(queue[p]!.priority<=n.priority)break;
    queue[i]=queue[p]!;
    i=p;
  }
  queue[i]=n;
}

function dequeue(queue:Node[]) {
  const n=queue[0]!,tail=queue.pop()!;
  if(!queue.length)return n;
  let i=0;
  while(i*2+1<queue.length){
    const l=i*2+1,r=l+1;
    const child=r<queue.length&&queue[r]!.priority<queue[l]!.priority?r:l;
    if(queue[child]!.priority>=tail.priority)break;
    queue[i]=queue[child]!;
    i=child;
  }
  queue[i]=tail;
  return n;
}

export type RelayDestinationDeficit = { goals: number[]; actors: number };

function unreachableDestinationGroup(model:RelayModel,start:RelayState):RelayDestinationDeficit|undefined {
  // A reflection can cross a visible medium that cannot support an actor.
  // Count its ray cells only when the scene actually offers a reflector and its trigger.
  const rayCells = model.trigger && start.reflectors.length ? model.rayTransparent ?? [] : [];
  const goals=new Set(model.goals);
  const domain=new Set([...model.floor,...model.water,...rayCells,...start.supports,...start.actors,...start.reflectors,
    ...start.loads,...(start.subjects??[]),...model.gates.map(gate=>gate.cell),
    ...(model.platforms??[]).map(mark=>mark.cell),...goals]);
  const moves=[1,64,...model.controls.flatMap(inputs=>inputs.map(input=>input.axis)),...model.arms.flat()];
  const axes=new Set(moves.flatMap(axis=>[axis,-axis]));
  for(const goal of goals){
    const reachable=new Set([goal]);
    for(const cell of reachable)for(const axis of axes){
      const next=cell+axis;
      if(domain.has(next))reachable.add(next);
    }
    const targets=[...goals].filter(target=>reachable.has(target));
    for(const target of targets)goals.delete(target);
    const actors=start.actors.filter(actor=>reachable.has(actor)).length;
    if(actors<targets.length)return {goals:targets,actors};
  }
}

export async function findRelayPlan(model:RelayModel,start:RelayState,options:{maxNodes:number; emphasis?:number; yieldControl:()=>Promise<void>;signal?:AbortSignal;
  allowExpansion?:()=>boolean;
  singleStep?:boolean; onExhausted?:()=>void; onUnreachableDestinations?:(deficit:RelayDestinationDeficit)=>void;
  objective?: {accept:(pose:RelayState)=>boolean;rank:(pose:RelayState)=>number;admit?:(pose:RelayState)=>boolean;allowsStep?:(step:RelayStep)=>boolean}}) {
  if (!options.objective && !model.cargoGoal && model.trialControl === undefined
    && (!(model.finishAtPlate || model.settleSubjectOnControl) || model.plate === null)) {
    const deficit = unreachableDestinationGroup(model,start);
    if (deficit) { options.onUnreachableDestinations?.(deficit); return; }
  }
  if(model.trialWeightOnly){
    const direct=directControlSetup(model,start);
    if(direct)return direct;
  }
  const stateKey=(state:RelayState,actor:number|undefined)=>model.activeActor===undefined
    ?signature(state):JSON.stringify([signature(state),actor]);
  const rank=options.objective?.rank??ordering(model,options.emphasis??19), seen=new Map([[stateKey(start,model.activeActor),0]]);
  const templates=relayStances(model), ready=new Set<string>();
  const queue:Node[]=[{branch:{state:start,steps:[]},parent:null,cost:0,priority:rank(start)}];
  for(let read=0;queue.length&&read<options.maxNodes;read++){
    if(read%64===0){await options.yieldControl();if(options.signal?.aborted)return;}
    if(options.allowExpansion && !options.allowExpansion())return;
    const node=dequeue(queue);
    const active=node.branch.steps.at(-1)?.actor??model.activeActor;
    if(node.cost!==seen.get(stateKey(node.branch.state,active)))continue;
    const state=node.branch.state;
    if(options.objective?options.objective.accept(state):solved(model,state))return replayPath(node);
    const stage=templates.find(template=>template.mirror===state.reflectors[0]
      &&(state.loads.includes(template.load)||model.plate!==null&&state.loads.includes(model.plate)));
    if(stage&&!options.objective){
      const trial=signature(state);
      if(!ready.has(trial)&&ready.size<12){
        ready.add(trial);
        const route=exploitPrepared(model,state);
        if(route)return [...replayPath(node),...route];
      }
    }
    for(const branch of branches(model,node.branch.state,false,options.singleStep)){
      if(options.objective?.admit&&!options.objective.admit(branch.state))continue;
      if(options.objective?.allowsStep&&!branch.steps.every(options.objective.allowsStep))continue;
      const actor=branch.steps[0]!.actor;
      const selection=model.activeActor!==undefined&&actor!==active?1:0;
      const id=stateKey(branch.state,actor), cost=node.cost+branch.steps.length+selection;
      if((seen.get(id)??Infinity)<=cost)continue;
      seen.set(id,cost);
      enqueue(queue,{branch,parent:node,cost,priority:cost+rank(branch.state)});
    }
  }
  if(!queue.length&&!options.signal?.aborted)options.onExhausted?.();
}
