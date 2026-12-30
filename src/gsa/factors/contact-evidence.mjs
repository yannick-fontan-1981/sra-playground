// Competitive tests of relative transformations. A tie carries forward
// all compatible explanations. Only a separated prediction counts.
import {transition,identify} from './processes.mjs';
import {move} from './scene.mjs';

const forward={translation:true,from:[1,0],to:[2,0]};
const exchange={permute:true,from:[1,0],to:[0,0]};
export const contacts={
  passive:{},push:{...forward,chain:false},chain:forward,
  pull:{translation:true,from:[-1,0],to:[0,0]},
  near:{...exchange,range:1},ray:exchange
};
const names=Object.keys(contacts);

export function anticipate(g,s,d){
  if(!move(d))return;
  const forecasts={},rules=[];
  for(const [k,t] of Object.entries(contacts)){
    rules[s.turn]=t;
    forecasts[k]=identify(transition(g,s,d,rules)??s);
  }
  return forecasts;
}
export class Comparisons{
  constructor(){this.loss=new Map();this.samples=new Map()}
  best(role){
    const record=this.loss.get(role);
    if(!record)return names;
    const m=Math.min(...record);
    return names.filter((_,j)=>record[j]===m);
  }
  record(role,matches){
    const hits=names.map(k=>matches.includes(k));
    if(!hits.some(Boolean)||hits.every(Boolean))return;
    const series=this.loss.get(role)??names.map(()=>0);
    for(let j=0;j<series.length;j++)if(!hits[j])series[j]++;
    this.loss.set(role,series);
  }
  // Demand two distinct situations that distinguish the winning model
  // from passive motion before repairing an earlier interpretation.
  revision(role,known){
    const best=this.best(role);
    if(best.length!==1||best[0]==='passive'||known?.area)return;
    const [name]=best;
    const seen=this.samples.get(role)?.get(name);
    if(!seen||seen.size<2)return;
    const next=contacts[name];
    if(known&&!!known.permute===!!next.permute&&
      known.from[0]===next.from[0]&&known.to[0]===next.to[0]&&
      (known.chain!==false)===(next.chain!==false)&&known.range===next.range)return;
    return {...next,axial:true};
  }
  check(role,anticipated,state,origin){
    const actual=identify(state);
    const matches=names.filter(k=>anticipated[k]===actual);
    const before=this.best(role);
    if(!matches.includes('passive')&&origin!=null&&matches.length){
      if(!this.samples.has(role))this.samples.set(role,new Map());
      const witnesses=this.samples.get(role);
      for(const k of matches){
        if(!witnesses.has(k))witnesses.set(k,new Set());
        witnesses.get(k).add(origin);
      }
    }
    this.record(role,matches);
    const after=this.best(role);
    if(before.join()===after.join())return;
    return {before,matches,after};
  }
}

// A single call to transition reads the current actor's rule. The other
// actors are already present in s, so no product of rule sets is needed.
export function* contactAlternatives(g,s,d,laws){
  if(!move(d))return;
  const role=g.tones[s.turn];
  for(const k of laws.best(role))yield {key:s.turn+'/'+k,predict(){
    const rules=[];
    rules[s.turn]=contacts[k];
    return transition(g,s,d,rules);
  }};
}
