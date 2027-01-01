// Preserve the previous reflective learner. A reading that produces
// no public effect consumes a probe but cannot remove a comparison.
// The wrapper shares its ledger with the classifier and the transport.
import {account} from './bounded-enquiry.mjs';
import {record,represent,compare,discover} from './comparison-methods.mjs';
import {studying} from './deliberate-comparison.mjs';
import {considerReading,validateMemory} from './readable-effect.mjs';

export function application(input,memory,control={}){
  validateMemory(memory);
  const bill=account();
  const inner=studying(input,control.information?{information:true}:{});
  let demand,used=0,pending,previous={},closed=false,contradiction=false;
  const observed=input.history.slice(),events=[];
  function charge(report){
    const delta=Object.fromEntries(Object.entries(report.spent).map(([k,n])=>[k,n-(previous[k]??0)]));
    bill.debit({...delta,branches:report.branches});previous=report.spent;
  }
  function ask(){
    if(closed||pending)throw Error('Unreceived experiment');
    if(!demand){
      bill.start();demand=inner.consider();
      charge(demand.before);
    }
    return {reading:used<4?demand.chosen:null,rules:demand.rules,used,
      potential:demand.enquiry?.proposed?.distinct??null,
      pending:demand.pending,bill:bill.report()};
  }
  function choose({mode,offers}){
    if(!demand||pending||demand.chosen===null||closed||used>=4)throw Error('No need');
    const proposal=considerReading(contradiction?{scopes:[],principle:null}:memory,
      mode,offers,bill,control);
    const expected=proposal.observations[proposal.choice];
    pending={proposal,expected};
    return {proposal,expected,bill:bill.report()};
  }
  function receive(visible){
    if(!pending||visible!==null&&!Number.isSafeInteger(visible))throw Error('Cannot receive');
    const {expected}=pending;
    const matched=expected==null?null:expected===(visible!==null);
    if(matched===false&&control.revise)contradiction=true;
    bill.debit({edges:4,tests:1});
    used++;
    events.push({expected,visible:visible!==null,matched});
    pending=null;
    if(visible!==null){
      observed.push({row:input.readable[demand.chosen],visible});
      inner.take([visible]);
      demand=undefined;
    }else{
      bill.debit({probes:1});
      bill.start();
    }
    return ask();
  }
  function apply(pairs){
    if(closed||!demand||pending||pairs.length!==16||
       demand.chosen!==null&&used<4)throw Error('Unfinished');
    closed=true;
    bill.start();
    let transfer;
    if(demand.chosen===null){
      transfer=inner.apply(pairs);
      charge(transfer.charge);
    }else{
      // The physical budget may run out in the middle of a prepared
      // pair. Reconstruct only the classes already paid for, never a
      // supposed missing answer. This extra reconstruction is charged.
      const h=discover(observed.map(t=>record(t,bill)),bill);
      const checks=pairs.map(([a,b])=>{
        const f=compare(represent(a,bill),represent(b,bill),bill);
        const values=h.compare(f);
        bill.debit({tests:values.length,edges:values.length*2});
        return values.every(v=>v===values[0])?values[0]:null;
      });
      transfer={rules:h.rules,checks};
    }
    return {rules:transfer.rules,checks:transfer.checks,cost:bill.report(),
      receipts:events,contradiction,interrupted:demand.chosen!==null};
  }
  return {ask,choose,receive,apply};
}
