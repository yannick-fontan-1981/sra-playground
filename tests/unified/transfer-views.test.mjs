import test from 'node:test';
import assert from 'node:assert/strict';
import {digest,read,evidence} from '../../scripts/unified/harness.mjs';
import {physical,validate,compareViews} from '../../scripts/unified/transfer-views.mjs';

test('A quarter turn translates both motion and clicks without moving undo or reset',async()=>{
  const steps=[{action:1},{action:6,point:{x:3,y:4}},{action:'undo'},{action:'reset'}];
  assert.equal(await physical(steps,'clockwise'),
    digest([[3,null,null],[6,4,60],['undo',null,null],['reset',null,null]]));
});

test('Projected receipts bind native memory, every replay and the costs',async()=>{
  const base=read(evidence+'U128b-results.json.gz').arms[0];
  for(const t of read(evidence+'U128bv-views.json.gz')){
    const arm=t.result.arms[0],receipts=t.proof[0];
    await validate(arm,base,t.view,receipts);
    for(const key of ['memoryDigest','physical']){
      const altered=structuredClone(arm);
      altered.rows[0][key]='changed';
      await assert.rejects(validate(altered,base,t.view,receipts));
    }
    await assert.rejects(validate({...arm,proof:[]},base,t.view,receipts));
  }
});

test('A loss on one view is visible even with perfect native retention and a net gain',()=>{
  const arm=values=>({rows:values.map((won,code)=>({code,seed:1,levels:3,won,finished:won===3,
    physical:String(won),steps:[],reached:[won]}))});
  const bases=[arm([0,3]),arm([3,3])];
  const sample=[{view:'mirror',result:{arms:[arm([0,3]),arm([3,2])]}},
    {view:'palette',result:{arms:bases}}];
  const r=compareViews(sample,bases,['palette','mirror']);
  assert.deepEqual(r.robustGains,[0]);
  assert.deepEqual(r.losses,[['mirror',[1]]]);
  assert.equal(r.after.finished,3);
  assert.equal(r.before.finished,2);
  assert.throws(()=>compareViews(sample,bases,['mirror']));
});
