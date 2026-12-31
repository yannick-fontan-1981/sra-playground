// An arrangement is a candidate explanation of a public credit.
// Positions, commands, identities, counts and the plan itself expire.
// New bindings have to be found in the current image before acting.
import {reuse,transferSubstrates} from './marks.mjs';
import {coherentBearer} from './role-bearer.mjs';
import {intentionLimits} from './inferred-arrangements.mjs';

export function rememberArrangement(marks,plan,grounds){
  if(!marks||plan?.route.length!==1)return;
  const {group,distinguishing:goal,relay}=plan.contract;
  const contact=group.tags[0];
  if(!marks.tag||!goal||!contact)return;
  return {d:marks.d,tag:marks.tag,contact,goal,grounds:[...grounds],
    h:group.h.slice(),k:group.k.slice(),relay:!!relay};
}
function sameGroup(m,contract,tiles){
  return contract.target.length===tiles.length&&contract.target.every(k=>tiles.includes(m.cells[k]));
}
export function rebindArrangement(w,scene,lesson){
  const match=reuse(scene,lesson,!!w.options.fixedScale);
  if(!match)return {accepted:false,cause:'ambiguous or absent roles'};
  const {m,tag,contact,goal,score}=match;
  const binding={d:m.stride,phase:m.phase.slice(),tag,tags:new Set([tag]),
    forms:new Set([tag.slice(tag.indexOf('/')+1)])};
  const body=coherentBearer(m,binding);
  const objects=m.signs.get(contact),destinations=m.signs.get(goal);
  if(!body||objects.length>intentionLimits.mass)return {accepted:false,cause:'unbound participant'};
  const compatible=transferSubstrates(lesson.d,m.stride,lesson.grounds).filter(c=>m.classes.has(c));
  const report={accepted:true,quality:score,scale:[lesson.d,m.stride],
    copies:objects.length,grounds:compatible.length};
  w.marks=binding;
  for(const code of compatible)w.grounds.add(code);
  if(w.options.inherit==='perception')return report;

  // The contact geometry is relative to a candidate operation. There
  // is no measured direction of spontaneous drift in this episode.
  const h=lesson.h.slice(),k=lesson.k.slice();
  const group={id:++w.accounts.serial,tags:[contact],h,k,relative:k.map((v,i)=>v-h[i]),
    relay:lesson.relay,copies:objects.length,history:[],resets:0};
  w.accounts.subjects.push(group);
  const alternatives=w.aims.register(m,m.at(body.p),group,w.grounds);
  const offered=w.aims.contracts.get(group.id)??[];
  const analogous=offered.find(c=>sameGroup(m,c,destinations));
  if(analogous&&w.options.inherit==='preference')analogous.specificity+=score;
  return {...report,subject:group.id,alternatives:alternatives?.alternatives??0,
    preferred:!!analogous&&w.options.inherit==='preference'};
}

// A misplaced prediction does not license moving the goal to wherever
// the object happened to go. Observe at most one committed transition.
export function inspectAnalogy(loan,pending,reply){
  if(!loan?.accepted||!pending?.trial)return;
  const response=reply?.result;
  if(pending.intent&&reply?.outcome?.realized===false)return 'miss';
  if(reply?.outcome?.incomplete)return 'insufficient';
  if(!response||response.status==='reassigned')return 'unreadable';
  if(!loan.subject)return response.status==='moved'?'verified bearer':undefined;
  const m=response.report.measurements.find(t=>t.id===loan.subject);
  if(!m)return;
  if(!m.compatible.includes('contingent')&&!m.compatible.includes('chain'))return 'counterexample';
  const prediction=pending.questions.find(t=>t.id===loan.subject);
  if(prediction&&prediction.predictions.stationary!==m.actual)return 'consistent displacement';
}
