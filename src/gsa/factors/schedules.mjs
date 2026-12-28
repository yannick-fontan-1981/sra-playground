import {firstGoal} from './search.mjs';
import {backwardCosts} from './inverse-images.mjs';

// Greater remaining charge is insufficient if it was obtained by
// spending a supply that the other route can still use. Assumes
// single-use supplies, identical capacity and monotone spending.
export function keepsOptions(a,b){
  return (a.used&b.used)===a.used&&
    (a.amount==null&&b.amount==null||a.amount!=null&&b.amount!=null&&a.amount>=b.amount);
}

// A projected transition may forget supply or any other constraint
// provided it keeps every feasible edge and delivery. A truncated graph
// is discarded. Unreachable goals of a completed relaxation are safe to
// prune. An observed delivery may occur at the shared starting vertex.
export function relaxedOrders(start,requirements,commands,step,identify,limit=16000){
  const initial=identify(start),queue=[start],inverse=new Map([[initial,[]]]);
  const goals=new Map(requirements.map(t=>[t,new Set()]));
  for(const s of queue){
    if(inverse.size>limit)return {states:inverse.size,cut:true};
    const prior=identify(s);
    for(const command of commands){
      const q=step(s,command);
      if(!q)continue;
      const id=identify(q.state);
      if(!inverse.has(id)){queue.push(q.state);inverse.set(id,[])}
      inverse.get(id).push(prior);
      for(const d of q.settle??[])goals.get(d)?.add(id);
    }
  }
  const costs=new Map(requirements.map(t=>[t,backwardCosts([...goals.get(t)],i=>inverse.get(i)).costs]));
  const distance=(from,to)=>costs.get(to).get(from)??Infinity;
  const tails=new Map(requirements.map(a=>{
    const minima=requirements.map(b=>{
      let min=Infinity;
      for(const id of goals.get(a))min=Math.min(min,distance(id,b));
      return min;
    });
    return [a,Math.max(...minima)];
  }));
  function bound(s,first,missing){
    if(!missing.length)return 0;
    const p=identify(s);
    const lower=first==null?1:distance(p,first)+tails.get(first);
    return Math.max(1,lower,...missing.map(t=>distance(p,t)));
  }
  return {states:inverse.size,cut:false,bound};
}

// Compare complete schedules from the same state. The domain supplies
// transitions and the obligations they settle or re-open. Do not reset
// the instrument, supply or clock at the boundary between deliveries.
// Unit commands and breadth-first expansion or an admissible estimate
// (at least one for every unfinished state) justify minimality within
// the supplied model. An interrupted search has no negative verdict.
export function compareSchedules(start,requirements,commands,step,{
  identify,remaining,limit=20000,dominates,relaxation
}){
  if(requirements.length<2||new Set(requirements).size!==requirements.length)return;
  const bits=requirements.map((_,i)=>1n<<BigInt(i)),all=bits.reduce((n,b)=>n|b);
  const index=new Map(requirements.map((t,i)=>[t,bits[i]]));
  const mask=list=>(list??[]).reduce((n,x)=>n|(index.get(x)??0n),0n);
  let expanded=0;
  const results=requirements.map((first,i)=>{
    const test=firstGoal(t=>t.done===all);
    const estimate=relaxation?.bound?t=>relaxation.bound(t.state,t.begun?undefined:first,
      requirements.filter((_,j)=>!(t.done&bits[j]))):undefined;
    const page=commands.map(command=>({command,project:({state,done,begun})=>{
      const e=step(state,command);
      if(!e)return;
      const settle=mask(e.settle),revoke=mask(e.revoke);
      if(!begun&&settle&&!(settle&bits[i]))return;
      const changed=(done|settle)&~revoke;
      const next={state:e.state,done:changed,begun:begun||!!settle};
      if(estimate&&!Number.isFinite(estimate(next)))return;
      return {state:next,
        settle:settle&~done,revoke:done&revoke,uncertain:e.uncertain};
    }}));
    const result=test.search({state:start,done:0n,begun:false},page,{
      remaining,limit,estimate,identify:t=>Number(t.begun)+'/'+t.done+'/'+identify(t.state),
      ...dominates&&{dominates:(a,b)=>a.cost<=b.cost&&dominates(a.state.state,b.state.state)}});
    expanded+=result.expanded;
    const path=result.paths[0]?.path;
    if(!path)return {first,status:result.cut?'limit':'absent within budget',expanded:result.expanded};
    const events=path.flatMap(({edge},i)=>requirements.flatMap((t,k)=>
      edge.settle&bits[k]?[{i,settled:t}]:edge.revoke&bits[k]?[{i,reopened:t}]:[]));
    return {first,status:'found',cost:path.length,commands:path.map(t=>t.command),
      events,uncertain:path.filter(t=>t.edge.uncertain).length,expanded:result.expanded};
  });
  const successful=results.filter(t=>t.cost!=null);
  const minimum=Math.min(...successful.map(t=>t.cost));
  const proved=successful.length>0&&!results.some(t=>t.status==='limit');
  return {expanded,results,proved,...proved&&{minimum,preferred:successful.filter(t=>t.cost===minimum).map(t=>t.first)}};
}

// A complete projected order is a candidate, never an instruction
// stream. A guess about the desired result of a station does not
// establish that station's effect, even if it makes the path shortest.
export function supportedOrder(schedule){
  return !!(schedule?.proved&&!schedule.conflicts&&schedule.scope==='measured reserve'&&
    schedule.results.every(r=>!r.commands||r.forecast?.length===r.commands.length&&
      r.forecast.every(t=>!t.law||t.via&&t.via!=='test')));
}
export function retainOrder(earlier,proposal,command,agrees,ref){
  if(earlier&&earlier.trial.commands[earlier.at]===command&&
     agrees(earlier.trial.forecast[earlier.at])){
    if(earlier.at+1<earlier.trial.cost)return {...earlier,at:earlier.at+1};
    return;
  }
  if(!supportedOrder(proposal))return;
  const trial=proposal.results.find(t=>proposal.preferred.includes(t.first)&&
    t.commands?.[0]===command&&agrees(t.forecast[0]));
  if(trial&&trial.cost>1)return {ref,trial,at:1};
}
export function lastService(order,id){
  if(!order)return;
  const {trial,at}=order;
  const pending=trial.events.filter(t=>t.i>=at);
  if(pending.length===1&&pending[0].settled===id&&pending[0].i===trial.cost-1)
    return {origin:order.ref,offset:at,commands:trial.commands.slice(at),forecast:trial.forecast.slice(at)};
}
