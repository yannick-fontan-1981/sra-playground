import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,results,factorial} from '../../scripts/unified/term-relay-verdict.mjs';
import {digest,read} from '../../scripts/unified/harness.mjs';

test('both additions preserve scores including when the author alone changes',()=>{
  const data=read(asset),r=results(data);
  assert.equal(data.items.length,200);
  assert.equal(digest(data.report),digest(r));
  const all=r.stats.either.all;
  assert.deepEqual([all.full,all.won,all.modelCredits,all.rescueCredits,all.gestures],[40,270,104,166,7190]);
  assert.equal(all.switches,1);
  assert.equal(all.authors,2);assert.equal(all.changes,1);
  const {SERI,TR87,SS10}=r.audit;
  for(const item of [SERI,TR87]){
    const q=item.arms.either;
    assert.equal(q.fromH,0);assert.equal(q.fromK,6);
    assert.equal(q.authors.from,1);
  }
  assert.equal(SERI.arms.either.firstCommand,null);
  assert.equal(TR87.arms.either.firstCommand.at,26);
  assert.equal(TR87.arms.single.fromK,0);
  assert.equal(TR87.assessment.solo,null);
  assert.equal(TR87.assessment.immediate,true);
  assert.equal(SS10.arms.either.used,5);
  assert.equal(SS10.arms.either.fromK,0);
  assert.deepEqual(Object.entries(r.audit).filter(([,t])=>t.arms.late.won<t.total).map(([k])=>k),['SS06','SS08']);
});
test('shared authority can be redundant and cannot be inferred from total score',()=>{
  const m={defer:false,fromK:6,fromH:0,gestures:8,won:6,delegated:0};
  const h={...m,defer:true,fromK:0,fromH:6,gestures:6,delegated:6};
  const cells={either:m,single:m,immediate:m,guarded:h,late:m};
  assert.deepEqual(factorial(cells),{credits:0,author:-6,gestures:-2});
  assert.throws(()=>factorial({...cells,single:{...m,fromK:5}}));
  assert.throws(()=>factorial({...cells,either:h}));
});
