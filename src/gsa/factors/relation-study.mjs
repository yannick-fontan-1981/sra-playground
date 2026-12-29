// Local amendments to an inherited condition. Evidence about one
// dependency must not silently change a second, independent linkage.
import {prospective,validationCounts} from './condition-validation.mjs';
import {couple} from './condition-pairs.mjs';
import {encoded} from './collections.mjs';
import {conditionFamily,responseAt} from './condition-branches.mjs';
import {prediction,preference} from './condition-preference.mjs';
import {followCondition} from './condition-readings.mjs';

export const relationCounts=()=>({frames:0,seen:0,missing:0,clash:0,changes:0,contexts:0,
  parents:0,candidates:0,refuted:0,disputes:0,unresolved:0,offered:0,accurate:0,missed:0,
  falseAlarm:0,repaired:0,broken:0,revised:0,withdrawn:0,timed:0,reused:0,credited:0});

const active=b=>b?.event==='state'&&b.delay===0&&
  (typeof b.subject==='string'||b.subject?.roles?.length===2);
export const pairCounts=()=>({eligible:0,extended:0,variants:0,truncated:0,predicted:0,revised:0,reused:0});
export function localPatch(binding,who){
  const {subject,op}=binding;
  if(typeof subject==='string'){
    const participants=who[subject];
    return {op,...participants&&{participants}};
  }
  const groups=subject.roles.map(k=>who[k]);
  if(groups.every(v=>v?.length))return {op,pair:{subject,groups}};
}
export class RelationStudy{
  constructor(counts=relationCounts(),paired=false,verify=false){
    this.counts=counts;
    if(paired)this.pairs=pairCounts();
    if(verify)this.validations=validationCounts();
    this.boundary();
  }
  scopeFor(record,op){
    const who=Object.keys(record.who);
    const base=conditionFamily(record.k,{op,subjects:who});
    if(!this.pairs||!record.who.active||!record.who.material)return base;
    this.pairs.eligible++;
    const scope=couple(base,['active','material']);
    if(scope.truncated){this.pairs.truncated++;return base}
    this.pairs.extended++;
    this.pairs.variants+=scope.children.length-base.children.length;
    return scope;
  }
  boundary(){this.memo=new Map();this.local=new Map()}
  learn(g,before,reading){
    const t=this.counts;
    t.frames++;
    for(const c of g.conditions){
      if(!c.plates.length||c.plates.length>128||!c.linked.length)continue;
      const old=this.memo.get(c),step=followCondition(g,c,before,reading,old?.record);
      const {record,row,fresh,clash}=step;
      let item=old;
      if(record!==old?.record){
        t.parents++;
        const scope=this.scopeFor(record,g.relation.op);
        t.candidates+=scope.children.length;
        item={record,scope,preferred:[scope.children[0]],accepted:scope.children.length};
        this.memo.set(c,item);
        if(this.local.delete(c))t.withdrawn++;
      }
      if(row.changed==null){t.missing++;t.clash+=+clash;continue}
      t.seen++;t.changes+=+row.changed;
      // 'preferred' is from the preceding frame. The new observation
      // reaches the learner only after the prediction has been scored.
      if(!fresh)continue;
      t.contexts++;
      const call=prediction(item.scope,item.preferred,row.history);
      const original=responseAt(item.scope.children[0],record.k,row.history);
      if(this.validations)prospective(item,row,call,original,this.validations);
      if(call!=null){
        t.offered++;
        if(this.pairs&&item.preferred.some(h=>typeof h.bindings.subject==='object'))this.pairs.predicted++;
        t.accurate+=+(call===row.changed);
        t.missed+=+(!call&&row.changed);t.falseAlarm+=+(call&&!row.changed);
        t.repaired+=+(original!=null&&call!==original&&call===row.changed);
        t.broken+=+(original!=null&&call!==original&&call!==row.changed);
      }
      const {review,preferred,binding}=preference(item.scope,record.rows);
      item.preferred=preferred;
      t.refuted+=item.accepted-review.accepted.length;
      item.accepted=review.accepted.length;
      if(preferred.length>1)t.disputes++;
      if(!preferred.length)t.unresolved++;
      if(preferred.length&&preferred.every(a=>!active(a.bindings)))t.timed++;
      item.binding=binding;
      item.hasEvidence=record.rows.some(r=>r.changed);
      item.affected=review.rejected.some(t=>t.child===item.scope.children[0]);
    }
  }
  apply(g,parent){
    const conditions=g.conditions.map((c,i)=>{
      const item=this.memo.get(c),base=parent.conditions?.[i];
      if(!item||item.record.key!==c.plates.join(',')){
        if(this.local.delete(c))this.counts.withdrawn++;
        return base;
      }
      const {binding,affected,hasEvidence,record}=item;
      // A timed event requires an explicit temporal state. Do not
      // coerce it to a contemporaneous predicate for the planner.
      if(!hasEvidence||!active(binding)||(!affected&&binding.op===parent.op&&!base)){
        if(this.local.delete(c))this.counts.withdrawn++;
        return base;
      }
      const patch=localPatch(binding,record.who);
      if(!patch)return base;
      const key=encoded(patch);
      if(this.pairs&&patch.pair)this.pairs[key===this.local.get(c)?'reused':'revised']++;
      if(key===this.local.get(c))this.counts.reused++;
      else{this.local.set(c,key);this.counts.revised++}
      return patch;
    });
    return conditions.some(Boolean)?{...parent,conditions}:parent;
  }
  credit(){if(this.local.size)this.counts.credited++}
}
export function differentConditions(a,b){
  return a.op!==b.op||encoded(a.conditions)!==encoded(b.conditions);
}
