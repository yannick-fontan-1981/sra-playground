import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {SituatedEffects} from '../../src/gsa/factors/situated-effects.mjs';
import {anticipatePath,reachable} from '../../src/gsa/factors/imagined-steps.mjs';
const step=(...ds)=>ds.map(d=>({d}));
const dot=(x,y)=>{
  const lines=Array.from({length:9},()=>Array(9).fill(1));
  lines[y][x]=2;
  return scan(lines);
};
const actions=()=>step(1,2,3,4);
function taught(){
  const model=new SituatedEffects(),a=dot(3,4),b=dot(4,4);
  model.start(a);
  model.observe(a,b,{d:4},false,false,model.predict(a,{d:4}));
  model.start(b);
  return {model,s:b};
}
test('each imagined step rebinds its actor to the simulated position',()=>{
  const {model,s}=taught();
  const before=structuredClone(model);
  const path=anticipatePath(s,model,step(4,1,1,3,2,2));
  assert.equal(path.length,6);
  assert.deepEqual(path[2].state.s.rows,dot(5,2).rows);
  assert.deepEqual(path[5].state.s.rows,s.rows);
  assert.deepEqual(structuredClone(model),before);
  assert.equal(anticipatePath(s,model,step(4),{transfer:false}).length,0);
});
test('unknown controls stop a forecast without creating a new experience',()=>{
  const {model,s}=taught();
  assert.equal(anticipatePath(s,model,step(4,5,4)).length,1);
  assert.equal(anticipatePath(s,model,step(4,4,4,4,4)).length,4);
  const n=model.anywhere.counts.read;
  const blocked=reachable(s,model,actions,{transfer:false});
  assert.equal(blocked.open.length,4);
  assert.equal(model.anywhere.counts.read,n);
});
test('generation can choose the sequence, with separate depth and work limits',()=>{
  const {model,s}=taught();
  const stop=t=>t.state.s.rows[2][5]===2;
  const r=reachable(s,model,actions,{depth:3,limit:128,stop});
  assert.ok(r.reached);
  assert.equal(r.reached.depth,3);
  assert.equal(anticipatePath(s,model,r.reached.path).at(-1).state.s.rows[2][5],2);
  assert.ok(r.loops>0);
  assert.equal(reachable(s,model,actions,{depth:2,limit:128,stop}).reached,undefined);
  const small=reachable(s,model,actions,{depth:3,limit:4,stop});
  assert.ok(small.cut);assert.equal(small.tested,4);
});
