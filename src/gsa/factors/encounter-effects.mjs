// Predict the incidence of a candidate operation on several separate
// observables. Every class has its own evidence and can be revised
// independently. The operation only binds the question to the scene.
import {balanced,induce,predict,checkTree} from './induction.mjs';
import {fields} from './encounters.mjs';

export const effects=['local','inside','remote','credit','novel','defeat'];
export const readEffect=(r,k)=>['local','inside','remote'].includes(k)?r.observed?.[k]:r[k];
function contrast(cases,k,f){
  const rows=[];
  for(const group of cases){
    const yes=[],no=[];
    for(const q of group){
      const y=readEffect(q,k);
      if(y==null||q[f]==null)continue;
      (y?yes:no).push(q[f]);
    }
    if(yes.length&&no.length)rows.push({yes,no});
  }
  return balanced(rows);
}
export function summarise(groups){
  const result={};
  for(const k of effects){
    result[k]={};
    for(const f of Object.keys(fields))result[k][f]=contrast(groups,k,f);
  }
  return result;
}
export function learn(sources){
  const prior={};
  for(const k of effects){
    prior[k]={};
    for(const [f,vocabulary]of Object.entries(fields))
      prior[k][f]=induce(sources.map(t=>t[k][f]),{depth:5,sources:2,vocabulary});
  }
  return validate(prior);
}
export function validate(prior){
  if(!prior||Object.keys(prior).length!==effects.length)throw Error('Unknown effect class');
  for(const k of effects){
    if(!prior[k]||Object.keys(prior[k]).length!==Object.keys(fields).length)throw Error('Unknown domain');
    for(const [f,vocabulary]of Object.entries(fields))checkTree(prior[k][f],vocabulary);
  }
  return prior;
}
export function projections(prior,q,k){
  const scores={};
  for(const [f,names]of Object.entries(fields))
    scores[f]=q[f]==null?.5:predict(prior[k][f],q[f],null,names);
  const unique=[...new Set(Object.values(scores))];
  const mean=unique.reduce((a,b)=>a+b,0)/unique.length;
  const narrow=Math.max(...unique),wide=Math.min(...unique);
  return {...scores,mean,narrow,wide,agreement:(narrow-.5)*(.5-wide)>0?.5:mean};
}
