import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {effects,contrast} from '../../scripts/unified/placement-effect.mjs';

const left=()=>read(evidence+'U442f-fulfillment.json');
const right=()=>read(evidence+'U442h-fulfillment.json');
test('separate discovery of a route from execution of an identical forecast',()=>{
  const v=contrast(left(),right());
  assert.deepEqual(v,read(evidence+'U442i-effect.json'));
  assert.deepEqual(v.changes.wins,[0,0,0,0,0,0,0,1]);
  assert.deepEqual(v.changes.proposed,[0,0,0,1,0,0,0,0]);
  assert(v.commonForecast);
  assert.equal(v.rows[3].verified,34);
  assert.equal(v.rows[7].verified,50);
  assert.equal(v.rows[7].partial,2);
  assert.equal(v.rows[7].exact,1);
  assert.equal(v.physicalPaths,3);
});
test('reject a swapped intervention, a cross-version comparison and an altered opening',()=>{
  const a=left(),b=right();
  const policy=b.records.union.policy;b.records.union.policy=b.records.actor.policy;
  assert.throws(()=>contrast(a,b));
  b.records.union.policy=policy;b.records.actor.source='different';
  assert.throws(()=>contrast(a,b));
  b.records.actor.source=a.records.all.source;b.records.actor.opening='unpaired';
  assert.throws(()=>contrast(a,b));
  const simple=[1,3,4,6,0,2,3,5].map(x=>({x}));
  assert.deepEqual(effects(simple,'x'),[1,2,3,0,-1,0,0,0]);
});
test('derived views cannot increase the counter of blind wins',()=>{
  const v=read(evidence+'U442g-views.json'),r=left().records.all;
  const panel=read(evidence+'U442z-verdict.json');
  assert.equal(v.views,new Set(v.runs.map(t=>t.view)).size);
  assert.equal(v.physicalPaths,new Set(v.runs.map(t=>t.physical)).size);
  assert.equal(v.views,10);assert.equal(v.correctFinalSuffix,10);
  assert(v.runs.every(t=>t.forecast.predicted===t.forecast.actual&&t.won===r.won));
  assert.equal(v.source,panel.source);
  assert.equal(v.policy,panel.policy);
  assert.equal(panel.qualification.retained,0);
  assert.deepEqual(panel.qualification.diagnostic,[v.code]);
  for(const key of ['instruments','alignment','placement'])assert.deepEqual(panel[key],r[key]);
});
