import {assign,influences} from './interventions.mjs';
import {joinedConflict} from './temporary-links.mjs';
import {analogy,exposure} from './portability.mjs';

// The alternatives have a fixed meaning but no stable site or label.
// A currently inseparable group cannot get worse by losing a solution
// that was already impossible. Keep that causal law as an explanation.
export function contingent(spec,state,history,options,earlier){
  if(!spec.needs.length||spec.needs.length!==state.values.length)return;
  const available=history.forms.get('assignment')??
    Object.keys(influences(spec.neighbors,state.values,spec.needs,0).predictions);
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
  const {plan,tried,urgent}=exposure(groups,generate,judge,options.horizon);
  if(!plan)return;
  return {...plan,transfer:{...inferred,tried,...urgent&&{urgent}},forms:available};
}
