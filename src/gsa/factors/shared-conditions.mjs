// Turn a constant common to two explanations into a testable condition.
// Work at the smallest changed subterm, without assigning a latent state
// or an observation to a hypothetical change of condition.
import {encoded,sameEncoding as same} from './collections.mjs';
import {ruleEdits} from './relation-neighbours.mjs';
import {derive} from './finite-relations.mjs';

const object=v=>v!=null&&typeof v==='object';
const reordered=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&!same(a,b)&&
  same(a.map(encoded).sort(),b.map(encoded).sort());
const keys=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])];

export function difference(a,b,path=[]){
  if(same(a,b))return;
  if(object(a)&&object(b)&&Array.isArray(a)===Array.isArray(b)&&
    (!Array.isArray(a)||a.length===b.length)){
    const fields=keys(a,b).filter(k=>!same(a[k],b[k]));
    if(fields.length===1){
      const k=fields[0];
      return difference(a[k],b[k],[...path,k]);
    }
  }
  return {path,old:a,value:b};
}
export function change(t,{path,value},i=0){
  if(i===path.length)return value;
  const k=path[i],r=Array.isArray(t)?t.slice():{...t};
  if(i===path.length-1&&value===undefined)delete r[k];
  else r[k]=change(t[k],{path,value},i+1);
  return r;
}
function shares(a,b,path){
  if(!path.length)return false;
  for(const k of path){
    if(!object(a)||!object(b)||Array.isArray(a)!==Array.isArray(b))return false;
    if(Array.isArray(a)&&(a.length!==b.length||reordered(a,b)))return false;
    a=a[k];b=b[k];
  }
  return same(a,b);
}
export function interventions(kind,samples,j){
  const cache=new Map();
  return law=>{
    if(cache.has(law))return cache.get(law);
    const options=new Map();
    for(const alt of ruleEdits(kind,samples,j,law)){
      const delta=difference(law,alt);
      if(!delta?.path.length||reordered(delta.old,delta.value))continue;
      if(!same(change(law,delta),alt))continue;
      const undo={path:delta.path,value:delta.old};
      if(!same(change(alt,undo),law))continue;
      options.set(encoded(delta),{alt,delta});
    }
    cache.set(law,options);
    return options;
  };
}
export function sharedContexts(a,b,generate){
  const left=generate(a),right=generate(b),choices=[];
  for(const [id,{alt,delta}]of left){
    const r=right.get(id);
    if(!r||!shares(a,b,delta.path)||same(alt,r.alt))continue;
    const independent=same(a[delta.path[0]],b[delta.path[0]]);
    choices.push({delta,independent,left:alt,right:r.alt});
  }
  return choices.sort((a,b)=>Number(b.independent)-Number(a.independent));
}
export function expose(kind,nodes,original,other,choices){
  // Compare the same situation, both before and after varying a common
  // parameter. Never accept an absent observation as a contrast.
  const result={available:choices.length,read:0,unreadable:0,attempts:0};
  if(!choices.length)return result;
  let witness;
  for(const [index,t]of nodes.entries()){
    const x=t.values;
    const before=derive(kind,x,original),rival=derive(kind,x,other);
    if(!before||!rival||!same(before,rival))continue;
    for(const c of choices){
      const left=derive(kind,x,c.left),right=derive(kind,x,c.right);
      result.attempts++;
      if(!left||!right){result.unreadable++;continue}
      result.read++;
      if(same(left,right))continue;
      const w={index,depth:t.depth,x,delta:c.delta,independent:c.independent,
        before,rival,left,right,silent:same(left,before),otherSilent:same(right,rival)};
      witness??=w;
      if(c.independent)result.independent??=w;
      else result.constituent??=w;
      if(w.silent)result.silent??=w;
      if(index===0)result.direct??=w;
      if(result.independent&&result.constituent&&result.silent)break;
    }
    if(result.independent&&result.constituent&&result.silent)break;
  }
  if(witness)result.witness=witness;
  return result;
}
