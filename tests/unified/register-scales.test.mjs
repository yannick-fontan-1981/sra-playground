import test from 'node:test';
import assert from 'node:assert/strict';
import {display,calibrate,restore,study} from '../../scripts/unified/register-scales.mjs';

const probes=(w=3,c=1)=>({before:display([3-c],w,1),after:display([3-c,c],w,1),entered:c,one:true});
test('calibration requires autonomous evidence of one addition and a conserved prefix',()=>{
  const q=probes();
  assert.equal(calibrate([]),undefined);
  assert.equal(calibrate([{...q,one:false}]),undefined);
  assert.equal(calibrate([{...q,entered:2}]),undefined);
  assert.equal(calibrate([{...q,after:q.before}]),undefined);
  assert.equal(calibrate([{...q,after:display([1,1],3,1)}]),undefined);
  assert.equal(calibrate([q,probes(4)]),undefined);
  assert.deepEqual([...calibrate([q,probes()])],[[1,3]]);
});
test('a shape that spans multiple marks can denote one or several occurrences',()=>{
  const scene=display([1,1],3,2);
  assert.deepEqual(restore(scene,calibrate([probes(3)])),[1,1]);
  assert.deepEqual(restore(scene,calibrate([probes(2)])),[1,1,1]);
  assert.equal(restore(scene,calibrate([probes(4)])),undefined);
  assert.equal(restore(scene,calibrate([probes(3,2)])),undefined);
  assert.equal(restore(scene,undefined),undefined);
});
test('two calibrated token widths survive repeated symbols, a new orientation and a margin',()=>{
  const width=c=>c+1,word=[2,1,1,2,2,2];
  const scene=display(word,width,2,{rotated:true,offset:3,phase:1});
  assert.deepEqual(restore(scene,calibrate([probes(width,1),probes(width,2)])),word);
});
test('stale calibration can be worse than an uncalibrated baseline',()=>{
  const {groups:g}=study();
  for(const k of ['equal','sparser','denser','otherWidths']){
    assert.equal(g[k].n,g[k].calibrated);
    assert.equal(g[k].marks-g[k].runs,g[k].gained-g[k].lost);
  }
  assert.equal(g.equal.gained,960);assert.equal(g.denser.lost,84);
  assert(g.changed.calibrated<g.changed.marks);
  assert(g.changed.silent>0&&g.changed.silent+g.changed.calibrated<g.changed.n);
});
