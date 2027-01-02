// Rank a possible use of a spare object, or a temporary occupation
// by a participant if another support can remain available. The host
// still simulates all steps under its live hypotheses.
import {obligations} from './deferred-access.mjs';
import {closed} from '../../factors/processes.mjs';
import {consult} from './substitution-services.mjs';

const gap=(g,i,j)=>Math.abs(i%g.w-j%g.w)+Math.abs((i/g.w|0)-(j/g.w|0));
const inv=d=>d%2?d+1:d-1;
const supply=s=>s.mirrors.concat(s.crates);
function approach(g,p,d){
  const next=g.step[d][p],at=g.step[inv(d)][p];
  return next<0||at<0||g.water[at]||g.wall[at]||g.wall[next]?-1:at;
}
export function inspect(g,x,need,ctx,ledger,o={}){
  const s=x.state,{sites}=need;
  if(!sites?.length||sites.length!==s.agents.length||need.holders||
    !s.mirrors.length&&!s.crates.length||g.gates.length<2)return;
  const material=supply(s);
  if(!ledger.pay(5*g.gates.length+g.conditions.length+material.length))return;
  if(g.gates.some(q=>q.reversed)||g.conditions.length<2)return;
  const slots=obligations(g,sites,s,ledger);
  if(!slots||slots.length<2||slots.some(t=>t.q.condition.plates.length!==1))return;
  const away={...s,agents:[]},n=s.agents.length;
  if(!ledger.pay(slots.length*(8+n+sites.length+material.length)+material.length*4+
      x.laws.reduce((c,a)=>c+a.length,0)))return;
  const independent=slots.filter(t=>!closed(away,t.q)).map(t=>t.q.i);
  const distinct=slots.flatMap(t=>sites.filter(t.inside));
  const front=material.some(p=>[1,2,3,4].some(d=>approach(g,p,d)>=0));
  const plausible=x.laws.some(list=>list.some(t=>t.translation));
  const places=slots.map(t=>t.q.condition.plates[0]);
  const facts={
    'service-is-conditional':slots.every(t=>t.q.condition.op==='all'),
    'supports-separate':new Set(places).size===places.length,
    'distinct-regions':new Set(distinct).size===distinct.length,
    'all-members-due':sites.length===n,
    'different-receipts':new Set(sites).size===sites.length,
    'alternative-already-present':!!independent.length,
    'different-roles':n>1,'temporary-use':!need.hold&&!o.noHandoff,
    'material-available':!!material.length&&!o.noAuxiliary,
    'possible-contact':material.some(p=>!places.includes(p)),
    'survives-removal':!!independent.length,
    'other-receipt-open':independent.length<slots.length,
    'rear-and-front':front,'motion-plausible':plausible,
    'satisfied':slots.some(t=>!closed(s,t.q))
  };
  const {cost}=ctx;
  const account={get available(){return cost.available},budget:cost.budget,
    assess:(n,e)=>ledger.pay(e)&&(!n||cost.assess(n,0))};
  const discovery=consult(facts,account,o);
  const applied=!!discovery?.supported&&!o.noResource&&!o.passive&&!o.unlinked;
  const report={applied,independent,discovery,count:0,sites:places,
    claims:slots.map(t=>({gate:t.q.i,quota:t.k}))};
  return {s,slots,report,facts};
}

