import { observedLoadTransition,type LoadEffectInquiry,type LoadMotor,type LoadPlacement,type LoadTransition,type LoadTransitionWorld } from './observed-load-transition.ts';

export type LoadConditionInquiry={kind:'condition_inquiry';actor:string;command:string;before:LoadPlacement;
  actorAfter:LoadPlacement;gate:string;control:string;load:string;loadContext:string;evidence:readonly string[];admitted:true};
export type LoadCompositionInquiry=LoadEffectInquiry|LoadConditionInquiry;

/** A known departure can ask about a gate's cargo effect while all actors stay
 * clear. It returns a question, never a projected cargo displacement. */
export function inquireGateLoadRelease(input:{before:LoadPlacement;departure:ReturnType<typeof observedLoadTransition>;
  gatesBefore:Readonly<Record<string,boolean|undefined>>;gatesAfter:Readonly<Record<string,boolean|undefined>>;
  laws:Readonly<Record<string,{control:string;closedWhenPressed:boolean;evidence:readonly string[]}>>;
  tried?:readonly string[]}):LoadConditionInquiry|undefined {
  const {before:pose,departure}=input;
  if(departure?.kind!=='measured'||departure.motion!=='walk'||!departure.evidence.length)return;
  if(JSON.stringify(pose.loads)!==JSON.stringify(departure.after.loads))return;
  const actor=pose.actors.find(part=>part.id===departure.actor),end=departure.after.actors.find(part=>part.id===departure.actor);
  if(!actor||!end||actor.cell===end.cell||pose.actors.some(part=>part.id!==actor.id
    &&!departure.after.actors.some(other=>other.id===part.id&&other.cell===part.cell)))return;
  const closing=pose.loads.filter(load=>input.gatesBefore[load.cell]===true&&input.gatesAfter[load.cell]===false);
  if(closing.length!==1)return;
  const load=closing[0]!,law=input.laws[load.cell];
  if(!law||!law.evidence.length||law.closedWhenPressed||actor.cell!==law.control||end.cell===law.control)return;
  if(input.tried?.includes(JSON.stringify(['gate_load_release',load.cell,law.control,load.context])))return;
  const distance=(a:string,b:string)=>{const [x,y]=a.split(',').map(Number),[u,v]=b.split(',').map(Number);return Math.abs(x!-u!)+Math.abs(y!-v!);};
  if(departure.after.actors.some(part=>distance(part.cell,load.cell)<=1))return;
  if(pose.loads.some(part=>part.id!==load.id&&distance(part.cell,load.cell)===1))return;
  return {kind:'condition_inquiry',actor:actor.id,command:departure.command,before:pose,actorAfter:departure.after,
    gate:load.cell,control:law.control,load:load.id,loadContext:load.context,
    evidence:[...new Set([...departure.evidence,...law.evidence])],admitted:true};
}

export type LoadCompositionPlan={
  steps:LoadTransition[];
  inquiry?:LoadCompositionInquiry;
  reached:LoadPlacement;
  inspected:number;
  kind:'destination'|'effect_inquiry';
};
type Node={pose:LoadPlacement;active:string;cost:number;parent?:Node;step?:LoadTransition};
const poseKey=(pose:LoadPlacement,active:string)=>JSON.stringify([active,
  pose.actors.map(actor=>[actor.id,actor.cell]).sort(),pose.loads.map(load=>[load.id,load.cell]).sort()]);
const route=(node:Node)=>{
  const result:LoadTransition[]=[];
  for(let cursor:Node|undefined=node;cursor?.step;cursor=cursor.parent)result.push(cursor.step);
  return result.reverse();
};

/** Search only acquired transitions. An unknown effect terminates a path at a
 * question; it is never silently used as an edge of a destination proof. */
export function composeObservedLoads(input:{world:LoadTransitionWorld;start:LoadPlacement;active:string;
  motors:(actor:string)=>readonly LoadMotor[];complete:(pose:LoadPlacement)=>boolean;
  maxOperations:number;maxStates?:number;allowInquiry?:(inquiry:LoadEffectInquiry)=>boolean;
  conditionInquiry?:(pose:LoadPlacement,actor:string,motor:LoadMotor)=>LoadConditionInquiry|undefined;
  estimate?:(pose:LoadPlacement)=>number;
  inspect?:(stats:{inspected:number;seen:number;exhausted:boolean;question:boolean;destination:boolean})=>void}):LoadCompositionPlan|undefined {
  const {world,start,active,motors,complete}=input;
  const pending:Node[][]=[];
  const initialRank=input.estimate?.(start)??0;
  if(!Number.isFinite(initialRank))return;
  pending[initialRank]=[{pose:start,active,cost:0}];
  const seen=new Map([[poseKey(start,active),0]]);
  let inspected=0;
  const choice:{question?:{node:Node;inquiry:LoadCompositionInquiry;cost:number}}={};
  const consider=(node:Node,inquiry:LoadCompositionInquiry,cost:number)=>{
    // A missing conditional transition blocks an otherwise acquired composition;
    // prioritize measuring that joint effect over another isolated actor role.
    const priority=inquiry.kind==='condition_inquiry'?0:1;
    const question=choice.question,previous=question?.inquiry.kind==='condition_inquiry'?0:1;
    if(!question||priority<previous||priority===previous&&cost<question.cost)choice.question={node,inquiry,cost};
  };
  for(let rank=0;rank<pending.length&&inspected<(input.maxStates??6400);rank++){
    for(const node of pending[rank]??[]){
      if(inspected>=(input.maxStates??6400))break;
      if(seen.get(poseKey(node.pose,node.active))!==node.cost)continue;
      inspected++;
      if(node.step&&complete(node.pose)){
        input.inspect?.({inspected,seen:seen.size,exhausted:false,question:!!choice.question,destination:true});
        return {steps:route(node),reached:node.pose,inspected,kind:'destination'};
      }
      for(const actor of node.pose.actors)for(const motor of motors(actor.id)){
        const cost=node.cost+1+Number(actor.id!==node.active);
        if(cost>input.maxOperations)continue;
        const result=observedLoadTransition(world,node.pose,actor.id,motor);
        if(!result){
          const conditional=input.conditionInquiry?.(node.pose,actor.id,motor);
          if(conditional)consider(node,conditional,cost);
          continue;
        }
        if(result.kind==='inquiry'){
          if(result.admitted&&(!input.allowInquiry||input.allowInquiry(result)))consider(node,result,cost);
          continue;
        }
        const key=poseKey(result.after,actor.id);
        if((seen.get(key)??Infinity)<=cost)continue;
        seen.set(key,cost);
        const rank=cost+(input.estimate?.(result.after)??0);
        if(Number.isFinite(rank))(pending[rank]??=[]).push({pose:result.after,active:actor.id,cost,parent:node,step:result});
      }
    }
  }
  const question=choice.question;
  input.inspect?.({inspected,seen:seen.size,exhausted:inspected<(input.maxStates??6400),question:!!question,destination:false});
  return question?{steps:route(question.node),inquiry:question.inquiry,reached:question.node.pose,inspected,kind:'effect_inquiry'}:undefined;
}
