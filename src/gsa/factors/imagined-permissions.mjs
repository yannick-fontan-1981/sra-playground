// Turn differences in a possible effect into hypothetical requirements.
// Every requirement can change the action allowed at the next step.
import {derive} from './finite-relations.mjs';
import {convention} from './relation-signatures.mjs';
import {possibleNeeds} from './next-requirements.mjs';
import {distinguish} from './contrast-experiments.mjs';
import {encoded,sameEncoding} from './collections.mjs';

export function alternatives(formula,{values,rules,initial},{complete=false}={}){
  const rows=rules.map(r=>values.map(x=>derive(formula,x,r)))
    .filter(r=>sameEncoding(r[0],initial)&&(!complete||r.every(x=>x!=null)));
  const inputs=values.flatMap((_,j)=>j&&rows.every(r=>r[j]!=null)?[j]:[]);
  const unique=new Map();
  for(const r of rows){
    const series=inputs.map(j=>r[j]);
    if(!unique.has(encoded(series)))unique.set(encoded(series),series);
  }
  return {initial,inputs,rows:[...unique.values()],laws:rows.length,excluded:values.length-1-inputs.length};
}
export function inquiries(method,rows){
  const votes=rows[0].map(()=>0);
  let abstain=0;
  for(let i=0;i<rows.length;i++)for(let u=0;u<i;u++){
    const offers=rows[i].map((before,j)=>({before,after:rows[u][j],j,cost:1}));
    const choice=distinguish(method,offers,{left:3});
    if(!choice)abstain++;
    else{
      if(sameEncoding(choice.before,choice.after))throw Error('No difference');
      votes[choice.j]++;
    }
  }
  return {votes,abstain};
}
export function permissions(formula,initial,row){
  const form=convention(formula).output,mask=new Map();
  if(row.length>29)throw Error('Oversized action set');
  for(const [j,answer]of row.entries())for(const p of possibleNeeds(form,initial,answer)){
    const k=p.direction+'/'+p.test;
    mask.set(k,(mask.get(k)??0)|(1<<(j+1)));
  }
  return mask;
}
export function allowed(m,{left,right,mode}){
  const a=m.get(left)??0,b=m.get(right)??0;
  const selected=mode==='single'?a:mode==='both'?a&b:a|b;
  return selected||1;
}
export function imagine(rows,arity=2){
  const keys=[...new Set(rows.flatMap(t=>[...t.keys()]))].sort(),unique=new Map();
  function remember(intent){
    const masks=rows.map(m=>allowed(m,intent));
    if(masks.every(t=>t===1))return;
    const k=masks.join(',');
    if(!unique.has(k))unique.set(k,{intent,masks,count:0});
    unique.get(k).count++;
  }
  for(const left of keys)remember({left,mode:'single'});
  if(arity>1)for(const [i,left]of keys.entries())for(const right of keys.slice(i+1)){
    remember({left,right,mode:'both'});remember({left,right,mode:'either'});
  }
  return [...unique.values()];
}
