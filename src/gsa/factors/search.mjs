// Forward composition over effects. The planner sees state variables,
// preconditions and estimators, never a display, a teacher or an interface.
// Lowest estimated remaining work first. Keep the standard queue for
// callers without a projection. Break ties in insertion order.
class Open{
  nodes=[];
  index=0;
  constructor(estimate){this.estimate=estimate}
  before(a,b){return a.rank===b.rank?a.index<b.index:a.rank<b.rank}
  push(node){
    node.rank=node.cost+node.risk+this.estimate(node.state);
    node.index=this.index++;
    const z=this.nodes;
    let i=z.length;
    while(i){
      const j=(i-1)>>1;
      if(!this.before(node,z[j]))break;
      z[i]=z[j];i=j;
    }
    z[i]=node;
  }
  *[Symbol.iterator](){
    const a=this.nodes;
    while(a.length){
      const top=a[0],last=a.pop();
      if(a.length){
        let i=0;
        while(i*2+1<a.length){
          let j=i*2+1;
          if(j+1<a.length&&this.before(a[j+1],a[j]))j++;
          if(!this.before(a[j],last))break;
          a[i]=a[j];i=j;
        }
        a[i]=last;
      }
      yield top;
    }
  }
}
// Keep distinct estimates of the same future. Each takes its turn
// nominating the next state. The state and the dominance table are
// shared, so the same node is never expanded a second time.
class Competing{
  constructor(estimates){
    if(!estimates.length)throw Error('At least one ordering required');
    this.heaps=estimates.map(f=>new Open(f));
  }
  push(node){
    for(const heap of this.heaps)heap.push({state:node.state,cost:node.cost,risk:node.risk,node});
  }
  *[Symbol.iterator](){
    const streams=this.heaps.map(h=>h[Symbol.iterator]());
    let i=0;
    while(true){
      const stream=streams[i++%streams.length];
      let next;
      do{
        next=stream.next();
        if(next.done)return;
      }while(next.value.node.picked);
      const node=next.value.node;
      node.picked=true;
      yield node;
    }
  }
}
// One terminal can be worth more than another. Effort and risk can have
// different units, and an estimate of zero preserves uniform-cost order.
export function costGoal(holds,{worth=0,unit=1,risk=0}={}){
  return {holds,worth:()=>worth,charge:(n,r=0)=>risk?n/unit+risk*r:n/unit};
}
export const uniform=()=>0;
export const forbidden=commands=>op=>commands?.has(op.command);

// Stop after finishing the expansion that first produces a satisfactory
// successor. Keep all siblings eligible for the cost comparison. A caller
// composing several search orders must keep the same completion witness.
export function firstGoal(accept){
  let found=false;
  const goal=costGoal(t=>accept(t)&&(found=true));
  const complete=()=>found;
  return {
    holds:goal.holds,
    search:(state,actions,options)=>alternatives(state,actions,[goal],{...options,complete})
  };
}

// A useful intermediate result may be discovered long before a
// solution. Retain it in the very same frontier without declaring it
// terminal or spending a second search budget on the same states.
export function preferCompletion(complete,progress){
  return {
    search(state,actions,options){
      let finished=false,staged=false;
      const final=costGoal(s=>complete(s)&&(finished=true));
      const stage=costGoal(s=>!staged&&progress(s)&&(staged=true));
      const r=alternatives(state,actions,[final,stage],{...options,complete:()=>finished});
      const preferred=r.paths.find(p=>p.goal===final);
      return {...r,intermediate:staged,settled:!!preferred,paths:preferred?[preferred]:r.paths};
    }
  };
}

