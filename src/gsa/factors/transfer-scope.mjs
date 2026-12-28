import {assign,influences} from './interventions.mjs';
import {joinedConflict} from './temporary-links.mjs';
import {analogy,exposure} from './portability.mjs';

// The alternatives have a fixed meaning but no stable site or label.
// A currently inseparable group cannot get worse by losing a solution
// that was already impossible. Keep that causal law as an explanation.
export function contingent(spec,state,history,options,earlier){
  if(!spec.needs.length||spec.needs.length!==state.values.length)return;
  const initial=Object.keys(influences(spec.neighbors,state.values,spec.needs,0).predictions);
  const available=history.forms.get('assignment')??initial;
  if(!available.length)return;
  const inferred=analogy(available,earlier);
  const {suggested,confirmed}=inferred;
  const groups=confirmed?[confirmed]:[suggested,'any','flood'].filter((t,i,a)=>
    t&&a.indexOf(t)===i&&(t==='any'||available.includes(t)));
  const critical=!options.noGuard&&available.includes('flood')&&
    !confirmed&&!joinedConflict(spec,state.values);
  function judge(plan){
    if(!critical||plan.form==='flood')return;
    const {variable,value}=plan.path.find(t=>t.variable!=null);
    const {flood}=influences(spec.neighbors,state.values,spec.needs,variable).predictions;
    const projected=state.values.slice();
    for(const j of flood)projected[j]=value;
    return joinedConflict(spec,projected);
  }
  // A missing route under one hypothesis is not evidence against it.
  // Discard the hypothetical history after prediction. Its assumptions
  // never enter the learner's observation log.
  const generate=law=>assign(spec,state,law==='any'?history:{
    forms:new Map([['assignment',[law]]])},options);
  // When neither the donor nor a local observation has distinguished
  // any law, a premium must purchase a discriminating measurement.
  // Changing a selector merely prepares the trial.
  function worth(_candidate,safer){
    if(!options.warrantTests||available.length<initial.length)return true;
    // An observation against the damaging mechanism is not evidence
    // for paying extra to avoid it. It remains testable locally.
    const donated=inferred.common;
    if(donated.length>0&&donated.length<available.length&&
        (!options.directedEvidence||donated.includes('flood')))return true;
    const {variable}=safer.path.find(t=>t.variable!=null);
    const masks=influences(spec.neighbors,state.values,spec.needs,variable).predictions;
    return new Set(available.map(k=>masks[k].join())).size>1;
  }
  const {plan,tried,urgent,declined}=exposure(groups,generate,judge,options.horizon,worth);
  if(!plan)return;
  return {...plan,transfer:{...inferred,tried,...urgent&&{urgent},...declined&&{declined}},forms:available};
}
