import assert from 'node:assert/strict';
import test from 'node:test';
import { motionAspects,motionKind } from '../../src/gsa/effect-components.mjs';
import { characterize } from '../../scripts/unified/motion-vectors.mjs';

test('distance, orientation and existence of a step are separable and basis invariant',()=>{
  for(const project of [(x,y)=>[x,y],(x,y)=>[-y,x],(x,y)=>[y,x],(x,y)=>[2*x,-2*y]]){
    const a=(x,y)=>motionAspects(project(3,0),project(x,y));
    assert.deepEqual(a(9,0),{motion:true,heading:'same',extent:'longer',matches:false});
    assert.deepEqual(a(0,0),{motion:false,heading:null,extent:null,matches:false});
    assert.deepEqual(a(0,-3),{motion:true,heading:'divergent',extent:'equal',matches:false});
    assert.equal(motionKind(a(-3,0)),'reverse');
    assert.equal(motionKind(a(1.5,0)),'shorter');
    assert.equal(a(3,0).matches,true);
    assert.equal(motionKind(motionAspects(project(3,0),null)),'unknown');
  }
  assert.throws(()=>motionAspects([0,0],[0,0]));
  assert.throws(()=>motionAspects([1,0],[NaN,1]));
});

test('a counterexample at one site is conditional on the same movement law and universe',()=>{
  const event=(at,site,law,x)=>({base:{at,site,law},
    observed:{vector:[x,0],aspects:motionAspects([3,0],[x,0])}});
  const a={code:'a',records:[event(4,0,'m',3),event(6,1,'m',9),event(9,0,'n',9),
    event(15,0,'m',9),event(16,0,'m',9)]};
  const b={code:'b',records:[event(4,0,'m',3)]};
  const summary=characterize([a,b],{cases:[
    {code:'a',minutes:[{at:15,q:{status:'unanimous',expected:true}}]},{code:'b',minutes:[]}]});
  assert.deepEqual(summary.all,{equal:2,longer:4});
  assert.deepEqual(summary.errors,{longer:1});
  assert.deepEqual(summary.flagged,[{code:'a',site:0,law:'m',prior:4,at:15}]);
});
