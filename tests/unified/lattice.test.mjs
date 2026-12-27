import test from 'node:test';
import assert from 'node:assert/strict';
import {indexLattice,latticeBases,frames,layouts} from '../../src/gsa/factors/lattice.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const grid=(a,b)=>Array.from({length:5},(_,u)=>Array.from({length:5},(_,v)=>
  [11+a[0]*u+b[0]*v,25+a[1]*u+b[1]*v])).flat();

test('integral coordinates survive shear, transposition and an unobserved inner site',()=>{
  for(const [a,b]of [[[4,-2],[4,2]],[[6,0],[2,7]],[[1,9],[8,-3]],[[9,0],[0,4]]]){
    const ps=grid(a,b);
    const [absent]=ps.splice(12,1);
    const [l]=latticeBases(ps);
    assert(l);
    assert.equal(l.area,Math.abs(a[0]*b[1]-b[0]*a[1]));
    for(const p of ps){
      assert.deepEqual(l.project(l.locate(p)),p);
      assert(l.has(l.locate(p)));
    }
    assert(!l.has(l.locate(absent)));
    assert.equal(l.locate([11,26]),undefined);
    assert.equal(l.sites.size,24);
  }
});
test('one line, duplicate centres and two incompatible phases are insufficient',()=>{
  assert.deepEqual(latticeBases([[1,2],[2,4],[3,6],[4,8]]),[]);
  const ps=grid([5,0],[0,5]);
  assert.deepEqual(latticeBases([...ps,ps[0]]),[]);
  assert.equal(indexLattice([...ps,[3,3]],[5,0],[0,5]),undefined);
  assert.equal(indexLattice(ps,[5,0],[10,0]),undefined);
});
test('rectangular fit withdrawal is local, cached and independent of the lexicon',()=>{
  const picture=Array.from({length:17},(_,y)=>Array.from({length:17},(_,x)=>
    Number(x%4>=1&&x%4<=2&&y%4>=1&&y%4<=2)));
  for(const name of ['factoredpolysemy','factoredpolysemywithoutgridframes','factoredpolysemywithoutlexicon']){
    const s=scan(picture),withhold=configuration(name).noGridFrames;
    s.gridAudit={withhold,positive:0,returned:0,queried:0};
    assert.equal(!!frames(s).length,!name.endsWith('withoutgridframes'));
    assert.equal(!!layouts(s).length,!withhold);
    assert.deepEqual(s.gridAudit,{withhold,positive:1,returned:+!withhold,queried:1});
    assert(frames(scan(picture)).length);
  }
});
