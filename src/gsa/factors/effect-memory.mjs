// One record per distinguishable symbolic context in a game. When two
// outcomes disagree, withhold the affected label until the representation
// itself is refined. Unrelated fields remain available for learning.
import {fields} from './encounters.mjs';
import {readEffect,effects} from './encounter-effects.mjs';
import {predict} from './induction.mjs';
import {revise,guardCounts} from './guard-revision.mjs';
const context=({site,local,context})=>({site,local,context});
export class EffectMemory{
  constructor(prior,limit=20){
    if(!Number.isInteger(limit)||limit<1||limit>29)throw Error('Invalid history length');
    this.prior=prior;this.limit=limit;this.records=new Map();
    this.counts=Object.fromEntries(effects.map(k=>[k,guardCounts()]));
    this.contradictions=0;
  }
  observe(q){
    const record=context(q),key=JSON.stringify(record);
    const seen=this.records.get(key);
    const row=seen??{...record,outcomes:{}};
    for(const k of effects){
      const outcome=readEffect(q,k);
      if(typeof outcome!=='boolean')continue;
      const last=row.outcomes[k];
      if(last===undefined)row.outcomes[k]=outcome;
      else if(last!==null&&last!==outcome){row.outcomes[k]=null;this.contradictions++}
    }
    this.records.delete(key);this.records.set(key,row);
    if(this.records.size>this.limit)this.records.delete(this.records.keys().next().value);
  }
  study(cases,k,compose=true){
    const queries=cases.map(context);
    const parents={};
    for(const [f,v]of Object.entries(fields))
      parents[f]=r=>r[f]==null?.5:predict(this.prior[k][f],r[f],null,v);
    return revise({history:[...this.records.values()],queries,parents,fields,compose,
      counts:this.counts[k],read:r=>r.outcomes[k]});
  }
}
