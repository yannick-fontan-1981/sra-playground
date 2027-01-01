import test from 'node:test';
import assert from 'node:assert/strict';
import {asset,source} from '../../scripts/unified/surface-oversight-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';
const {index,items,report:r}=read(asset);
test('the two independent improvements survive the joint comparison',()=>{
  assert.equal(index.source,source);
  assert.equal(items.length,520);
  const map=['prior','paired','window','model'].map(a=>r.data[a].all.won);
  assert.deepEqual(map,[60,62,62,64]);
  assert(r.audit.every(t=>t.direct&&t.stable));
  assert.equal(r.total,17717);
  assert(r.joint.every(t=>t.interaction===0));
  assert.equal(r.deltas.SS05.denied.delta,2);
  assert.equal(r.deltas.SS07.delayed.delta,2);
  assert(!r.audit.some(t=>r.deltas[t.code].separate||r.deltas[t.code].forecast));
});
test('the plan changes after the first masked observation, the command changes later',()=>{
  const rows=r.revisions.model.SS07.indicators;
  assert.equal(rows[0].at,123);
  assert.equal(rows[0].sense,'occluded');
  assert.deepEqual(rows.filter(t=>t.sense==='measured').map(t=>[t.at,t.age,t.open,t.prediction]),
    [[128,5,true,true],[135,4,true,true]]);
  const run=a=>items.find(t=>t.arm===a&&t.origin.code==='SS07').result.events;
  assert(run('model')[123].proof.project.revalidated);
  assert(!run('prior')[123].proof.project.revalidated);
  assert.equal(r.deltas.SS07.prior.at,129);
  assert.equal(r.deltas.SS07.reread.delta,0);
});
test('a contact name in the agenda is not evidence that the chosen realization anticipated contact',()=>{
  const c=r.revisions.model.SS05.contests[0];
  assert.equal(c.distinct,2);
  assert.equal(c.matched,0);
  const event=items.find(t=>t.arm==='model'&&t.origin.code==='SS05').result.events[0];
  assert.equal(event.proof.project.scope.length,1);
  assert.equal(event.proof.project.info[0].test,'participant-effect');
  assert.equal(event.proof.project.steps.length,26);
});
