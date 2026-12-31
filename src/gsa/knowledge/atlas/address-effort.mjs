// Shared ledgers for planning, probing and checking a single command.
import {compileAtlas} from './catalogue.mjs';
import {account} from './consult.mjs';

let index;
export function measure(budget,options={},shared){
  const limit=shared?.capacity??32,ledger=shared?.ledger;
  const q=options.direct?undefined:ledger??account(index??=compileAtlas(),{limit,withdraw:options.withdraw??[]});
  const start=ledger?.cost.branches??0,entry=q?.records.length??0;
  const before={...budget};
  let branches=0,cuts=0;
  function debit(n,tests,edges){
    if(branches+n>limit||tests>budget.tests||edges>budget.edges){
      cuts++;
      return false;
    }
    branches+=n;budget.tests-=tests;budget.edges-=edges;
    return true;
  }
  const meter={
    report(){
      // In the combined reader, queries debit the same account as
      // perception. Pay only the non-query part, once, even when this
      // receipt is read before the actual command and again after it.
      if(branches<((ledger??q)?.cost.branches??0)-start||Object.values(budget).some(v=>v<0))
        throw Error('Unpaid work');
      if(ledger)ledger.cost.branches=start+branches;
      const spent=Object.fromEntries(Object.keys(before).map(k=>[k,before[k]-budget[k]]));
      const calls=q?.records.slice(entry).map(({term,used,branches,status})=>({term,used,branches,status}))??[];
      return {branches,cuts,spent,calls,left:{...budget}};
    },
    q,open:()=>debit(1,0,0),test:(n=1)=>debit(0,n,0),
    project:(area,body)=>debit(1+Number(body),0,area*3),
    assess:(n,edges=0)=>debit(n,n,edges),
    get available(){return limit-branches},
    budget
  };
  return meter;
}

export function timed(options,kind,f){
  if(!options.charge)return f();
  const start=performance.now();
  try{return f()}finally{options.charge(kind,performance.now()-start)}
}
