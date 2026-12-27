// Before any endpoint has been observed, a repeated visual boundary
// can suggest a useful experiment. This model ranks choices only. No
// hypothesised cut is installed in the observer or in its equations.
import {partitionMark} from './emergent-units.mjs';
import {gcd} from './scene.mjs';
import {EffectBasis} from './effect-basis.mjs';
import {expression} from './glyph-effects.mjs';

function bands(mark,axis){
  const origin=axis?mark.u:mark.l;
  const extent=(axis?mark.b:mark.r)-origin+1;
  const columns=Array(extent).fill(null);
  for(const p of mark.points){
    const i=p[axis]-origin;
    if(columns[i]!==null&&columns[i]!==p[2])return;
    columns[i]=p[2];
  }
  if(columns.includes(null))return;
  const lengths=[];
  for(const [j,x]of columns.entries()){
    if(!j||x!==columns[j-1])lengths.push(1);
    else lengths[lengths.length-1]++;
  }
  return lengths;
}

// The maximum number of independent constraints a set of simultaneous
// updates could yield. Rank depends on coefficients, never on the result.
// A homogeneous right hand side here is only used on a disposable basis.
export function independence(group){
  const addresses=new Set(group.flatMap(t=>t.roles));
  const equations=[],basis=new EffectBasis();
  let rank=0;
  for(const address of addresses){
    const names=expression(group,address).relation;
    const independent=basis.observe(names,0,address)==='independent';
    if(independent)rank++;
    equations.push({address,names,independent});
  }
  return {rank,equations};
}
function split(groups,axis){
  const runs=groups.flat().map(t=>bands(t,axis));
  if(runs.some(t=>!t?.length)||runs.filter(t=>t.length>1).length<2)return;
  const pitch=runs.flat().reduce(gcd);
  const rule={pitch,axis},options=[],joint=new Map();
  for(const [i,group]of groups.entries()){
    const parts=group.flatMap(t=>partitionMark(t,rule)??[t]);
    if(parts.length===group.length)return;
    for(const t of parts)if(t.origin){
      if(!joint.has(t.form))joint.set(t.form,new Set());
      joint.get(t.form).add(i);
    }
    options.push({i,parts:parts.map(({form,roles})=>({form,roles})),...independence(parts)});
  }
  const shared=[...joint].filter(([,seen])=>seen.size>1).map(([form])=>form);
  if(!shared.length||new Set(options.map(t=>t.rank)).size<2)return;
  return {...rule,runs,shared,options};
}
export function opportunities(groups){
  if(groups.length<2||groups.some(t=>!t.length))return;
  const readings=[0,1].map(axis=>split(groups,axis)).filter(Boolean);
  if(!readings.length)return;
  const ranks=readings[0].options.map(t=>t.rank);
  if(readings.some(r=>r.options.some((o,i)=>o.rank!==ranks[i])))return;
  return {ranks,readings};
}
