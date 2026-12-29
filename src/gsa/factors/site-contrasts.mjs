// Replicated contrasts, one unit of support per source. A hypothesis
// may be ranked in several independent vocabularies. Their agreement
// is useful evidence, not a guarantee of statistical independence.
import {siteTerms,describeSites} from './site-descriptions.mjs';
import {balanced,induce,checkTree,predict} from './induction.mjs';
import {leaders,associateSites} from './site-hypotheses.mjs';

export const channels=Object.keys(siteTerms);
const roles=['actor','finish'];
const record=(keys,make)=>Object.fromEntries(keys.map(k=>[k,make(k)]));
export function fitRoles(groups,{depth=4,sources=3}={}){
  return record(roles,role=>record(channels,channel=>{
    const j=channels.indexOf(channel),baskets=[];
    for(const examples of groups){
      const cases=[];
      for(const example of examples){
        const pos=example[role];
        if(pos<0||example.masks.length<=1)continue;
        const yes=[example.masks[pos][j]];
        const no=example.masks.filter((_,i)=>i!==pos).map(m=>m[j]);
        cases.push({yes,no});
      }
      if(cases.length)baskets.push(balanced(cases));
    }
    return induce(baskets,{depth,sources,vocabulary:siteTerms[channel]});
  }));
}
export function checkRoles(models){
  const keys=(x,names)=>{
    if(!x||Array.isArray(x)||Object.keys(x).length!==names.length||
      !names.every(k=>Object.hasOwn(x,k)))throw Error('Unexpected site data');
  };
  keys(models,roles);
  for(const k of roles){
    keys(models[k],channels);
    for(const f of channels)checkTree(models[k][f],siteTerms[f]);
  }
  return models;
}
export function rankMasks(marks,models,selected=channels){
  if(!selected.length||selected.some(k=>!channels.includes(k)))throw Error('Unknown site channel');
  return marks.map(t=>{
    const out={item:t.item};
    for(const role of roles){
      const reasons=[],opinions=[];
      for(const k of selected){
        const proof=[];
        opinions.push(predict(models[role][k],t[k],proof,siteTerms[k]));
        reasons.push({channel:k,proof});
      }
      // Summing integer votes makes a tie independent of evaluation order.
      const value=opinions.reduce((s,x)=>s+Math.round(x*1000),0)/(1000*opinions.length);
      out[role]={value,opinions,reasons};
    }
    return out;
  });
}
export function siteRoles(m,models){
  const marks=rankMasks(describeSites(m),models);
  return {marks,actor:leaders(marks,'actor'),finish:leaders(marks,'finish'),pair:associateSites(marks)};
}
