import test from 'node:test';
import assert from 'node:assert/strict';
import {asset,audit,results} from '../../scripts/unified/motion-relay-verdict.mjs';
import {digest,read} from '../../scripts/unified/harness.mjs';
const a=read(asset),{counts,cases}=a.report;

test('transmission changes two decisions and earns no additional credit',()=>{
  assert.deepEqual(results(a),a.report);
  assert.equal(a.items.length,16);
  for(const [name,t]of Object.entries(counts)){
    assert.deepEqual([t.won,t.full,t.steps,t.applied],[23,1,name==='vetoed'?1328:1326,name==='vetoed'?0:3]);
  }
  assert.deepEqual(Object.values(cases).map(t=>t.omitted.firstQuestion),[52,260,null,59]);
  assert.deepEqual(Object.values(cases).map(t=>t.omitted.firstAction?.at),[undefined,260,undefined,59]);
  assert(Object.values(cases).every(t=>!t.simple.firstAction));
  assert.deepEqual([cases.SS04.opening.retained.same,cases.SS04.opening.vetoed.same],[5,0]);
  assert.equal(cases.SS09.omitted.commands,-2);
});
test('a re-sealed but unrelated motion cannot be credited to the actual prefix',()=>{
  const item=structuredClone(a.items[0]);
  item.result.retention.claims.motion.effects[0].sign+=1;
  item.seal=digest(item.result);
  const items=a.items.with(0,item),index=structuredClone(a.index);
  index.receipts[0]=item.seal;
  const k=read('docs/unified/evidence/U786b-isolated.json.gz');
  const h=read('docs/unified/evidence/U722b-intact.json.gz');
  assert.throws(()=>audit({items,index},k,null,h),/deep-equal/);
});
