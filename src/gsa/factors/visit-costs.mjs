// Public transitions whose effect is to acquire one destination. A
// revisited vertex can be a necessary connector. For a destructive
// retraction this solver certifies only a continuation by extensions.
import {firstGoal} from './search.mjs';
import {difference,distinct} from './collections.mjs';

export function coveragePrice({edges,required,goal},history,{fresh=false,remaining=Infinity,
  limit=20000,suffix}={}){
  const at=history.at(-1);
  if(!edges[at]||!required||required.some(v=>!edges[v])||
    goal!=null&&!edges[goal]||history.some(v=>!edges[v]))return;
  const needed=difference(distinct(required),history);
  const lower=needed.length,ending=i=>goal==null||goal===i;
  const full=(path,expanded,certificate)=>{
    const cost=path.length;
    return {path,cost,lower,connectors:cost-lower,expanded,certificate,feasible:cost<=remaining,exact:true};
  };
  if(!lower&&ending(at))return full([],0,'satisfied');
  if(lower>remaining)return {feasible:false,lower,expanded:0,exact:false};
  // Lower bound met by a supplied path. Check every edge at its own
  // departure. An entry or exit equality alone is insufficient.
  if(suffix?.length===lower){
    let i=at;
    const need=new Set(needed);
    for(const e of suffix){
      if(!edges[i].includes(e)||!need.delete(e.to))break;
      i=e.to;
    }
    if(!need.size&&ending(i))return full(suffix,0,'tight');
  }
  const bits=edges.map((_,i)=>1n<<BigInt(i));
  const mask=xs=>xs.reduce((m,v)=>m|bits[v],0n);
  const initial={at,left:mask(needed),closed:fresh?mask(history):0n};
  const goalTest=firstGoal(s=>!s.left&&ending(s.at));
  const ops=edges.map(row=>row.filter(e=>edges[e.to]).map(e=>({
    command:e,project:s=>{
      const bit=bits[e.to];
      if(fresh&&(s.closed&bit))return;
      return {state:{at:e.to,left:s.left&~bit,closed:fresh?s.closed|bit:0n}};
    }
  })));
  // All commands have unit cost. Breadth first arrival gives the true
  // minimum even when the final connector is not itself required.
  const result=goalTest.search(initial,s=>ops[s.at],{
    identify:s=>s.at+'/'+s.left+'/'+s.closed,remaining,limit
  });
  const [best]=result.paths;
  if(best)return full(best.path.map(t=>t.command),result.expanded,'search');
  return {lower,expanded:result.expanded,cut:result.cut,exact:false,
    feasible:result.cut?null:false};
}
export function priceSummary({path,...summary}){return summary}
