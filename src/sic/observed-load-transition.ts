/** Draft primitive for composing public actor, load and condition observations.
 * It is not connected to the native family yet. Unknown effects produce an
 * inquiry with separately checked outcomes, never an assumed displacement.
 */
export type LoadCell = string;
export type LoadActor = {id:string;cell:LoadCell;context:string};
export type ObservedLoad = {id:string;cell:LoadCell;context:string};
export type LoadPlacement = {actors:readonly LoadActor[];loads:readonly ObservedLoad[]};
export type LoadMotor = {command:string;axis:readonly [number,number];evidence:readonly string[]};
export type LoadEffectWitness = {
  actorContext:string;
  loadContext:string;
  motion:'push'|'pull'|'no_push'|'no_pull';
  /** A measured lower bound; it does not authorize a longer or mixed row. */
  capacity:number;
  evidence:readonly string[];
};
export type LoadTransitionGuard = {admitted:boolean;reason:string;evidence:readonly string[]};
export type LoadTransitionWorld = {
  /** Ground traversability ignores load occupancy, represented separately.
   * The caller must project gates and support conditions in guard as well. */
  traversable:(cell:LoadCell,placement:LoadPlacement)=>boolean;
  guard:(before:LoadPlacement,after:LoadPlacement)=>LoadTransitionGuard;
  effects:readonly LoadEffectWitness[];
};
export type LoadTransition = {
  kind:'measured';command:string;actor:string;before:LoadPlacement;after:LoadPlacement;
  motion:'walk'|'push'|'pull';contact?:string;evidence:readonly string[];
};
export type LoadEffectInquiry = {
  kind:'inquiry';command:string;actor:string;contact:string;motion:'push'|'pull';
  before:LoadPlacement;
  /** Alternatives are predictions to discriminate, not observed effect facts. */
  outcomes:readonly {hypothesis:'load_stays'|'load_moves';after:LoadPlacement;guard:LoadTransitionGuard}[];
  admitted:boolean;
  evidence:readonly string[];
};

const movedCell=(cell:LoadCell,axis:readonly [number,number]):LoadCell=>{
  const parts=cell.split(',').map(Number),[x,y]=parts;
  if(parts.length!==2||!Number.isInteger(x)||!Number.isInteger(y))throw new Error('A public grid cell must have two integer coordinates');
  return [x!+axis[0],y!+axis[1]].join(',');
};
const movedActor=(before:LoadPlacement,actor:LoadActor,to:LoadCell):LoadPlacement=>({
  actors:before.actors.map(part=>part.id===actor.id?{...part,cell:to}:part),loads:before.loads,
});
const withLoads=(placement:LoadPlacement,shifts:ReadonlyMap<string,LoadCell>):LoadPlacement=>({
  actors:placement.actors,loads:placement.loads.map(load=>shifts.has(load.id)?{...load,cell:shifts.get(load.id)!}:load),
});
const evidence=(...groups:readonly(readonly string[])[])=>[...new Set(groups.flat())];

function witness(world:LoadTransitionWorld,actor:LoadActor,loads:readonly ObservedLoad[],motion:LoadEffectWitness['motion']) {
  if(!loads.length||loads.some(load=>load.context!==loads[0]!.context))return;
  const matches=world.effects.filter(effect=>effect.actorContext===actor.context&&effect.loadContext===loads[0]!.context
    &&(effect.motion==='no_push'||effect.motion==='no_pull'?effect.capacity===loads.length:effect.capacity>=loads.length)
    &&effect.evidence.length>0);
  const contrary={push:'no_push',pull:'no_pull',no_push:'push',no_pull:'pull'} as const;
  if(matches.some(effect=>effect.motion===contrary[motion]))return;
  return matches.find(effect=>effect.motion===motion);
}

/** Check a known move or return a local question about its unknown load effect.
 * The caller supplies only public, acquired actor/load contexts and condition
 * guards. There is deliberately no undoAvailable or allowClosing escape hatch.
 */
