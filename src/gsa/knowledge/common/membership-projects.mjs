// Do not trust a plan costed under a disputed population. Compare
// experiments by worst-case reduction and the needs they discriminate.
// An observation is a subgoal and cannot stand in for a game credit.
import {directAccount} from '../atlas/direct.mjs';

export function probes(items,ctx,settings){
  const {cost,remaining,menu}=ctx,x=items[0].relation;
  const tasks=items.filter(t=>t.law.identity);
  if(!tasks.length||!menu.includes(6)||remaining<2||!cost.budget.probes||
    !cost.budget.investigations||cost.available<9||tasks.length>8)return;
  const from=x.state.agents[x.state.turn];
  const sites=tasks.map(t=>t.law.identity.site);
  const unseen=[...new Set(x.appearance.pairs.flat())].filter(p=>
    p!==from&&!x.appearance.readings.some(r=>r.site===p));
  if(unseen.length>5||!sites.every(p=>unseen.includes(p)))return;
  const count=1<<unseen.length;
  if(!cost.assess(1,tasks.length*(count*2+items.length))||!cost.test(tasks.length))return;
  const models=Array.from({length:count},(_,k)=>k);
  const table=sites.map(p=>models.map(mask=>mask&(1<<unseen.indexOf(p))?p:from));
  const worst=(cost.q??directAccount({limit:32})).ask('inquiry.worst',{
    'inquiry.probes':table,'inquiry.remaining':models
  },'resolve-recipient').value;
  if(!worst)return;
  const offers=[];
  for(const [i,t]of tasks.entries()){
    const site=sites[i];
    if(worst[i]>=count||!cost.open())continue;
    const affects=items.filter(k=>k!==t&&(!settings.unlinkContact||!k.law.discriminate)&&
      k.measure?.affected?.includes(site)).map(r=>r.id);
    const measurement={signal:site,alternative:from,before:count,after:worst[i],
      affects:settings.flatControl?[]:affects};
    const basis=[{id:t.id,remaining:[site],sites:[site],class:unseen,readings:table[i]}];
    offers.push({basis,scope:[t.id],steps:[{d:6,p:x.places[site]}],earliest:1,
      exposure:1,sideEffects:['active-holder-may-change'],exercise:true,
      info:[{test:t.law.test,in:1,site}],done:[[]],measurement,
      premise:{relation:'mobility',exact:{site,measured:true},contains:{}},constraint:'identify-control'});
  }
  if(!offers.length)return;
  const inquiry={sites,models:count,worst,competes:offers.length};
  return {offers,attempts:[{expanded:0,transitions:0,constraints:0,resumed:false,inquiry}]};
}

export function considerPopulation(items,ctx,settings,physical){
  if(!items.some(t=>t.law.identity))return physical(items,ctx,settings);
  const ordinary=items.filter(t=>!t.law.identity);
  const query=probes(items,ctx,settings);
  const allowed=query&&!settings.aliasOnly&&
    (!settings.singleControl||!items[0].relation.appearance.readings.length);
  if(allowed&&!settings.concurrentControl)return query;
  const route=physical(ordinary,ctx,settings);
  if(query){
    route.attempts.push(...query.attempts);
    if(allowed&&ctx.cost.available>=7)route.offers.push(...query.offers);
  }
  return route;
}