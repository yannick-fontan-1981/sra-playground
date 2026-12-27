import assert from 'node:assert/strict';
import {test} from 'node:test';
import {compile,reviseMemory} from '../../scripts/unified/visible-recovery.mjs';
import {qualify} from '../../scripts/unified/material-evidence.mjs';
import {digest,evidence,read} from '../../scripts/unified/harness.mjs';

test('classify a second visit separately from stasis and an early stop',()=>{
  const a=['a','b','c'];
  assert.equal(qualify(a,['a','a','b','c'],true).material,false);
  assert.equal(qualify(a,['a','b','b'],false).material,false);
  const revisit=qualify(a,['a','b','a','c'],true);
  assert.equal(revisit.material,true);
  assert.equal(revisit.novel,0);
  assert.equal(qualify(a,['a','u','c'],true).novel,1);
  assert.equal(qualify(a,['a','b','v'],true).novel,0);
  assert.equal(qualify(a,['a','b','v'],false).novel,1);
});

test('remove prior scenes and remove invariance independently',()=>{
  const q={options:{},past:[1,2]};
  reviseMemory('observe',q);
  assert.deepEqual(q,{options:{},past:[1,2]});
  reviseMemory('identity',q);
  assert(q.options.strictRecall&&q.past.length===2);
  reviseMemory('forget',q);
  assert(q.options.strictRecall&&!q.past.length);
});

test('every unforced decision after the imposed deviation comes from the reader',()=>{
  const report=read(evidence+'U176c-recovery.json.gz');
  assert.equal(digest(compile(report.rows)),digest(report));
  const row=report.rows.find(t=>t.mode==='observe');
  row.rows[row.first.step].action=[-1,-1];
  assert.throws(()=>compile(report.rows),assert.AssertionError);
});
