// A return to stage k is a question. Did it bring back the same field,
// the same prerequisite, the same reserve, or the same *next* observation?
// Keep a record even when a later response refutes a deterministic suffix.
import {Versions} from './versions.mjs';
import {sameEncoding as same} from './collections.mjs';
export class Reentry{
  history=new Map();
  predictions=new Versions();
  inspect({at,field,prerequisite,available,command,remaining}){
    const previous=this.history.get(at);
    const state=[field,prerequisite];
    const known=this.predictions.read([at,command],state);
    const consistent=known&&known.sightings>1&&!known.conflicts;
    const restored=previous&&{field:same(field,previous.field),
      prerequisite:same(prerequisite,previous.prerequisite),
      available:available!=null&&previous.available!=null?available===previous.available:null,
      command:same(command,previous.command),ref:previous.ref};
    return {at,field,prerequisite,available,command,remaining,restored,
      tested:known?.sightings??0,conflicts:known?.conflicts??0,
      forecast:consistent?known.value:undefined,
      // A future may depend on the reserve even at an otherwise identical origin.
      reuse:!!(consistent&&restored?.field&&restored.prerequisite&&restored.command&&restored.available===true)};
  }
  observe(q,{ref,at,field,prerequisite,available,advanced}){
    const value={at,field,prerequisite};
    if(field==null||at==null||ref==null)return;
    const prior=this.history.get(at),rollback=at<q.at;
    const x=this.predictions.observe({slot:[q.at,q.command],context:[q.field,q.prerequisite],value,ref,visible:true});
    if(advanced)this.history.set(q.at,{field:q.field,prerequisite:q.prerequisite,
      command:q.command,available:q.available,ref});
    const regained=rollback&&prior?{
      field:same(prior.field,field),prerequisite:same(prior.prerequisite,prerequisite),
      reserve:available==null||prior.available==null?null:available===prior.available,
      earlier:prior.ref}:undefined;
    const stages=Math.max(0,q.at-at),outstanding=Math.max(0,q.remaining+q.at-at);
    return {regained,revision:x.event,stage:at,rollback,advanced,
      matches:q.forecast?same(q.forecast,value):null,
      extra:rollback?1+stages:0,outstanding,
      slack:available==null?null:available-outstanding};
  }
}

// Infer an inclusion rule from contrasts between *sets of matches*.
// If both sets would name the same items, nothing has been learned
// about excluding the previous choice, even after many successes.
export class Contrasts{
  records=new Map();
  compare(items,comparisons){
    const rows=comparisons.map(({key,matching})=>({key,indices:matching.map(t=>items.indexOf(t))}));
    const admitted=rows.filter(t=>!this.records.get(t.key)?.against);
    const singles=admitted.filter(t=>t.indices.length===1&&this.records.get(t.key)?.positive);
    const answers=[...new Set(singles.flatMap(t=>t.indices))];
    const distinguishable=rows.filter(t=>t.key.endsWith('/all')&&rows.some(q=>
      q.key===t.key.replace('/all','/spared')&&!same(q.indices,t.indices))).map(t=>t.key.split('/')[0]);
    const winner=answers.length===1&&admitted.every(t=>t.indices.includes(answers[0]))?answers[0]:undefined;
    return {rows,distinguishable,winner,viable:admitted.map(t=>t.key)};
  }
  observe(q,index,accepted,ref,{exclusive=false}={}){
    if(index<0||typeof accepted!=='boolean')return;
    const corrected=[];
    for(const t of q.rows){
      const predicts=t.indices.includes(index);
      const negative=accepted?!predicts||exclusive&&t.indices.length!==1:predicts&&t.indices.length===1;
      const positive=accepted&&predicts&&t.indices.length===1;
      if(!positive&&!negative)continue;
      const b=this.records.get(t.key)??{positive:0,against:0};
      if(b.ref===ref)continue;
      b.ref=ref;
      if(negative){b.against++;corrected.push(t.key)}
      else b.positive++;
      this.records.set(t.key,b);
    }
    return corrected;
  }
}
