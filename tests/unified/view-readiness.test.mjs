import test from 'node:test';
import assert from 'node:assert/strict';
import {CallWhenReady,ViewConditions,readings} from '../../src/gsa/factors/world-readiness.mjs';
import {EarlierCondition} from '../../src/gsa/factors/earlier-condition.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {chronological,compare} from '../../scripts/unified/view-readiness.mjs';
const frame=x=>{
  const a=Array.from({length:16},()=>Array(16).fill(0));
  a[0][4]=1;a[1][4]=2;a[7][x]=3;a[8][x]=4;
  return a;
};
test('removing the rim severs contacts with an omitted endpoint',()=>{
  const t=readings(scan(frame(7)),.125);
  assert.equal(t.local.get('contacts/1+2'),1);
  assert(!t.bare.has('contacts/1+2')&&!t.inner.has('units/2'));
  assert(t.outer.has('units/2'));
  assert.equal(t.inner.get('contacts/3+4'),1);
  assert(!t.outer.has('contacts/3+4'));
});
test('duration and the next two commands are not available to the alarm',()=>{
  const c=new CallWhenReady();
  const first=c.before({local:.6,anonymous:.3});
  assert(!first.local.record&&!first.local.confirmed);
  assert(c.before({local:.7,anonymous:.4}).local.confirmed);
  c.before({local:.1,anonymous:.1});c.after(true,true,2);
  const r=c.before({local:.65,anonymous:0});
  assert(r.local.calibrated&&!r.local.record);
  c.after(false,false,2);
  assert(!c.before({local:.5}).local.calibrated);
});
test('multiple views retain the original local votes and ignore future evolution',()=>{
  const rows=[3,4,5,6,7,5,3].map((x,i)=>({action:2,view:frame(x),credit:i===3}));
  const m=new EarlierCondition(),s=new ViewConditions();
  for(const t of rows){
    const v=scan(t.view);
    assert.equal(m.before(v).values.local,s.before(v)[2].local);
    m.after(true,t.credit);s.after(true,t.credit);
  }
  const a=chronological(rows,{});rows[6].view=frame(2);rows[6].credit=true;
  assert.deepEqual(a.slice(0,6),chronological(rows,{}).slice(0,6));
  assert.equal(compare({steps:a},2,'local','record',3).trials<=3,true);
});
