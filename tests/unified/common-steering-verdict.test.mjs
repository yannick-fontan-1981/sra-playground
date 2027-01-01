import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,results} from '../../scripts/unified/steering-verdict.mjs';
import {digest,read} from '../../scripts/unified/harness.mjs';

test('one participant is compatible with secondary effects, but a handoff can still fail',()=>{
  const data=read(asset),r=results(data);
  assert.equal(digest(r),digest(data.report));
  assert.equal(data.items.length,240);
  assert.equal(data.items.reduce((n,t)=>n+t.result.steps.length,0),42627);
  const {stats:s,audit:a}=r;
  const keys=f=>Object.keys(a).filter(c=>f(a[c]));
  assert.deepEqual(keys(t=>t.arms.single.authors.from!==null),['SS03','SS04','SS05']);
  assert.deepEqual(keys(t=>t.arms.single.firstCommand),['SS02','SS03','SS04','SS05']);
  const best=s.single.all;
  assert.deepEqual([best.full,best.won,best.onlyModel,best.modelCredits,best.rescueCredits,
    best.gestures,best.modelSteps,best.rescueSteps],[40,270,12,90,180,7178,2999,4179]);
  assert.equal(best.gains+best.losses,0);
  assert.deepEqual(['joint','independent','near','single'].map(t=>s[t].all.modelCredits),[74,74,82,90]);
  assert.deepEqual(keys(t=>t.interaction.retained!==0),['SS04']);
  assert.deepEqual(a.SS04.interaction,{levels:0,games:0,retained:8,cost:10});
  assert.equal(a.SS05.arms.single.authors.from,1);
  assert.equal(a.SS05.arms.single.firstCommand.at,2);
  assert.deepEqual(a.SS03.arms.single.authors.steps,[274,203]);
  assert.deepEqual(a.SS03.arms.single.authors.levels,[6,2]);
  assert.equal(a.SS03.arms.single.handAt,275);
  assert.equal(a.SS03.arms.single.used,0);
  assert.deepEqual(keys(t=>t.arms.late.regressed),['SS06','SS08']);
  assert.equal(s.late.all.losses,12);
  assert.equal(s.late.all.full,38);
  for(const c of ['SS06','SS08']){
    assert.equal(a[c].arms.single.equalH,true);
    assert.equal(a[c].arms.late.fromH,0);
    assert.equal(a[c].arms.late.reserve,a[c].arms.late.delegated);
  }

  // Re-seal an inaccurate attribution. A correct outer envelope
  // cannot stand in for reconstructing this claim from the prefix.
  const i=data.items.findIndex(t=>t.arm==='single'&&t.origin.code==='SS04');
  const item=data.items[i];
  item.result.events[0].admission.solo=false;
  item.seal=data.index.receipts[i]=digest(item.result);
  assert.throws(()=>results(data),assert.AssertionError);
});