export function alternatives(initial,operators,goals,{identify,remaining,limit=1800,avoid,eligible,estimate,complete,dominates}){
  const start={state:initial,cost:0,risk:0},queue=Array.isArray(estimate)?new Competing(estimate):estimate?new Open(estimate):[start],best=new Map(),reached=new Map();
  if(estimate)queue.push(start);
  best.set(identify(initial),dominates?[start]:0);
  let evaluated=0,expanded=0;
  for(const node of queue){
    if(node.inferior)continue;
    if(++expanded>limit||complete?.(node.state,node.edge))break;
    if(node.cost>=remaining)continue;
    const actions=typeof operators==='function'?operators(node.state,remaining-node.cost,node.cost===0):operators;
    for(const op of actions){
      if(node.cost===0&&avoid?.(op))continue;
      const edge=op.project(node.state);
      if(!edge)continue;
      const cost=node.cost+(edge.cost??1);
      if(cost>remaining)continue;
      const risk=node.risk+(edge.risk??0);
      const k=identify(edge.state);
      const next={state:edge.state,parent:node,op,edge,cost,risk};
      if(dominates){
        const saved=best.get(k)??[];
        if(saved.some(t=>dominates(t,next)))continue;
        for(const t of saved)if(dominates(next,t))t.inferior=true;
        best.set(k,saved.filter(t=>!t.inferior).concat(next));
      }else{
        if((best.get(k)??Infinity)<=cost+risk)continue;
        best.set(k,cost+risk);
      }
      queue.push(next);
      for(const goal of eligible?eligible(edge.state):goals){
        evaluated++;
        if(!goal.holds(edge.state,edge))continue;
        const value=goal.worth(edge.state,edge)-goal.charge(cost,risk);
        const prior=reached.get(goal);
        if(!prior||value>prior.value)reached.set(goal,{goal,value,next});
      }
    }
  }
  const paths=[...reached.values()].sort((a,b)=>b.value-a.value);
  function trace(node){
    const path=[];
    while(node.parent){path.push({command:node.op.command,edge:node.edge});node=node.parent}
    return path.reverse();
  }
  return {paths:paths.map(({goal,value,next})=>({goal,value,path:trace(next)})),
    expanded:Math.min(limit,expanded),evaluated,cut:expanded>limit};
}
// A bounded search is not guaranteed to find its own previous solution.
// Treat a suffix as one more candidate, under the CURRENT operators and
// goals. No credit for an old value, result or state is carried over.
export function reconsider(run,initial,operators,goal,commands,{remaining,avoid,key=t=>t}={}){
  const check={attempted:0,selected:false};
  if(!commands?.length||goal.holds(initial))return check;
  const by=new Map();
  for(const op of operators){
    const name=key(op.command);
    if(!by.has(name))by.set(name,[]);
    by.get(name).push(op);
  }
  let state=initial,cost=0,risk=0;
  const path=[];
  for(const command of commands){
    let edge,op;
    for(const item of by.get(key(command))??[]){
      if(!path.length&&avoid?.(item))continue;
      check.attempted++;
      const next=item.project(state);
      if(!next)continue;
      // A command may have distinct phase-dependent projections.
      // Two available responses make this continuation ambiguous.
      if(edge)return check;
      op=item;
      edge=next;
    }
    if(!edge)return check;
    cost+=edge.cost??1;
    risk+=edge.risk??0;
    if(cost>remaining||!Number.isFinite(cost+risk))return check;
    path.push({command:op.command,edge});
    state=edge.state;
    if(!goal.holds(state,edge))continue;
    const value=goal.worth(state,edge)-goal.charge(cost,risk);
    if(!Number.isFinite(value))return check;
    const index=run.paths.findIndex(t=>t.goal===goal);
    const proposed=run.paths[index];
    check.value=value;
    if(proposed){
      check.previous=proposed.value;
      if(!(value>proposed.value+1e-10))return check;
    }
    const choice={goal,value,path,verifiedPrefix:true};
    if(proposed)run.paths[index]=choice;
    else run.paths.push(choice);
    run.paths.sort((a,b)=>b.value-a.value);
    check.selected=true;
    return check;
  }
  return check;
}

// Spatial shortlist. In the event of a tie preserve the exact order of
// the unindexed goals. The original predicate still has the last word.
export function atSites(goals,count){
  const always=[],maps=Array.from({length:count},()=>new Map());
  const order=new Map(goals.map((g,i)=>[g,i]));
  for(const goal of goals){
    if(!goal.site){always.push(goal);continue}
    const m=maps[goal.body],k=String(goal.site);
    if(!m.has(k))m.set(k,[]);
    m.get(k).push(goal);
  }
  return places=>{
    let selected=always;
    for(let i=0;i<count;i++){
      const found=maps[i].get(String(places[i]));
      if(found)selected=selected===always&&!always.length?found:selected.concat(found);
    }
    if(selected!==always&&selected.length>1)
      selected.sort((a,b)=>order.get(a)-order.get(b));
    return selected;
  };
}
// Project what is still reachable *after* an intermediate objective.
// Only geometry is checked here. Another visit may require a fresh
// transformation. This necessary check cannot certify the whole suffix.
// Plans spending different resources can have different continuations.
export function onward(start,successors,identify,options,limit){
  const open=[{state:start,steps:0}],known=new Set([identify(start)]),routes=[];
  for(const {state,steps}of open){
    if(steps>=limit)continue;
    for(const next of successors(state)){
      const k=identify(next);
      if(known.has(k))continue;
      known.add(k);
      open.push({state:next,steps:steps+1});
      for(const option of options(next))routes.push({...option,steps:steps+1});
    }
  }
  return routes;
}
export const hasRange=(routes,spent,left)=>routes.some(r=>!(r.mask&spent)&&left>r.steps);
// Collapse a region in which only one variable varies. Unit steps stay
// explicit on every edge so their costs, forecasts and subsequent checks
// are identical to those of the primitive path.
export function untilChange(operators,holds,identity,changes,avoid,counts){
  return (initial,remaining,first)=>{
    const reached=new Set([identity(initial)]),candidates=[];
    const queue=[{state:initial,length:0}];
    for(const t of queue){
      if(t.length>=remaining)continue;
      if(counts.expanded>=counts.limit){counts.cut=true;break}
      counts.expanded++;
      for(const op of operators){
        if(first&&!t.length&&avoid?.(op))continue;
        const edge=op.project(t.state);
        if(!edge)continue;
        if((edge.cost??1)!==1||edge.risk)throw Error('Expected unit steps');
        const {state}=edge;
        const w={command:op.command,edge,parent:t,state,length:t.length+1};
        if(!changes(initial,state)&&!holds(state,edge)){
          const key=identity(state);
          if(!reached.has(key)){
            reached.add(key);
            queue.push(w);
          }
          continue;
        }
        const segment=[];
        for(let x=w;x.parent;x=x.parent)segment.push({command:x.command,edge:x.edge});
        segment.reverse();
        candidates.push({command:segment[0].command,project:()=>({state,cost:w.length,segment})});
      }
    }
    return candidates;
  };
}
