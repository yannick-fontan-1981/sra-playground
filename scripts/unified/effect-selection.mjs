// Post-selection experiment. No game identity, outcome, goal or
// generator reaches a selector. Inputs are forecasts already sealed in B.
import {createReliability} from '../../src/gsa/knowledge/atlas/effect-reliability.mjs';

export const conditions=Object.freeze({
  historical:'old',current:'current',fallback:'fallback',reverse:'reverse',
  full:{},direct:{direct:true},pool:{pooled:true},always:{obligate:true},
  first:{nominees:true},noRivals:{selectedOnly:true},noTest:{gini:true},alone:{isolated:true}
});
export function predictions(command,historical,proposed){
  const claims=[];
  for(const [origin,pre]of [['fragment',historical],['object',proposed]]){
    for(const [index,p]of pre.predictions.entries()){
      const {hypothesis,source}=p;
      claims.push({index,origin,hypothesis,source,preferred:index===pre.selected});
    }
  }
  return structuredClone({command,claims});
}
export function use(condition){
  const o=conditions[condition];
  if(!o)throw Error('Unknown test');
  if(typeof o!=='string')return createReliability(o);
  return {boundary(){},observe(){},predict(input){
    const pick=origin=>input.claims.findIndex(c=>c.preferred&&c.origin===origin);
    const prior=pick('fragment'),recent=pick('object');
    const selected=o==='old'?prior:o==='current'?recent:o==='fallback'?(prior<0?recent:prior):
      recent<0?prior:recent;
    return {selected,reason:o,branches:0};
  }};
}
