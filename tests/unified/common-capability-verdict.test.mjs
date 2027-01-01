import test from 'node:test';
import assert from 'node:assert/strict';
import {asset,history} from '../../scripts/unified/capability-projects-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const batch=read(asset),r=batch.report;
const get=(code,arm='model')=>batch.items.find(t=>t.arm===arm&&t.result.code===code).result;
test('transfer starts with a local measurement and a credit boundary and ends with the individual run',()=>{
  assert(r.audit.every(t=>t.direct&&t.stable));
  assert.equal(batch.items.length,520);
  const m=get('SS05'),e=history(m,{retain:true,distinct:true});
  assert.deepEqual(e.learned.map(q=>q.at),[1,31,91,153,224,256]);
  assert.deepEqual(e,r.recall.model.SS05);
  assert.equal(e.uses.find(q=>q.at===86).support,2);
  assert.equal(JSON.parse(e.learned[0].law).area,2);
  assert.equal(r.deltas.SS05.withheld.at,88);
  assert.equal(r.deltas.SS05.withheld.delta,4);
  assert.equal(r.deltas.SS05.forget.delta,4);
  assert.equal(get('SS05','double').hash,m.hash);
  assert.equal(get('SS05','rotate').hash,m.hash);
  const altered=structuredClone(m);
  altered.events[85].recall[0].source=3;
  assert.throws(()=>history(altered,{retain:true,distinct:true}));
});
test('the distinct-origin bound changes a decision without changing the score',()=>{
  const q=r.recall.model.SS07.funded;
  assert.equal(q.length,1);
  assert.deepEqual(q[0].counts,[[3,1],[3,1]]);
  assert.equal(q[0].previous,1);
  assert.equal(q[0].minimum,3);
  assert.equal(r.deltas.SS07.prior.at,215);
  assert.equal(r.deltas.SS07.memory.delta,0);
  assert.equal(get('SS07').events[215].review.reads[0].revision,'exposed-condition');
  assert.equal(get('SS07','memory').events[217].review.reads[0].release.actor,0);
  assert.equal(r.deltas.SS07.rotate.delta,3);
});
