import test from 'node:test';
import assert from 'node:assert/strict';
import {follow} from '../../scripts/unified/transfer-access.mjs';

function trace(){
  const row={opening:'a',steps:[[1,'b'],[2,'a'],[1,'b'],[3,'c']].map(([action,after])=>({level:1,action,after}))};
  const d=row.steps.map((_,i)=>({source:'o'+i,after:'o'+(i+1)}));
  const access={relation:'access',source:'o2',goal:'o1',alternatives:[3],via:['o1'],actions:[1],cost:2};
  d[2].modeling={question:{access,hypotheses:[{relation:'accessToExperiment'}]}};
  d[2].modelReceipt={observed:[{matched:true}]};
  return {row,d,access};
}

test('An access prediction and the actual experiment are separately testable',()=>{
  const {row,d}=trace();
  const [a]=follow(row,d);
  assert.equal(a.matched,true);
  assert.equal(a.test,4);
  assert.deepEqual(a.witnesses,[1]);
  row.steps[3].action=2;
  const [b]=follow(row,d);
  assert.equal(b.matched,true);
  assert.equal(b.test,null);
  row.steps[2].after='unexpected';
  assert.throws(()=>follow(row,d));
  d[2].modelReceipt.observed[0].matched=false;
  assert.equal(follow(row,d)[0].matched,false);
});

test('Reject future references, mismatched edges and a previously tried experiment',()=>{
  for(const bad of [{via:['o3']},{actions:[4]},{alternatives:[2]}]){
    const {row,d,access}=trace();
    Object.assign(access,bad);
    assert.throws(()=>follow(row,d));
  }
});

test('Restoring a prior observation does not require a previous restoration',()=>{
  const {row,d,access}=trace();
  row.steps[2].action='undo';
  d[2]={source:'o2',after:'o3',restoration:{question:{...access,actions:['undo']}},modelReceipt:{exact:true}};
  const [a]=follow(row,d);
  assert.deepEqual(a.witnesses,['undo']);
  assert.equal(a.cost,2);
});