// A provisional consultation can be shared by the simultaneous trial
// and the subsequent whole-project search within this very request.
export function substitute(o={}){
  const pending=new WeakMap();
  return (g,x,need,ctx,ledger,stage)=>{
    const existing=pending.get(need);
    pending.delete(need);
    const found=existing&&existing.s===x.state&&existing.graph===g&&existing.account===ctx.cost?
      existing:inspect(g,x,need,ctx,ledger,o);
    if(!found)return;
    const {slots,report}=found;
    const relay=report.discovery?.selected.includes('loan');
    if(stage==='simultaneous'){
      pending.set(need,{...found,graph:g,account:ctx.cost});
      if(report.applied&&!o.synchronous)return {independent:report.independent,
        selected:report.discovery.selected};
      return;
    }
    ledger.stats.support=report;
    if(!report.applied)return;
    const material=price(g,x,need,ctx,ledger,o,slots,report);
    const helper=temporary(g,x,need,ctx,ledger,o,slots,report);
    if(o.samePhase)return relay?helper:material;
    // Whether the service is owed yet is part of the query. Reuse
    // only within this expansion of the same calibrated model.
    const status=n=>!n?'none':n===slots.length?'all':'some';
    const current=status(report.independent.length);
    const alternatives=new Map([[current,report.discovery]]);
    return (s,base)=>{
      const away={...s,agents:[]};
      if(!ledger.pay(slots.length*(4+s.mirrors.length+s.crates.length)))return base;
      const stable=slots.filter(t=>!closed(away,t.q)).length;
      const next=status(stable);
      if(!alternatives.has(next)){
        const {cost}=ctx;
        const account={get available(){return cost.available},budget:cost.budget,
          assess:(n,e)=>ledger.pay(e)&&(!n||cost.assess(n,0))};
        const other=consult({...found.facts,'alternative-already-present':!!stable,
          'survives-removal':!!stable,'other-receipt-open':stable<slots.length},account,o);
        if(!other)return base;
        (report.changes??=[]).push({state:next,discovery:other});
        alternatives.set(next,other);
      }
      const partner=alternatives.get(next);
      if(!partner.supported)return base;
      if(partner.selected.includes('loan')){
        report.borrowed=(report.borrowed??0)+1;
        return helper(s,base);
      }
      // A member remains committed until an independent support can
      // take over. Compare this pending charge in the same effort units.
      const extra=!stable&&!o.noConcurrent?g.w+g.h:0;
      return material(s,base)+extra;
    };
  };
}
function price(g,x,need,ctx,ledger,o,slots,metrics){
 const scale=g.w+g.h;
 return (s,base)=>{
   let material=0,remaining=0;
   const available=supply(s);
   if(!ledger.pay(slots.length*(4+s.agents.length*2+
      available.length*(6+2*s.agents.length))))return base;
   metrics.count++;
   for(const {q,k,inside}of slots){
     const who=s.agents.filter(i=>!inside(i));
     const due=k-(s.agents.length-who.length);
     if(due<=0)continue;
     remaining+=due-(s.agents.includes(q.i)?0.5:0);
     const t=q.condition.plates[0];
     if(available.includes(t)||o.occupiedAlone&&s.agents.includes(t))continue;
     let best=scale;
     for(const item of available){
       const d=gap(g,item,t);
       if(o.anonymousMaterial){best=Math.min(best,2*d);continue}
       for(let j=1;j<=4;j++){
         const target=g.step[j][item],at=approach(g,item,j);
         if(at<0||gap(g,target,t)>=d)continue;
         for(const r of who)best=Math.min(best,gap(g,at,r)+2*d);
       }
     }
     material+=best;
   }
   if(!remaining)return base;
   return o.sameWeight?base+remaining+material:(base+scale*remaining)/2+material;
 }
}
function temporary(g,x,need,ctx,ledger,o,slots,stats){
  const scale=g.w+g.h;
  return (s,base)=>{
    stats.relay=true;
    if(!ledger.pay(slots.length*(5+2*s.agents.length+2*s.agents.length**2)))return base;
    stats.count++;
    const fixed={...s,agents:[]};
    const due=slots.map(t=>t.k-s.agents.filter(t.inside).length);
    const stable=slots.map(t=>!closed(fixed,t.q));
    const ready=stable.some((v,i)=>v&&due[i]>0);
    const waiting=stable.some((v,i)=>!v&&due[i]>0);
    let sum=0,min=scale,weight=0;
    for(const [i,{q,inside,route}]of slots.entries()){
      if(due[i]<=0||!o.noReservations&&stable[i]&&waiting)continue;
      weight+=due[i]-(s.agents.includes(q.i)?0.5:0);
      const p=q.condition.plates[0];
      let best=scale;
      for(const a of s.agents){
        if(inside(a))continue;
        const end=route[a];
        if(stable[i])best=Math.min(best,end);
        else for(const b of s.agents)if(b!==a||o.oneBearer)best=Math.min(best,end+2*gap(g,b,p));
      }
      sum+=best;
      min=Math.min(min,best);
    }
    return weight?base/4+sum/5+min+weight*(o.sameWeight?1:scale)+(ready||o.noReservations?0:scale*2):base;
  };
}
