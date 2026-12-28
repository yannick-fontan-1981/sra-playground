// A contrast of categorical outputs without ordering the labels.
// Pairing takes place in the local coordinate system, so simultaneous
// changes in independent parts of the world need not be an interaction.
// Inputs are rectangular lists [a,b], [a,B], [A,b], [A,B].
import {distinct,sameEncoding as same} from './collections.mjs';
import {isolate} from './inquiry-methods.mjs';
export function factorial(arms){
  if(arms.length!==4||arms.some(v=>!Array.isArray(v)||v.length!==arms[0].length))return;
  const rows=arms.map((observed,i)=>({observed,factors:[i>>1,i&1]}));
  const controls=isolate({cases:rows});
  const byFirst=controls.filter(t=>t.factor===0&&t.changed).length;
  const bySecond=controls.filter(t=>t.factor===1&&t.changed).length;
  const dependent=[],missing=[],onlyFirst=[],onlySecond=[];
  for(let k=0;k<arms[0].length;k++){
    const [a,b,c,d]=arms.map(t=>t[k]);
    if([a,b,c,d].some(t=>t==null)){missing.push(k);continue}
    // A categorical indicator for each output is a valid measurement.
    // Its mixed difference vanishes in all channels iff the two
    // diagonals have equal multisets. Never subtract palette indices.
    if(same(a,b)&&same(c,d)){
      if(!same(a,c))onlyFirst.push(k);
    }else if(same(a,c)&&same(b,d)){
      onlySecond.push(k);
    }else dependent.push(k);
  }
  return {byFirst,bySecond,onlyFirst,onlySecond,dependent,missing};
}
// Signed effects on numeric indicators are different from categorical
// changes. A shared additive counter can vary under both interventions
// while their mixed difference is zero.
export function interaction(arms){
  if(arms.length!==4||arms.some(t=>!Number.isFinite(t)))return;
  const [both,first,second,base]=arms;
  return both-first-second+base;
}
export function population(arms){
  if(arms.some(v=>v.some(x=>x==null)))return;
  return distinct(arms.flat()).map(key=>{
    const counts=arms.map(a=>a.filter(t=>t===key).length);
    return {key,counts,contrast:interaction(counts)};
  });
}
export function recipients(arms){
  // Every input is the observed set of responding sites under one arm,
  // not an empty set substituted for an unobservable response.
  if(arms.length!==4||arms.some(t=>t==null))return;
  const sites=distinct(arms.flat());
  const result=factorial(arms.map(row=>sites.map(k=>Number(row.includes(k)))));
  return {dependent:result.dependent.map(i=>sites[i]),byChoice:result.onlyFirst.map(i=>sites[i]),
    byAction:result.onlySecond.map(i=>sites[i]),constant:sites.filter(k=>arms.every(a=>a.includes(k)))};
}
