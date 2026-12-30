// Revise an expectation attached to a proposal, never a whole action.
// A fresh public state, a shorter path, a new role or a fulfilled
// commitment reopens a question. No observation is inferred from silence.
import {planEvidence} from './plan-evidence.mjs';
import {opKey} from './effects.mjs';
import {channel} from './case-evidence.mjs';

export const scopeFields='inspected proposed denied held expiring diverted invoked avoided interrupted noPeer shorter total issued unmeasured contradicted silent distinct supported win changed kept reopened sustained knownBindings eligibleBindings stableBindings sameAlternative changedAlternative alternateOnly localOnly together stale expired'.split(' ');
export const scopeCounts=()=>Object.fromEntries(scopeFields.map(k=>[k,0]));
const maximum=8;
// Anchors are transient, local witnesses. Never look up an action by
// an old address or treat an unmeasurable anchor as preserved.
function anchor(s,c){
  if(!c.p)return;
  const t=s.label(c.p);
  if(t?.bounded)return {p:c.p.slice(),signature:t.signature};
}
function stable(group,n){
  return !!n&&group.anchors.size===group.examples.size&&group.anchors.size>0&&
    [...group.anchors.values()].every(a=>n.label(a.p)?.signature===a.signature);
}
const expected=p=>p.pledge??p.relation;
const distance=p=>p.route?.length??0;
const sibling=(s,c)=>c.p?s.label(c.p)?.kind:channel(c);
// A shared channel (two moves or two choices) is not evidence of a
// shared operator. Only rebind the operand if both roles can be read.
export function denialKey(p,s,c,options){
  const role=options.bind?sibling(s,c):undefined;
  const kind=options.keepOperator?c.d:channel(c);
  const operand=options.keepOperator&&c.p&&role==null?opKey(c):role??null;
  return JSON.stringify([p.relation,expected(p),kind,operand]);
}

