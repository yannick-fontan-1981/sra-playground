import {test} from 'node:test';
import assert from 'node:assert/strict';
import {slots,describe,verify,align} from '../../scripts/unified/conditional-deadline.mjs';

const ctrl={at:5,first:2,last:9,end:8,reason:'complete',recovery:false,sequence:[6,7,8,9],
  history:[6,7,8,9].map(k=>({k,after:'a'+k,credit:false}))};
const witness={at:5,first:3};
test('each position changes order once with the entire budget and latest command preserved',()=>{
  const tasks=slots(witness,ctrl);
  assert.deepEqual(tasks.map(t=>t.sequence),[[6,5,7,8,9],[6,7,5,8,9],[6,7,8,5,9]]);
  assert.deepEqual(ctrl.sequence,[6,7,8,9]);
  for(const t of [{first:1},{first:4},{at:4}])assert.throws(()=>slots({...witness,...t},ctrl));
  assert.throws(()=>slots(witness,{...ctrl,recovery:true}));
});
test('losing much earlier is not a deadline at the visible consequence',()=>{
  const status=(...a)=>describe(a.map(t=>({won:Boolean(t)})));
  assert.equal(status(0,0).exact,false);
  assert.equal(status(1,0).exact,true);assert.equal(status(1,0).pair,'deadline');
  assert.equal(status(0,1,0).exact,false);
  assert.equal(status(0,1).restored,true);assert.equal(status(0,1).pair,'late');
  assert.equal(status(1,1).initial,-1);assert.equal(status(1,1).pair,'both');
  assert.equal(status(1,0,0).initial,2);assert.equal(status(1,0,0).earlier,true);
  assert.equal(status(1,0,0).pair,'neither');
  assert.throws(()=>status(1));
});
test('a missing or corrupted shared prefix cannot be used to locate the turning point',()=>{
  const orders=slots(witness,ctrl),results=orders.map(t=>({...t,reason:'complete',won:false,
    history:t.sequence.map(k=>({k,after:'a'+k,credit:false}))}));
  const row={steps:Array.from({length:10},(_,k)=>({after:'p'+k}))};
  const check=()=>verify({results,at:5},ctrl,orders,row);
  assert.equal(check().common,6);
  results[1].history[1].after='unexpected';assert.throws(check);
  results[1].history[1].after='a7';results[0].history.pop();assert.throws(check);
});
test('a click returning to its original appearance does not count as rejoining a permuted route',()=>{
  const row={steps:[{after:'A'},{after:'AB'},{after:'ABC'}]};
  const early={at:0,slot:1,history:[{k:1,after:'B'},{k:0,after:'A',same:true},{k:2,after:'X'}]};
  assert.equal(align(early,row).joined,-1);
  early.history[1].after='AB';
  assert.equal(align(early,row).joined,1);assert.equal(align(early,row).diverged,true);
});
