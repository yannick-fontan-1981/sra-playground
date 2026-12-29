// Trust among related predictors follows observations made by the
// controller, never outcomes of actions it did not try. A terminal test
// has no measured motion, a non-terminal step has no positive credit.
import {Receptions,outcome,readouts} from './receptions.mjs';

const names=['site','local','mean','combined','learned'];
export function recombine(hypotheses,scores){
  const leaders=names.filter(k=>scores[k]===Math.min(...names.map(i=>scores[i])));
  if(leaders.length===names.length)return hypotheses.mean;
  const values=new Set(leaders.map(k=>hypotheses[k]));
  return [...values].reduce((s,x)=>s+x,0)/values.size;
}

export class Reliability{
  constructor(prior){
    this.model=new Receptions(prior);this.reset();
  }
  reset(){
    this.model.reset();
    this.scores=Object.fromEntries(readouts.map(k=>[k,Object.fromEntries(names.map(t=>[t,0]))]));
  }
  read(q,field){
    const t=this.model.forecast(q,field),stable=t.mean;
    const supported=recombine(t,this.scores[field]);
    const selective=t.answer?.by==='joint'?t.combined:stable;
    const differential=t.answer?.by==='child'?t.combined:stable;
    const preserved=t.answer?.by==='parent'?stable:t.combined;
    return {...t,supported,selective,differential,preserved};
  }
  observe(q){
    for(const field of readouts){
      const y=outcome(q,field);if(y==null)continue;
      const p=this.read(q,field),scores=this.scores[field];
      for(const name of names)scores[name]+=Math.round(1000000*(Number(y)-p[name])**2);
    }
    this.model.observe(q);
  }
}
