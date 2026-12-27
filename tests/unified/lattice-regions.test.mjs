import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {frames,frameRegions} from '../../src/gsa/factors/lattice.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

test('frame windows form connected regions even through an intermediate window',()=>{
  const items=[[1,2,4,5],[9,10,14,11],[3,3,10,10],[15,1,26,8]].map(([x,y,r,s])=>({members:[{x,y,r,s}]}));
  const [large,small]=frameRegions(items);
  assert.equal(large.members.length,3);
  assert.deepEqual(large.box,[1,2,14,11]);
  assert.deepEqual(small.box,[15,1,26,8]);
  assert.deepEqual(frameRegions([]),[]);
});
test('complementary cuts partition the same fits after a rotation and colour exchange',()=>{
  const pattern=Array.from({length:30},(_,y)=>Array.from({length:32},(_,x)=>
    y<13&&x<13&&x%4<3&&y%4<3?1:y>=20&&x>=19&&x%5<2&&y%4<2?2:0));
  function trial(rows,mask){
    const s=scan(rows),name='factoredlattice'+(mask?'without'+mask:'');
    const {frameCut:cut}=configuration(name);
    s.gridAudit={withhold:false,positive:0,returned:0,queried:0,cut,regions:{}};
    const a=frames(s);
    assert.equal(a,frames(s));
    assert.equal(s.gridAudit.queried,1);
    return a.map(t=>t.size.join()).sort();
  }
  for(const rows of [pattern,pattern[0].map((_,x)=>pattern.map(r=>3-r[x]).reverse())]){
    const a=trial(rows,'primaryframes'),b=trial(rows,'secondaryframes');
    assert.deepEqual(a,['2,2']);
    assert.deepEqual(b,['3,3']);
    assert.deepEqual(trial(rows,''),a.concat(b).sort());
    assert.deepEqual(trial(rows,'primaryframessecondaryframes'),[]);
  }
});
