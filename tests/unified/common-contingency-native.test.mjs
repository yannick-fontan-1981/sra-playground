import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/contingency-verdict.mjs';

test('a bypass ignoring an outstanding obligation cannot supersede a complete continuation',()=>{
  const {items,report}=read(asset);
  assert.equal(report.total,4589);
  assert.deepEqual(report.joint,[]);
  assert(report.audit.every(t=>t.direct&&t.stable&&t.simple));
  const rows=report.uncertain.filter(t=>t.arm==='model');
  assert.deepEqual(rows.map(t=>t.at),[41,42,78,79]);
  const e=items.find(t=>t.arm==='model'&&t.origin.code==='CAVA').result.events[41].proof;
  assert.deepEqual(e.attempts.map(t=>t.bypass.found),[2,0]);
  assert.equal(e.project.scope.length,2);
  assert.equal(e.project.depends[0].address,0);
  assert(e.candidates.filter(t=>t.length===4).every(t=>t.under.length===1));
});
