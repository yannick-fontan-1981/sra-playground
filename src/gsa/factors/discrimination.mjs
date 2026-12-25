// Only predicates whose value may differ between two commands of the
// same kind. Never teach the action that produced the preferred effect.
import {terms,checkRules} from './conditions.mjs';

export const distinctions=['command','operands','contact','commandAndValue','sameOperandAndValue','samePlace'];
const positions=distinctions.map(k=>terms.indexOf(k));
export function compress(v){
  const sample=positions.map(i=>Math.round(v[i]*32767));
  return sample.some(t=>t)?sample:null;
}
export function checkComparisons(rules){
  checkRules(rules);
  if(rules.some(r=>!distinctions.includes(r.term)))throw Error('Fields common to every proposal');
  return rules;
}
export function conditioned(rules,values,proof){
  let sum=0;
  for(const {term,weight}of rules){
    const n=values?.[distinctions.indexOf(term)]??0;
    if(!n)continue;
    sum+=weight/4*n/32767;
    if(proof)proof.push({term,weight,n});
  }
  return 1/(1+Math.exp(-sum));
}
// Relative evidence is worth less near an already certain prediction.
// A prior of zero or one stays there, and no evidence is neutral.
export function revise(p,relative){
  return p+2*(relative-.5)*p*(1-p);
}
