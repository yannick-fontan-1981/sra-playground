import assert from 'node:assert/strict';
import {test} from 'node:test';
import {signature,reconsider} from '../../src/gsa/factors/conditional-forecasts.mjs';

test('a new combination is not identical to a new-looking offer with the old votes',()=>{
  const x=[[true,true],[false,true],[true,true]],y=[true,false];
  const answer=reconsider(x,2,y);
  assert.equal(answer.independent,false);assert.equal(answer.choices.recall,true);
  const z=reconsider([...x.slice(0,2),[true,false]],2,y);
  assert(z.independent);assert.equal(z.choices.recall,z.choices.prior);
});
test('reordering the training cases preserves decisions including tied laws and inversions',()=>{
  const rows=[[true,false],[false,true],[false,false],[true,true]];
  const response=[true,true,false],permuted=[rows[0],rows[2],rows[1],rows[3]],shift=[true,false,true];
  assert.equal(signature(rows,3,response),signature(permuted,3,shift));
  const before=reconsider(rows,3,response),after=reconsider(permuted,3,shift);
  assert.deepEqual(before,after);assert.equal(before.symmetric,false);
  assert.equal(before.decision,'unseen');
  assert.equal(before.choices.revise,before.choices.prior);
  assert.throws(()=>reconsider(rows,3,[...response,false]));
});
test('a compound explanation can be supported at a novel vote vector',()=>{
  const rows=Array.from({length:8},(_,i)=>[!!(i&1),!!(i&2),!!(i&4)]);
  for(const [j,t]of rows.entries()){
    const q=reconsider(rows,j,rows.filter((_,i)=>i!==j).map(([x,y])=>x!==y));
    assert(q.independent);assert.equal(q.symmetric,false);assert(q.resolved);
    assert(q.paired);assert.equal(q.choices.revise,t[0]!==t[1]);
  }
});
