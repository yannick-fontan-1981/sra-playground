// Build a demand at the boundary between a recipient and a possible
// means. All roles are bound after a goal has been hypothesized. A
// forecast supported by a simulated suffix still awaits public feedback.
import {motionKey,motionPath,motionSearch,optimisticDistance} from './participant-plans.mjs';
import {outcomeRoles,invertAccess,debit} from './need-inversion.mjs';

function rejected(log,reason,n=1){
  log.rejected[reason]=(log.rejected[reason]??0)+n;
}
function candidate(log,event){
  log.considered++;
  if(log.examples.length<8)log.examples.push(event);
}
function expand(meter){
  if(meter.expanded>=meter.limit){meter.cut=true;return false}
  meter.expanded++;return true;
}
// A proposed placement which still cuts every route cannot support a
// stationary intervention. This says nothing about a later hand-off.
function stationary(d,start,left,roles,question,meter,log){
  const {mode,controlled}=roles;
  const key=motionKey(d,start.places.length);
  const seen=new Map();
  function plan(s,goals,budget){
    if(meter.cut||budget<=0)return;
    if(!goals.length){
      const resume={select:mode},back=d.shift(s,resume);
      if(!back){rejected(log,'no-return');return}
      log.restarts++;
      const suffix=motionSearch(d,back,budget-1,meter,false);
      if(suffix?.length)return [{op:resume,state:back},...suffix];
      rejected(log,meter.cut?'budget':'no-suffix');return;
    }
    const k=key(s);
    if((seen.get(k)??-1)>=budget){rejected(log,'repeat');return}
    seen.set(k,budget);
    const ids=new Set(goals.map(g=>g.occupant));
    const queue=[],visited=new Set();
    for(const m of question.modes){
      if(m===mode||!d.groups[m].some(i=>ids.has(i))||d.groups[m].some(i=>controlled.includes(i)))continue;
      const op={select:m};
      const t=m===s.mode?s:d.shift(s,op);
      if(!t){rejected(log,'no-control');continue}
      visited.add(key(t));
      queue.push(m===s.mode?{state:t,depth:0}:{state:t,op,parent:{state:s},depth:1});
    }
    // Breadth by cost until a proposal passes all guards. Resuming the
    // generator after a failed suffix does not materialise its siblings.
    for(const node of queue){
      if(node.depth+2>=budget)continue;
      if(!expand(meter))return;
      for(const op of d.operators[node.state.mode]){
        if(op.select!=null)continue;
        const t=d.shift(node.state,op);
        if(!t||visited.has(key(t)))continue;
        visited.add(key(t));
        const next={parent:node,depth:node.depth+1,state:t,op};
        queue.push(next);
        const open=question.needs.filter(g=>question.crosses(t.places[g.occupant]));
        if(meter.cut)return;
        const event={group:t.mode,cost:next.depth,remaining:open.length,
          effects:d.groups[t.mode].map(i=>[i,s.places[i],t.places[i]])};
        candidate(log,event);
        if(open.length>=goals.length){rejected(log,'still-separates');continue}
        const suffix=plan(t,open,budget-next.depth);
        if(suffix)return motionPath(next).concat(suffix);
        if(meter.cut)return;
      }
    }
  }
  return plan(start,question.needs,left);
}

// Produce endpoints for a temporary control. A useful support might
// enable a target indirectly, change another motion by contact or
// traverse an interface before the condition which permits it expires.
// Keep the no-change rival: only the observed transition will decide.
function entryQuestions(d,roles,q){
  const sources=new Set(),interfaces=new Set();
  for(const r of q.guards){
    for(const x of r.sources)sources.add(x);
    for(const t of r.targets){
      interfaces.add(t.site);
      for(const i of roles.members)for(const a of d.actions){
        const x=d.steps[i][a]?.[t.site];if(x>=0)interfaces.add(x);
      }
    }
  }
  return {sources,interfaces};
}
function endpoint(d,s,parent,roles,boundary){
  const {places,mode}=s;
  for(const i of d.groups[mode]){
    const x=places[i];
    if(boundary.sources.has(x))return 'influence';
    if(boundary.interfaces.has(x))return 'crossing';
    for(const j of roles.controlled)for(const a of d.actions){
      if(d.steps[j][a]?.[places[j]]===x)return 'hold';
    }
    // A vacancy may be the entire effect. Forgetting the removed
    // obstacle would force this test to look only for additions.
    if(parent&&parent.state.mode===mode){
      const y=parent.state.places[i];
      if(boundary.sources.has(y)||boundary.interfaces.has(y))return 'depart';
      for(const j of roles.controlled)for(const a of d.actions)
        if(d.steps[j][a]?.[places[j]]===y)return 'release';
    }
  }
}
// Interleaved interventions. The original objective is retained, and
// a change of control must be useful to it or to another prerequisite.
// The estimate is only an ordering device. The hard bound uses the
// optimistic distance, never the weighted priority.
function interleave(d,s,left,roles,q,meter,log,reuse){
  const bound=entryQuestions(d,roles,q);
  const key=motionKey(d,s.places.length);
  const relaxed={...meter,relations:meter.relations-meter.work,work:0};
  // An episode-local bound for a relaxed graph remains optimistic
  // after deleting edges. Other model changes use a fresh search.
  const distance=reuse?.distance??optimisticDistance(d,relaxed)??(()=>0);
  if(reuse)reuse.distance=distance;
  if(!debit(meter,relaxed.work)){meter.work=meter.relations;return}
  const best=new Map(),queue=[];
  let first=Infinity;
  const insert=node=>{
    const g=node.depth,k=key(node.state);
    if((best.get(k)??Infinity)<=g)return;
    const h=distance(node.state);
    if(g+h>left)return;
    if(best.size>=meter.limit*2){meter.cut=true;return}
    const rank=g+2*h;
    best.set(k,g);(queue[rank]??=[]).push(node);first=Math.min(first,rank);
  };
  insert({state:s,depth:0});
  while(first<queue.length){
    if(meter.cut)return;
    const node=queue[first]?.pop();
    if(!node){first++;continue}
    const {state,depth}=node;
    if(best.get(key(state))!==depth)continue;
    if(d.accepts(state))return motionPath(node);
    if(depth>=left)continue;
    if(!expand(meter))return;
    for(const op of d.operators[state.mode]){
      if(op.select!=null){
        if(!q.modes.has(op.select)){rejected(log,'outside-effect');continue}
        if(node.op?.select!=null){rejected(log,'empty-switch');continue}
        if(state.mode!==roles.mode&&op.select===roles.mode){
          const reason=endpoint(d,state,node.parent,roles,bound);
          if(!reason){rejected(log,'no-current-use');continue}
          candidate(log,{effect:reason,cost:depth,group:state.mode});
        }
      }
      const t=d.shift(state,op);
      if(t)insert({parent:node,op,state:t,depth:depth+1});
    }
  }
}

