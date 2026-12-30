// Invent questions that could make an observed change consequential.
// The immediate action and a later action may need opposite permissions.
// Compare ignoring the cause, retaining a change and losing it after use.
import {convention} from './relation-signatures.mjs';

function facts(form,values){
  const holds=new Set();
  if(form==='set'||form==='bag'){
    const counts=new Map();
    for(const value of values){
      const count=(counts.get(value)??0)+1;
      counts.set(value,count);holds.add('member/'+value+'/'+(form==='set'?1:count));
    }
  }else if(form==='partition'){
    for(let i=0;i<values.length;i++)for(let j=0;j<i;j++)
      if(values[i]===values[j])holds.add('related/'+j+'/'+i);
  }else{
    for(let i=0;i<values.length;i++)holds.add('index/'+i+'/'+values[i]);
  }
  return holds;
}
export function possibleNeeds(form,baseline,values){
  const old=facts(form,baseline),now=facts(form,values);
  const effects=[];
  for(const k of new Set([...old,...now])){
    const a=old.has(k),b=now.has(k);
    if(a===b)continue;
    const protective=a?'lose':'gain';
    // Three rival truth histories for the same precondition, which is
    // read at the next step and again one step later.
    effects.push({test:k,direction:protective,ignored:[a,a],persistent:[b,b],temporary:[b,a]});
  }
  return effects;
}
export function retainVariants(formula,study,keep){
  const form=convention(formula).output,covered=new Set(),used=new Set(),kept=[];
  const candidates=study.options.map(item=>({item,
    effects:possibleNeeds(form,study.baseline,item.values)}));
  let comparisons=0;
  while(candidates.length&&kept.length<keep){
    let best=-1,chosen=0;
    for(const [i,{item,effects}]of candidates.entries()){
      const fresh=effects.filter(t=>!covered.has(t.direction+'/'+t.test)).length;
      const value=fresh/Math.max(1,effects.length)+Number(!used.has(item.term));
      comparisons+=effects.length;
      if(value>best){chosen=i;best=value}
    }
    const [{item,effects}]=candidates.splice(chosen,1);
    for(const t of effects)covered.add(t.direction+'/'+t.test);
    used.add(item.term);
    kept.push(item);
  }
  return {kept,comparisons,distinct:covered.size};
}
