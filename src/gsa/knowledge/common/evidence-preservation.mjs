// C only. Before choosing an experiment, ask whether two different
// results would still be different after the actual reporting step.
import {generation} from './generation.mjs';
import {seekContrast,partition} from './relevant-partitions.mjs';
import {receiptModel,predictReport} from './recover-measurements.mjs';
import {induce,recall} from './induce-services.mjs';
import {session} from './service-session.mjs';
import {appraisal} from './disagreement-value.mjs';

// Use the full debit of a single consultation of the ordinary model.
// This consultation neither requests nor receives a new experiment.
function consider(memory,sample,limits,cost){
  const q=appraisal(memory,sample,limits,{max:0}).next();
  const {branches,spent,calls,cuts}=q.cost;
  if(calls!==1||cuts||spent.probes||spent.investigations||spent.tests<branches||
    spent.search>cost.budget.search||spent.walks>cost.budget.walks||
    !cost.assess(branches,spent.edges)||!cost.test(spent.tests-branches))
    throw Error('Unpayable prior analysis');
  cost.budget.search-=spent.search;
  cost.budget.walks-=spent.walks;
  return {state:q.state,plan:q.plan,reason:q.reason,permission:q.trace?.permission,initial:q.cost};
}

// Copy or remove the last obligation's support. Test both constructions
// under every remaining world model. A companion is usable as a reference
// only if all models predict the same outcome for it.
function anchors(memory,probe,cost,g){
  const first=probe.frames[0];
  if(!g.spend('formed',4*first.length+4))return;
  const choices=[];
  for(const final of [first,first.map(()=>0)]){
    const event={original:probe.original,frames:[first,final],authority:[]};
    const estimate=partition(memory,event,cost);
    if(!estimate||!g.spend('comparisons',estimate.length))return;
    if(estimate.every(t=>t===estimate[0]))choices[Number(estimate[0])]=event;
  }
  return choices;
}

export function arrangements(width,rule,g,cost,options={}){
  if(!Number.isSafeInteger(width)||width<2||width>cost.budget.probes+1)return;
  const candidates=[];
  // A bounded family: both extremal slots and every concentration of
  // the two reference outcomes. No claim of exhaustive order coverage.
  for(let yes=0;yes<width;yes++)for(const side of [0,1]){
    if(!g.spend('formed',4*width,1)||!cost.test(2))return;
    const pattern=Array.from({length:width-1},(_,i)=>Number(i<yes));
    const slot=side?width-1:0;
    pattern.splice(slot,0,null);
    const predictions=[0,1].map(value=>{
      const values=pattern.map(v=>v??value);
      return predictReport(rule,values,g)??null;
    });
    const sensitive=predictions[0]!=null&&predictions[1]!=null&&predictions[0]!==predictions[1];
    candidates.push({slot,pattern,predictions,sensitive});
  }
  if(options.reverse)candidates.reverse();
  if(!g.spend('comparisons',candidates.length*width))return;
  const eligible=candidates.filter(t=>t.sensitive);
  const chosen=options.lastOnly?eligible.find(t=>t.slot===width-1):eligible[0];
  const actual=options.fixedPositive?candidates.find(t=>t.slot===0&&t.pattern.slice(1).every(Boolean)):
    options.withhold?candidates[0]:chosen;
  return {candidates,chosen,actual};
}

export function planReceipt({memory,sample,limits,width},model,options={}){
  const rule=receiptModel(model),prior=recall(memory),ledger=session();
  let request,concluded=false,issued=false;
  function start(){
    if(issued)throw Error('Repeated deliberation');
    issued=true;
    const out=ledger.call(cost=>{
      const analysis=consider(prior,sample,limits,cost);
      const g=generation(cost,'recover-a-distinction');
      const trace={analysis,work:g.stats};
      if(analysis.reason!=='no-experiment')
        return {trace,reason:analysis.reason,state:analysis.state,plan:analysis.plan};
      if(!rule&&!options.raw)return {trace,reason:'no-measurement-rule',state:'unknown'};
      const q=seekContrast(prior,analysis.permission,limits,cost,{direct:options.direct});
      trace.inquiry=q.trace;
      if(!q.proposal)return {trace,state:'unknown',reason:q.stop};
      function cancel(reason){
        // No observation requested. All planning remains debited.
        cost.budget.probes++;cost.budget.investigations++;
        return {trace,reason,state:'unknown'};
      }
      const witnesses=anchors(prior,q.proposal,cost,g);
      if(!witnesses?.[0]||!witnesses[1])return cancel('no-shared-witnesses');
      const candidates=arrangements(width,rule,g,cost,options);
      if(!candidates||g.stats.cuts.length)return cancel('generation-limit');
      trace.examined=candidates.candidates;
      trace.recommended=candidates.chosen??null;
      const actual=options.raw?candidates.candidates[0]:candidates.actual;
      if(!actual)return cancel('no-preserved-contrast');
      if(!g.spend('links',width*(limits.people*2+4)))return cancel('attachment-limit');
      const proposal=actual.pattern.map(v=>v===null?q.proposal:witnesses[v]);
      if(options.remove)return cancel('withheld');
      cost.budget.probes-=width-1;
      request={probe:q.proposal,actual};
      return {trace,choice:actual,proposal};
    });
    return {...out,cost:ledger.cost()};
  }
  function receive(reported){
    if(!request||concluded||![0,1].includes(reported))throw Error('Invalid feedback');
    concluded=true;
    const out=ledger.call(cost=>{
      const {predictions}=request.actual;
      const compatible=[0,1].filter(k=>predictions[k]===reported);
      if(!cost.assess(1,4))throw Error('Unmeasured reception');
      if(!options.raw&&(compatible.length!==1||!request.actual.sensitive))
        return {state:'unknown',reason:'ambiguous-reading',terms:prior};
      const bit=options.raw?reported:compatible[0];
      const next=induce(prior,{...request.probe,received:bit?'yes':'no'},cost);
      const terms=next.state==='consistent'?recall(next.memory):prior;
      if(options.forget)return {terms:prior,state:'unknown',reason:'memory-disconnected'};
      const answer=consider(terms,sample,limits,cost);
      return {terms,decoded:bit,acquisition:next.state,state:answer.state,
        plan:answer.plan,reason:answer.reason};
    });
    return {...out,cost:ledger.cost()};
  }
  return {start,receive};
}
export function reuse({memory,sample,limits}){
  const ledger=session();
  const reply=ledger.call(cost=>consider(recall(memory),sample,limits,cost));
  return {...reply,cost:ledger.cost()};
}
