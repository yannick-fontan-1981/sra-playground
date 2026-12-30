// Revise an expectation attached to a proposal, never a whole action.
// A fresh public state, a shorter path, a new role or a fulfilled
// commitment reopens a question. No observation is inferred from silence.
import {planEvidence} from './plan-evidence.mjs';
import {opKey} from './effects.mjs';
import {channel} from './case-evidence.mjs';

export const scopeFields='inspected proposed denied held expiring diverted invoked avoided interrupted noPeer shorter total issued unmeasured contradicted silent distinct supported win changed kept reopened'.split(' ');
export const scopeCounts=()=>Object.fromEntries(scopeFields.map(k=>[k,0]));
const maximum=8;
const expected=p=>p.pledge??p.relation;
const distance=p=>p.route?.length??0;
const sibling=(s,c)=>c.p?s.label(c.p)?.kind:channel(c);
const key=(p,s,c,bind)=>JSON.stringify([p.relation,expected(p),channel(c),bind?sibling(s,c):null]);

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
    this.proposal=undefined;
    const m=this.stats,o=this.options;
    if(!offers.length)return offers;
    m.inspected++;
    if(!this.buckets.size)return offers;
    const first=offers[0],id=key(first,s,first.command,o.bind);
    const group=this.buckets.get(id);
    if(!group)return offers;
    m.proposed++;
    if(group.spent||group.examples.size<(o.one?1:2))return offers;
    if(distance(first)<group.shortest){m.shorter++;return offers}
    const proof={relation:first.relation,pledge:expected(first),candidate:opKey(first.command),
      witnesses:[...group.examples].map(([input,ref])=>({input,ref}))};
    if(left<2){m.expiring++;return offers}
    const retained=offers.filter(p=>key(p,s,p.command,o.bind)!==id||distance(p)<group.shortest);
    if(!retained.length||retained[0].utility<-.8){
      m.noPeer++;return offers;
    }
    const next=retained[0];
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
    this.pending={id:key(plan,s,c,this.options.bind),claim:expected(plan),ref,action,record,
      aligned:action===opKey(plan.command),length:distance(plan)};
    return record;
  }
  resolve(plan,c,before,after,hypotheses,observed,credit,ordinary){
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
    if(credit||changed||!ordinary)refresh();
    if(credit||!ordinary){if(trial.record&&credit)m.win++;return result}
    const evidence=planEvidence(plan,hypotheses,observed);
    const owned=evidence.primary.filter(t=>t.relation===trial.claim);
    const kept=evidence.primary.some(t=>t.satisfied);
    if(result){
      result.confirmed=evidence.kept;
      m.changed+=+changed;m.kept+=+evidence.kept;
    }
    if(kept){m.supported++;this.buckets.delete(trial.id);return result}
    if(!owned.length||!evidence.failed){m.unmeasured++;return result}
    m.contradicted++;
    if(changed)return result;
    m.silent++;
    if(!this.buckets.has(trial.id)){
      if(this.buckets.size>=maximum)this.buckets.delete(this.buckets.keys().next().value);
      this.buckets.set(trial.id,{examples:new Map(),shortest:trial.length});
    }
    const bucket=this.buckets.get(trial.id);
    bucket.shortest=Math.min(bucket.shortest,trial.length);
    if(!bucket.examples.has(trial.action)){
      if(bucket.examples.size>=maximum)bucket.examples.delete(bucket.examples.keys().next().value);
      bucket.examples.set(trial.action,trial.ref);m.distinct++;
      bucket.spent=false;
    }
    return result;
  }
}
