import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {policies} from '../../scripts/unified/destination-trials.mjs';
import {asset,evidence} from '../../scripts/unified/destination-verdict.mjs';

const {items,report}=read(asset);
const row=items.find(t=>t.arm==='model'&&t.origin.code==='CAVA').result;
test('a first displacement, a predicted inverse, and its later observation are distinct events',()=>{
  const v=evidence(row,policies.model);
  const moved=v.tests.filter(t=>t.atPeer);
  assert.deepEqual(moved.map(t=>[t.at,t.expected,t.actual]),[[40,11,0],[44,11,11],[46,0,0]]);
  assert.deepEqual(v.plans[0].jumps[0],{in:3,u:0,v:11,observed:false});
  assert.equal(v.plans[0].at,42);
  assert.equal(report.deltas.CAVA.single.at,43);
  assert.equal(report.data.model.all.coupling.more,1);
  assert.equal(report.data.model.all.coupling.less,0);
  assert.equal(report.details.model.ZIPP.plans.length,0);
  assert(report.audit.every(t=>t.stable&&t.flat&&t.direct));
});
test('a later observation cannot be added to an earlier plan as evidence',()=>{
  const mutant=structuredClone(row);
  const q=mutant.events[41].proof.project;
  q.redirects.find(t=>t[0]===0)[2]=true;
  assert.throws(()=>evidence(mutant,policies.model));
  assert.throws(()=>evidence(row,policies.single));
  const altered=structuredClone(row);
  altered.events[43].review.reads[0].parallel.current.forEach(t=>t.arrival=false);
  assert.throws(()=>evidence(altered,policies.model));
});
