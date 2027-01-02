// C only. The ordinary service query is made once with experimentation
// held back. Coalesce its bill before any operation can use the result.
import {appraisal} from './disagreement-value.mjs';
import {describeIssue,foresee} from './prospective-classes.mjs';
import {session} from './service-session.mjs';
import {seekContrast} from './relevant-partitions.mjs';
import {induce,recall} from './induce-services.mjs';

function merge(counter,cost){
  const {branches,spent,calls,cuts}=counter;
  if(calls!==1||cuts||cost.available!==32||spent.tests<branches||
      spent.probes||spent.investigations)throw Error('Ineligible question');
  if(!cost.assess(branches,spent.edges)||!cost.test(spent.tests-branches))
    throw Error('Too many operations');
  for(const k of ['search','walks']){
    if(spent[k]>cost.budget[k])throw Error('Insufficient balance');
    cost.budget[k]-=spent[k];
  }
}

export function firstLook(prior,task,limits,cost,options={}){
  const response=appraisal(prior,task,limits,{max:0}).next();
  merge(response.cost,cost);
  const issue=describeIssue(response,prior.maintain,cost,options);
  return {response,issue};
}

// The next task is absent. In particular, no signal from an examiner
// specifies the question to choose or that investigation will be useful.
export function prepareInquiry(memory,task,limits,rule,options={}){
  const budget=session();
  const prior=recall(memory);
  let proposed,finished=false;
  function start(){
    if(finished||proposed)throw Error('Repeated demand');
    const result=budget.call(cost=>{
      const {response,issue}=firstLook(prior,task,limits,cost,options);
      const trace={analysis:response.trace,issue,prior:response.cost};
      if(!issue||issue.material||options.cold)return {response,trace};
      const estimate=foresee(rule,issue,cost);
      trace.estimate=estimate??null;
      const immediate=response.trace.permission;
      const ask=options.always||estimate?.useful;
      if(!ask||options.remove)return {response,trace};
      const target=options.followCurrent||!estimate?.wanted?immediate:estimate.wanted;
      const q=seekContrast(prior,target,limits,cost,{direct:options.direct,unfocused:options.unfocused});
      trace.inquiry=q.trace;
      const offered=q.proposal;
      if(!offered||options.withhold){
        if(offered&&options.withhold){
          // Roll back only the unexecuted physical test. All reasoning
          // debits, including preparation, remain in the shared account.
          cost.budget.probes++;cost.budget.investigations++;
          trace.withheld=offered;
        }
        return {response,trace};
      }
      proposed=structuredClone(offered);
      return {response,trace,proposal:offered};
    });
    finished=!proposed;
    return {...result,cost:budget.cost()};
  }
  function receive(answer){
    if(finished||!proposed||!['yes','no'].includes(answer))throw Error('No current experiment');
    const delta=budget.call(cost=>induce(prior,{...proposed,received:answer},cost));
    finished=true;
    return {state:delta.state,terms:delta.memory?recall(delta.memory):null,cost:budget.cost()};
  }
  return {start,receive};
}
