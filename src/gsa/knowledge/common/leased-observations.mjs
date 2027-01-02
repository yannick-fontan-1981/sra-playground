// C only. Receipt selection and reduction are separated. A prediction
// of lost access is never used as evidence for a hypothesis.
import {session} from './service-session.mjs';
import {induce,recall} from './induce-services.mjs';
import {reuse} from './evidence-preservation.mjs';
import {seekContrast} from './relevant-partitions.mjs';
import {deliberate} from './remaining-evidence.mjs';

function decide(memory,input,cost){
  const q=reuse({memory,sample:input.sample,limits:input.limits});
  const {calls,cuts,branches,spent}=q.cost;
  if(calls!==1||cuts||spent.tests<branches||!cost.assess(branches,spent.edges)||
    !cost.test(spent.tests-branches))throw Error('Excess appraisal');
  for(const k of ['walks','search','investigations','probes']){
    if(cost.budget[k]<spent[k])throw Error('Excess effort');
    cost.budget[k]-=spent[k];
  }
  return q;
}

export function student(input){
  const ledger=session(),policy=input.settings??{},bench=input.bench;
  let memory=recall(input.memory),live=Array(bench.width).fill(true),pending,done=false;
  function step(feedback){
    if(done||!!pending!==!!feedback)throw Error('Wrong sequence');
    const value=ledger.call(cost=>{
      let revision;
      if(pending){
        const {received,available}=feedback;
        if(!Array.isArray(available)||available.length!==live.length||
          !available.every(b=>typeof b==='boolean'))throw Error('Bad inventory');
        const before=memory.maintain.length;
        const learned=induce(memory,{...pending.sample,received},cost);
        if(!learned.memory||learned.state!=='consistent')throw Error('Inconsistent observation');
        if(!cost.assess(0,available.length))throw Error('Overspent inventory');
        revision={before,after:learned.memory.maintain.length,
          expected:pending.surviving.every((v,i)=>v===available[i])};
        live=available;pending=null;
        if(!policy.ignoreReceipt)memory=learned.memory;
      }
      const q=decide(memory,input,cost);
      const result={state:q.state,plan:q.plan,terms:memory,revision,live};
      const stop=reason=>{done=true;return {...result,reason}};
      if(memory.maintain.length===1)return stop('identified');
      if(!live.some(Boolean)||!cost.budget.investigations||!cost.budget.probes)
        return stop('depleted');
      const demand=q.permission??memory.maintain.map(()=>false);
      if(demand.length!==memory.maintain.length)return stop('unavailable-comparison');
      // Reserve a single observation for whichever member of this
      // generated pool will actually be presented. No future sample is supplied.
      const study=seekContrast(memory,demand,input.limits,cost,{unfocused:true,reverse:policy.reverseCandidates});
      if(!study.proposal)return stop(study.reason);
      const bank=study.trace.cases;
      const proposal=deliberate(bank,demand,bench,live,cost,policy);
      if(!proposal?.pick){
        // seekContrast reserved a trial. It was not issued.
        cost.budget.probes++;cost.budget.investigations++;
        result.trace=proposal?.trace;
        return stop(proposal?.reason??'bounded-ranking');
      }
      const {pick,trace}=proposal;
      const chosen=bank[pick.at];
      pending={sample:chosen.sample,surviving:pick.surviving};
      return {...result,trace,decision:pick,proposal:{sample:pending.sample,instrument:pick.instrument}};
    });
    return {...value,cost:ledger.cost()};
  }
  return {step};
}