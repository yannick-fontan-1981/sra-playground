import { relayControlOccupied, relaySingleSteps } from './observed-relay-plan.ts';
import type { RelayModel, RelayState, RelayStep } from './observed-relay-plan.ts';

export const handoffEvents = ['hold','cargo','exchange','reflection','peer','escape','arrival'] as const;
type Event = typeof handoffEvents[number];
export type HandoffTerm = Event | `${Event}|${Event}` | `${Event}&${Event}`;
export type HandoffProgram = readonly HandoffTerm[];
const bit = (e:Event) => 1 << handoffEvents.indexOf(e);
const distance=(a:number,b:number)=>Math.abs((a&63)-(b&63))+Math.abs((a>>6)-(b>>6));
const stateKey=(s:RelayState)=>[s.actors,s.loads,s.reflectors,s.supports,s.subjects??[]].map(a=>a.join(',')).join('/');
type Edge = {step:RelayStep; mask:number; key:string; rank:number; arrivals:number; free:number; solved:boolean};

export function handoffWorld(model:RelayModel, initial:RelayState) {
  const fields=model.goals.map(goal=>{
    const seen=new Map([[goal,0]]);
    for(const [cell,n] of seen) for(const delta of [-64,-1,1,64]){
      const next=cell+delta;
      if(!seen.has(next)&&(model.floor.has(next)||initial.supports.includes(next)))seen.set(next,n+1);
    }
    return seen;
  });
  const accessible=(a:number)=>fields.some(f=>f.has(a));
  const freedom=(s:RelayState)=>s.actors.filter(accessible).length;
  const arrivals=(s:RelayState)=>s.actors.filter((a,i)=>model.orderedGoals?model.orderedGoals[i]===a:model.goals.includes(a)).length;
  const peer = initial.actors.findIndex(a=>!accessible(a));
  const beneficiary = peer>=0?peer:initial.actors.findIndex(a=>a!==model.plate);
  const rank=(s:RelayState)=>{
    const costs=model.goals.map((g,j)=>s.actors.map(a=>fields[j]!.get(a)??(distance(a,g)+7)));
    const direct=costs[0]![0]!+costs[1]![1]!,reverse=costs[0]![1]!+costs[1]![0]!;
    return (model.orderedGoals?direct:Math.min(direct,reverse))+4*(2-freedom(s));
  };
  const cache=new Map<string,Edge[]>();
  function edges(s:RelayState,key:string) {
    const prior=cache.get(key);
    if(prior)return prior;
    const list=relaySingleSteps(model,s).map(step=>{
      const t=step.after, i=step.actor;
      let mask=0;
      if(model.plate!==null&&relayControlOccupied(t,model.plate))mask|=bit('hold');
      if(t.loads.join(',')!==s.loads.join(','))mask|=bit('cargo');
      if(model.exchanges?.[i]&&step.action!==model.trigger&&
        (s.loads.includes(t.actors[i]!)||s.actors.some((a,j)=>j!==i&&t.actors[i]===a)))mask|=bit('exchange');
      if(step.action===model.trigger&&step.projected.length)mask|=bit('reflection');
      if(t.actors[beneficiary]!==s.actors[beneficiary])mask|=bit('peer');
      if(freedom(t)>freedom(s))mask|=bit('escape');
      const n=arrivals(t);
      if(n>arrivals(s))mask|=bit('arrival');
      return {step,mask,key:stateKey(t),rank:rank(t),arrivals:n,free:freedom(t),solved:n===2};
    });
    cache.set(key,list);
    return list;
  }
  return {initial,key:stateKey(initial),edges,active:model.activeActor,free:freedom(initial),arrivals:arrivals(initial),peer,beneficiary,accessible,goals:model.goals};
}
type World=ReturnType<typeof handoffWorld>;
type Node={state:RelayState; key:string; stage:number; cost:number; active:number|undefined; order:number; step?:RelayStep; parent?:Node};
function path(node:Node){const steps:RelayStep[]=[];while(node.step){steps.push(node.step);node=node.parent!;}return steps.reverse();}

/** A stage changes the search priority. Only physical successors can enter a route. */
export function searchHandoff(world:World, program:HandoffProgram, budget:{states:number;actions:number;width:number},options:{partial?:boolean; signal?:AbortSignal}={}) {
  const initial:Node={state:world.initial,key:world.key,stage:0,cost:0,active:world.active,order:0};
  let layer=[initial], expanded=0, partial:Node|undefined, partialValue=-Infinity;
  const seen=new Map<string,number>();
  const stages=program.map(term=>{
    const all=term.includes('&');
    const mask=term.split(/[|&]/).reduce((n,key)=>n|bit(key as Event),0);
    return (events:number)=>all?(events&mask)===mask:!!(events&mask);
  });
  while(layer.length&&expanded<budget.states&&!options.signal?.aborted){
    const next:Node[]=[];
    for(const parent of layer){
      if(expanded>=budget.states)break;
      expanded++;
      for(const edge of world.edges(parent.state,parent.key)){
        const active=edge.step.actor;
        const cost=parent.cost+1+Number(parent.active!==undefined&&parent.active!==active);
        if(cost>budget.actions)continue;
        const stage=parent.stage+Number(parent.stage<stages.length&&stages[parent.stage]!(edge.mask));
        const key=edge.key+';'+active+';'+stage;
        if((seen.get(key)??Infinity)<=cost)continue;
        seen.set(key,cost);
        const order=edge.rank*2+cost-stage*5;
        const node={state:edge.step.after,key:edge.key,stage,cost,active,order,step:edge.step,parent};
        if(edge.solved)return {steps:path(node),expanded,solved:true};
        const peerSafe=world.peer<0||!world.initial.actors.some((a,i)=>i!==world.peer&&edge.step.after.actors[i]===world.initial.actors[world.peer]);
        const beneficiaryAdvanced=edge.step.after.actors[world.beneficiary]!==world.initial.actors[world.beneficiary]
          &&(world.goals.includes(edge.step.after.actors[world.beneficiary]!)||
            !world.accessible(world.initial.actors[world.beneficiary]!)&&world.accessible(edge.step.after.actors[world.beneficiary]!));
        if(options.partial&&beneficiaryAdvanced&&peerSafe&&(edge.free>world.free||edge.free>=world.free&&edge.arrivals>world.arrivals)){
          const value=edge.free*20+edge.arrivals*6-cost;
          if(value>partialValue){partial=node;partialValue=value;}
        }
        next.push(node);
      }
    }
    next.sort((a,b)=>a.order-b.order);
    layer=next.slice(0,budget.width);
  }
  return {steps:partial?path(partial):[],expanded,solved:false};
}

