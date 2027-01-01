import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,results} from '../../scripts/unified/prerequisite-verdict.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';

test('delivery and final approach both contribute to the newly simulated crossing',()=>{
  const b=read(asset),r=results(b);
  assert.equal(digest(r),digest(b.report));
  assert.deepEqual(r.joint,[{code:'SS02',levels:[4,4,4,5],steps:[184,184,184,302],interaction:1,exclusive:1}]);
  assert.deepEqual(Object.keys(r.differences.model),['SS02']);
  const [t,u]=r.trials.model.SS02;
  assert(t.intact&&t.used&&!u.used);
  assert.deepEqual([t.at,t.placement,t.resume,t.length,t.context],[185,101,17,118,152]);
  assert.deepEqual(t.construction.steps[0].extra,[190,208,272]);
  assert.deepEqual(t.changes.map(p=>p.at),[221,265,282]);
  assert.deepEqual(t.command,{d:2});
  assert.deepEqual(t.changes.at(-1).bridges,[190,208,272]);
  const ids=new Map(b.items.filter(t=>t.arm==='model').map(({result:t})=>[t.code,t.hash]));
  for(const {result:t,arm}of b.items)if(['direct','permuted'].includes(arm))
    assert.equal(t.hash,ids.get(t.code));
  for(const arm of ['noside','duplicate','neither','nosupport','noexit'])
    assert.equal(r.trials[arm].SS02[0].used,false);
});
