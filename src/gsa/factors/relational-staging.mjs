// A difference downstream can make an upstream effect worth seeking.
// Validate every typed transfer by actual output, keeping the producing
// law fixed. Unknown results are never coded as an empty observation.
import {encoded,sameEncoding as same} from './collections.mjs';
import {convention} from './relation-signatures.mjs';
import {derive} from './finite-relations.mjs';
import {distinguish} from './contrast-experiments.mjs';

export function materialize(contract,anchors){
  const {formula,from,to}=contract;
  const {input,output}=convention(formula);
  const effects=new Map(),siblings=new Map();
  let evaluations=0,missing=0;
  for(const [j,t]of anchors.entries()){
    for(const [k,law]of t.rules.entries()){
      const table=new Map();
      for(const [i,v]of t.values.entries()){
        const y=derive(formula,v,law);evaluations++;
        if(!y){missing++;continue}
        const id=encoded(y);
        if(!table.has(id))table.set(id,{j,k,i,values:y});
        if(!effects.has(id))effects.set(id,table.get(id));
      }
      if(table.size<2)continue;
      for(const [before,w]of table){
        if(!siblings.has(before))siblings.set(before,new Map());
        const adjacent=siblings.get(before);
        for(const [after,z]of table)if(after!==before&&!adjacent.has(after))
          adjacent.set(after,{...z,initial:w.i});
      }
    }
  }
  return {input,output,from,to,effects,siblings,evaluations,missing};
}
export function domainOf(input,values){
  const allowed=new Set(values.flat());
  const width=values[0].length;
  return v=>Array.isArray(v)&&v.every(Number.isSafeInteger)&&
    (input==='quantity'?v.length===width:
      (input!=='tuple'||v.length===width)&&v.every(x=>allowed.has(x)));
}
export function join(producers,target,values){
  const permits=domainOf(target.input,values);
  const origin=encoded(values[0]),loose=new Map(),anchored=new Map();
  let roles=0,formats=0,mapped=0,contrasts=0;
  for(const [index,p]of producers.entries()){
    if(p===target||p.to!==target.from)continue;
    roles++;
    if(p.output!==target.input)continue;
    formats++;
    const paired=p.siblings.get(origin);
    let any=false,bridge=false;
    for(const [key,w]of p.effects){
      if(key===origin||!permits(w.values))continue;
      any=true;
      if(!loose.has(key))loose.set(key,{index,...w});
      if(paired?.has(key)){
        bridge=true;
        if(!anchored.has(key))anchored.set(key,{index,...paired.get(key)});
      }
    }
    if(any)mapped++;
    if(bridge)contrasts++;
  }
  return {loose:[...loose.values()],anchored:[...anchored.values()],roles,formats,mapped,contrasts};
}
export function investigations(formula,laws,offers,cost=1){
  if(laws.length!==2)throw Error('Two hypotheses required');
  const proposals=[];
  for(const [i,{values}]of offers.entries()){
    const [before,after]=laws.map(h=>derive(formula,values,h));
    if(before==null||after==null||same(before,after))continue;
    proposals.push({i,before,after,cost});
  }
  return proposals;
}
export function chooseInvestigation(proposals,method,budget=Infinity){
  const selected=distinguish(method,proposals,{left:budget});
  if(!selected)return;
  if(!proposals.includes(selected)||selected.cost>budget||same(selected.before,selected.after))
    throw Error('No qualified experiment');
  return selected;
}
