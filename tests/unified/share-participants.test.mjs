import {test} from 'node:test';
import assert from 'node:assert/strict';
import {balanced,rankVote,coverage,choose} from '../../scripts/unified/share-participants.mjs';

test('an underfilled allowance returns to the other pool, and nothing is counted twice',()=>{
  for(let a=0;a<9;a++)for(let b=0;b<9;b++)for(let m=0;m<5;m++)for(let q=0;q<=m;q++){
    const cut=balanced(a,b,m,q);
    assert.equal(cut.active+cut.newcomers,Math.min(m,a+b));
    assert(cut.active<=a&&cut.newcomers<=b&&cut.newcomers>=Math.min(q,b));
  }
  assert.throws(()=>balanced(0,5,2,3));
});
const claim=(d,p,hit,seen)=>({d,hit,seen,scores:{S:p,SR:p,SRH:p,near:p}});
test('reserve a place for a dormant participant and pool the credit of coincident discoveries',()=>{
  const data=[...Array.from({length:5},()=>claim(1,.8,false,true)),claim(2,.2,true,false),claim(3,.2,false,false)];
  const m=coverage(data,t=>t.hit);
  assert.equal(m[4].base,0);assert.equal(m[4]['single/rank'],.5);assert.equal(m[4]['half/rank'],1);
  assert.equal(m[24]['single/near'],1);
  assert.deepEqual(rankVote(data.toReversed()),rankVote(data).toReversed());
});
test('one action can test several modestly supported participants',()=>{
  const data=[claim(1,.7,false,true),claim(2,.5,true,false),claim(2,.5,false,true)];
  const scores=choose([1,2,3],data,t=>t.hit);
  assert.equal(scores.uniform,1/3);assert.equal(scores.maximum,0);
  assert.equal(scores.sum,1);assert.equal(scores.independent,1);
});