/** Keep an already attainable plan. On exhaustion, change the articulation or
 * use the same wider retry with no articulation in the comparison arm. */
export function resumeHandoff(world:World, program:HandoffProgram, budget:{states:number;actions:number;width:number},options:{partial?:boolean;signal?:AbortSignal}={}) {
  const first=Math.floor(budget.states/2);
  const direct=searchHandoff(world,[],{...budget,states:first},{signal:options.signal});
  if(direct.solved||options.signal?.aborted)return direct;
  const retry=searchHandoff(world,program,{...budget,states:budget.states-direct.expanded,width:budget.width*2},options);
  return {...retry,expanded:direct.expanded+retry.expanded};
}

/** The incumbent route is always feasible. A substitute must join exactly
 * the same joint pose, including loads, permanent support and reflectors. */
export function shortenHandoff(world:World, steps:RelayStep[], allowance:number) {
  if(!steps.length||allowance<1)return {steps,expanded:0};
  const keys=[world.key,...steps.map(s=>stateKey(s.after))];
  const suffix=new Map<string,{cost:number;path:RelayStep[]}>();
  let expanded=0;
  for(let i=steps.length-1;i>=0;i--){
    const base=steps[i]!, choices=[{step:base,to:i+1}];
    if(expanded<allowance){
      expanded++;
      const edges=world.edges(base.before,keys[i]!);
      for(const edge of edges)for(let j=i+1;j<keys.length;j++)
        if(edge.key===keys[j])choices.push({step:edge.step,to:j});
    }
    for(const active of [0,1,undefined]){
      let best:{cost:number;path:RelayStep[]}|undefined;
      for(const {step,to} of choices){
        const tail=suffix.get(to+';'+step.actor);
        const cost=1+Number(active!==undefined&&active!==step.actor)+(tail?.cost??0);
        if(!best||cost<best.cost)best={cost,path:[step,...(tail?.path??[])]};
      }
      suffix.set(i+';'+active,best!);
    }
  }
  return {steps:suffix.get('0;'+world.active)!.path,expanded};
}
export function retainedHandoff(world:World,program:HandoffProgram,budget:{states:number;actions:number;width:number},
  options:{partial?:boolean;signal?:AbortSignal}={}) {
  const incumbent=resumeHandoff(world,[],budget,options);
  let spare=budget.states-incumbent.expanded;
  if(!program.length||spare<=0||options.signal?.aborted)return incumbent;
  let retained=incumbent,used=incumbent.expanded;
  if(!incumbent.solved&&!incumbent.steps.length){
    retained=searchHandoff(world,program,{...budget,states:spare},options);
    used+=retained.expanded;
    spare=budget.states-used;
  }
  const shorter=shortenHandoff(world,retained.steps,spare);
  return {...retained,steps:shorter.steps,expanded:used+shorter.expanded};
}

function switches(active:number|undefined,steps:readonly RelayStep[]){
  let count=0;
  for(const step of steps){if(active!==undefined&&active!==step.actor)count++;active=step.actor;}
  return count;
}
/** Move a later command earlier only if the real transition model admits every
 * intermediate action and rejoins the complete original state at the boundary. */
export function commuteHandoff(world:World,initial:RelayStep[],allowance:number){
  let steps=initial, expanded=0,changed=true;
  while(changed&&expanded<allowance){
    changed=false;
    const previous=switches(world.active,steps);
    outer:for(let i=0;i<steps.length-1;i++)for(let j=i+1;j<steps.length;j++){
      const candidate=[...steps.slice(0,i),steps[j]!,...steps.slice(i,j),...steps.slice(j+1)];
      if(switches(world.active,candidate)>=previous||j-i+1>allowance-expanded)continue;
      const segment:RelayStep[]=[];
      let state=steps[i]!.before;
      for(const request of candidate.slice(i,j+1)){
        expanded++;
        const available=world.edges(state,stateKey(state)).filter(e=>e.step.actor===request.actor&&e.step.action===request.action);
        if(available.length!==1)break;
        segment.push(available[0]!.step);state=available[0]!.step.after;
      }
      if(segment.length!==j-i+1||stateKey(state)!==stateKey(steps[j]!.after))continue;
      steps=[...steps.slice(0,i),...segment,...steps.slice(j+1)];changed=true;break outer;
    }
  }
  return {steps,expanded};
}
export function scheduleHandoff(world:World,program:HandoffProgram,budget:{states:number;actions:number;width:number}){
  const base=resumeHandoff(world,[],budget);
  if(!program.length||!base.solved)return base;
  const result=commuteHandoff(world,base.steps,budget.states-base.expanded);
  return {...base,steps:result.steps,expanded:base.expanded+result.expanded};
}
