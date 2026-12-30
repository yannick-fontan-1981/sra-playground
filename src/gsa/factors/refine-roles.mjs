// Conservative refinement. Richer attributes may only distinguish
// candidates with the identical earlier description. The original
// ordering of distinct descriptions remains intact.
import {factors,linear} from './recipient-model.mjs';
import {extend} from './recipient-relations.mjs';

export function equivalences(records){
  const groups=new Map();
  for(const [i,q]of records.entries()){
    const row=factors(q,'observed'),key=row.join(',');
    if(!groups.has(key))groups.set(key,{row,indices:[]});
    groups.get(key).indices.push(i);
  }
  return [...groups.values()];
}
const tolerance=1e-9;
export function ordering(groups,base){
  const scores=groups.map(g=>linear(base,g.row));
  return groups.map((g,i)=>{
    let ahead=0,tied=0;
    for(const [j,r]of groups.entries()){
      if(scores[j]>scores[i]+tolerance)ahead+=r.indices.length;
      else if(Math.abs(scores[j]-scores[i])<=tolerance)tied+=r.indices.length;
    }
    return {ahead,tied};
  });
}
export function splitOrder(group,rank,reading){
  const {indices}=group;
  if(indices.length<2||indices.length!==rank.tied)return indices.map(()=>rank);
  const scores=indices.map(reading);
  if(!scores.every(Number.isFinite))throw Error('Invalid alternative');
  return scores.map(x=>{
    let ahead=rank.ahead,tied=0;
    for(const y of scores){
      if(y>x+tolerance)ahead++;
      if(Math.abs(y-x)<=tolerance)tied++;
    }
    return {ahead,tied};
  });
}
export function refine(records,relations,groups,ranks,weights,sign=1){
  const result=[];
  for(const [j,g]of groups.entries()){
    const fine=splitOrder(g,ranks[j],i=>sign*linear(weights,extend(records[i],relations[i],'only')));
    g.indices.forEach((k,i)=>result[k]=fine[i]);
  }
  return result;
}
