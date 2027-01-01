import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,results} from '../../scripts/unified/secondary-relay-verdict.mjs';
import {digest,read} from '../../scripts/unified/harness.mjs';

test('the new deposit remains attributable to K in both handoff conditions',()=>{
  const data=read(asset);
  assert.equal(data.items.length,80);
  const r=results(data),{audit:a,stats:s}=r;
  assert.equal(digest(r),digest(data.report));
  for(const arm of ['single','late']){
    assert.deepEqual(Object.keys(a).filter(c=>!a[c].arms[arm].equalPrior),['SS03']);
    assert.deepEqual(Object.keys(a).filter(c=>a[c].arms[arm].authors.from!==null),['SS03']);
    const x=a.SS03.arms[arm];
    assert.equal(x.authors.from,275);
    assert.equal(x.firstCommand.at,47);
    assert.equal(x.fromK,8);
    assert.equal(x.delegated,0);
    assert.equal(x.gestures,494);
    assert.equal(s[arm].all.gains+s[arm].all.losses,0);
  }
  assert.deepEqual(Object.keys(a).filter(c=>a[c].delta.won),['SS06','SS08']);
  const values=x=>[x.full,x.won,x.modelCredits,x.rescueCredits,x.modelSteps,x.rescueSteps];
  assert.deepEqual(values(s.single.all),[40,270,92,178,3219,3976]);
  assert.deepEqual(values(s.late.all),[38,258,97,161,3497,3381]);
  assert.equal(s.single.all.onlyModel,13);
  assert.equal(s.single.all.onlyH,26);
  assert.equal(s.single.all.switches,1);
});