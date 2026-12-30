// Lift a search either to the joint state or to separable changes
// of context followed by a search in the resulting state. The latter
// is an incomplete shortcut. A failed shortcut is never impossibility.
import {conditionalRelation,commonOutputs} from './conditional-relation.mjs';
import {distinct} from './collections.mjs';

function moves(domain,state,ops){
  const out=[];
  for(const op of ops){
    const t=domain.shift(state,op);
    if(!t)continue;
    out.push({state:t,op});
  }
  return out;
}
function route(node){
  const steps=[];
  for(let t=node;t?.parent;t=t.parent)steps.push({op:t.op,state:t.state});
  return steps.reverse();
}
function encoding(domain,n){
  const radix=domain.count;
  if(!Number.isSafeInteger(domain.groups.length*radix**n))return s=>s.mode+'/'+s.places.join();
  return s=>{
    let id=s.mode;
    for(const k of s.places)id=id*radix+k;
    return id;
  };
}
// Distance to a candidate outcome in a cheaper problem. Forget all
// conditions and allow each member to be immobilised at will. This
// includes every real successor, so the distance is a lower bound.
function relaxation(domain,meter){
  const {goals,count,actions}=domain;
  const pair=goals[0].common?.find(row=>row.length>1)?.slice(0,2);
  if(!pair||count*count*actions.length>meter.relations||
    !goals.every(goal=>goal.common?.some(group=>pair.every(i=>group.includes(i)))))return;
  const links=actions.map(d=>pair.map(i=>{
    const back=Array.from({length:count},(_,k)=>[k]);
    for(let k=0;k<count;k++){
      const y=domain.steps[i][d]?.[k];
      if(y!==k&&y>=0&&y<count)back[y].push(k);
    }
    return back;
  }));
  const distances=new Int32Array(count*count).fill(-1),queue=[];
  for(let i=0;i<count;i++){
    const joint=i*count+i;
    distances[joint]=0;
    queue.push(joint);
  }
  for(const key of queue){
    const a=Math.floor(key/count),b=key%count;
    for(const [l,r] of links)for(const x of l[a])for(const y of r[b]){
      if(++meter.work>meter.relations)return;
      const k=x*count+y;
      if(distances[k]!==-1)continue;
      distances[k]=distances[key]+1;
      queue.push(k);
    }
  }
  const inactive=domain.groups.map(row=>Number(!pair.some(i=>row.includes(i))));
  return ({places,mode})=>{
    const d=distances[places[pair[0]]*count+places[pair[1]]];
    return d<0?Infinity:d?d+inactive[mode]:0;
  };
}
function guided(domain,initial,left,meter,id,estimate){
  const score=estimate(initial);
  if(score>left)return;
  let cost=score;
  const pending=[];
  pending[score]=[{state:initial,depth:0}];
  const best=new Map([[id(initial),0]]);
  while(cost<=left){
    const parent=pending[cost]?.pop();
    if(!parent){cost++;continue}
    const {state,depth}=parent;
    if(best.get(id(state))!==depth)continue;
    if(domain.accepts(state))return route(parent);
    if(depth===left)continue;
    if(++meter.expanded>meter.limit){meter.cut=true;return}
    for(const op of domain.operators[state.mode]){
      const child=domain.shift(state,op);
      if(!child)continue;
      const key=id(child),spent=depth+1;
      if((best.get(key)??Infinity)<=spent)continue;
      const total=spent+estimate(child);
      if(total>left)continue;
      best.set(key,spent);
      (pending[total]??=[]).push({parent,op,state:child,depth:spent});
      cost=Math.min(cost,total);
    }
  }
}
function joint(domain,initial,left,meter,modes=true,plain=false){
  if(domain.accepts(initial))return [];
  const id=encoding(domain,initial.places.length);
  if(modes&&!plain&&Number.isSafeInteger(left)&&left<=4096){
    const estimate=relaxation(domain,meter);
    if(estimate)return guided(domain,initial,left,meter,id,estimate);
  }
  const seen=new Set([id(initial)]);
  const queue=[{state:initial,depth:0}];
  const control=domain.operators.map(ops=>modes?ops:ops.filter(t=>t.select==null));
  for(let i=0;i<queue.length;i++){
    const parent=queue[i],{state,depth}=parent;
    if(depth>=left)continue;
    if(meter.exact&&meter.expanded>=meter.limit){meter.cut=true;return}
    if(++meter.expanded>meter.limit){meter.cut=true;return}
    for(const op of control[state.mode]){
      const next=domain.shift(state,op);
      if(!next)continue;
      const key=id(next);
      if(seen.has(key))continue;
      if(meter.exact&&seen.size>=meter.limit*2){meter.cut=true;return}
      const child={state:next,op,depth:depth+1,parent};
      if(domain.accepts(next))return route(child);
      seen.add(key);queue.push(child);
    }
  }
}
function options(domain,state,mode,remaining,meter){
  const start=domain.shift(state,{select:mode});
  if(!start)return [];
  const [actor]=domain.groups[mode],seen=new Set([start.places[actor]]);
  const queue=[{state:start,depth:1,op:{select:mode},parent:{state}}];
  const ops=domain.operators[mode].filter(t=>t.select==null);
  for(const parent of queue){
    if(parent.depth>=remaining)continue;
    if(++meter.expanded>meter.limit){meter.cut=true;break}
    for(const next of moves(domain,parent.state,ops)){
      const k=next.state.places[actor];if(seen.has(k))continue;
      seen.add(k);queue.push({...next,depth:parent.depth+1,parent});
    }
  }
  return queue.slice(1);
}
function context(domain,state,goal,remaining,meter){
  const recipients=goal.common?.flat();
  if(!recipients?.length||domain.rules.length||!recipients.every(i=>domain.groups[state.mode].includes(i)))return;
  const mode=state.mode;
  const independent=new Map();
  for(const op of domain.operators[mode]){
    if(op.select==null)continue;
    const members=domain.groups[op.select],i=members[0];
    if(members.length===1&&!recipients.includes(i)&&domain.operators[op.select].some(t=>t.select===mode))independent.set(i,op.select);
  }
  if(!independent.size)return;
  const vertices=Array.from({length:domain.count},(_,i)=>i);
  const edges=vertices.flatMap(x=>distinct(recipients.flatMap(i=>domain.actions.map(d=>domain.steps[i][d]?.[x])))
    .filter(k=>k!=null&&k>=0&&k<domain.count).map(y=>[x,y]));
  const table=conditionalRelation(vertices,edges,new Map([...independent.keys()].map(i=>[state.places[i],[i]])),
    {limit:meter.relations});
  meter.work+=table.work;
  if(!table.complete){meter.cut=true;return}
  const clauses=commonOutputs(recipients.map(i=>table.rows.get(state.places[i]))).needs;
  const graph=vertices.map(()=>[]);
  for(const [x,y] of edges)graph[x].push(y);
  const compatible=(p,free)=>{
    const blocked=new Set(p.map((v,i)=>free.includes(i)||recipients.includes(i)?null:v));
    let possible;
    for(const i of recipients){
      const seen=new Set([p[i]]);
      for(const x of seen)for(const y of graph[x])if(!blocked.has(y))seen.add(y);
      possible=possible?[...possible].filter(k=>seen.has(k)):[...seen];
      if(!possible.length)return false;
    }
    return true;
  };
  const made=new Map(),id=encoding(domain,state.places.length);
  function prepare(current,needed,left){
    if(meter.cut||left<=0)return;
    if(!needed.length){
      const next=domain.shift(current,{select:mode});
      if(!next)return;
      const finish=joint(domain,next,left-1,meter,false);
      if(finish)return [{op:{select:mode},state:next},...finish];
      return;
    }
    // Leave at least a selection and a displacement for each obligation.
    if(left<needed.length*2+1)return;
    const key=id(current)+'/'+needed.join();
    if((made.get(key)??-1)>=left)return;
    made.set(key,left);
    const branches=[];
    for(const actor of needed){
      const free=needed.filter(i=>i!==actor);
      for(const proposal of options(domain,current,independent.get(actor),left-1,meter)){
        if(!compatible(proposal.state.places,free))continue;
        branches.push({proposal,free});
      }
      if(meter.cut)return;
    }
    // Cheap alternative first. Recompute the access test in every placement.
    branches.sort((a,b)=>a.proposal.depth-b.proposal.depth);
    for(const {proposal,free} of branches){
      const tail=prepare(proposal.state,free,left-proposal.depth);
      if(tail)return route(proposal).concat(tail);
      if(meter.cut)return;
    }
  }
  for(const needed of clauses){
    if(!needed.length)continue;
    const steps=prepare(state,needed,remaining);
    if(steps)return steps;
  }
}
// Low-level primitives are also used by the experimental planner. Calling
// these directly never invokes the historic preparation shortcut.
export {route as motionPath,encoding as motionKey,relaxation as optimisticDistance,joint as motionSearch};
export function composeMotion(domain,state,{remaining,limit=400000,relations=250000,directOnly=false}){
  if(!Number.isSafeInteger(remaining)||remaining<0||!Number.isSafeInteger(limit)||limit<1)throw Error('Invalid search budget');
  const meter={expanded:0,work:0,limit,relations,cut:false};
  let steps=joint(domain,state,remaining,meter,false),method='established';
  if(!steps&&!meter.cut&&!directOnly&&domain.groups.length>1){
    method='prepared';
    for(const goal of domain.goals){
      steps=context(domain,state,goal,remaining,meter);
      if(steps||meter.cut)break;
    }
    if(!steps&&!meter.cut){
      method='joint';
      steps=joint(domain,state,remaining,meter);
    }
  }
  return {steps,method,meter};
}
