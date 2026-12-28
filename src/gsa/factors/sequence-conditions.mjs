// Actions are distinguished by occurrence. A missing occurrence trivially
// satisfies a relative ordering, so order alone can never account for the
// need to include an action. Violated conditions have explicit witnesses.
import {indices} from './collections.mjs';
import {requirements,testRequirements} from './requirements.mjs';
import {analyzePlan} from './plan-tests.mjs';

export function conditionsOfOrder(n,answers,options){
  const terms=indices(n).map(i=>[i]);
  for(const i of indices(n))for(const j of indices(n))if(i!==j)terms.push([i,j]);
  function facts(seq){
    const where=indices(n).map(i=>seq.indexOf(i));
    return terms.map(([i,j])=>j==null?where[i]>=0:where[i]<0||where[j]<0||where[i]<where[j]);
  }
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
