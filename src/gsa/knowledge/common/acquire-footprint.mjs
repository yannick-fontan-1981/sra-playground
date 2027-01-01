import {account} from './bounded-enquiry.mjs';
import {terms,investigate,decide,restrict,freshProof,validateProof} from './evidence-footprint.mjs';

// Experiments use disposable instances. A trial returns only whether
// the proposed operation succeeded. The old verdict was already public.
// Fixed check episodes never change the law, even after a disproof.
export function apprentice(control={}){
  let live,awaiting,testing=false,good=0,bad=0;
  const results=new Set();
  function choose(offers,test){
    if(awaiting||testing&&!test)throw Error('Unexpected episode');
    testing=test;
    const bill=account();bill.start();
    if(!live)live=terms(bill);
    else bill.debit({branches:live.length,edges:live.length});
    if(!live.length)throw Error('No surviving law');
    const t=investigate(live,offers,bill,control);
    if(!t)throw Error('Empty action menu');
    const old=offers[t.which].old;
    const predicted=decide(t.values);
    bill.debit({tests:1,probes:1,investigations:1,edges:live.length+1});
    awaiting={old,values:t.values,test,predicted,bill};
    return {which:t.which,prior:live.length,comparison:t.comparison,
      prediction:predicted===null?null:predicted===old};
  }
  function receive(result){
    if(!awaiting||typeof result!=='boolean')throw Error('Missing attempt');
    const {old,values,test,predicted,bill}=awaiting;
    const held=result===old;
    if(!test)live=restrict(live,values,held);
    else if(held===predicted)good++;else bad++;
    if(test)results.add(held);
    awaiting=null;
    return {remaining:live.length,law:live.length===1?live[0]:null,cost:bill.report()};
  }
  function save(){
    if(awaiting)throw Error('Missing receipt');
    if(!testing||live?.length!==1||bad||good<2||results.size<2)return freshProof();
    return validateProof({version:1,projection:live[0],confirmations:good});
  }
  return {choose,receive,save};
}
