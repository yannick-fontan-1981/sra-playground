// The historical branch is retained for diagnostics. Alternative
// context subsets are scored together and see only one outcome for
// all descriptions of the chosen action, after the environment step.
import {ContextLenses,lensPrior} from './context-lenses.mjs';

export const lensFields='decisions assessed contextual singleton ensemble incomplete disagreement ambiguous nonprefix reused revised ignored proposed selected correct contrary missing carried achieved blocked interrupted';
export const lensCounts=()=>Object.fromEntries(lensFields.split(' ').map(k=>[k,0]));
export class ProjectedContext{
  constructor(lessons,counts,policy){
    this.ledger=new ContextLenses(lensPrior(lessons),policy);
    this.counts=counts;
  }
  expect(path,channel){
    return this.ledger.expect(path,channel);
  }
  note(leader,displaced){
    const stats=this.counts;
    stats.decisions++;
    if(displaced)stats.selected++;
    for(const {claim,r}of leader.leaders){
      const {list}=this.ledger.opinions(claim.path,r.channel);
      if(!list.length)continue;
      stats.assessed++;
      if(list.some(t=>t.k!==0))stats.contextual++;
      if(list.length>1)stats.ensemble++;else stats.singleton++;
      if(!list.some(t=>t.k===31))stats.incomplete++;
      if(list.some(t=>t.probability>.5)&&list.some(t=>t.probability<.5))stats.disagreement++;
      if(![0,1,3,7,15,31].includes(r.k))stats.nonprefix++;
      if(r.fixed)stats.reused++;
      if(r.conflict)stats.revised++;
      if(r.probability===.5)stats.ambiguous++;
    }
  }
  observe(chosen,labels,changed,credit,over,frozen){
    const c=this.counts;
    const {leaders}=chosen;
    if(changed){
      if(credit)c.achieved++;
      else if(over)c.blocked++;
      else if(labels.some(t=>t.values.local||t.values.related))c.carried++;
    }
    for(const {r,claim}of leaders){
      const v=labels.find(t=>t.claim===claim)?.values[r.channel];
      if(v==null||r.probability===.5){c.missing++;continue}
      c[(r.probability>.5)===v?'correct':'contrary']++;
    }
    if(!frozen)this.ledger.observe(labels);
    else c.ignored++;
  }
}