// Compare the selected future with the same movement commands while
// leaving the support at its previous site. This audit is computed
// before the first command. It never changes a goal or supplies a move.
export function dependencies(d,start,steps,roles){
  const links=[];
  let base=start;
  for(let k=0;k<steps.length;k++){
    const t=steps[k];
    if(t.op.select!==roles.mode)continue;
    const altered=t.state.places.flatMap((x,i)=>
      !roles.controlled.includes(i)&&base.places[i]!==x?[[i,base.places[i],x]]:[]);
    const rival={mode:t.state.mode,places:t.state.places.slice()};
    for(const [i,y] of altered)rival.places[i]=y;
    let current=rival,diff;
    for(let j=k+1;j<steps.length&&steps[j].op.select==null;j++){
      const trial=d.shift(current,steps[j].op)??current;
      const predicted=steps[j].state.places;
      const changed=roles.controlled.filter(i=>trial.places[i]!==predicted[i]);
      if(changed.length){
        diff={at:j+1,op:steps[j].op,changes:changed.map(i=>[i,trial.places[i],predicted[i]])};
        break;
      }
      current=trial;
    }
    links.push({resume:k+1,altered,diff});
    base=t.state;
  }
  return links;
}
export function constructPlan(d,start,{remaining,limit=400000,relations=250000,
  noInverse=false,noMeans=false,breadth=false,supplied,relaxation}={}){
  if(![remaining,limit,relations].every(n=>Number.isSafeInteger(n)&&n>=0)||!limit)throw Error('Invalid demand budget');
  const meter={expanded:0,work:0,limit,relations,cut:false,exact:true};
  const log={considered:0,rejected:{},examples:[],restarts:0};
  const roles=outcomeRoles(d);
  function result(steps,method){
    log.finish=steps?'projected':meter.cut?'budget':'open';
    log.method=method;
    if(steps&&roles&&method!=='established')log.links=dependencies(d,start,steps,roles);
    return {steps,method,meter,log};
  }
  if(breadth)return result(motionSearch(d,start,remaining,meter,true,true),'breadth');
  const direct=motionSearch(d,start,remaining,meter,false);
  log.unchanged=meter.expanded;
  if(direct||meter.cut||!roles||d.groups.length===1)return result(direct,'established');
  log.need={criterion:d.goals,recipients:roles.controlled,mode:roles.mode};
  if(noInverse&&!supplied)return result(undefined,'no-inversion');
  const q=supplied?{needs:start.places.flatMap((site,occupant)=>supplied.vacant.includes(site)?
    [{effect:'release',site,occupant}]:[]),modes:new Set(d.groups.keys()),guards:[],
    crosses:x=>supplied.vacant.includes(x)}:invertAccess(d,start,roles,meter);
  if(!q)return result(undefined,'no-projection');
  log.obligations=q.needs;
  log.indirect=q.guards.map(g=>({sources:g.sources,targets:g.targets.map(t=>t.site)}));
  log.modes=q.modes.size;
  if(noMeans)return result(undefined,'no-means');
  if(q.needs.length&&!q.guards.length){
    const steps=stationary(d,start,remaining,roles,q,meter,log);
    if(steps||meter.cut)return result(steps,'placement');
  }
  const steps=interleave(d,start,remaining,roles,q,meter,log,relaxation);
  return result(steps,'interleaved');
}
