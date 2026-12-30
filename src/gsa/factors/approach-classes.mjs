// Learn each relational view from independent source universes. A
// method may settle an otherwise-tied comparison without claiming
// that the visible change achieves the task.
import {balanced,induce,checkTree,predict} from './induction.mjs';
import {readEffect} from './encounter-effects.mjs';
import {aspects} from './approach-fields.mjs';

export const objectives=['inside','remote','novel','credit'];
export const lensNames=Object.keys(aspects);
const table=fn=>Object.fromEntries(objectives.map(k=>[k,Object.fromEntries(
  lensNames.map(f=>[f,fn(k,f,aspects[f])]))]));

export function aggregate(groups){
  return table((k,f)=>{
    const rows=[];
    for(const options of groups){
      const yes=[],no=[];
      for(const r of options){
        const outcome=readEffect(r,k);
        if(r[f]==null||outcome==null)continue;
        (outcome?yes:no).push(r[f]);
      }
      if(yes.length&&no.length)rows.push({yes,no});
    }
    return balanced(rows);
  });
}
export function learnApproaches(examples){
  return table((k,f,vocabulary)=>induce(examples.map(t=>t[k][f]),{depth:5,sources:2,vocabulary}));
}
export function validateApproaches(model){
  if(Object.keys(model).length!==objectives.length)throw Error('Invalid approach bank');
  table((k,f,vocabulary)=>{
    if(!model[k]||Object.keys(model[k]).length!==lensNames.length)throw Error('Missing relational field');
    checkTree(model[k][f],vocabulary);
  });
  return model;
}
const average=xs=>xs.length?xs.reduce((n,x)=>n+x,0)/xs.length:.5;
export function predictions(model,t,k){
  const scores={};
  for(const f of lensNames)scores[f]=t[f]==null?.5:predict(model[k][f],t[f],null,aspects[f]);
  const independent=[...new Set(lensNames.map(f=>scores[f]).filter(x=>x!==.5))];
  return {...scores,mean:average(independent)};
}
