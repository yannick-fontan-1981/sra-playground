// Track a tested intention through contributions from other planners.
// Each continuation needs a new public measurement and an accurate
// forecast of both the actor position and the remaining distance.
import {key} from './scene.mjs';
export const continuityFields='eligible followed carried broken absent changed diverted shifted slowed confirmed continuation protected competing closed proposed executed interrupted credited';
export class VisitContinuity{
  counts=Object.fromEntries(continuityFields.split(' ').map(k=>[k,0]));
  reset(){this.pending=this.previous=undefined}
  before(plans){
    const c=this.counts,old=this.previous;
    this.reset();
    const active=plans.filter(p=>p.trialInference?.condition&&p.trialInference.proof.agreement&&
      p.trialInference.proof.learned===true);
    if(active.length!==1){if(old)c.absent++;return}
    const {trialInference:t}=active[0],q=t.proof;
    c.eligible++;
    this.pending={condition:t.condition,expected:key(q.projected),observed:q.observations,
      remaining:q.remaining,d:t.command.d,progress:0};
    if(!old)return;
    if(old.condition!==t.condition||old.observed+1!==q.observations){c.changed++;return}
    if(key(t.view.actor.p)!==old.expected){c.shifted++;return}
    if(q.remaining!==old.remaining-1){c.slowed++;return}
    c.confirmed++;
    if(old.protected)c.protected++;
    this.pending.progress=old.progress+1;
    t.progress=this.pending.progress;
    if(t.progress>1)c.continuation++;
  }
  observe(d,credit,test){
    const c=this.counts,p=this.pending;
    this.reset();
    if(!p)return;
    if(test?.proof.order?.progress){
      if(test.command.d!==d)c.interrupted++;
      else{c.executed++;if(credit)c.credited++}
    }
    if(p.d!==d){c.diverted++;if(p.progress)c.broken++;return}
    c.followed++;
    if(!test)c.carried++;
    if(!credit){
      p.protected=!!test?.proof.order?.interference;
      this.previous=p;
    }
  }
  prefer(t,q,budget){
    if(!t.progress||q.direct!==t.proof.remaining)return;
    const c=this.counts;
    c.competing++;
    // Preserving the approach still leaves room for later tests. A
    // detour consuming all spare steps is a different commitment.
    if(q.reserve<=0||q.first==null||q.first<budget)return;
    c.closed++;
    if(q.later==null||q.later<budget)return;
    c.proposed++;
    return t.progress;
  }
}