export function observedLoadTransition(world:LoadTransitionWorld,before:LoadPlacement,actorId:string,motor:LoadMotor):LoadTransition|LoadEffectInquiry|undefined {
  const actor=before.actors.find(part=>part.id===actorId);
  if(!actor||!motor.evidence.length||Math.abs(motor.axis[0])+Math.abs(motor.axis[1])!==1)return;
  const to=movedCell(actor.cell,motor.axis),peers=new Set(before.actors.filter(part=>part.id!==actorId).map(part=>part.cell));
  if(peers.has(to)||!world.traversable(to,before))return;
  const at=new Map(before.loads.map(load=>[load.cell,load]));
  const front=at.get(to),rear=at.get(movedCell(actor.cell,[-motor.axis[0],-motor.axis[1]]));
  const known=(after:LoadPlacement,motion:LoadTransition['motion'],proof:readonly string[],contact?:string):LoadTransition|undefined=>{
    const guard=world.guard(before,after);
    if(!guard.admitted)return;
    return {kind:'measured',command:motor.command,actor:actorId,before,after,motion,
      ...(contact===undefined?{}:{contact}),evidence:evidence(motor.evidence,proof,guard.evidence)};
  };
  const question=(contact:ObservedLoad,motion:'push'|'pull',stays:LoadPlacement,moves:LoadPlacement):LoadEffectInquiry=>{
    const outcomes=([{hypothesis:'load_stays',after:stays},{hypothesis:'load_moves',after:moves}] as const)
      .map(outcome=>({...outcome,guard:world.guard(before,outcome.after)}));
    return {kind:'inquiry',command:motor.command,actor:actorId,contact:contact.id,motion,before,outcomes,
      admitted:outcomes.every(outcome=>outcome.guard.admitted),
      evidence:evidence(motor.evidence,...outcomes.map(outcome=>outcome.guard.evidence))};
  };
  if(front){
    const row:ObservedLoad[]=[];
    let landing=to;
    while(at.has(landing)){
      row.push(at.get(landing)!);
      landing=movedCell(landing,motor.axis);
    }
    if(peers.has(landing)||!world.traversable(landing,before))return;
    const moves=withLoads(movedActor(before,actor,to),new Map(row.map(load=>[load.id,movedCell(load.cell,motor.axis)])));
    const push=witness(world,actor,row,'push');
    if(push)return known(moves,'push',push.evidence,front.id);
    if(witness(world,actor,row,'no_push'))return;
    if(row.length!==1)return;
    return question(front,'push',before,moves);
  }
  const walked=movedActor(before,actor,to);
  if(!rear)return known(walked,'walk',[]);
  // A single-load witness does not establish the behavior of a longer row.
  const rearRow:ObservedLoad[]=[];
  let behind=rear.cell;
  while(at.has(behind)){
    rearRow.push(at.get(behind)!);
    behind=movedCell(behind,[-motor.axis[0],-motor.axis[1]]);
  }
  const moved=withLoads(walked,new Map(rearRow.map(load=>[load.id,movedCell(load.cell,motor.axis)])));
  const pull=witness(world,actor,rearRow,'pull');
  if(pull)return known(moved,'pull',pull.evidence,rear.id);
  const stationary=witness(world,actor,rearRow,'no_pull');
  if(stationary)return known(walked,'walk',stationary.evidence);
  if(rearRow.length!==1)return;
  return question(rear,'pull',walked,moved);
}

/** A closure projected only in the unchanged-load branch remains a conditional
 * risk. It still blocks the inquiry; qualification of any future recovery
 * protocol is an independent public contract outside this primitive.
 */
export function conditionalLoadRisk(inquiry:LoadEffectInquiry) {
  const denied=inquiry.outcomes.filter(outcome=>!outcome.guard.admitted);
  return {certainty:denied.length===0?'none':denied.length===inquiry.outcomes.length?'all_modelled_outcomes':'conditional_on_load_response',
    denied:denied.map(outcome=>({hypothesis:outcome.hypothesis,reason:outcome.guard.reason,evidence:outcome.guard.evidence})),
    admissionUnchanged:inquiry.admitted};
}