export class DenialScope{
  constructor(counts=scopeCounts(),options={}){
    this.stats=counts;this.options=options;
    this.boundary();
  }
  boundary(){
    this.buckets=new Map();this.proposal=this.pending=undefined;
  }
  // Only bids from the *same* role at the same observation can be
  // deferred. Preserve the order and utility of every independent bid.
  rank(s,offers,left){
    this.options.observer?.clearChoice();
    this.proposal=undefined;
    const m=this.stats,o=this.options;
    if(!offers.length)return offers;
    m.inspected++;
    if(!this.buckets.size)return offers;
    const first=offers[0],id=denialKey(first,s,first.command,o);
    const group=this.buckets.get(id);
    if(!group)return offers;
    m.proposed++;
    if(group.spent||group.examples.size<(o.one?1:2))return offers;
    if(distance(first)<group.shortest){m.shorter++;return offers}
    const proof={relation:first.relation,pledge:expected(first),candidate:opKey(first.command),
      witnesses:[...group.examples].map(([input,ref])=>({input,ref}))};
    if(left<2){m.expiring++;return offers}
    const retained=offers.filter(p=>denialKey(p,s,p.command,o)!==id||distance(p)<group.shortest);
    if(!retained.length||retained[0].utility<-.8){
      m.noPeer++;return offers;
    }
    const next=retained[0];
    if(group.relyOn&&next.relation!==group.relyOn){
      m.changedAlternative++;this.buckets.delete(id);return offers;
    }
    if(group.relyOn)m.sameAlternative++;
    if(group.hops){
      m.sustained++;
      proof.context={changes:group.hops,local:!!group.local,other:group.relyOn};
    }
    if(o.observer?.compare(id,first,next,left,o.active))return offers;
    this.proposal={proof:{...proof,alternative:opKey(next.command),other:next.relation,
      censored:offers.length-retained.length,active:!!o.active},group};
    m.denied++;
    if(!o.active){m.held++;return offers}
    m.diverted++;
    return retained;
  }
  seal(s,plan,c,ref){
    const m=this.stats,action=opKey(c);
    const trial=this.proposal;
    this.proposal=undefined;
    let record;
    if(trial){
      const {proof,group}=trial;
      const changed=action!==proof.candidate;
      record={...proof,selected:action,different:changed};
      if(proof.active){
        m.invoked++;
        if(changed)m.avoided++;
        // Spend one deferral. A rival with no consequence must not
        // permanently suppress an uncertain preparation.
        group.spent=true;
      }
    }
    m.total++;
    this.pending={id:denialKey(plan,s,c,this.options),claim:expected(plan),ref,action,record,
      anchor:this.options.local?anchor(s,c):undefined,group:trial?.group,
      aligned:action===opKey(plan.command),length:distance(plan)};
    return record;
  }
  revise(trial,plan,evidence,n){
    const m=this.stats,o=this.options;
    let lost=false;
    for(const [id,group]of this.buckets){
      if(group.hops>=maximum){m.expired++;lost=true;this.buckets.delete(id);continue}
      if(o.local&&group.anchors.size)m.knownBindings++;
      const local=o.local&&stable(group,n);
      if(o.local&&group.anchors.size===group.examples.size)m.eligibleBindings++;
      if(local)m.stableBindings++;
      const r=trial.record;
      // Continuity is only a proposal to keep comparing plans. A
      // visible change never counts as validation of an unmeasured claim.
      const progress=o.continue&&trial.group===group&&r?.active&&r.different&&
        trial.action===r.alternative&&plan.relation===r.other&&!evidence.failed;
      if(!local&&!progress){m.stale++;this.buckets.delete(id);lost=true;continue}
      m[local?progress?'together':'localOnly':'alternateOnly']++;
      group.spent=false;
      group.local=!!local;
      group.relyOn=local?undefined:r.other;
      group.hops++;
    }
    if(lost)m.reopened++;
  }
  resolve(plan,c,before,after,hypotheses,observed,credit,ordinary,n,judgement){
    const trial=this.pending;
    this.pending=undefined;
    if(!trial)return;
    const m=this.stats;
    const refresh=()=>{
      if(this.buckets.size)m.reopened++;
      this.buckets.clear();
    };
    if(!trial.aligned||trial.action!==opKey(c)){
      m.interrupted++;refresh();return;
    }
    m.issued++;
    const changed=before!==after;
    const result=trial.record&&{issued:true,changed,credit};
    if(credit||!ordinary){refresh();if(trial.record&&credit)m.win++;return result}
    const evidence=judgement?.authority??planEvidence(plan,hypotheses,observed);
    if(changed){
      if(this.options.local||this.options.continue)this.revise(trial,plan,evidence,n);
      else refresh();
    }
    const owned=judgement?.authority?evidence.primary:evidence.primary.filter(t=>t.relation===trial.claim);
    const kept=evidence.primary.some(t=>t.satisfied);
    if(result){
      result.confirmed=evidence.kept;
      m.changed+=+changed;m.kept+=+evidence.kept;
    }
    if(kept){m.supported++;this.buckets.delete(trial.id);return result}
    if(judgement?.incomplete||!owned.length||!evidence.failed){m.unmeasured++;return result}
    m.contradicted++;
    if(changed)return result;
    m.silent++;
    if(judgement?.authority)this.options.observer?.remember(trial.id,judgement);
    if(!this.buckets.has(trial.id)){
      if(this.buckets.size>=maximum)this.buckets.delete(this.buckets.keys().next().value);
      this.buckets.set(trial.id,{examples:new Map(),anchors:new Map(),hops:0,shortest:trial.length});
    }
    const bucket=this.buckets.get(trial.id);
    bucket.shortest=Math.min(bucket.shortest,trial.length);
    if(!bucket.examples.has(trial.action)){
      if(bucket.examples.size>=maximum){
        const first=bucket.examples.keys().next().value;
        bucket.examples.delete(first);bucket.anchors.delete(first);
      }
      if(trial.anchor)bucket.anchors.set(trial.action,trial.anchor);
      bucket.examples.set(trial.action,trial.ref);m.distinct++;
      bucket.spent=false;
    }
    return result;
  }
}
