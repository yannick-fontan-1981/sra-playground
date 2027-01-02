// C only. Fresh requests to an adjudicator that knows nothing of
// the investigation beyond a validated set of live laws.
import assert from 'node:assert/strict';
import {expected} from './service-workshop.mjs';
import {future} from './reconsider-transfer.mjs';
import {rules} from './prior-receipts.mjs';

function later(task,{owners,links,free=false,swap=false}){
  // All origins are distinct, announced through the public comparisons.
  // The three claims and two obligations are the same size across arms.
  const n=1+Math.max(...owners.flat());
  const frames=owners.map(xs=>Array.from({length:n},(_,i)=>+xs.includes(i)));
  const hold={people:n,original:owners[0][0],frames,authority:links,affected:[swap?0:2]};
  const a=free?[0,1]:[1];
  const offers=swap?[[0],[0],a]:[a,[0],[0]];
  const sample={offers,need:free?[1,1]:[2,1],pairs:[[0,1,0],[1,2,0],[0,2,0]],budget:3,hold};
  const truth=expected(sample,[0,1,2],rules('allocate')[task.current.a],
    rules('maintain')[task.current.b]);
  return {sample,limits:{people:4,links:true},truth};
}

export function follow(task){
  const program=[
    ['delegated',future(task,{},false)],['reversed',future(task,{},true)],
    ['chain',later(task,{owners:[[0,1],[2,3],[4,5]],links:[[1,2],[3,5]],swap:true})],
    ['missing-link',later(task,{owners:[[0,1],[2,3],[4,5]],links:[[1,2],[5,3]],swap:true})],
    ['joint',later(task,{owners:[[0,1],[1,2],[2,3]],links:[],swap:true})],
    ['interrupted',later(task,{owners:[[0,1],[],[2,3]],links:[[0,2]]})],
    ['independent',later(task,{owners:[[0,1],[2,3]],links:[],free:true})]
  ];
  return program.map(([key,r])=>{
    assert(!('truth' in r.sample));
    return {key,...r};
  });
}
