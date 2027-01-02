// C. A condition that remains unresolved can be irrelevant to a plan.
// Compare possible permissions and the concrete effects of the permission
// before requesting a new observation. The teacher is not in this room.
import {generation} from './generation.mjs';
import {induce,recall} from './induce-services.mjs';
import {compose,equivalentHere} from './compose-services.mjs';
import {session} from './service-session.mjs';
import {representations,provenance} from './support-channels.mjs';
import {assign} from './source-allocation.mjs';
import {partition,seekContrast} from './relevant-partitions.mjs';

const choose=a=>a.plans?.[0];
const stop=reason=>({state:'unknown',reason});
const nat=i=>Number.isSafeInteger(i)&&i>=0;
const key=v=>JSON.stringify(v);
function investigate(task,limits,memory,cost,seen,allowed,options){
  const g=generation(cost,'is-the-uncertainty-material');
  const trace={work:g.stats};
  const refuse=reason=>({...stop(reason),trace});
  const {hold,need,offers,budget}=task;
  if(!hold||equivalentHere(memory.maintain,hold.people))return compose(memory,task,cost,options);
  if(memory.allocate?.length!==1||!memory.maintain?.length)return refuse('open-terms');
  const {original,frames,authority,affected}=hold;
  if(!Array.isArray(offers)||!offers.length||offers.length>16||!Array.isArray(affected)||
    !affected.length||affected.length>offers.length||!affected.every(i=>nat(i)&&i<offers.length))
    return refuse('unbound');
  const channels=representations(hold,{proofs:[]},g);
  if(channels.stop||!frames||frames.some(row=>row.includes(-1)))
    return refuse(channels.stop??'incomplete-evidence');
  const forecast=partition(memory,{original,frames,authority},cost);
  if(!forecast)return refuse('missing-or-unfunded');
  trace.permission=forecast;
  const sources=provenance(offers.length,task,g);
  if(sources.stop)return refuse(sources.stop);
  if(!g.spend('links',offers.length+affected.length+sources.proposals.length))return refuse('budget');
  const supplier=sources.proposals.toSorted((a,b)=>a.price-b.price)[0];
  trace.provenance=supplier?.method??null;
  const unavailable=new Set(affected);
  const term=memory.allocate[0];
  function solve(included){
    const items=included?offers:offers.map((t,i)=>unavailable.has(i)?[]:t);
    const q=assign({need,budget,offers:items,origins:supplier?.value},term,cost);
    return {state:q.state,reason:q.reason??null,plan:choose(q)??null};
  }
  const reply=(r,reason)=>({trace,reason,state:r.state,plan:r.plan});
  // Any plan avoiding the disputed offers also works when they become
  // available. A failure even with all of them works in reverse.
  const constant=forecast.every(v=>v===forecast[0]);
  if(constant&&!options.anyDisagreement){
    const found=solve(forecast[0]);
    return reply(found,found.reason??'same-local-effect');
  }
  const lower=solve(false);
  trace.lower=lower.state;
  if(lower.state==='unknown')return refuse(lower.reason);
  const upper=lower.state==='yes'?lower:solve(true);
  trace.upper=upper.state;
  if(upper.state==='unknown')return refuse(upper.reason);
  const invariant=lower.state===upper.state;
  if(invariant&&!options.askRedundant)return reply(lower,'invariant-demand');
  if(options.guess)return reply(forecast[0]?upper:lower,'first-term');
  if(!allowed)return constant?reply(forecast[0]?upper:lower,'same-local-effect'):
    invariant?reply(lower,'invariant-demand'):refuse('no-experiment');
  const q=seekContrast(memory,forecast,limits,cost,{...options,
    unfocused:!!(options.anyDisagreement||options.unfocused)},seen);
  trace.inquiry=q.trace;
  if(!q.proposal){
    if(invariant)return reply(lower,'invariant-demand');
    if(constant)return reply(forecast[0]?upper:lower,'same-local-effect');
    return refuse(q.stop);
  }
  return {trace,proposal:q.proposal};
}

export function appraisal(prior,task,limits,options={}){
  const account=session(),seen=new Set();
  let memory=recall(prior),pending,closed=false;
  function next(reply){
    if(closed||(pending?!['yes','no'].includes(reply):reply!==undefined))throw Error('Out of sequence');
    const turn=account.call(cost=>{
      if(pending){
        const outcome=induce(memory,{...pending,received:reply},cost);
        if(outcome.state!=='consistent'){
          memory={};
          return stop(outcome.state);
        }
        memory=outcome.memory;
      }
      return investigate(task,limits,memory,cost,seen,
        seen.size<Math.min(options.max??1,2),options);
    });
    pending=turn.proposal&&structuredClone(turn.proposal);
    if(pending)seen.add(key(pending));
    else closed=true;
    return {...turn,cost:account.cost(),...closed&&{memory:recall(memory)}};
  }
  return {next};
}
