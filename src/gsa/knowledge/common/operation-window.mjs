// Local records are conditional on an unchanged context and an input
// value. A refusal on one port does not delete the whole relation.
// Nothing here makes an unobserved transformation true.
import {timingStudies,adaptiveResponse} from './response-strata.mjs';
const key=(value,op)=>JSON.stringify([value,op]);
export function trialWindow(mode){
  if(timingStudies.includes(mode))return adaptiveResponse(mode);
  if(!['retain','exclude','repeat','infer','local'].includes(mode))throw TypeError('Unknown observation window');
  const suspended=new Map(),durations=new Map();
  let last;
  const scope=(channel,site,op)=>key(mode==='local'?[site,channel]:channel,op);
  function next(site,value,op,channel){
    const id=key(value,op);
    const streak=last?.site===site&&last.id===id?last.count:0;
    const times=durations.get(scope(channel,site,op));
    return {mode,seen:streak,recent:times??null,
      expected:!times||streak>=times?null:streak+1===times?'effect':'quiet',
      phase:streak?'repeat':times===2?'possible-delay':'unsettled'};
  }
  function settle(site,value,op,channel,changed){
    const {seen,recent}=next(site,value,op,channel);
    const id=key(value,op),rule=scope(channel,site,op),steps=seen+1;
    last=undefined;
    if(changed){
      suspended.get(site)?.delete(id);
      // The duration remains a conditional estimate. A future prompt
      // or a successful immediate response can overturn it.
      durations.set(rule,steps);
      return {steps,prior:recent,state:steps>1?'delayed':'immediate'};
    }
    // In the adaptive arm, a previous immediate response to this
    // control makes a new unchanged step evidence against this edge.
    const cap=mode==='retain'?Infinity:mode==='exclude'||(mode==='infer'||mode==='local')&&recent===1?1:2;
    if(steps<cap){
      last={site,id,count:steps};
      return {steps,prior:recent,state:'unresolved'};
    }
    if(!suspended.has(site))suspended.set(site,new Set());
    suspended.get(site).add(id);
    return {steps,prior:recent,state:'suspended'};
  }
  function restriction(site){
    const blocked=suspended.get(site);
    if(blocked?.size)return (value,op)=>blocked.has(key(value,op));
  }
  return {next,settle,restriction,interrupt(){last=undefined}};
}

// Take the finite domain already found by the model and recompute
// reachable paths when an observed neutral operation cuts an arc.
// A value reached by a different route is still a legitimate candidate.
export function remainingDomain(domain,menu,skip,transition,charge){
  if(!skip||!domain)return domain;
  const active=[{word:domain.active[0].word,path:[],cost:0}],open=[];
  const words=new Map(domain.active.map(t=>[JSON.stringify(t.word),t.word]));
  const seen=new Set([JSON.stringify(active[0].word)]);
  for(const item of active){
    if(!charge(1,menu.length*(1+item.word.length)))return;
    for(const d of menu){
      if(skip(item.word,d))continue;
      const effects=item.word.map(v=>transition(d,v));
      if(effects.some(x=>!x)){open.push({item,d});continue}
      const id=JSON.stringify(effects.map(x=>x.v));
      if(seen.has(id))continue;
      if(!words.has(id))throw Error('Effect outside original domain');
      seen.add(id);
      const step={d,word:words.get(id),assumed:effects.some(t=>t.assumed)};
      active.push({word:step.word,path:item.path.concat(step),cost:item.cost+1});
    }
  }
  return {active,open};
}
