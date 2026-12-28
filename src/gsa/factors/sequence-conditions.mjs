// Actions are distinguished by occurrence. A missing occurrence trivially
// satisfies a relative ordering, so order alone can never account for the
// need to include an action. Violated conditions have explicit witnesses.
import {indices} from './collections.mjs';
import {requirements,testRequirements,alternativesFor,testAlternatives} from './requirements.mjs';
import {analyzePlan} from './plan-tests.mjs';

function vocabulary(n,distance=0){
  const terms=indices(n).map(i=>[i]);
  for(const i of indices(n))for(const j of indices(n))if(i!==j){
    terms.push([i,j]);
    for(let k=1;k<=distance;k++)terms.push([i,j,k]);
  }
  function facts(seq){
    const where=indices(n).map(i=>seq.indexOf(i));
    return terms.map(([i,j,gap])=>j==null?where[i]>=0:
      gap!=null?where[i]>=0&&where[j]>=0&&where[j]-where[i]===gap:
        where[i]<0||where[j]<0||where[i]<where[j]);
  }
  return {terms,facts};
}
export function induceOrders(n,answers,{distance=2,...options}={}){
  let best;
  for(let span=0;span<=Math.min(distance,n-1);span++){
    const {terms,facts}=vocabulary(n,span);
    const rows=answers.map((t,ref)=>({ref,facts:facts(t.seq),accepted:t.value}));
    const model=alternativesFor(rows,options);
    if(model.status==='unfinished')return {status:model.status,predict:()=>undefined};
    if(model.status!=='proposed')continue;
    // Charge for extra measurements. Only increase the vocabulary on
    // failure or if it yields a more economical regularity.
    const cost=model.cost+span;
    if(!best||cost<best.cost)best={status:model.status,cost,terms,model,span,
      predict:seq=>testAlternatives(model,facts(seq))};
    if(best.cost<=span+2)break;
  }
  return best??{status:'unexplained',predict:()=>undefined};
}
export function conditionsOfOrder(n,answers,options){
  const {terms,facts}=vocabulary(n);
  const rows=answers.map((t,ref)=>({ref,facts:facts(t.seq),accepted:t.value}));
  const explanation=requirements(rows,options);
  return {terms,explanation,predict:seq=>testRequirements(explanation,facts(seq))};
}
// Explain a completed or proposed plan relative to a deterministic model.
// The sequence may contain repeated controls and undefined observations.
// Never count orderings which could require continuing after termination.
export function explainPlan(actions,problem,{budget=2048,...options}={}){
  const n=actions.length;
  if(!n||n*n+3*n>budget)return;
  const result=analyzePlan(actions,problem,options);
  const {terms,explanation}=conditionsOfOrder(n,result.values,options);
  const proposals=explanation.alternatives?.map(alt=>alt.map(g=>({
    conditions:g.terms.map(t=>({order:terms[t.j],expected:t.expected})),
    controls:g.exceptions.map(i=>result.values[i].seq)
  })));
  return {length:n,proof:result.proof,proposals,status:explanation.status,
    experiments:result.values.length,unknown:result.values.filter(t=>t.value==null).length};
}

// Separate a question about the setting produced by a sequence of
// involutions from one about the success of executing that sequence.
// A goal at an earlier prefix can invalidate a reordering even when its
// formal endpoint is the same. The caller supplies its own measurements.
export function settingStudy(initial,actions,read){
  if(!actions.length||actions.length>12)return;
  const advance=(state,j)=>state^(1<<j);
  const path=explainPlan(actions,{initial,advance,accept:read,terminal:i=>read(i)!==false});
  const endpoint=analyzePlan(actions,{initial,advance,accept:read});
  return {initial,actions,path,endpoint:endpoint.proof,
    estimates:endpoint.values.map(t=>({seq:t.seq,value:t.value}))};
}
