// C examiner. The student never receives the operator, truth, future
// allocation, names of settings or examples used to acquire a model.
import assert from 'node:assert/strict';
import {plansFor} from './service-cases.mjs';
import {rules} from './prior-receipts.mjs';
import {streams} from './changing-obligations.mjs';
import {expected} from './service-workshop.mjs';
import {samples} from './service-trials.mjs';

export const policies={
  any:q=>q.some(Boolean),all:q=>q.every(Boolean),none:q=>!q.some(Boolean),
  one:q=>q.filter(Boolean).length===1,quorum:q=>q.filter(Boolean).length>=2,
  first:q=>q[0],last:q=>q.at(-1),vary:q=>new Set(q).size>1,
  parity:q=>q.filter(Boolean).length%2,closed:()=>1
};
const width=n=>Array.from({length:2**n},(_,i)=>i.toString(2).padStart(n,'0').split('').map(Number));
export function records(name,{short=false,conflict=false,reverse=false}={}){
  const f=policies[name];
  const bits=(short?[2]:[2,3,4]).flatMap(width);
  const bank=rules('allocate');
  // Bits are existence of a valid assignment. The supplies are distinct
  // and the budget is tight. No law of handover is present in this exercise.
  const rows=bits.map((row,k)=>{
    const results=row.map((v,j)=>{
      const offers=[[k%2],[1-k%2],v?[j%2]:[]];
      const cases=plansFor({offers,need:[j%2?1:2,j%2?2:1],budget:3,required:[],
        origins:[0,1,2]},bank[(k+j)%bank.length]);
      assert.equal(Number(!!cases),v);
      return Number(!!cases);
    });
    return {results,reported:Number(f(results))};
  });
  if(conflict)rows.push({results:rows[0].results,reported:1-rows[0].reported});
  return reverse?rows.reverse():rows;
}
export const vectors=n=>width(n);

// The delayed task uses a different number of people and events,
// different offer ordering and modified quantities. The role relation
// can be retained or reversed. Both are kept for the examiner.
function fresh(item,replace){
  const t=replace?item.inverse:item.later;
  const {a,b}=t;
  const n=10;
  const mask=list=>Array.from({length:n},(_,i)=>Number(list.includes(i)));
  const left=[2,n-2],right=[1,n-1];
  const frames=[left,left,left,right,right,right].map(mask);
  const arrow=t.sample.hold.authority[0][0]===0?[left[0],right[1]]:[right[1],left[0]];
  const authority=[arrow];
  const origins=[2,0,1];
  const sample={offers:[[0],[1],[1]],need:[1,2],budget:3,
    pairs:[[0,1,0],[1,2,0],[0,2,0]],
    hold:{people:n,original:left[0],frames,authority,affected:[1]}};
  const privileged=expected(sample,origins,rules('allocate')[a],rules('maintain')[b]);
  assert.notEqual(privileged.state,'unknown');
  return {a,b,sample,origins,privileged};
}
export function population(){
  return streams().map(t=>{
    const next=fresh(t,false),opposite=fresh(t,true);
    const current=t.later;
    samples([current,next,opposite]);
    assert.equal(next.privileged.condition,current.privileged.condition);
    assert.equal(opposite.privileged.condition,t.inverse.privileged.condition);
    return {memory:t.memory,current,next,opposite};
  });
}
