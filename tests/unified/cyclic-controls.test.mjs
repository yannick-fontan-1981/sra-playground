import test from 'node:test';
import assert from 'node:assert/strict';
import {visits,recurrence,residue,trim,phase} from '../../src/gsa/factors/cyclic-controls.mjs';
import {record,measuredCycle,adjustments} from '../../src/gsa/factors/operators.mjs';
import {indices,modulo} from '../../src/gsa/factors/collections.mjs';
import {assessDetour} from '../../src/gsa/factors/scope-study.mjs';

test('a transient is not a full turn and hidden clocks may invalidate a proposed shortcut',()=>{
  const a=recurrence(0,x=>({next:x===6?3:x+1}));
  assert.deepEqual([a.transient,a.period],[3,4]);
  assert.deepEqual([0,2,3,6,7,14].map(k=>residue(a,k)),[0,2,3,6,3,6]);
  const b=recurrence(0,x=>({next:(x+1)%3}));
  assert.deepEqual(trim([a,b],14),{start:3,period:12,retain:14,removed:0});
  assert.equal(trim([a,b],15).removed,12);
  assert.equal(trim([a,null],19),undefined);
  assert.equal(recurrence(0,x=>x<8?{next:x+1}:undefined),undefined);
  assert.equal(recurrence(0,x=>({next:x+1}),{limit:24}),undefined);
  const fn=(q,d)=>({state:{v:(q.v+d)%4,t:(q.t+1)%3}});
  const explanation=[{name:'timer',apply:fn}];
  const test=assessDetour({v:0,t:0},[1,1,1,1],[1],explanation,{
    satisfied:q=>q.v===1,identify:q=>q});
  assert(!test.avoidable);
});

test('one observed command can move an entire word and keep relative phases',()=>{
  const data=new Map(),size=9,word=i=>[i%size,(i+3)%size,(i+7)%size];
  for(let i=0;i<size;i++)record(data,1,word(i),word(i+1),i);
  assert(!measuredCycle(data,2,word(0)));
  const c=measuredCycle(data,1,word(0));
  assert.deepEqual(phase(c),[0,3,7]);
  const [e]=adjustments(data,[1,2],word(0),word(2));
  assert.equal(e.period,size);assert.equal(e.stop,2);
  assert.equal(e.shorter.removed,size);
  assert.equal(adjustments(data,[1],word(0),[1,5,8])[0].stop,-1);
  record(data,1,[1],[4],'contradiction');
  assert(!measuredCycle(data,1,word(0)));
});

// An independent shortest-path search on location and visited set.
// Reversals, retracing and nonuniform prices are all allowed.
function costs(n,p,m){
  const work=[[0,0,1]],best=new Map(),values=Array(1<<n).fill(Infinity);
  while(work.length){
    work.sort((a,b)=>b[0]-a[0]);
    const [paid,at,mask]=work.pop(),key=mask*n+at;
    if(best.has(key))continue;
    best.set(key,paid);
    for(let i=mask;;i=(i-1)&mask){
      values[i]=Math.min(paid,values[i]);if(!i)break;
    }
    for(const [d,price]of [[1,p],[-1,m]])if(Number.isFinite(price)){
      const next=(at+n+d)%n;
      work.push([paid+price,next,mask|(1<<next)]);
    }
  }
  return values;
}
test('price covers every subset with missing directions, revisits and asymmetric tolls',()=>{
  let compared=0;
  for(let n=1;n<=9;n++)for(const [plus,minus]of [[1,1],[3,2],[1,7],[1,Infinity],[Infinity,2]]){
    const values=costs(n,plus,minus);
    for(const [mask,cost]of values.entries()){
      const start=mask%n;
      const wanted=indices(n).filter(i=>mask>>i&1).map(i=>(i+start)%n);
      const plan=visits(n,start,wanted,{plus,minus});
      assert.equal(plan.cost,cost);
      const seen=new Set([start]);
      let j=start,payment=0;
      for(const {sign,length}of plan.parts)for(let k=0;k<length;k++){
        j=modulo(j+sign,n);seen.add(j);payment+=sign>0?plus:minus;
      }
      assert.equal(payment,cost);assert(wanted.every(i=>seen.has(i)));
      compared++;
    }
  }
  assert.equal(compared,5110);
});
