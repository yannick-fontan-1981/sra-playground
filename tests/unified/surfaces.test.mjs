import test from 'node:test';
import assert from 'node:assert/strict';
import {nearest,SurfaceMemory} from '../../src/gsa/factors/surface.mjs';
import {qualify} from '../../scripts/unified/teach-surfaces.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

test('material extrapolation keeps equal-distance conflicts undecided',()=>{
  assert.deepEqual(nearest([[2,0,0,0,5]],0),[2,2,undefined,5,5]);
  const x=nearest([[3,0,4],[0,0,0],[0,0,0]],0);
  assert.equal(x[7],undefined);
  assert.equal(x[8],4);
  assert.equal(x[6],3);
});
test('beliefs about covered points are conditional and reveal no never-seen material',()=>{
  const m=new SurfaceMemory([[0,0,0,0,1,1,2]],'a');
  m.observe([[0,0,0,0,1,1,0]],'b');
  const old=m.expect();
  assert.equal(old.forecasts.length,1);
  assert.equal(old.forecasts[0].ref,'a');
  const yes=m.verify(old,[[0,0,0,0,1,1,2]],true);
  assert.equal(yes.same,1);
  assert.equal(m.positive,0);
  const censored=m.verify(old,[[0,0,0,0,1,1,0]]);
  assert.equal(censored.seen,0);
  const no=m.observe([[0,0,0,0,1,1,1]],'c',old);
  assert.equal(no.same,0);
  assert.equal(no.seen,1);
  assert.equal(m.negative,1);
  m.observe([[0,0,0,0,1,1,0]],'d');
  assert.equal(m.expect().forecasts[0].guess,1);
  assert.equal(old.forecasts[0].guess,2);
});
test('a tie for the dominant material never selects a mask by palette order',()=>{
  for(const cells of [[0,0,4,4],[4,0,4,0]]){
    const h=new SurfaceMemory([cells],'x');
    assert.equal(h.shade,undefined);
    assert.equal(h.expect().forecasts.length,0);
  }
});
test('training and audit keep control images out of model induction',()=>{
  const a=read(evidence+'U98-surfaces.json.gz');
  assert.deepEqual(qualify(a.records),a);
  const normal=a.views[0].alternatives;
  assert(normal.old>normal.spatial&&normal.old>normal.prior);
  assert(normal.improved>0&&normal.worse>normal.improved);
  assert.equal(a.views[2].alternatives.old,4*normal.old);
});
