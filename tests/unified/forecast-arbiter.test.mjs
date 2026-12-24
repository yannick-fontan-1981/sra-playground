import assert from 'node:assert/strict';
import test from 'node:test';
import { ForecastHistory, rankClaims } from '../../src/gsa/forecast-arbiter.mjs';
import { forkSkill, commitTrial } from '../../src/gsa/composition.mjs';

const offer=(author,command,score,flags={})=>({author,command,score,predicts:true,cost:1,...flags});

test('Corroboration counts independent positive predictions, not repeated labels or unfalsifiable probes',()=>{
  const one=offer('x','a',1);
  const leading=offer('competitor','b',1.3);
  for(const second of [one,offer('y','a',0),offer('y','a',1,{predicts:false}),offer('y','a',1,{probe:true})]){
    assert.equal(rankClaims([one,leading,second])[0].command,'b');
  }
  const another=offer('y','a',1);
  const order=[one,leading,another];
  assert.equal(rankClaims(order)[0].command,'a');
  assert.deepEqual(rankClaims(order).map(x=>x.author),rankClaims(order.reverse()).map(x=>x.author));
  assert.equal(rankClaims([leading,...Array.from({length:40},(_,i)=>offer('z'+i,'a',-2))])[0].command,'b');
});

const candidate=(id,exploration=false,length=2)=>{
  const p={trace:{hypothesis:'try',length},exploration,action:{action_ref:'ACTION2',data:{}}};
  return {id,p};
};
const predict={strategy:'relation',prediction:true,induction:{revision:{}}};
const review=(h,...outcomes)=>{for(const kind of outcomes)h.record(predict,kind);h.boundary()};
const b={left:5};

test('A competing initial probe can be deferred for a credited series but not on raw co-occurrence',()=>{
  const h=new ForecastHistory();
  const probe=candidate('seek',true);
  const defer=()=>h.compare(b,[probe],true).defer;
  assert(!defer());
  review(h,'confirmed','credit');assert(!defer());
  review(h,'confirmed','confirmed','refuted','credit');assert(!defer());
  review(h,'confirmed','confirmed','credit');assert(defer());
  assert(!h.compare(b,[probe],false).defer);
  assert(!h.compare(b,[probe,candidate('other')],true).defer);
  h.boundary();assert(!defer());
});

test('Comparable claims prefer low cost but return evidence can outweigh it',()=>{
  const h=new ForecastHistory();
  const pair=[candidate('far',false,3),candidate('near',false,1)];
  assert.equal(h.compare(b,pair,true).index,1);
  h.record({strategy:'compose-far',prediction:true},'confirmed');
  h.record({strategy:'compose-near',prediction:true},'refuted');
  assert.equal(h.compare(b,pair,true).index,0);
});

test('A declined trial cannot change route memory, even while preparing a future on its private copy',()=>{
  class Learner {
    old=true;
    cache=new Map([['seen',new Set([2])]]);
    plan(){this.cache.get('seen').add(7);delete this.old}
  }
  const s=new Learner();
  const branch=forkSkill(s);
  branch.plan();
  assert.deepEqual([...s.cache.get('seen')],[2]);
  assert(s.old);
  commitTrial(s,branch);
  assert.deepEqual([...s.cache.get('seen')],[2,7]);
  assert(!s.old);
});
