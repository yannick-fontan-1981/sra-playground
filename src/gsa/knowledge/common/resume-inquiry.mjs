// Lab C only. One budget, two successive tasks. The second demand
// arrives with a public receipt. No later task is available at opening.
import {session} from './service-session.mjs';
import {generation} from './generation.mjs';
import {planReceipt,arrangements,reuse} from './evidence-preservation.mjs';
import {induce,recall} from './induce-services.mjs';
import {predictReport,receiptModel} from './recover-measurements.mjs';
import {recover} from './unselected-forecasts.mjs';
import {seekContrast,partition} from './relevant-partitions.mjs';

function pay(cost,charge){
  const {spent:s,branches}=charge;
  if(charge.calls!==1||charge.cuts||Object.keys(s).some(k=>s[k]>cost.budget[k])||
    !cost.assess(branches,s.edges)||!cost.test(s.tests-branches))throw Error('Unfunded inherited call');
  for(const k of ['search','walks','probes','investigations'])cost.budget[k]-=s[k];
}

function read(proposal,choice,bit,terms,cost){
  const live=[0,1].filter(i=>choice.predictions[i]===bit);
  if(!cost.assess(1,4)||live.length!==1||!choice.sensitive)return;
  const sample=proposal[choice.slot],received=live[0]?'yes':'no';
  const candidate=induce(terms,{...sample,received},cost);
  if(candidate.state==='consistent')return recall(candidate.memory);
}
function evaluate(terms,input,cost){
  const result=reuse({memory:terms,sample:input.sample,limits:input.limits});
  pay(cost,result.cost);
  return result;
}

// Direct control at equal prediction strength. Do not finish listing
// layouts after finding the first one that preserves both answers.
function firstSufficient(width,rule,g,cost){
  for(let yes=0;yes<width;yes++)for(const slot of [0,width-1]){
    if(!g.spend('formed',4*width,1)||!cost.test(2))return;
    const pattern=Array.from({length:width-1},(_,i)=>Number(i<yes));
    pattern.splice(slot,0,null);
    const predictions=[0,1].map(answer=>predictReport(rule,pattern.map(x=>x??answer),g));
    if(predictions.some(t=>![0,1].includes(t))||!g.spend('comparisons',width))return;
    if(predictions[0]!==predictions[1])return {chosen:{slot,pattern,predictions,sensitive:true}};
  }
}

function prepare(probe,terms,width,policy,cost,trace,early){
  if(!Number.isSafeInteger(width)||width<2||width>cost.budget.probes||
    !cost.budget.investigations)return {reason:'insufficient-probes'};
  const g=generation(cost,'reconstruct-experiment');
  trace.regeneration=g.stats;
  const first=probe.frames[0],known=[];
  if(!g.spend('formed',4*first.length+4))return {reason:'incomplete-control'};
  for(const last of [first,first.map(()=>0)]){
    const sample={original:probe.original,frames:[first,last],authority:[]};
    const forecast=partition(terms,sample,cost);
    if(!forecast||!g.spend('comparisons',forecast.length))return {reason:'incomplete-control'};
    if(forecast.every(t=>t===forecast[0]))known[Number(forecast[0])]=sample;
  }
  const forms=early?firstSufficient(width,policy,g,cost):arrangements(width,policy,g,cost);
  const choice=forms?.chosen;
  if(!choice||!g.spend('links',width*(first.length*2+4)))return {reason:g.stats.cuts.length?'capacity':'no-separable-control'};
  const proposal=choice.pattern.map(k=>k==null?probe:known[k]);
  if(proposal.some(q=>!q))return {reason:'missing-reference'};
  cost.budget.probes-=width;cost.budget.investigations--;
  return {choice,proposal};
}

