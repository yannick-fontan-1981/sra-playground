import {firstGoal} from './search.mjs';

// Greater remaining charge is insufficient if it was obtained by
// spending a supply that the other route can still use. Assumes
// single-use supplies, identical capacity and monotone spending.
export function keepsOptions(a,b){
  return (a.used&b.used)===a.used&&
    (a.amount==null&&b.amount==null||a.amount!=null&&b.amount!=null&&a.amount>=b.amount);
}

// Compare complete schedules from the same state. The domain supplies
// transitions and the obligations they settle or re-open. Do not reset
// the instrument, supply or clock at the boundary between deliveries.
// Unit commands and breadth-first expansion justify minimality within
// the supplied model. An interrupted search has no negative verdict.
export function compareSchedules(start,requirements,commands,step,{
  identify,remaining,limit=20000,dominates
}){
  if(requirements.length<2||new Set(requirements).size!==requirements.length)return;
  const bits=requirements.map((_,i)=>1n<<BigInt(i)),all=bits.reduce((n,b)=>n|b);
  const index=new Map(requirements.map((t,i)=>[t,bits[i]]));
  const mask=list=>(list??[]).reduce((n,x)=>n|(index.get(x)??0n),0n);
  let expanded=0;
  const results=requirements.map((first,i)=>{
    const test=firstGoal(t=>t.done===all);
    const page=commands.map(command=>({command,project:({state,done,begun})=>{
      const e=step(state,command);
      if(!e)return;
      const settle=mask(e.settle),revoke=mask(e.revoke);
      if(!begun&&settle&&!(settle&bits[i]))return;
      const changed=(done|settle)&~revoke;
      return {state:{state:e.state,done:changed,begun:begun||!!settle},
        settle:settle&~done,revoke:done&revoke,uncertain:e.uncertain};
    }}));
    const result=test.search({state:start,done:0n,begun:false},page,{
      remaining,limit,identify:t=>Number(t.begun)+'/'+t.done+'/'+identify(t.state),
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
