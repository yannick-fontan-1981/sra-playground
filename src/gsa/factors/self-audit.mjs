import {AccessChanges} from './access-changes.mjs';

export const auditCounts=()=>({portfolios:0,branches:0,losses:0,absent:0,attempted:0,
  expensive:0,revised:0,bypassed:0,noAlternative:0,recovered:0,sameQuestion:0,otherQuestion:0,
  unavailableEvidence:0,learned:0,reranked:0,redirected:0,restored:0,worsened:0,abstained:0});
const usable=p=>p&&!p.route?.length&&Number.isFinite(p.utility);

// Compare two observation methods on the same realized command. Keep
// opportunity separate from correctness: a missed measurement says
// nothing about whether the projected response was true.
export class SelfAudit extends AccessChanges{
  constructor(counts,audit=auditCounts()){
    super(counts);
    this.audit=audit;
    this.coverage=new Map();
  }
  recordOption(choice,option){
    let set=this.options.get(choice);
    if(!set)this.options.set(choice,set=new Map());
    const prior=set.get(option.recipient);
    if(!prior||option.gain>prior.gain)set.set(option.recipient,option);
  }
  compare(ranked,left,identify,tried,forecast){
    if(this.pending)return this.revise(ranked,left,identify,tried);
    this.options=new Map();
    const result=super.compare(ranked,left,identify,tried,forecast);
    const set=this.options.get(result?.choice);
    this.options=undefined;
    if(!result)return;
    const {proof}=result;
    const alternatives=[...set.values()].filter(x=>x.recipient!==proof.recipient);
    // All branches are conditional on exactly the same preparation.
    // Only one frozen question is eligible per recipient, even if several
    // responses become readable later.
    return {...result,proof:{...proof,alternatives}};
  }
  revise(ranked,left,identify,tried){
    const p=this.pending,first=ranked[0];
    if(!usable(first)||left<1)return;
    const inspect=branch=>{
      const choice=ranked.find(x=>usable(x)&&identify(x)===branch.recipient);
      if(!choice)return {reason:'absent'};
      if(choice!==first&&tried(choice))return {reason:'attempted'};
      const loss=Math.max(0,first.utility-choice.utility);
      if(loss>=branch.gain)return {reason:'expensive'};
      return {choice,loss,branch,net:branch.gain-loss};
    };
    const primary=inspect(p);
    const history=this.forgetCoverage?undefined:this.coverage.get(p.key);
    // After a loss, the program compares the observed availability of
    // each instrument. Without prior evidence, keep any viable original.
    let best=primary.choice?primary:undefined;
    const score=o=>o.branch.gain*this.estimate(history,o.branch).probability-o.loss;
    if(!best||history?.missed){
      for(const other of p.alternatives){
        const alt=inspect(other);
        if(!alt.choice||score(alt)<=0)continue;
        if(!best||score(alt)>score(best))best=alt;
      }
    }
    const original=primary.choice??first;
    this.review={reason:primary.reason,original:identify(original),
      selected:identify(best?.choice??first),learned:!!history?.missed,
      ...(best&&history?.missed?{estimate:this.estimate(history,best.branch)}:{})};
    if(!best||best.choice===first)return;
    return {choice:best.choice,proof:{stage:'test',source:p.source,feature:best.branch.feature,
      net:best.net,original:p.recipient,selected:best.branch.recipient,
      reason:primary.reason??(best===primary?'original':'coverage')}};
  }
  estimate(history,branch){
    return {probability:(1+(history?.hits.get(branch.recipient)??0))/(2+(history?.n??0))};
  }
  updateCoverage(p,alternate,id,measured,lost){
    const h=this.coverage.get(p.key)??{n:0,missed:0,hits:new Map()};
    h.n++;
    if(!measured||lost)h.missed++;
    if(measured)h.hits.set(id,(h.hits.get(id)??0)+1);
    this.coverage.set(p.key,h);
  }
  interrupt(){
    this.review=undefined;
    super.interrupt();
  }
  observe(id,facts,credit,ref,proof){
    const p=this.pending,c=this.audit;
    if(!p){
      const result=super.observe(id,facts,credit,ref,proof);
      if(result?.planned){
        c.portfolios++;
        c.branches+=proof.alternatives.length;
      }
      return result;
    }
    const review=this.review;
    this.review=undefined;
    const lost=id!==p.recipient;
    const reason=lost?(review?.reason??(review?.selected!==p.recipient&&review?.selected===id?
      'revised':'bypassed')):undefined;
    const alternate=lost?p.alternatives.find(x=>x.recipient===id):undefined;
    const changed=!!review&&review.original!==review.selected&&review.selected===id;
    if(review?.learned)c.learned++;
    if(changed){
      c.redirected++;
      if(review.learned)c.reranked++;
    }
    if(lost){
      c.losses++;
      c[reason]++;
      if(!alternate)c.noAlternative++;
      else this.pending={...p,...alternate};
    }
    const result=super.observe(id,facts,credit,ref,proof);
    const measured=typeof result?.actual==='boolean';
    if(lost&&alternate){
      if(measured){
        c.recovered++;
        if(p.feature===alternate.feature)c.sameQuestion++;
        else c.otherQuestion++;
      }else c.unavailableEvidence++;
    }
    if(changed){
      if(measured&&review.original!==p.recipient)c.restored++;
      if(!measured&&review.original===p.recipient)c.worsened++;
    }
    if(!measured)c.abstained++;
    // Never vote on a missing observation, boundary or level change.
    if(!credit&&facts)this.updateCoverage(p,alternate,id,measured,lost);
    return {...result,audit:{reason,primary:p.recipient,executed:id,review,
      measured,feature:measured?(alternate??p).feature:undefined}};
  }
}
