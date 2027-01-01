import test from 'node:test';
import assert from 'node:assert/strict';
import {asset,compositions} from '../../scripts/unified/regional-projects-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const batch=read(asset),r=batch.report;
const subject=(arm='model')=>batch.items.find(t=>t.arm===arm&&t.result.code==='SS07').result;
test('the paid decomposition reaches two distinct sites in the common state',()=>{
  assert.equal(batch.items.length,520);
  assert(r.audit.every(t=>t.direct&&t.stable));
  const rows=compositions(subject(),{split:true});
  assert.deepEqual(rows,r.regions.model.SS07);
  const q=rows.find(t=>t.delivered);
  assert.deepEqual(q.actors,[1,0]);
  assert.deepEqual([q.at,q.length,q.expanded,q.confirmed,q.executed,q.credit],[217,63,2549,62,63,true]);
  assert.equal(r.deltas.SS07.prior.delta,2);
  assert.equal(r.deltas.SS07.prior.at,217);
  const altered=structuredClone(subject());
  altered.events[216].proof.attempts[0].stages[0].after[1]--;
  assert.throws(()=>compositions(altered,{split:true}));
});
test('individual order, bearer, preservation, resourcing and use controls prevent the extra credits',()=>{
  for(const arm of ['inverted','unfunded','shared','forget','paid']){
    assert.equal(subject(arm).won,4);
    assert(!r.regions[arm].SS07.some(row=>row.domain===5&&row.delivered));
  }
  assert.deepEqual(subject('forget').events[216].proof.attempts[0].stages[1].after,[273,216]);
  assert(r.regions.paid.SS07.some(row=>row.composed&&row.length===63));
  assert.deepEqual(r.joint.map(t=>t.interaction),[0]);
  assert.equal(subject('memory').won,6);
  assert.deepEqual(r.regions.inverted.SS07.filter(t=>t.delivered).map(t=>t.domain),[2]);
  assert.deepEqual(r.regions.memory.SS07.filter(t=>t.delivered).map(t=>[t.length,t.executed,t.credit]),
    [[67,2,false],[63,63,true]]);
});