// Plan with a partial choice of assumptions. A variable is read only
// by the operation that depends on it. Equal projected successors share
// one branch. The same variable must still be consistent next time.
import {firstGoal} from './search.mjs';

export const compositionBounds=Object.freeze({variables:16,choices:16,commands:24,expanded:24000,transitions:300000});
const covers=(a,b)=>a.every((v,i)=>(v&b[i])===b[i]);
function check(n,max){
  if(!Number.isSafeInteger(n)||n<0||n>max)throw Error('Invalid composition budget');
}
export function possiblePlan(start,domains,{identify,goal,actions,depends,project,
    estimate=()=>0,allow=()=>true},
    {remaining,limit,transitions,risk=1,dominance=true,retainStates=false}={}){
  check(remaining,Number.MAX_SAFE_INTEGER);
  check(limit,compositionBounds.expanded);
  check(transitions,compositionBounds.transitions);
  check(domains.length,compositionBounds.variables);
  if(!Number.isFinite(risk)||risk<0)throw Error('Invalid uncertainty cost');
  const full=domains.map(v=>{
    check(v.length,compositionBounds.choices);
    if(!v.length)throw Error('Empty choice domain');
    return (1<<v.length)-1;
  });
  const meter={expanded:0,steps:0,split:0,same:0,rejected:0,dominated:0,cut:false};
  const initial={s:start,valid:full};
  if(goal(start))return {status:'already',meter,path:[]};
  const optimal=firstGoal(x=>goal(x.s));
  // A variable-free operation is evaluated exactly once. Never split
  // a domain if the remaining budget cannot pay for every projection.
  function* successors(node,left,first){
    if(meter.cut)return;
    const {s,valid}=node;
    const available=actions(s);
    check(available.length,compositionBounds.commands);
    for(const op of available){
      if(!allow(s,op,first))continue;
      const i=depends(s,op);
      if(i!=null)check(i,domains.length-1);
      const domain=i==null?[undefined]:domains[i];
      const mask=i==null?1:valid[i];
      const outcomes=new Map();
      let eligible=0;
      for(let j=0;j<domain.length;j++)if(mask&(1<<j))eligible++;
      if(meter.steps+eligible>transitions){meter.cut=true;return}
      for(let j=0;j<domain.length;j++){
        if(!(mask&(1<<j)))continue;
        const result=project(s,op,domain[j]);
        meter.steps++;
        if(!result||result.risk){meter.rejected++;continue}
        const id=identify(result.state);
        let record=outcomes.get(id);
        if(!record){
          record={mask:0,count:0,s:result.state};
          outcomes.set(id,record);
        }else meter.same++;
        record.mask|=1<<j;record.count++;
      }
      if(outcomes.size>1)meter.split++;
      for(const branch of outcomes.values()){
        const restricted=branch.mask!==mask;
        const next=restricted?valid.slice():valid;
        if(restricted)next[i]=branch.mask;
        const edge={state:{s:branch.s,valid:next},risk:risk*Math.log2(eligible/branch.count),
          ...restricted&&{assumption:{index:i,count:branch.count,of:eligible}}};
        yield {command:op,project:()=>edge};
      }
    }
  }
  const result=optimal.search(initial,successors,{remaining,limit,
    identify:dominance?x=>identify(x.s):x=>JSON.stringify([identify(x.s),x.valid]),
    dominates:!dominance?undefined:(x,y)=>{
      if(x.cost>y.cost||x.risk>y.risk||!covers(x.state.valid,y.state.valid))return false;
      meter.dominated++;return true;
    },
    estimate:x=>estimate(x.s)});
  meter.expanded=result.expanded;meter.cut||=result.cut;
  const best=result.paths[0]?.path;
  if(!best)return {status:meter.cut?'limited':'open',meter};
  const terminal=best.at(-1).edge.state;
  const supported=domains.map((choices,i)=>choices.filter((_,j)=>terminal.valid[i]&(1<<j)));
  const path=best.map(x=>x.command);
  const assumptions=best.flatMap(({edge},j)=>edge.assumption?[{step:j,...edge.assumption}]:[]);
  return {status:assumptions.length?'conditional':'common',meter,path,assumptions,supported,
    ...(retainStates&&{projections:best.map(t=>t.edge.state.s)})};
}
