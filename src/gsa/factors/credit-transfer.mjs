// A validated relationship may survive a new scene. The evidence packet
// contains no coordinates, colours, board dimensions, scene or actor names.
import {supportedRelations} from './variations/recursion.mjs';
import {receivedPrediction} from './variations/substitution.mjs';
import {unseenCredit} from './credit-association.mjs';

export const retentionCounts=()=>({stored:0,overlap:0,considered:0,contradicted:0,predicted:0,absent:0,avoided:0,borrowed:0,selected:0,used:0,location:0,amount:0,joint:0,disproved:0,unknown:0,disjoint:0,partial:0,locked:0,opposite:0});
export function analogueShape(a,b){
  const marked=t=>Number(!!t?.core?.vector);
  return [['display','membership'],['pair','same appearance'],['inputs',marked(a)+marked(b)]];
}
export class Relations{
  constructor(counts=retentionCounts()){
    this.counts=counts;
    this.store=[];
  }
  acquire(scene,relations,offset){
    if(!Array.isArray(relations)||!relations.length||typeof offset!=='boolean')return;
    if(this.store.some(t=>t.scene===scene&&t.offset===offset&&
      supportedRelations(t.relations,relations).length===t.relations.length))return;
    this.store.push({scene,relations,offset,active:true});
    this.counts.stored++;
  }
  predict(target,relations){
    const stats=this.counts;
    stats.considered++;
    const pool=[];
    for(const row of this.store){
      if(row.scene===target){stats.overlap++;continue}
      if(!row.active||!relations.length||row.relations.length!==relations.length||
         supportedRelations(row.relations,relations).length!==relations.length)continue;
      pool.push([row.relations,row.offset]);
    }
    if(!pool.length){stats.absent++;return}
    const wanted=receivedPrediction(pool,relations);
    if(wanted==null){stats.contradicted++;return}
    stats.predicted++;
    return wanted;
  }
  invalidate(relations){
    for(const row of this.store){
      if(row.relations.length===relations.length&&supportedRelations(row.relations,relations).length===relations.length)
        row.active=false;
    }
    this.counts.disproved++;
  }
}

export class TransferredCredit{
  constructor(memory,stats,{oneSided=false}={}){
    this.from=memory;this.stats=stats;
    this.episode=Symbol();
    this.oneSided=oneSided;
    this.withdrawn=[];
    this.ready=new Map();
  }
  estimate(a,b,local,ids){
    const signature=analogueShape(a,b);
    const known=[false,true].map(bit=>local(bit));
    if(known.some(q=>q?.rejected))return;
    const present=[false,true].filter(bit=>unseenCredit(local(bit),ids));
    if(present.length===1)return {offset:present[0],borrowed:false};
    if(known.some(Boolean)||!this.from||this.withdrawn.some(t=>
        supportedRelations(t,signature).length===t.length))return;
    const encoded=JSON.stringify(signature);
    if(!this.ready.has(encoded))this.ready.set(encoded,this.from.predict(this.episode,signature));
    const offset=this.ready.get(encoded);
    if(offset!=null)return {offset,borrowed:true};
  }
  confirm(a,b,shifted,proof){
    if(proof?.borrowed){
      this.stats.amount++;
      this.stats.joint++;
    }
    // Retain evidence only after a prospective test on other members.
    this.from?.acquire(this.episode,analogueShape(a,b),shifted);
  }
  reject(proof){
    if(!proof?.borrowed)return;
    const form=proof.conditions;
    this.from?.invalidate(form);
    this.withdrawn.push(form);
    this.ready.clear();
  }
}
