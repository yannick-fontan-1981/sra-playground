import {test} from 'node:test';
import assert from 'node:assert/strict';
import {proposals,aggregate} from '../../scripts/unified/extra-repetition.mjs';
const p={candidate:'fresh',reference:'old',cut:.5};
const action=(action,level=1)=>({action,level});
const trace=[action(4),action(4),action(3),action(2),action(2),action(1,2)];
const sample=(i,correct,fresh)=>({i,scores:{fresh,old:1-fresh},correct,kind:'move'});
test('omit or insert exactly once on disagreement, preserve the rest up to the credit',()=>{
  const q=proposals(trace,[sample(0,true,1),sample(1,false,0),sample(2,false,.5),sample(3,true,0)],p);
  assert.equal(q.size,3);
  assert.deepEqual(q.get(1).sequence,[2,3,4]);assert(!q.get(1).added);
  assert.deepEqual(q.get(2).sequence,[1,2,3,4]);assert(q.get(2).added);
  assert.deepEqual(q.get(4).sequence,[]);
  assert(!q.get(4).predictsReference);assert(q.get(1).predictsReference);
  assert.throws(()=>proposals(trace,[sample(4,false,1)],p));
});
test('separate the paid outcome, strict comparison and a recovery suffix',()=>{
  const row=(reason,predictsReference)=>({history:[],reason,won:reason==='credit',predictsReference,joined:-1});
  const {all}=aggregate([{code:'sample',items:[
    row('complete',false),row('terminal',true),row('credit',false),
    row('budget',false),row('recovery',true),row('unavailable',false)],costs:{paid:0}}]);
  assert.equal(all.n,6);assert.equal(all.charged.n,5);assert.equal(all.strict.n,3);
  assert.equal(all.charged.net,-2);assert.equal(all.strict.net,0);
  assert.equal(all.strict.interchangeable,1);
});
