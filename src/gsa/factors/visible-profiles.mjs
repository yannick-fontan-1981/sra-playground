// Match a carried quantity to what was actually measurable in three
// comparable situations. Different numerical units are a separate arm.
import {addVote,updateChoice} from './forecast-votes.mjs';
import {observe} from './variations/collection.mjs';
import {quantities} from './variations/analogy.mjs';

export const comparisons=['direct','counts','joint','relative','relativeJoint'];
export const features=['total','support','changed','correct','gained','lost','fresh','newRight','newGained','newLost'];
export const profileCounts=()=>Object.fromEntries(comparisons.flatMap(k=>features.map(f=>[k+f,0])));
const positions=[0,1,2,3];
const companions=new WeakMap();

export function samePattern(a,b){
  if(a.length!==3||b.length!==3||![...a,...b].every(Number.isSafeInteger))return false;
  const x=a[1]-a[0],y=a[2]-a[0],u=b[1]-b[0],v=b[2]-b[0];
  return (x*u>0||y*v>0)&&x*v===y*u;
}
const blindFields=(source,cell)=>{
  if(!companions.has(source))companions.set(source,new Map());
  const cache=companions.get(source);
  if(!cache.has(cell)){
    const visible=positions.filter(n=>n!==cell);
    const inputs=visible.map(j=>observe(source.axis,source.index,j,{size:source.size}));
    const main=visible.map(j=>source.series[j]);
    cache.set(cell,quantities(inputs).filter(t=>!t.nominal&&t.field!==source.field&&!samePattern(main,t.series)).map(t=>t.series));
  }
  return cache.get(cell);
};
export function supportsTogether(required,seen){
  // One channel cannot satisfy two independent requirements. A constant
  // or a mere rescaling of the main channel supplies no additional test.
  if(!required.length||seen.length<required.length)return false;
  const used=new Set();
  const pair=i=>{
    if(i===required.length)return true;
    for(let j=0;j<seen.length;j++){
      if(used.has(j)||!samePattern(required[i],seen[j]))continue;
      used.add(j);if(pair(i+1))return true;used.delete(j);
    }
    return false;
  };
  return pair(0);
}

export function proposeProfiles(answers,match,controls,additional=blindFields){
  const {cell,values,projections}=match;
  const visible=positions.filter(i=>i!==cell);
  const main=visible.map(i=>values[i]);
  const seen=controls.length===3&&controls.every(Boolean)?Object.keys(controls[0])
    .map(k=>controls.map(t=>t[k])).filter(seq=>seq.every(Number.isSafeInteger)&&!samePattern(seq,main)):[];
  const pools=Object.fromEntries(comparisons.map(k=>[k,new Map()]));
  for(const answer of answers)for(const group of answer.groups){
    if(!group.key.startsWith('q'))continue;
    for(const source of group.sources){
      const observed=visible.map(i=>source.series[i]);
      const direct=observed.every((v,i)=>v===main[i]);
      const amount=source.field==='reading'||source.field==='extent';
      if(direct)addVote(pools.direct,source.axis,answer.value);
      if(!amount)continue;
      if(direct)addVote(pools.counts,source.axis,answer.value);
      addVote(pools.relative,source.axis,answer.value);
      if(!seen.length||!supportsTogether(additional(source,cell),seen))continue;
      if(direct)addVote(pools.joint,source.axis,answer.value);
      addVote(pools.relativeJoint,source.axis,answer.value);
    }
  }
  const original=projections[0].value;
  const prior=()=>new Map(projections.map(t=>[t.value,Number(t.value===original)]));
  const exact=prior(),normalized=prior();
  const predictions=Object.fromEntries(comparisons.map(k=>[k,updateChoice(k.startsWith('relative')?normalized:exact,pools[k])]));
  return {main,original,predictions};
}
export function assessProfiles(counts,prepared,actual){
  if(!prepared||!Number.isSafeInteger(actual))return;
  const fresh=!prepared.main.includes(actual),right=actual===prepared.original;
  for(const [k,{chosen,supporting}]of Object.entries(prepared.predictions)){
    const hit=chosen===actual;
    const values=[1,supporting>0,chosen!==prepared.original,hit,!right&&hit,right&&!hit,
      fresh,fresh&&hit,fresh&&!right&&hit,fresh&&right&&!hit];
    features.forEach((field,j)=>{if(values[j])counts[k+field]++});
  }
}
export const describeProfiles=c=>comparisons.map(k=>({kind:k,...Object.fromEntries(features.map(f=>[f,c[k+f]]))}));
