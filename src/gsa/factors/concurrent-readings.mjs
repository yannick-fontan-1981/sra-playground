// One paid experiment can answer several hypotheses. The comparison
// is fixed at decision time. A vote for the same move earns no credit
// for causing it and a different move earns no counterfactual result.
import {opKey} from './effects.mjs';
export const coCounts=()=>Object.fromEntries(
  'offered chosen aligned opposed changedKey correct contradicted unknown won missed terminal otherCredit divergentCredit trials aided denied followed trusted abandoned cumulative projected'.split(' ').map(k=>[k,0]));
export class ConcurrentReadings{
  constructor({learn=false}={}){
    this.learn=learn;this.counts=coCounts();this.boundary();
  }
  boundary(){
    this.memo=new Map();
  }
  // Each registered model supplies a side-effect-free check of its
  // public prediction. The ordinary winner remains the sole actor.
  prepare(study,proposal,chosen,realize){
    if(!study||!proposal||chosen?.study===study){
      if(study&&proposal)this.counts.chosen++;
      return;
    }
    const r=this.counts;
    r.offered++;
    const c=proposal.command,physical=realize(c,proposal);
    const same=opKey(c)===opKey(chosen.command);
    const signature=opKey(physical);
    const t=proposal.trialInference;
    if(!t)return;
    return {study,t,same,signature,support:proposal.parallelSupport??0};
  }
  read(question,input,n,credit){
    // A missing, different or winning proposal ends the concurrent run.
    this.memo.clear();
    if(!question)return;
    const {study,t,same,signature,support}=question,r=this.counts;
    if(!same){
      r.opposed++;
      if(credit)r.divergentCredit++;
      return;
    }
    if(opKey(input)!==signature){r.changedKey++;return}
    r.aligned++;
    if(t.terminal){
      r.terminal++;
      if(credit)r.won++;
      else r.missed++;
    }else if(credit)r.otherCredit++;
    const ok=credit||!n?undefined:study.effect(n,t);
    if(ok===true)r.correct++;
    else if(ok===false)r.contradicted++;
    else r.unknown++;
    if(!this.learn||credit)return;
    // Success at predicting a step is evidence for the local route.
    // It says nothing about what will be needed for final credit.
    r.trials++;
    if(t.terminal||ok===false){
      r.denied++;this.memo.delete(study);
      study.challenge?.(t,ok);return;
    }
    if(!ok){this.memo.delete(study);return}
    const count=support+1;
    this.memo.set(study,{t,count});
    r.aided++;
  }
  support(study,t){
    if(!this.learn)return 0;
    const lead=this.memo.get(study);
    if(!lead)return 0;
    this.memo.delete(study);
    if(!matches(t,lead.t)){this.counts.abandoned++;return 0}
    const r=this.counts;
    r.followed++;
    if(lead.count>=2)r.trusted++;
    r.cumulative+=lead.count;
    if(t.terminal)r.projected++;
    return lead.count;
  }
}
function matches(t,p){
  return !!p&&t.proof.law===p.proof.law&&t.goal!=null&&t.goal===p.goal&&
    t.frame===p.frame&&t.origin===p.expected&&t.suffix===p.suffix-1;
}
