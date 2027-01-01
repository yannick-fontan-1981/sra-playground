// The largest possible effect is only a working assumption. Reopen
// projections supported by current measurements after a failed plan.
// Preserve every fixed consequence. An absent site is not a hypothesis.
import {attainable} from './attainable.mjs';

function bind(scopes,i,role){
  if(scopes.length===1)return scopes[0];
  const candidates=scopes.filter(s=>role==='source'?s.length===1&&s[0]===i:!s.includes(i));
  if(candidates.length===1)return candidates[0];
}

export function restrictions(x,initial,cost,options={}){
  const roles=['source','other'].filter(t=>t==='source'?!options.noSource:!options.noOther);
  const {footprints}=x;
  const size=footprints.reduce((n,row)=>n+row.reduce((k,t)=>k+t.length+1,0),0);
  const opened=attainable(roles,{cost,reserve:5,grade:()=>0,charge:()=>size+2*footprints.length,
    realize:role=>{
      const masks=footprints.map((row,i)=>bind(row,i,role));
      if(masks.includes(undefined)||masks.every((t,i)=>t===initial[i]))return;
      return masks;
    }});
  return opened;
}

// A successful forecast by a sensor does not mean that the selected
// project forecast it, or conversely. Keep both readings for attribution.
// Only a claim attached before the actual command can govern resumption.
export function comparePremise(claim,observations,cost){
  const o=observations.find(t=>t.relation===claim.relation);
  if(!o||o.status==='unmeasured')return 'unmeasured';
  const payment=Object.entries(claim.exact).reduce((n,[k,v])=>
    n+1+(Array.isArray(v)?v.length+(o[k]?.length??0):0),0)+
    Object.keys(claim.contains).reduce((n,k)=>n+1+(o[k]?.length??0),0);
  if(!cost.assess(0,payment))return 'unmeasured';
  for(const [k,v]of Object.entries(claim.exact)){
    if(o[k]===undefined)return 'unmeasured';
    const equal=Array.isArray(v)?Array.isArray(o[k])&&o[k].length===v.length&&
      v.every((t,i)=>t===o[k][i]):v===o[k];
    if(!equal)return 'contradicted';
  }
  for(const [k,v]of Object.entries(claim.contains)){
    if(!o[k])return o.stop==='unexplained-change'?'contradicted':'unmeasured';
    if(!o[k].includes(v))return 'contradicted';
  }
  return 'confirmed';
}
