// Comparative value of an access that can expire after passage.
// Two independent tests: current utility and survival without participants.
import {closed} from '../../factors/processes.mjs';
import {consult,assessDuty} from './duration-of-need.mjs';
import {obligations} from './deferred-access.mjs';

export function assess(g,x,need,ctx,ledger,options={}){
  const {sites}=need;
  if(!Array.isArray(sites)||!sites.length||need.holders||need.task?.law?.sample!=null||
    need.task?.law?.activate||x.laws.some(t=>t.length!==1)||!g.gates.length||
    x.state.agents.length!==sites.length)return;
  if(!ledger.pay(2*g.gates.length+g.conditions.length))return;
  if(!g.gates.some(q=>q.reversed&&q.condition&&closed(x.state,q)&&
      (options.unrestricted||q.condition.linked.every(t=>t.reversed))))return;
  const slots=obligations(g,sites,x.state,ledger);
  if(!slots?.some(t=>t.q.reversed&&closed(x.state,t.q)))return;
  if(!ledger.pay(4*slots.length+sites.length+g.conditions.length))return;
  const report=ledger.stats.assessment={conditions:slots.map(t=>({
    gate:t.q.i,require:!t.q.reversed,quota:t.k,from:t.q.condition.plates,
    recipients:sites.filter(t.inside)
  })),count:0,released:0,dependent:0};
  const {cost}=ctx;
  const account={get available(){return cost.available},budget:cost.budget,
    assess:(n,e)=>ledger.pay(e)&&(!n||cost.assess(n,0))};
  const discovery=report.discovery=consult({
    'conditional-service':true,'release-permitted':!need.hold,
    'distinct-receivers':new Set(sites).size===sites.length,
    interchangeable:true,named:false,'identities-established':false,
    'bearer-needed-elsewhere':sites.length===x.state.agents.length,
    'instantaneous':false,'polarity-known':slots.every(t=>typeof t.q.reversed==='boolean'),
    'joint-projection':true,'isolatable-bearers':true,
    'earlier-use':slots.some(t=>!closed(x.state,t.q))
  },account,options);
  if(!discovery?.supported||ledger.stats.cut)return;
  const policy={...options,ignoreAbsent:options.ignoreAbsent||!discovery.selected.includes('withdraw')};
  const far=g.w+g.h;
  const price=slots.reduce((n,t)=>n+4+x.state.agents.length+2*t.q.condition.plates.length,0);
  if(options.denyService||options.passive||options.unlinked)return;
  return (z,base)=>{
    if(!ledger.pay(price))return base;
    report.count++;
    let weight=0;
    const away={...z,agents:[]};
    for(const {q,k,inside}of slots){
      const due=k-z.agents.filter(inside).length;
      const ready=!closed(z,q),survives=!closed(away,q);
      if(due<=0&&!ready)report.released++;
      if(due>0&&ready&&!survives)report.dependent++;
      weight+=assessDuty(due,z.agents.includes(q.i),ready,survives,policy);
    }
    return base+far*weight;
  };
}
