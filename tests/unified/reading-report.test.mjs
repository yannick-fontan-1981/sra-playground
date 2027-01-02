import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {audit} from '../../scripts/unified/relational/reading-report.mjs';

const r=audit(),{runs:v,pairs:p,examples:e}=r;
test('held-out replies are sufficient under a fixed but unknown channel',()=>{
  assert.deepEqual(r,read('docs/unified/evidence/U894b-report.json.gz'));
  assert.deepEqual(r.cases,{lines:240,first:24,next:12,arms:13});
  for(const k of ['stable','reversed','drift','both','direct','order']){
    const s=v[k];
    assert.deepEqual([s.next.solved,s.next.error,s.lost,s.opposite.solved],[96,0,0,32]);
    assert.equal(s.cost.spent.probes,960);
    assert.equal(s.second.spent.probes,0);
    assert.equal(s.cost.peak,30);
  }
});
test('same layout and joint reading lead to different controls on learned downstream operations',()=>{
  assert.deepEqual(e.first.first,e.any.first);
  assert.equal(e.first.bit,e.any.bit);
  assert.deepEqual(e.first.control,[0,0,0,0,null]);
  assert.deepEqual(e.any.control,[0,0,0,0,0]);
  assert.equal(e.first.decoded,1);
  assert.equal(e.any.decoded,1);
  assert.deepEqual([p.uniform.changed,p.uniform.wins,p.uniform.losses],[36,12,0]);
  assert.equal(v.repeat.next.solved,0);
  assert.equal(v.mirror.next.solved,24);
  assert.equal(v.forget.next.solved,0);
  assert.equal(v.disconnected.control,0);
  assert.equal(v.disconnected.cost.spent.probes,480);
});
test('volatile reporting may make verification harmful or inadmissible',()=>{
  assert.equal(v.varying.lost,96);
  assert.equal(v.varying.next.error,96);
  assert.equal(v.varying.opposite.error,32);
  assert.equal(v.unknown.control,0);
  assert.equal(v.unknown.next.error,0);
  assert.equal(v.unknown.next.solved,0);
  assert.equal(v.unknown.lost,0);
});
