import test from 'node:test';
import assert from 'node:assert/strict';
import {intersect,inset} from '../../src/gsa/inset-constraints.mjs';
import {forecast,reconcile,repairs,scope,togglePlan} from '../../src/gsa/coupled-repair.mjs';

function model(values,domain){
  return {values,domain,tiles:values.map((ink,index)=>({ink,index,within:[index],allowed:domain,marks:[],sign:''})),
    successor:new Map(),effects:new Map(),forms:new Map()};
}
test('two exclusions can identify a value that neither window requires alone',()=>{
  const d=[1,5,7],a={equal:false,anchor:1},b={equal:false,anchor:7};
  assert.deepEqual(intersect(d,[a]),[5,7]);
  assert.deepEqual(intersect(d,[a,b]),[5]);
  assert.deepEqual(intersect(d,[a,b,{equal:true,anchor:1}]),[]);
});
test('read local signs at a variable scale and reject mixed chips',()=>{
  const g=Array.from({length:9},(_,y)=>Array.from({length:9},(_,x)=>Math.floor(x/3)+Math.floor(y/3)*3));
  assert.deepEqual(inset(g,0,0,9),[0,1,2,3,4,5,6,7,8]);
  g[5][1]=0;
  assert.equal(inset(g,0,0,9),undefined);
});
test('distance to an allowed set differs from a designated color',()=>{
  const m=model([3,3,2],[3,2,8]);
  m.tiles[0].allowed=[8];m.tiles[1].allowed=[2,8];m.tiles[2].allowed=[2,8];
  assert.deepEqual(repairs(m,m.values).path,[0,0,1]);
  reconcile(m,m.values,0,[8,3,2]);
  assert.equal(repairs(m,m.values).path.length,2);
});
test('binary obligations omit a free row without omitting its action',()=>{
  const p=togglePlan([[0],[0,1],[1,2]],[1,1,null]);
  assert.deepEqual(p.path,[1]);assert.equal(p.free,1);
  assert.equal(p.alternative,2);
});
test('a changed neighbour can be restored by the next contribution',()=>{
  const m=model([1,1,1],[1,4]);
  m.tiles[0].within=[0,1];m.tiles[2].within=[1,2];
  const v=forecast(m,m.values,0);
  assert.deepEqual(forecast(m,v,2),[4,1,4]);
  assert.equal(togglePlan([[0,1],[0,1]],[1,0]),undefined);
});
test('a clipped self effect cannot distinguish the general stencil',()=>{
  const m=model([1,1,1],[1,4]);
  for(const t of m.tiles){t.marks=[1];t.sign='north'}
  m.tiles[1].within=[0,1];m.tiles[2].within=[1,2];
  reconcile(m,m.values,0,[4,1,1]);
  assert.deepEqual(m.forms.get('north'),['joint','self']);
  assert.deepEqual(scope(m,1),[0,1]);
  reconcile(m,m.values,1,[1,4,1]);
  assert.deepEqual(scope(m,2),[2]);
});
test('check minimum weight against independent exhaustive small systems',()=>{
  for(let n=1;n<=7;n++){
    const masks=Array.from({length:n},(_,i)=>[i,...(i?[i-1]:[])]);
    const goal=masks.map((_,i)=>i%3===1?null:i%2);
    const p=togglePlan(masks,goal);
    let best=Infinity;
    for(let v=0;v<2**n;v++){
      const a=masks.filter((_,i)=>v>>i&1);
      if(goal.every((bit,j)=>bit==null||a.filter(t=>t.includes(j)).length%2===bit))best=Math.min(best,a.length);
    }
    assert.equal(p.path.length,best);
  }
});
