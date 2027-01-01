import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {asset,source} from '../../scripts/unified/surface-projects-verdict.mjs';
import {auditSurface} from '../../scripts/unified/surface-attribution.mjs';

const sample=read(asset);
const example=(code,arm='model')=>sample.items.find(r=>r.origin.code===code&&r.arm===arm).result;
test('frozen accounting excludes coordinate planners with another kind of transition counter',()=>{
  assert.equal(sample.index.source,source);
  assert.equal(sample.items.length,640);
  const table=sample.report.surface.model;
  assert.equal(Object.keys(table).length,10);
  assert.equal(Object.values(table).reduce((n,v)=>n+v.total.executed,0),407);
  for(const {result,arm}of sample.items.filter(t=>t.arm==='model')){
    const s=auditSurface(result);
    const record=sample.report.surface[arm]?.[result.code];
    if(s.total.opportunities)assert.equal(digest(s),digest(record));
    else assert.equal(record,undefined);
  }
  for(const key of ['direct','permuted','depleted','pooled','single','nominal'])
    for(const t of sample.items.filter(t=>t.arm===key))assert.equal(example(t.origin.code).hash,t.result.hash);
});
test('a feasible alternative in the sensor does not repair a contradicted commitment',()=>{
  const r=structuredClone(example('SS07'));
  const summary=auditSurface(r);
  assert.equal(summary.total.contradicted,4);
  assert.equal(summary.total.other,2);
  const mismatch=r.events.find(t=>t.review?.outcome==='contradicted'&&
    t.review.reads[0].status==='confirmed');
  mismatch.review.continued=true;
  assert.throws(()=>auditSurface(r));
  mismatch.review.continued=false;
  mismatch.review.outcome='confirmed';
  assert.throws(()=>auditSurface(r));
});
test('one exclusive level and a redundant route cancel in the aggregate interaction',()=>{
  const {joint}=sample.report;
  const effects=Object.fromEntries(joint.map(t=>[t.code,t.interaction]));
  assert.equal(effects.SS07,1);
  assert.equal(effects.SS09,-1);
  assert.equal(joint.reduce((n,t)=>n+t.interaction,0),0);
  assert.equal(example('SS05','target').won-example('SS05').won,2);
  assert.equal(example('SS07','target').won-example('SS07').won,-2);
  assert.equal(example('SS07').events[0].proof.command.d,1);
  assert.equal(example('SS07','unbound').events[0].proof.command.d,4);
  assert.equal(example('SS07').events[20].review.reads[0].revision,'exposed-condition');
});
