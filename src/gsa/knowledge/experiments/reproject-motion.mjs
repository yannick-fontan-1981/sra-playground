// Reconsider only the remaining operations of our own immediately
// preceding proposal. No previous success, terminal claim or plan
// evidence survives. Current admissibility is checked by the ordinary
// projection and goal constructors before any action can be nominated.
import {controls,key} from '../common/surface-facts.mjs';
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>b[i]===x);
export function pendingWork(selected,applied,reads,cost){
  if(selected?.constraint!=='joint-access'||selected.premise?.relation!=='mobility'||
      !(selected.legs?.length>1)||!applied.aligned)return;
  const trace=applied.forecasts.find(f=>f.change==='pooled-contact');
  const record=reads.find(t=>t.relation==='mobility');
  if(!trace?.from||!record?.actual||!['confirmed','contradicted'].includes(record.status))return;
  const now=record.actual;
  if(!cost.assess(0,1+selected.legs.length+now.agents.length*trace.ways.length))return;
  // If the contact did not even identify its participants we have no
  // basis for interpreting future selections as the same roles.
  if(!trace.ways.some(w=>now.turn===w.state.turn&&same(w.state.agents,now.agents)))return;
  if(key(trace.from)===key(now))return;
  const operations=selected.legs.slice(1).map(t=>t.op);
  return {operations,anchor:key(now),status:record.status};
}

export function reproject(g,x,ctx,ledger,settings,step){
  const held=ctx.memo.remainder;
  if(!held)return;
  const meta=ledger.stats.reconsidered={length:held.operations.length,examined:0,
    status:held.status,transitions:0,valid:false};
  const stop=reason=>{meta.stop=reason};
  if(held.anchor!==key(x.state))return stop('no-anchor');
  if(!held.operations.length||held.operations.length>ctx.remaining)return stop('time');
  let s=x.state;
  let ids=x.laws.map(t=>(1<<t.length)-1);
  const legs=[];
  for(const op of held.operations){
    if(!ledger.pay(1))return stop('price');
    if(!controls(ctx.menu,g,s).includes(op)||op===5&&settings.noExchange)return stop('menu');
    const t=ledger.stats.transitions;
    const next=step(g,s,op,x.laws,ids,ledger,settings.guard);
    meta.transitions+=ledger.stats.transitions-t;
    meta.examined++;
    if(ledger.stats.cut)return stop('price');
    if(next.length!==1)return stop(next.length?'ambiguous':'blocked');
    // No appeal to a former state when several effects are possible.
    const [v]=next;
    if(v.test&&!settings.allowPrediction)return stop('conditional');
    s=v.s;ids=v.ids;
    legs.push({op,after:v.seen});
  }
  return legs;
}
