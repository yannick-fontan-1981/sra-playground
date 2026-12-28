// The same a priori conditions may apply earlier than the effect whose
// usefulness is being evaluated. Treat the distance as another variable.
// Never turn the screen following a credit into a measurement of its cause.
import {PossibleEnds} from './possible-ends.mjs';
import {indices} from './collections.mjs';
function satisfied(terms,context){
  let open=false;
  for(const {i,ago,holds} of terms){
    const v=context[ago]?.values[i];
    if(typeof v!=='boolean')open=true;
    else if(v!==holds)return false;
  }
  return open?null:true;
}
class PendingUse{
  constructor(names,recipient,delay){
    this.ledger=new PossibleEnds(names);
    this.recipient=recipient;this.delay=delay;
    this.positives=[];this.rules=[];
  }
  add(history,credit,ref){
    if(!history.length)return;
    if(!credit){
      this.ledger.record(history,ref);
      this.rules=this.rules.filter(t=>satisfied(t.terms,history)!==true);
      return;
    }
    this.positives.push({history,ref});
    // All observed positive contexts must be explained. Each relaxed
    // clause has a counterexample under the same recipient and delay.
    const found=this.ledger.frontier(history.slice(1));
    this.rules=found.filter(t=>this.positives.every(v=>satisfied(t.terms,v.history)===true));
  }
  applicable(history){
    return this.rules.filter(t=>t.terms.every(p=>!p.ago||history[p.ago-1]?.values[p.i]===p.holds));
  }
}
// This is within-run evidence only. Each new universe starts with an
// empty collection. A reset or an undo cuts all delay windows. Evidence
// already acquired remains available, but no intervening act is invented.
export class DeferredUses{
  constructor(names,{horizon=3}={}){
    if(!Number.isSafeInteger(horizon)||horizon<1)throw Error('Invalid delay');
    this.names=names.slice();this.horizon=horizon;this.bank=new Map();
    this.counts={proposed:0,established:0,incomplete:0,mismatch:0,atTerm:0,
      successor:0,creditAtTerm:0,creditEarly:0,broken:0};
    this.history=[];this.promises=[];
  }
  interrupt(){
    this.counts.broken+=this.promises.length;
    this.history=[];this.promises=[];
  }
  observe(recipient,facts,credit,ref,proof){
    const adjudicated=[],pending=[];
    for(const q of this.promises){
      const due=q.due-1;
      if(due===0){
        const same=recipient===q.recipient;
        this.counts.atTerm++;this.counts.successor+=Number(same);
        this.counts.creditAtTerm+=Number(same&&credit);
        adjudicated.push({source:q.source,same,credit});
      }else if(credit)this.counts.creditEarly++;
      else pending.push({...q,due});
    }
    this.promises=pending;
    if(recipient!=null){
      if(!this.bank.has(recipient))this.bank.set(recipient,indices(this.horizon).map(i=>
        new PendingUse(this.names,recipient,i+1)));
      for(const t of this.bank.get(recipient)){
        t.add(this.history.slice(t.delay-1,t.delay+t.ledger.lag),credit,ref);
      }
    }
    const values=this.names.map(k=>facts?.[k]??null);
    let realized;
    if(proof){
      const terms=proof.requirements.map(t=>({...t,i:this.names.indexOf(t.feature)}));
      realized=satisfied(terms,[{values},...this.history]);
      this.counts.proposed++;
      if(realized===true){
        this.counts.established++;
        this.promises.push({due:proof.delay,source:ref,recipient:proof.recipient});
      }else if(realized===null)this.counts.incomplete++;
      else this.counts.mismatch++;
    }
    if(!facts||credit)this.interrupt();
    else{
      this.history.unshift({ref,values});
      this.history.length=Math.min(this.history.length,this.horizon+Math.max(0,
        ...[...this.bank.values()].map(ts=>ts[0].ledger.lag)));
    }
    if(proof||adjudicated.length)return {realized,adjudicated};
  }
  opportunities(remaining){
    const result=[];
    for(const list of this.bank.values())for(const t of list){
      if(t.delay>=remaining||!t.rules.length)continue;
      const rules=t.applicable(this.history);
      if(rules.length)result.push({t,rules});
    }
    return result;
  }
  value(opportunities,forecast){
    let best;
    for(const {t,rules} of opportunities){
      const q=t.ledger.question(rules,forecast,this.history.slice(0,t.ledger.lag));
      if(!q)continue;
      const n=t.positives.length,worth=q.value*(n/(n+1))/t.delay;
      if(!best||worth>best.worth)best={...q,worth,recipient:t.recipient,delay:t.delay,
        support:t.positives.map(p=>p.ref),candidates:rules.length,
        rival:'the condition is incidental or the recipient needs a different context'};
    }
    return best;
  }
  compare(plans,remaining,identify,tried,project){
    const best=plans[0];
    if(!best||best.route?.length||!Number.isFinite(best.utility))return;
    const active=this.opportunities(remaining);
    if(!active.length)return;
    const info=plan=>this.value(active,project(plan));
    const base=info(best)?.worth??0;
    const seen=new Set([identify(best)]);
    let answer;
    for(const plan of plans){
      const id=identify(plan);
      if(seen.has(id)||plan.route?.length||tried(plan)||plan.utility<-.8||!Number.isFinite(plan.utility))continue;
      if(seen.size>12)break;
      seen.add(id);
      const extra=info(plan);
      if(!extra)continue;
      const loss=Math.max(0,best.utility-plan.utility);
      const net=extra.worth-base-(tried(best)?0:loss);
      if(net>0&&(!answer||net>answer.proof.net)){
        answer={choice:plan,proof:{...extra,net,loss,alternative:base,repeated:tried(best)}};
      }
    }
    return answer;
  }
}
