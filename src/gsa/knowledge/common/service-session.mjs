// The same episode ceiling covers all records used for teaching within
// one training episode. A new transfer task has its own ceiling. A new public receipt reopens only the branch count.
import {account,limits} from './bounded-enquiry.mjs';
import {induce,recall} from './induce-services.mjs';
import {compose} from './compose-services.mjs';

export function session(){
  const budget={...limits},ledger=account();
  let branches=0,cuts=0;
  function pay(b,tests,edges){
    if(![b,tests,edges].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Bad charge');
    if(b+branches>32||tests>budget.tests||edges>budget.edges){cuts++;return false}
    budget.tests-=tests;
    budget.edges-=edges;
    branches+=b;
    return true;
  }
  const meter={budget,get available(){return 32-branches},
    assess:(n,edges=0)=>pay(n,n,edges),test:(n=1)=>pay(0,n,0)};
  function call(op){
    ledger.start();branches=0;
    const old={...budget};
    const result=op(meter);
    ledger.debit({branches,...Object.fromEntries(Object.keys(old).map(k=>[k,old[k]-budget[k]]))});
    return result;
  }
  const cost=()=>({...ledger.report(),cuts});
  return {call,cost};
}

export function teach(receipts){
  const ledger=session(),events=[];
  let memory={};
  for(const receipt of receipts){
    const r=ledger.call(cost=>induce(memory,receipt,cost));
    if(r.state!=='consistent')return {state:r.state,memory:{},events,cost:ledger.cost()};
    memory=r.memory;
    events.push({group:r.domain,before:r.tested,after:r.retained});
  }
  return {state:'consistent',memory:recall(memory),events,cost:ledger.cost()};
}
export function attempt(memory,task,control={}){
  const ledger=session();
  const result=ledger.call(cost=>compose(memory,task,cost,control));
  return {...result,cost:ledger.cost()};
}
