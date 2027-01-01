import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset,causalRecord} from '../../scripts/unified/motion-disclosures-verdict.mjs';

const v=read(asset);
test('an isolated decline can export a prior contrast, never its own outcome',()=>{
  const {used,complete,credits,steps,declines}=v.report;
  assert.deepEqual([complete,credits,steps,declines],[9,78,2265,31]);
  assert.deepEqual(Object.keys(used),['SS02','SS04','SS05','SS09']);
  assert.deepEqual(Object.values(used).flat().map(t=>[t.from,t.at,t.support]),
    [[27,52,2],[228,260,6],[256,282,6],[23,59,1]]);
  for(const {result:r}of v.items)assert.deepEqual(causalRecord(r),used[r.code]??[]);
});
test('a withheld transfer cannot forge a positive law or an earlier measurement',()=>{
  const row=v.items.find(t=>t.origin.code==='SS02').result;
  const copy=structuredClone(row);
  copy.announcement.message.effects[0].final=0;
  assert.throws(()=>causalRecord(copy));
  const discarded=structuredClone(row);
  delete discarded.events[26].review.reads[0].discovery;
  assert.throws(()=>causalRecord(discarded));
});