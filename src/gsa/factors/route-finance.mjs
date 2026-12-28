// Resource measurements constrain a route, including any price *before*
// it obtains its reward. A reusable door and a finite supply are different
// things. Account for partial fills and for several sources at one stop.
import {alternatives,uniform} from './search.mjs';

function balance(q,edge,budget){
  const {capacity,rate,offers,touch}=budget;
  const before=q.balance,paid=(edge.cost??1)*rate;
  const left=before-paid;
  const claimed=q.claimed.slice(),receipts=[];
  let after=left;
  for(const [i,offer]of offers.entries()){
    if(claimed.includes(i)||!touch(offer,edge.state))continue;
    const gained=Math.max(0,Math.min(capacity-after,offer.value));
    after+=gained;claimed.push(i);receipts.push({i,gained});
  }
  return {before,paid,left,receipts,after,claimed:claimed.sort((a,b)=>a-b)};
}
export function finance(path,budget){
  const {available}=budget;
  let q={claimed:[],balance:available};
  let min=available,spent=0,unsupportedAt;
  const receipts=[];
  for(const [j,{edge}]of path.entries()){
    const t=balance(q,edge,budget);
    if(t.left<0)unsupportedAt??=j;
    min=Math.min(min,t.left);spent+=t.paid;
    if(t.receipts.length)receipts.push({j,items:t.receipts,left:t.left,after:t.after});
    q={claimed:t.claimed,balance:t.after};
  }
  return {available,spent,receipts,remaining:q.balance,min,unsupportedAt,
    solvent:unsupportedAt==null,without:available-spent};
}
export function fundRoute({start,operators,goals,identify,remaining,avoid,complete,limit=12000},budget,path){
  if(!path?.length||!budget||!Number.isFinite(budget.rate)||budget.rate<=0||
      budget.available<0||budget.available>budget.capacity)return;
  const first=finance(path,budget);
  const {offers,available,rate}=budget;
  const proof={first,rate,offers,observations:budget.observations};
  if(first.solvent||!offers.some(t=>t.value>0))return {path,proof};
  // Keep competing resource/cost frontiers even at the same location.
  const enriched=operators.map(op=>({command:op.command,project:q=>{
    const edge=op.project(q);if(!edge)return;
    const t=balance(q,edge,budget);
    if(t.left<0)return;
    return {...edge,state:{...edge.state,claimed:t.claimed,balance:t.after}};
  }}));
  const initial={...start,claimed:[],balance:available};
  const run=alternatives(initial,enriched,goals,{
    remaining,limit,avoid,complete,estimate:uniform,
    identify:p=>JSON.stringify([identify(p),p.claimed]),
    dominates:(a,b)=>a.cost+a.risk<=b.cost+b.risk&&a.state.balance>=b.state.balance
  });
  const replacement=run.paths.find(t=>complete(t.path.at(-1).edge.state))?.path;
  proof.expanded=run.expanded;proof.cut=run.cut;
  // An inaccurate meter is not a proof of impossibility. Retain the
  // geometric path if no better supported complete variant emerged.
  if(!replacement)return {path,proof};
  proof.preferred=finance(replacement,budget);
  return {path:replacement,proof};
}
