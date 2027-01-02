// C only. Synthesize observations by transformations of a minimal
// viable demonstration. No current target state, answer or action
// schedule is available to this component.
import {generation} from './generation.mjs';
import {induce,recall} from './induce-services.mjs';
import {profile} from './service-properties.mjs';
import {session} from './service-session.mjs';

const range=n=>Array.from({length:n},(_,i)=>i);
const codes=t=>Object.values(t).join('/');
const refused=(reason,trail)=>({reason,trail});

// The laboratory permits exchange of arbitrary participants and a
// directed connection. Describe one representative of each amount of
// exchange, rather than enumerating every subset and renaming.
function* edit(n,count,limits,options){
  const before=range(n).map(i=>Number(i<count));
  const cap=Math.min(count,n-count,options.unitOnly?1:n);
  for(let delta=0;delta<=cap;delta++){
    const after=range(n).map(i=>Number(i>=delta&&i<count+delta));
    const arcs=[[]];
    if(delta&&limits.links){
      arcs.push([[0,count]]);
      arcs.push([[count,0]]);
    }
    for(const authority of arcs){
      const sample={original:0,frames:[before,after],authority};
      yield {sample,delta,price:delta+authority.length};
    }
  }
}
function sizes(values,g,options){
  const minima=new Set();
  for(const terms of values){
    if(!g.spend('inspected',Object.keys(terms).length*6))return;
    const requirements=options.direct?[]:profile('maintain',terms).precise.map(v=>v.condition);
    const n=options.direct?(terms.strength==='joint'?2:1):
      requirements.includes('two-required')?2:requirements.includes('one-suffices')?1:undefined;
    if(!n)return;
    minima.add(n);
  }
  return [...minima];
}
export function design(memory,limits,cost,options={},seen=new Set()){
  const models=memory.maintain??[];
  const g=generation(cost,'seek-an-observable-contrast');
  const trail={work:g.stats,terms:models.map(codes),cases:[]};
  if(models.length<2)return refused('no-contest',trail);
  const n=limits.people;
  if(!Number.isSafeInteger(n)||n<1||n>16||typeof limits.links!=='boolean')return refused('unbound',trail);
  const widths=sizes(models,g,options);
  if(!widths)return refused('budget',trail);
  // The control without constraints also has the same transformations.
  // It must first discover an appropriate amount of support.
  const counts=options.uncalibrated?range(n).map(i=>i+1):widths;
  const pool=[];
  for(const count of counts)if(count<=n)for(const q of edit(n,count,limits,options)){
    if(!g.spend('formed',2*n+q.sample.authority.length*2+3,1))return refused('budget',trail);
    pool.push(q);
  }
  if(options.reverse)pool.reverse();
  let best;
  for(const q of pool){
    const key=JSON.stringify(q.sample);
    if(seen.has(key))continue;
    const pretend=induce(memory,{...q.sample,received:'yes'},cost);
    if(!pretend.memory)return refused(pretend.state,trail);
    const possible=pretend.memory.maintain;
    const others=models.length-possible.length;
    const gain=possible.length*others;
    const row={...q,gain,ifYes:possible.map(codes),tested:pretend.tested};
    trail.cases.push(row);
    if(!g.spend('comparisons',models.length+2))return refused('budget',trail);
    if(!gain&&!options.blind)continue;
    const rank=options.blind?0:gain;
    if(!best||best.rank<rank||best.rank===rank&&(q.price<best.price||
      q.price===best.price&&key<best.key))best={...row,key,rank};
  }
  if(!best)return refused('no-separating-observation',trail);
  if(!cost.budget.probes||!cost.budget.investigations||!g.spend('links',2*n+4))
    return refused('budget',trail);
  cost.budget.probes--;cost.budget.investigations--;
  return {trail,proposal:best.sample,value:best.gain};
}

export function investigator(prior,limits,options={}){
  const account=session(),seen=new Set();
  let memory=recall(prior),pending,closed=false,issued=0,waiting=false;
  function next(received){
    if(closed||(waiting?!['yes','no'].includes(received):received!==undefined))throw Error('Out of sequence');
    const move=account.call(cost=>{
      if(waiting){
        const effect=induce(memory,{...pending,received},cost);
        waiting=false;
        pending=undefined;
        if(effect.state!=='consistent'){
          memory={};
          return {reason:effect.state};
        }
        memory=effect.memory;
      }
      if(issued>=Math.min(2,options.max??2))return {reason:'end'};
      return design(memory,limits,cost,options,seen);
    });
    if(move.proposal){
      pending=structuredClone(move.proposal);
      seen.add(JSON.stringify(pending));
      issued++;
      waiting=true;
    }else closed=true;
    return {...move,cost:account.cost(),remaining:memory.maintain?.length??0,
      ...closed&&{memory:recall(memory)}};
  }
  return {next};
}