export function rethink(input){
  const {model,settings:opts={}}=input,policy=receiptModel(model);
  const prior=recall(input.memory),ledger=session();
  let phase=0,first,history,memory,pending,next;
  const send=value=>({...value,cost:ledger.cost()});
  function start(){
    if(phase!==0)throw Error('Repeated opening');
    const result=ledger.call(cost=>{
      first=planReceipt(input,model,{direct:!!opts.direct,reverse:!!opts.order}).start();
      pay(cost,first.cost);phase=3;
      if(!first.proposal)return {reason:first.reason,state:first.state,terms:prior};
      const probe=first.proposal[first.choice.slot];
      const g=generation(cost,'store-unselected-forecast');
      history=[];
      for(const q of opts.fresh||opts.empty?[]:first.trace.inquiry.cases){
        const n=q.forecast.length+2*input.limits.people+2*q.sample.authority.length+2;
        if(!g.spend('links',n))return {reason:'capacity',terms:prior};
        history.push({sample:q.sample,forecast:q.forecast,used:probe===q.sample,scope:input.scope});
      }
      if(history.length&&history.filter(t=>t.used).length!==1)throw Error('Unidentified proposal');
      phase=1;
      return {choice:first.choice,proposal:first.proposal,history,work:g.stats,
        demand:first.trace.analysis.permission,inquiry:first.trace.inquiry.work};
    });
    return send(result);
  }
  function change(bit,update){
    if(phase!==1||![0,1].includes(bit)||!update)throw Error('Unexpected task');
    phase=3;next=update;
    const result=ledger.call(cost=>{
      const learned=read(first.proposal,first.choice,bit,prior,cost);
      if(!learned)return {reason:'failed-reception',terms:prior};
      // An explicit change of scope cancels local evidence and old
      // questions. A silent change remains an examiner counterexample.
      const continuous=input.scope===update.scope;
      memory=continuous?learned:prior;
      const appraisal=evaluate(memory,update,cost);
      const trace={continuous,remaining:memory.maintain.length,demand:appraisal.permission};
      const finish=reason=>({terms:memory,state:appraisal.state,plan:appraisal.plan,reason,trace});
      if(appraisal.reason!=='no-experiment')return finish(appraisal.reason);
      const query={history,prior,memory,demand:appraisal.permission,limits:next.limits,scope:next.scope};
      let sample;
      if(!opts.fresh){
        const result=recover(query,cost,opts);
        trace.recovery=result.trace;
        trace.lack=result.reason;
        sample=result.proposal;
      }
      if(opts.fresh||!sample&&opts.rebuild){
        const q=seekContrast(memory,appraisal.permission,next.limits,cost,{direct:!!opts.direct});
        trace.recomputed=q.trace;
        if(!q.proposal)return finish(q.stop);
        // No observation issued yet. Only the probe and inquiry are
        // reserved by seekContrast. Its search debit stays on the ledger.
        cost.budget.investigations++;cost.budget.probes++;
        sample=q.proposal;
      }
      if(!sample||opts.withdraw)return finish(trace.lack??'no-reuse');
      pending=prepare(sample,memory,next.width,policy,cost,trace,opts.early);
      if(!pending.proposal)return finish(pending.reason);
      if(opts.disconnect){
        // Preserve generation and branch debits, release only the
        // unissued consultation and observations.
        cost.budget.probes+=next.width;cost.budget.investigations++;
        trace.withheld=pending.choice;
        return finish('disconnected');
      }
      phase=2;
      return {...pending,trace,terms:memory};
    });
    return send(result);
  }
  function receive(bit){
    if(phase!==2||![0,1].includes(bit))throw Error('Unexpected second receipt');
    phase=3;
    const result=ledger.call(cost=>{
      const learned=read(pending.proposal,pending.choice,bit,memory,cost);
      if(!learned)return {terms:memory,state:'unknown',reason:'failed-reception'};
      const terms=opts.forget?memory:learned;
      const q=evaluate(terms,next,cost);
      return {terms,state:q.state,plan:q.plan,reason:q.reason};
    });
    return send(result);
  }
  return {start,change,receive};
}
