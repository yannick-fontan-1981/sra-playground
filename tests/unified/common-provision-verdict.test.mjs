import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,results} from '../../scripts/unified/provision-verdict.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';

test('current availability is causal while the forecast only reduces the number of developments',()=>{
  const b=read(asset),r=results(b);
  assert.equal(digest(r),digest(b.report));
  assert.deepEqual(r.joint,[{code:'SS02',levels:[3,3,3,4],steps:[98,98,98,184],interaction:1,exclusive:1}]);
  assert.deepEqual(Object.keys(r.differences.model),['SS02']);
  const t=r.trials.model.SS02[1];
  assert(t.intact);
  assert.deepEqual([t.at,t.placement,t.resume,t.length,t.context],[99,79,7,86,96]);
  assert.deepEqual(t.changes.map(p=>p.at),[109,124,163]);
  assert.deepEqual(t.balance.due.map(o=>o.margin),[0,-1]);
  assert.deepEqual(t.balance.focus,[115]);
  for(const arm of ['myopic','unreserved','spent']){
    const x=r.trials[arm].SS02[1];
    assert(x.intact);
    assert.deepEqual(x.balance.focus,[231]);
    assert.equal(x.expanded-t.expanded,5);
  }
  const ids=new Map(b.items.filter(t=>t.arm==='model').map(({result:t})=>[t.code,t.hash]));
  for(const {result:t,arm}of b.items)if(['myopic','unreserved','spent','direct','permuted'].includes(arm))
    assert.equal(t.hash,ids.get(t.code));
});
