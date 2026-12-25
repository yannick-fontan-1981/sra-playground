import assert from 'node:assert/strict';
import test from 'node:test';
import {act,click} from '../../src/gsa/law-program.mjs';
import {owner,translation,route,explain,predictPacking,alternatives} from '../../src/gsa/packing-system.mjs';

function scene(){
  const g={W:20,n:4,blocks:[{p:0,profile:[0,80,84]},{p:4,profile:[0]}],
    walk:new Set([0,4,8,80,84,88]),gate:new Set([160,164,240,244]),
    dirs:[-80,80,-4,4],goal:160,meter:new Array(8)};
  return {g,state:{p:[0,4],u:-1,left:8},cycle:new Map()};
}
test('selection includes the edge pixels, while an occupied notch is a separate identity',()=>{
  const {g,state}=scene();
  assert.equal(owner(g,state,[3,3]),0);
  assert.equal(owner(g,state,[4,0]),1);
  assert.equal(owner(g,state,[7,7]),0);
  assert.equal(owner(g,state,[8,7]),-1);
  assert.deepEqual(translation(g,state.p,0,4).blockers,[1]);
  assert.deepEqual(translation(g,[0,88],1,3).blockers,[0]);
  assert.deepEqual(translation(g,[8,84],1,2).denied,[164]);
});
test('an ingress may straddle the dock, with victory taking precedence over exhaustion',()=>{
  const m=scene();m.state.left=3;
  let path=route(m.g,m.state,3);
  assert.equal(path.length,3);
  assert.deepEqual(explain(m.g,m.state,path).map(t=>t.needs),[[160,164],[240,244]]);
  assert.equal(route(m.g,m.state,2),undefined);
  const first=predictPacking(m,click([0,0]));m.state=first.s;
  const partial=predictPacking(m,act(2));m.state=partial.s;
  assert.equal(partial.won,false);
  assert.equal(predictPacking(m,act(2)).raw,'arrival');
  assert.equal(predictPacking(m,click([0,4])).raw,'exhausted');
  assert.equal(route(m.g,m.state,1).length,1);
  assert.equal(route(m.g,m.state,1,200,()=>true),undefined);
});
test('no-op commands spend the reserve, and a reset discards the selection',()=>{
  const m=scene();
  assert.equal(predictPacking(m,act(3)).raw,'refused');
  m.state=predictPacking(m,click([5,0])).s;
  for(const c of [click([6,0]),click([8,0]),act(1)]){
    const q=predictPacking(m,c);
    assert.equal(q.s.u,1);assert.equal(q.left,6);
  }
  assert.equal(predictPacking(m,act(7)).s.u,-1);
});
test('cyclic observation excludes shorter closed components and preserves learned transitions',()=>{
  const m=scene();m.g.blocks.push({p:88,profile:[0]});
  m.cycle.set(0,1);m.state.u=1;
  assert.deepEqual(alternatives(m,m.state),[2]);
  m.cycle.set(1,2);m.state.u=2;
  assert.deepEqual(alternatives(m,m.state),[0]);
  m.cycle.set(2,0);
  assert.deepEqual(predictPacking(m,act(5)).selection,[0]);
});
